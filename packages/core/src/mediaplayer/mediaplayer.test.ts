import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import type { MediaPlayerChapter, MediaPlayerControlsTemplateContext, MediaPlayerTrack } from '@exhaustive-ui/core/types/mediaplayer';
import { MediaPlayer } from './mediaplayer';
import { bufferedEnd, chapterAt, cueToText, formatClock, formatText, normalizeChapters, spokenTime } from './mediaplayer.utils';

const SECONDS = 20;

/** A silent mono WAV file of 20 seconds, 8 kHz, 8 bits: the browser plays it without any network. */
function silentWav(seconds = SECONDS): Blob {
    const rate = 8000;
    const samples = rate * seconds;
    const buffer = new ArrayBuffer(44 + samples);
    const view = new DataView(buffer);
    const text = (offset: number, value: string) => [...value].forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)));

    text(0, 'RIFF');
    view.setUint32(4, 36 + samples, true);
    text(8, 'WAVE');
    text(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    text(36, 'data');
    view.setUint32(40, samples, true);
    new Uint8Array(buffer, 44).fill(128);

    return new Blob([buffer], { type: 'audio/wav' });
}

const vtt = (body: string) => URL.createObjectURL(new Blob([`WEBVTT\n\n${body}`], { type: 'text/vtt' }));

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function until(condition: () => boolean, timeout = 3000) {
    const start = Date.now();

    while (!condition()) {
        if (Date.now() - start > timeout) throw new Error('Timed out');
        await wait(20);
    }
}

const CHAPTERS: MediaPlayerChapter[] = [
    { start: 0, title: 'Intro' },
    { start: 5, title: 'Middle' },
    { start: 12, title: 'Outro' }
];

@Component({
    standalone: true,
    imports: [MediaPlayer],
    template: `
        <p-media-player [src]="src" [muted]="true">
            @if (custom()) {
                <ng-template #controls let-state let-player="player">
                    <button type="button" class="custom-play" (click)="player.togglePlay()">{{ state.playing ? 'Stop' : 'Go' }}</button>
                    <span class="custom-time">{{ state.currentTime }}|{{ state.duration }}|{{ state.muted }}</span>
                </ng-template>
            }
            <ng-template #start let-state>
                <button type="button" class="custom-start">Start {{ state.playbackRate }}</button>
            </ng-template>
            <ng-template #end>
                <button type="button" class="custom-end">End</button>
            </ng-template>
        </p-media-player>
    `
})
class TemplateHost {
    src = '';
    custom = signal(false);
}

@Component({
    standalone: true,
    imports: [MediaPlayer],
    template: `<p-mediaplayer [src]="src" [(volume)]="volume" [(muted)]="muted" [(playbackRate)]="rate" />`
})
class TwoWayHost {
    src = '';
    volume = 0.5;
    muted = false;
    rate = 1;
}

describe('MediaPlayer utilities', () => {
    it('formats clocks', () => {
        expect(formatClock(0)).toBe('0:00');
        expect(formatClock(65.9)).toBe('1:05');
        expect(formatClock(3725)).toBe('1:02:05');
        expect(formatClock(65, true)).toBe('0:01:05');
        expect(formatClock(NaN)).toBe('0:00');
        expect(formatClock(Infinity)).toBe('0:00');
    });

    it('reads positions aloud with plural rules', () => {
        const labels = { hour: '{0} hour', hours: '{0} hours', minute: '{0} minute', minutes: '{0} minutes', second: '{0} second', seconds: '{0} seconds' };

        expect(spokenTime(0, labels, 'en')).toBe('0 seconds');
        expect(spokenTime(1, labels, 'en')).toBe('1 second');
        expect(spokenTime(65, labels, 'en')).toBe('1 minute 5 seconds');
        expect(spokenTime(7260, labels, 'en')).toBe('2 hours 1 minute');
        expect(spokenTime(1, { ...labels, second: '{0} seconde', seconds: '{0} secondes' }, 'fr')).toBe('1 seconde');
        expect(spokenTime(5, labels, 'not a locale !')).toBe('5 seconds');
    });

    it('formats texts and strips the tags of cues', () => {
        expect(formatText('{0} of {1}', 'a', 2)).toBe('a of 2');
        expect(formatText('{2}', 'a')).toBe('{2}');
        expect(cueToText('<v Ann>Hello</v> <b>bold</b> &amp; &lt;3')).toBe('Hello bold & <3');
        expect(cueToText('<00:00:01.000>Line one\nLine two')).toBe('Line one\nLine two');
        expect(cueToText(null)).toBe('');
    });

    it('normalizes chapters and finds the current one', () => {
        const chapters = normalizeChapters(
            [
                { start: 12, title: 'C' },
                { start: 0, title: 'A' },
                { start: 5, end: 8, title: 'B' },
                { start: NaN, title: 'X' }
            ],
            20
        );

        expect(chapters).toEqual([
            { start: 0, end: 5, title: 'A' },
            { start: 5, end: 8, title: 'B' },
            { start: 12, end: 20, title: 'C' }
        ]);
        expect(chapterAt(chapters, 3)?.title).toBe('A');
        expect(chapterAt(chapters, 5)?.title).toBe('B');
        expect(chapterAt(chapters, 10)).toBeNull();
        expect(chapterAt(chapters, 19)?.title).toBe('C');
        expect(normalizeChapters(undefined, 10)).toEqual([]);
        expect(normalizeChapters([{ start: 2, title: 'Only' }], 0)).toEqual([{ start: 2, end: 2, title: 'Only' }]);
    });

    it('finds the end of the buffered range', () => {
        const ranges = { length: 2, start: (i: number) => [0, 10][i], end: (i: number) => [4, 15][i] } as TimeRanges;

        expect(bufferedEnd(ranges, 2)).toBe(4);
        expect(bufferedEnd(ranges, 12)).toBe(15);
        expect(bufferedEnd(ranges, 7)).toBe(0);
        expect(bufferedEnd(null, 1)).toBe(0);
    });
});

describe('MediaPlayer', () => {
    let fixture: ComponentFixture<MediaPlayer>;
    let component: MediaPlayer;
    let host: HTMLElement;
    let url: string;
    const urls: string[] = [];

    const media = () => host.querySelector('video, audio') as HTMLMediaElement;
    const seek = () => host.querySelector('.p-mediaplayer-seek') as HTMLElement;
    const volume = () => host.querySelector('.p-mediaplayer-volume-slider') as HTMLElement;
    const button = (action: string) => host.querySelector(`.p-mediaplayer-${action}-button`) as HTMLElement | null;
    const live = () => host.querySelector('[aria-live="polite"]')!.textContent!.trim();
    const set = async (inputs: Record<string, unknown>) => {
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        await fixture.whenStable();
    };
    const key = async (target: HTMLElement, key: string, init: KeyboardEventInit = {}) => {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });

        target.dispatchEvent(event);
        await fixture.whenStable();

        return event;
    };
    const loadMedia = async () => {
        await set({ src: url });
        await until(() => component.duration() > 0);
        await fixture.whenStable();
    };
    const track = (src: string, extra: Partial<MediaPlayerTrack> = {}): MediaPlayerTrack => ({ kind: 'captions', src, srclang: 'en', label: 'English', ...extra });

    beforeAll(() => {
        url = URL.createObjectURL(silentWav());
    });

    afterAll(() => {
        URL.revokeObjectURL(url);
        urls.forEach((item) => URL.revokeObjectURL(item));
    });

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MediaPlayer, TemplateHost, TwoWayHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(MediaPlayer);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        fixture.componentRef.setInput('muted', true);
        await fixture.whenStable();
    });

    afterEach(() => {
        media()?.pause();
        fixture.destroy();
    });

    describe('Rendering', () => {
        it('renders a video region with its controls', () => {
            expect(host.classList).toContain('p-mediaplayer');
            expect(host.classList).toContain('p-mediaplayer-video');
            expect(host.getAttribute('role')).toBe('region');
            expect(host.getAttribute('aria-label')).toBe('Video player');
            expect(host.getAttribute('tabindex')).toBe('-1');
            expect(host.getAttribute('aria-keyshortcuts')).toContain('Space');
            expect(media().tagName).toBe('VIDEO');
            expect(media().hasAttribute('controls')).toBe(false);
            expect(media().hasAttribute('playsinline')).toBe(true);
            expect(media().getAttribute('preload')).toBe('metadata');
            expect(button('play')!.getAttribute('aria-label')).toBe('Play');
            expect(button('mute')!.getAttribute('aria-label')).toBe('Unmute');
            expect(host.querySelector('.p-mediaplayer-time')!.textContent!.trim()).toBe('0:00 / 0:00');
            expect(host.querySelector('.p-mediaplayer-indicator')).not.toBeNull();
            expect(button('captions')).toBeNull();
            expect(button('chapters')).toBeNull();
            expect(button('download')).toBeNull();
        });

        it('renders the speed button with its value in its name', () => {
            const speed = button('speed')!;

            expect(speed.textContent!.trim()).toBe('1×');
            expect(speed.getAttribute('aria-label')).toBe('Playback speed 1×');
            expect(speed.getAttribute('aria-haspopup')).toBe('menu');
            expect(speed.getAttribute('aria-expanded')).toBe('false');
        });

        it('renders a compact audio bar', async () => {
            await set({ type: 'audio' });

            expect(media().tagName).toBe('AUDIO');
            expect(host.getAttribute('aria-label')).toBe('Audio player');
            expect(host.querySelector('.p-mediaplayer-stage')).toBeNull();
            expect(host.querySelectorAll('.p-mediaplayer-time').length).toBe(2);
            expect(host.querySelector('.p-mediaplayer-bar .p-mediaplayer-seek')).not.toBeNull();
            expect(button('fullscreen')).toBeNull();
            expect(button('pictureInPicture')).toBeNull();
        });

        it('renders sources, poster and attributes', async () => {
            await set({
                sources: [{ src: 'a.webm', type: 'video/webm' }, { src: 'b.mp4', type: 'video/mp4' }, { src: '' }],
                src: 'ignored.mp4',
                poster: 'poster.jpg',
                loop: true,
                autoplay: true,
                preload: 'none',
                crossOrigin: 'anonymous',
                playsInline: false
            });
            const sources = host.querySelectorAll('source');

            expect(sources.length).toBe(2);
            expect(sources[0].getAttribute('type')).toBe('video/webm');
            expect(sources[1].getAttribute('src')).toBe('b.mp4');
            expect(media().hasAttribute('src')).toBe(false);
            expect(media().getAttribute('poster')).toBe('poster.jpg');
            expect(media().hasAttribute('loop')).toBe(true);
            expect(media().hasAttribute('autoplay')).toBe(true);
            expect(media().hasAttribute('muted')).toBe(true);
            expect(media().getAttribute('preload')).toBe('none');
            expect(media().getAttribute('crossorigin')).toBe('anonymous');
            expect(media().hasAttribute('playsinline')).toBe(false);
            await set({ sources: [], autoplay: false });
            expect(media().getAttribute('src')).toBe('ignored.mp4');
            expect(media().hasAttribute('autoplay')).toBe(false);
        });

        it('renders the tracks for the browser', async () => {
            await set({ tracks: [track('en.vtt'), track('fr.vtt', { srclang: 'fr', label: 'Français', kind: 'subtitles' }), { kind: 'chapters', src: 'chapters.vtt' }] });
            const tracks = host.querySelectorAll('track');

            expect(tracks.length).toBe(3);
            expect(tracks[1].getAttribute('kind')).toBe('subtitles');
            expect(tracks[1].getAttribute('srclang')).toBe('fr');
            expect(tracks[1].getAttribute('label')).toBe('Français');
            expect(tracks[2].getAttribute('kind')).toBe('chapters');
            expect(button('captions')).not.toBeNull();
        });

        it('hides the optional controls', async () => {
            await set({ showVolume: false, showSpeed: false, showFullscreen: false, pictureInPicture: false });

            expect(volume()).toBeNull();
            expect(button('mute')).toBeNull();
            expect(button('speed')).toBeNull();
            expect(button('fullscreen')).toBeNull();
            expect(button('pictureInPicture')).toBeNull();
            await set({ playbackRates: [], showSpeed: true });
            expect(button('speed')).toBeNull();
            await set({ showControls: false });
            expect(host.querySelector('.p-mediaplayer-controls')).toBeNull();
        });

        it('shows the fullscreen button when the browser supports it', async () => {
            const supported = !!document.fullscreenEnabled;

            expect(!!button('fullscreen')).toBe(supported);
            if (supported) expect(button('fullscreen')!.getAttribute('aria-label')).toBe('Fullscreen');
        });

        it('offers a download link', async () => {
            await set({ src: 'clip.webm', download: true });
            const link = button('download') as HTMLAnchorElement;

            expect(link.tagName).toBe('A');
            expect(link.getAttribute('href')).toBe('clip.webm');
            expect(link.getAttribute('download')).toBe('');
            expect(link.getAttribute('aria-label')).toBe('Download');
            await set({ download: 'my-clip.webm' });
            expect(link.getAttribute('download')).toBe('my-clip.webm');
            await set({ download: false });
            expect(button('download')).toBeNull();
        });
    });

    describe('Playback', () => {
        it('reads the duration and exposes the seek slider', async () => {
            await loadMedia();
            const slider = seek();

            expect(component.duration()).toBeCloseTo(SECONDS, 0);
            expect(slider.getAttribute('role')).toBe('slider');
            expect(slider.getAttribute('aria-label')).toBe('Seek');
            expect(slider.getAttribute('aria-valuemin')).toBe('0');
            expect(slider.getAttribute('aria-valuemax')).toBe('20');
            expect(slider.getAttribute('aria-valuenow')).toBe('0');
            expect(slider.getAttribute('aria-valuetext')).toBe('0 seconds of 20 seconds');
            expect(slider.hasAttribute('aria-disabled')).toBe(false);
            expect(host.querySelector('.p-mediaplayer-time')!.textContent!.trim()).toBe('0:00 / 0:20');
        });

        it('disables the seek slider without a duration', () => {
            expect(seek().getAttribute('aria-disabled')).toBe('true');
            expect(seek().getAttribute('aria-valuetext')).toBe('Duration unknown');
        });

        it('seeks with the method, clamped to the duration', async () => {
            await loadMedia();
            component.seek(7.5);
            await fixture.whenStable();
            expect(media().currentTime).toBeCloseTo(7.5, 1);
            expect(seek().getAttribute('aria-valuenow')).toBe('8');
            expect(seek().getAttribute('aria-valuetext')).toBe('7 seconds of 20 seconds');
            component.seek(-3);
            expect(media().currentTime).toBe(0);
            component.seek(100);
            expect(component.currentTime()).toBeCloseTo(SECONDS, 0);
            component.skip(-5);
            expect(component.currentTime()).toBeCloseTo(SECONDS - 5, 0);
        });

        it('plays and pauses, with outputs and announcements', async () => {
            await loadMedia();
            const played = vi.fn();
            const paused = vi.fn();
            const times = vi.fn();

            component.onPlay.subscribe(played);
            component.onPause.subscribe(paused);
            component.onTimeUpdate.subscribe(times);
            button('play')!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
            button('play')!.click();
            await until(() => component.playing());
            await fixture.whenStable();
            expect(played).toHaveBeenCalled();
            expect(button('play')!.getAttribute('aria-label')).toBe('Pause');
            expect(host.classList).toContain('p-mediaplayer-playing');
            expect(live()).toBe('Playing');
            await until(() => times.mock.calls.length > 0);
            expect(times.mock.calls[0][0].duration).toBeCloseTo(SECONDS, 0);
            button('play')!.click();
            await until(() => !component.playing());
            await fixture.whenStable();
            expect(paused).toHaveBeenCalled();
            expect(live()).toBe('Paused');
            expect(button('play')!.getAttribute('aria-label')).toBe('Play');
        });

        it('emits ended and offers to replay', async () => {
            await loadMedia();
            const ended = vi.fn();

            component.onEnded.subscribe(ended);
            component.seek(SECONDS - 0.2);
            await component.play();
            await until(() => component.ended(), 4000);
            await fixture.whenStable();
            expect(ended).toHaveBeenCalled();
            expect(button('play')!.getAttribute('aria-label')).toBe('Replay');
            expect(live()).toBe('Ended');
        });

        it('reports errors', async () => {
            const errors = vi.fn();

            component.onError.subscribe(errors);
            await set({ src: 'data:video/mp4;base64,AAAA' });
            await until(() => !!component.error());
            await fixture.whenStable();
            expect(errors).toHaveBeenCalled();
            expect(errors.mock.calls[0][0].code).toBeGreaterThan(0);
            expect(host.querySelector('.p-mediaplayer-error')!.textContent!.trim()).toBe('The media cannot be played.');
            expect(live()).toBe('The media cannot be played.');
        });

        it('reports an error when no source can be played', async () => {
            const errors = vi.fn();

            component.onError.subscribe(errors);
            await set({ sources: [{ src: 'data:video/x-unknown;base64,AAAA', type: 'video/x-unknown' }] });
            await until(() => !!component.error());
            expect(errors.mock.calls[0][0].code).toBe(4);
        });

        it('reloads the media when the sources change', async () => {
            await set({ sources: [{ src: 'data:video/x-unknown;base64,AAAA', type: 'video/x-unknown' }] });
            await until(() => !!component.error());
            await set({ sources: [{ src: url, type: 'audio/wav' }] });
            await until(() => component.duration() > 0);
            expect(component.error()).toBeNull();
        });
    });

    describe('Volume and speed', () => {
        it('applies and emits the volume, the muted state and the speed', async () => {
            const volumes = vi.fn();
            const rates = vi.fn();

            component.onVolumeChange.subscribe(volumes);
            component.onRateChange.subscribe(rates);
            expect(media().muted).toBe(true);
            await set({ muted: false, volume: 0.4 });
            await until(() => volumes.mock.calls.length > 0);
            expect(media().muted).toBe(false);
            expect(media().volume).toBeCloseTo(0.4);
            expect(volume().getAttribute('aria-valuenow')).toBe('40');
            expect(volume().getAttribute('aria-valuetext')).toBe('40%');
            expect(button('mute')!.getAttribute('aria-label')).toBe('Mute');
            component.setPlaybackRate(1.5);
            await fixture.whenStable();
            await until(() => rates.mock.calls.length > 0);
            expect(media().playbackRate).toBe(1.5);
            expect(rates).toHaveBeenCalledWith({ playbackRate: 1.5 });
            expect(button('speed')!.textContent!.trim()).toBe('1.5×');
            component.setPlaybackRate(-1);
            expect(component.playbackRate()).toBe(1.5);
        });

        it('mutes, unmutes and restores the last volume', async () => {
            await set({ muted: false, volume: 0.6 });
            button('mute')!.click();
            await fixture.whenStable();
            expect(component.muted()).toBe(true);
            expect(volume().getAttribute('aria-valuetext')).toBe('Muted');
            expect(volume().getAttribute('aria-valuenow')).toBe('0');
            expect(live()).toBe('Muted');
            button('mute')!.click();
            await fixture.whenStable();
            expect(component.muted()).toBe(false);
            expect(live()).toBe('Sound on, volume 60%');
            component.setVolume(0);
            await fixture.whenStable();
            expect(button('mute')!.getAttribute('aria-label')).toBe('Unmute');
            component.toggleMute();
            expect(component.volume()).toBe(0.6);
        });

        it('follows the slider pattern on the volume slider', async () => {
            await set({ muted: false, volume: 0.5 });
            const slider = volume();

            expect(slider.getAttribute('role')).toBe('slider');
            expect(slider.getAttribute('aria-label')).toBe('Volume');
            expect(slider.getAttribute('tabindex')).toBe('0');
            await key(slider, 'ArrowRight');
            expect(component.volume()).toBe(0.55);
            await key(slider, 'ArrowDown');
            await key(slider, 'ArrowDown');
            expect(component.volume()).toBe(0.45);
            await key(slider, 'PageUp');
            expect(component.volume()).toBe(0.55);
            await key(slider, 'End');
            expect(component.volume()).toBe(1);
            await key(slider, 'Home');
            expect(component.volume()).toBe(0);
            expect(slider.getAttribute('aria-valuenow')).toBe('0');
            const event = await key(slider, 'ArrowUp');
            expect(event.defaultPrevented).toBe(true);
            expect(component.volume()).toBe(0.05);
        });

        it('unmutes when the volume slider moves up', async () => {
            await key(volume(), 'ArrowUp');
            expect(component.muted()).toBe(false);
            expect(component.volume()).toBe(0.05);
        });

        it('binds the volume, the muted state and the speed both ways', async () => {
            const twoWay = TestBed.createComponent(TwoWayHost);

            twoWay.componentInstance.src = url;
            await twoWay.whenStable();
            const player = twoWay.debugElement.children[0].componentInstance as MediaPlayer;
            const element = twoWay.nativeElement.querySelector('audio, video') as HTMLMediaElement;

            expect(element.volume).toBe(0.5);
            player.setVolume(0.8);
            player.toggleMute();
            player.setPlaybackRate(2);
            await twoWay.whenStable();
            expect(twoWay.componentInstance.volume).toBe(0.8);
            expect(twoWay.componentInstance.muted).toBe(true);
            expect(twoWay.componentInstance.rate).toBe(2);
            element.volume = 0.3;
            await until(() => twoWay.componentInstance.volume === 0.3);
            twoWay.destroy();
        });
    });

    describe('Keyboard', () => {
        it('moves the seek slider with the arrow, page and home keys', async () => {
            await loadMedia();
            const slider = seek();

            await key(slider, 'ArrowRight');
            expect(component.currentTime()).toBeCloseTo(5, 1);
            await key(slider, 'ArrowUp');
            expect(component.currentTime()).toBeCloseTo(10, 1);
            await key(slider, 'ArrowLeft');
            expect(component.currentTime()).toBeCloseTo(5, 1);
            await key(slider, 'PageUp');
            expect(component.currentTime()).toBeCloseTo(15, 1);
            await key(slider, 'PageDown');
            await key(slider, 'ArrowDown');
            expect(component.currentTime()).toBeCloseTo(0, 1);
            await key(slider, 'End');
            expect(component.currentTime()).toBeCloseTo(SECONDS, 0);
            await key(slider, 'Home');
            expect(component.currentTime()).toBe(0);
            expect(component.muted()).toBe(true);
        });

        it('uses the configured steps', async () => {
            await loadMedia();
            await set({ seekStep: 2, jumpStep: 4 });
            await key(seek(), 'ArrowRight');
            expect(component.currentTime()).toBeCloseTo(2, 1);
            await key(seek(), 'PageUp');
            expect(component.currentTime()).toBeCloseTo(6, 1);
        });

        it('handles the shortcuts anywhere in the player', async () => {
            await loadMedia();

            await key(host, 'l');
            expect(component.currentTime()).toBeCloseTo(10, 1);
            expect(live()).toBe('Position 10 seconds');
            await key(host, 'j');
            expect(component.currentTime()).toBeCloseTo(0, 1);
            await key(host, 'ArrowRight');
            expect(component.currentTime()).toBeCloseTo(5, 1);
            await key(host, '5');
            expect(component.currentTime()).toBeCloseTo(10, 1);
            await key(host, 'End');
            expect(component.currentTime()).toBeCloseTo(SECONDS, 0);
            await key(host, 'Home');
            expect(component.currentTime()).toBe(0);
            await key(host, 'm');
            expect(component.muted()).toBe(false);
            await key(host, 'ArrowDown');
            expect(component.volume()).toBe(0.95);
            expect(live()).toBe('95%');
            await key(host, 'M');
            expect(component.muted()).toBe(true);
            await key(host, 'k');
            await until(() => component.playing());
            await key(host, ' ');
            await until(() => !component.playing());
        });

        it('leaves the keys of buttons, menus and modifiers alone', async () => {
            await loadMedia();
            const space = await key(button('play')!, ' ');

            expect(space.defaultPrevented).toBe(false);
            const arrow = await key(button('speed')!, 'ArrowRight');

            expect(arrow.defaultPrevented).toBe(false);
            expect(component.currentTime()).toBe(0);
            const ctrl = await key(host, 'l', { ctrlKey: true });

            expect(ctrl.defaultPrevented).toBe(false);
            const other = await key(host, 'x');

            expect(other.defaultPrevented).toBe(false);
            await set({ keyboardShortcuts: false });
            await key(host, 'l');
            expect(component.currentTime()).toBe(0);
            expect(host.hasAttribute('aria-keyshortcuts')).toBe(false);
        });

        it('seeks backward with the right arrow in a right-to-left page', async () => {
            fixture.destroy();
            fixture = TestBed.createComponent(MediaPlayer);
            component = fixture.componentInstance;
            host = fixture.nativeElement;
            host.setAttribute('dir', 'rtl');
            fixture.componentRef.setInput('muted', true);
            await fixture.whenStable();
            await loadMedia();
            component.seek(10);
            await key(seek(), 'ArrowRight');
            expect(component.currentTime()).toBeCloseTo(5, 1);
            await key(seek(), 'ArrowLeft');
            expect(component.currentTime()).toBeCloseTo(10, 1);
        });
    });

    describe('Pointer', () => {
        it('seeks where the seek slider is pressed and shows a time tooltip', async () => {
            await loadMedia();
            await set({ chapters: CHAPTERS });
            const slider = seek();
            const rect = slider.getBoundingClientRect();
            const x = rect.left + rect.width * 0.5;

            slider.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: rect.left + rect.width * 0.3, pointerType: 'mouse' }));
            await fixture.whenStable();
            const tooltip = host.querySelector('.p-mediaplayer-tooltip')!;

            expect(tooltip.getAttribute('aria-hidden')).toBe('true');
            expect(tooltip.textContent).toContain('Middle');
            expect(tooltip.textContent).toContain('0:06');
            slider.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: x, button: 0, pointerId: 1, pointerType: 'mouse' }));
            await fixture.whenStable();
            expect(component.currentTime()).toBeCloseTo(10, 0);
            expect(document.activeElement).toBe(slider);
            expect(slider.hasAttribute('data-p-dragging')).toBe(true);
            slider.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: rect.left + rect.width * 0.75, pointerId: 1, pointerType: 'mouse' }));
            slider.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: rect.left + rect.width * 0.75, pointerId: 1, pointerType: 'mouse' }));
            await fixture.whenStable();
            expect(component.currentTime()).toBeCloseTo(15, 0);
            expect(slider.hasAttribute('data-p-dragging')).toBe(false);
            slider.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
            await fixture.whenStable();
            expect(host.querySelector('.p-mediaplayer-tooltip')).toBeNull();
        });

        it('sets the volume where the volume slider is pressed', async () => {
            /* The slider is hidden in narrow players, and no theme gives it its width in the tests. */
            host.style.width = '40rem';
            volume().style.width = '100px';
            const slider = volume();
            const rect = slider.getBoundingClientRect();

            slider.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: rect.left + rect.width * 0.7, button: 0, pointerId: 2, pointerType: 'mouse' }));
            slider.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 2, pointerType: 'mouse' }));
            await fixture.whenStable();
            expect(component.volume()).toBeCloseTo(0.7, 1);
            expect(component.muted()).toBe(false);
        });

        it('toggles playback with a click on the video', async () => {
            await loadMedia();
            (host.querySelector('.p-mediaplayer-stage') as HTMLElement).click();
            await until(() => component.playing());
            expect(document.activeElement).toBe(host);
            (host.querySelector('.p-mediaplayer-stage') as HTMLElement).click();
            await until(() => !component.playing());
        });
    });

    describe('Menus', () => {
        it('opens the speed menu with the checked item focused and selects a speed', async () => {
            const speed = button('speed')!;

            speed.click();
            await fixture.whenStable();
            await wait(0);
            const menu = host.querySelector('[role="menu"]') as HTMLElement;
            const items = Array.from(menu.querySelectorAll('[role="menuitemradio"]')) as HTMLElement[];

            expect(speed.getAttribute('aria-expanded')).toBe('true');
            expect(speed.getAttribute('aria-controls')).toBe(menu.id);
            expect(menu.getAttribute('aria-labelledby')).toBe(speed.id);
            expect(items.map((item) => item.textContent!.trim())).toEqual(['0.5×', '0.75×', 'Normal', '1.25×', '1.5×', '2×']);
            expect(items[2].getAttribute('aria-checked')).toBe('true');
            expect(document.activeElement).toBe(items[2]);
            await key(menu, 'ArrowDown');
            expect(document.activeElement).toBe(items[3]);
            await key(menu, 'Home');
            expect(document.activeElement).toBe(items[0]);
            await key(menu, 'ArrowUp');
            expect(document.activeElement).toBe(items[5]);
            await key(menu, 'ArrowUp');
            await key(menu, 'ArrowUp');
            await key(menu, 'Enter');
            expect(component.playbackRate()).toBe(1.25);
            expect(host.querySelector('[role="menu"]')).toBeNull();
            expect(document.activeElement).toBe(speed);
            expect(live()).toBe('Speed 1.25×');
        });

        it('opens with the arrow keys and closes with escape, tab and outside clicks', async () => {
            const speed = button('speed')!;

            await key(speed, 'ArrowUp');
            await wait(0);
            let items = host.querySelectorAll('[role="menuitemradio"]');
            expect(document.activeElement).toBe(items[items.length - 1]);
            await key(host.querySelector('[role="menu"]') as HTMLElement, 'Escape');
            expect(host.querySelector('[role="menu"]')).toBeNull();
            expect(document.activeElement).toBe(speed);
            await key(speed, 'ArrowDown');
            await wait(0);
            items = host.querySelectorAll('[role="menuitemradio"]');
            expect(document.activeElement).toBe(items[2]);
            await key(host.querySelector('[role="menu"]') as HTMLElement, '2');
            expect(document.activeElement).toBe(items[5]);
            await key(host.querySelector('[role="menu"]') as HTMLElement, 'Tab');
            expect(host.querySelector('[role="menu"]')).toBeNull();
            speed.click();
            await fixture.whenStable();
            document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
            await fixture.whenStable();
            expect(host.querySelector('[role="menu"]')).toBeNull();
            speed.click();
            await fixture.whenStable();
            speed.click();
            await fixture.whenStable();
            expect(host.querySelector('[role="menu"]')).toBeNull();
        });

        it('lists the chapters, marks them on the seek slider and jumps to them', async () => {
            await loadMedia();
            await set({ chapters: CHAPTERS });
            expect(host.querySelectorAll('.p-mediaplayer-chapter-marker').length).toBe(2);
            expect((host.querySelector('.p-mediaplayer-chapter-marker') as HTMLElement).style.insetInlineStart).toBe('25%');
            button('chapters')!.click();
            await fixture.whenStable();
            const items = Array.from(host.querySelectorAll('[role="menuitemradio"]')) as HTMLElement[];

            expect(items.map((item) => item.querySelector('.p-mediaplayer-menu-label')!.textContent + ' ' + item.querySelector('.p-mediaplayer-menu-detail')!.textContent)).toEqual(['Intro 0:00', 'Middle 0:05', 'Outro 0:12']);
            expect(items[0].getAttribute('aria-checked')).toBe('true');
            items[2].click();
            await fixture.whenStable();
            expect(component.currentTime()).toBeCloseTo(12, 1);
            expect(component.currentChapter()?.title).toBe('Outro');
            expect(live()).toBe('Chapter: Outro');
            expect(seek().getAttribute('aria-valuetext')).toBe('12 seconds of 20 seconds, Outro');
        });

        it('reads the chapters of a chapters track', async () => {
            const src = vtt('00:00:00.000 --> 00:00:08.000\nFirst part\n\n00:00:08.000 --> 00:00:20.000\nSecond <b>part</b>\n');

            urls.push(src);
            await set({ tracks: [{ kind: 'chapters', src }] });
            await loadMedia();
            await until(() => component.resolvedChapters().length === 2);
            await fixture.whenStable();
            expect(component.resolvedChapters().map((chapter) => chapter.title)).toEqual(['First part', 'Second part']);
            expect(button('chapters')).not.toBeNull();
        });
    });

    describe('Captions', () => {
        it('lists the captions with an off item and displays the chosen one', async () => {
            const en = vtt('00:00:00.000 --> 00:00:04.000\n<v Ann>Hello</v> world\n\n00:00:04.000 --> 00:00:08.000\nSecond line\n');
            const fr = vtt('00:00:00.000 --> 00:00:04.000\nBonjour\n');

            urls.push(en, fr);
            await set({ tracks: [track(en), track(fr, { srclang: 'fr', label: 'Français', kind: 'subtitles' })] });
            await loadMedia();
            button('captions')!.click();
            await fixture.whenStable();
            const items = Array.from(host.querySelectorAll('[role="menuitemradio"]')) as HTMLElement[];

            expect(items.map((item) => item.textContent!.trim())).toEqual(['Off', 'English', 'Français']);
            expect(items[0].getAttribute('aria-checked')).toBe('true');
            items[1].click();
            await fixture.whenStable();
            expect(component.captionTrack()).toBe(0);
            expect(live()).toBe('Captions: English');
            expect(button('captions')!.hasAttribute('data-p-active')).toBe(true);
            const tracks = host.querySelectorAll('track');

            expect(tracks[0].track.mode).toBe('hidden');
            expect(tracks[1].track.mode).toBe('disabled');
            await until(() => (tracks[0].track.cues?.length ?? 0) > 0);
            component.seek(1);
            await until(() => component.captionText() === 'Hello world');
            await fixture.whenStable();
            const text = host.querySelector('.p-mediaplayer-captions-text')!;

            expect(text.textContent).toBe('Hello world');
            expect(text.getAttribute('lang')).toBe('en');
            component.seek(5);
            await until(() => component.captionText() === 'Second line');
            component.setCaptions(null);
            await fixture.whenStable();
            expect(host.querySelector('.p-mediaplayer-captions')).toBeNull();
            expect(tracks[0].track.mode).toBe('disabled');
        });

        it('starts with the default track and toggles the captions with C', async () => {
            const en = vtt('00:00:00.000 --> 00:00:10.000\nCaption\n');

            urls.push(en);
            await set({ tracks: [track(en, { default: true }), track(en, { label: 'Second' })] });
            expect(component.captionTrack()).toBe(0);
            await key(host, 'c');
            expect(component.captionTrack()).toBeNull();
            expect(live()).toBe('Captions off');
            await key(host, 'c');
            expect(component.captionTrack()).toBe(0);
            component.setCaptions(1);
            await key(host, 'c');
            await key(host, 'c');
            expect(component.captionTrack()).toBe(1);
            component.setCaptions(5);
            expect(component.captionTrack()).toBe(1);
        });
    });

    describe('Auto-hide', () => {
        it('hides the controls of a playing video without activity and shows them on activity', async () => {
            await loadMedia();
            await set({ hideDelay: 60 });
            await component.play();
            await until(() => component.playing());
            await until(() => host.classList.contains('p-mediaplayer-controls-hidden'));
            expect(host.hasAttribute('data-p-idle')).toBe(true);
            host.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' }));
            await fixture.whenStable();
            expect(host.classList).not.toContain('p-mediaplayer-controls-hidden');
            await until(() => host.classList.contains('p-mediaplayer-controls-hidden'));
            await key(host, 'x');
            expect(host.classList).not.toContain('p-mediaplayer-controls-hidden');
            component.pause();
            await until(() => !component.playing());
            await wait(120);
            await fixture.whenStable();
            expect(host.classList).not.toContain('p-mediaplayer-controls-hidden');
        });

        it('keeps the controls of audio players and with autoHide off', async () => {
            await set({ type: 'audio', hideDelay: 30 });
            await loadMedia();
            /* Browsers only play audio elements after a user gesture, even muted: the playing state is set directly. */
            component.playing.set(true);
            await wait(100);
            await fixture.whenStable();
            expect(component.controlsVisible()).toBe(true);
            component.playing.set(false);
            await set({ type: 'video', autoHide: false });
            await until(() => component.duration() > 0);
            await component.play();
            await wait(100);
            expect(component.controlsVisible()).toBe(true);
        });
    });

    describe('Templates and texts', () => {
        it('replaces the controls and adds buttons with templates', async () => {
            const templated = TestBed.createComponent(TemplateHost);

            templated.componentInstance.src = url;
            await templated.whenStable();
            const element = templated.nativeElement as HTMLElement;

            expect(element.querySelector('.custom-start')!.textContent!.trim()).toBe('Start 1');
            expect(element.querySelector('.custom-end')).not.toBeNull();
            templated.componentInstance.custom.set(true);
            await templated.whenStable();
            expect(element.querySelector('.p-mediaplayer-bar')).toBeNull();
            await until(() => element.querySelector('.custom-time')!.textContent!.startsWith('0|20'));
            expect(element.querySelector('.custom-time')!.textContent).toBe('0|20|true');
            (element.querySelector('.custom-play') as HTMLElement).click();
            await until(() => element.querySelector('.custom-play')!.textContent!.trim() === 'Stop');
            (element.querySelector('.custom-play') as HTMLElement).click();
            await until(() => element.querySelector('.custom-play')!.textContent!.trim() === 'Go');
            templated.destroy();
        });

        it('merges the labels with the translation', async () => {
            const config = TestBed.inject(Exhaustive);
            const previous = config.translation;

            config.setTranslation({ ...previous, mediaPlayer: { play: 'Lire', videoPlayer: 'Lecteur vidéo' } } as any);
            try {
                await set({ labels: { seek: 'Position', playbackSpeed: 'Vitesse {0}' } });
                expect(button('play')!.getAttribute('aria-label')).toBe('Lire');
                expect(button('play')!.getAttribute('title')).toBe('Lire');
                expect(host.getAttribute('aria-label')).toBe('Lecteur vidéo');
                expect(seek().getAttribute('aria-label')).toBe('Position');
                expect(button('speed')!.getAttribute('aria-label')).toBe('Vitesse 1×');
            } finally {
                config.setTranslation(previous);
            }
        });

        it('updates the texts when the mediaPlayer section of the translation changes', async () => {
            const config = TestBed.inject(Exhaustive);
            const previous = config.translation;

            try {
                await loadMedia();
                expect(button('play')!.getAttribute('aria-label')).toBe('Play');
                // French: 0 is singular
                config.locale.set('fr');
                config.setTranslation({ mediaPlayer: { play: 'Lire', seek: 'Position', seconds: '{count, plural, one {# seconde} other {# secondes}}', timeOf: '{0} sur {1}' } });
                await fixture.whenStable();
                expect(button('play')!.getAttribute('aria-label')).toBe('Lire');
                expect(seek().getAttribute('aria-label')).toBe('Position');
                expect(seek().getAttribute('aria-valuetext')).toBe('0 seconde sur 20 secondes');
                await set({ labels: { play: 'Jouer' } });
                expect(button('play')!.getAttribute('aria-label')).toBe('Jouer');
                expect(seek().getAttribute('aria-label')).toBe('Position');
            } finally {
                config.setTranslation(previous);
            }
        });

        it('reads hours, minutes and seconds with ICU plurals, and the texts written before them', () => {
            const labels = { ...component.mergedLabels() };

            expect(spokenTime(1, labels, 'en')).toBe('1 second');
            expect(spokenTime(2, labels, 'en')).toBe('2 seconds');
            expect(spokenTime(3661, labels, 'en')).toBe('1 hour 1 minute 1 second');
            expect(spokenTime(7322, labels, 'en')).toBe('2 hours 2 minutes 2 seconds');
            const polish = { ...labels, minutes: '{count, plural, one {# minuta} few {# minuty} many {# minut} other {# minuty}}' };
            expect(spokenTime(60, polish, 'pl')).toBe('1 minuta');
            expect(spokenTime(180, polish, 'pl')).toBe('3 minuty');
            expect(spokenTime(300, polish, 'pl')).toBe('5 minut');
            // a text without plural keeps the one and several keys
            expect(spokenTime(1, { ...labels, second: '{0} seconde', seconds: '{0} secondes' }, 'fr')).toBe('1 seconde');
            expect(spokenTime(2, { ...labels, second: '{0} seconde', seconds: '{0} secondes' }, 'fr')).toBe('2 secondes');
        });

        it('takes the message of the error event from the labels', async () => {
            const errors = vi.fn();

            component.onError.subscribe(errors);
            expect(component.labelOf('noSource')).toBe('No source could be played.');
            await set({ labels: { noSource: 'Aucune source lisible.' } });
            component.onSourceError(new Event('error'), true);
            expect(errors.mock.calls[0][0].message).toBe('Aucune source lisible.');
        });

        it('takes its name from ariaLabel or ariaLabelledBy', async () => {
            await set({ ariaLabel: 'Product tour' });
            expect(host.getAttribute('aria-label')).toBe('Product tour');
            await set({ ariaLabelledBy: 'title-id' });
            expect(host.getAttribute('aria-labelledby')).toBe('title-id');
            expect(host.hasAttribute('aria-label')).toBe(false);
        });
    });

    describe('Pass through and unstyled', () => {
        it('passes attributes to the elements', async () => {
            await set({ chapters: CHAPTERS, pt: { root: { 'data-test': 'root' }, media: { 'data-test': 'media' }, button: { 'data-test': 'button' }, seek: { 'data-test': 'seek' }, controls: { 'data-test': 'controls' } } });
            await loadMedia();
            expect(host.getAttribute('data-test')).toBe('root');
            expect(media().getAttribute('data-test')).toBe('media');
            expect(seek().getAttribute('data-test')).toBe('seek');
            expect(host.querySelector('.p-mediaplayer-controls')!.getAttribute('data-test')).toBe('controls');
            expect(host.querySelectorAll('button[data-test="button"]').length).toBeGreaterThanOrEqual(4);
        });

        it('has no classes when unstyled and keeps its semantics', async () => {
            await set({ unstyled: true });
            expect(host.classList).not.toContain('p-mediaplayer');
            expect(host.querySelector('[class*="p-mediaplayer"]')).toBeNull();
            expect(host.getAttribute('role')).toBe('region');
            expect(host.querySelector('[role="slider"]')).not.toBeNull();
            expect(host.querySelector('.p-hidden-accessible[aria-live="polite"]')).not.toBeNull();
        });
    });
});

describe('MediaPlayer - locale (i18n)', () => {
    async function focusedAfterTyping(locale: string, filterIgnoreAccents: boolean, labels: string[], typed: string) {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideExhaustive({ locale, filterIgnoreAccents })] });
        const fixture = TestBed.createComponent(MediaPlayer);
        await fixture.whenStable();
        const menu = document.createElement('ul');
        labels.forEach((label) => {
            const item = document.createElement('li');
            item.setAttribute('role', 'menuitemradio');
            item.tabIndex = -1;
            item.textContent = label;
            menu.appendChild(item);
        });
        document.body.appendChild(menu);
        (menu.firstElementChild as HTMLElement).focus();
        const event = new KeyboardEvent('keydown', { key: typed, cancelable: true });
        Object.defineProperty(event, 'currentTarget', { value: menu });
        fixture.componentInstance.onMenuKeydown(event, 'speed');
        const text = (document.activeElement as HTMLElement).textContent;
        menu.remove();
        fixture.destroy();
        return text;
    }

    it('moves to the next item starting with the typed letter, with the case rules of the locale', async () => {
        expect(await focusedAfterTyping('fr', false, ['Normal', 'Écran', 'eau'], 'e')).toBe('eau');
        expect(await focusedAfterTyping('fr', true, ['Normal', 'Écran', 'eau'], 'e')).toBe('Écran');
        expect(await focusedAfterTyping('tr', false, ['Normal', 'Irmak', 'ılık'], 'ı')).toBe('Irmak');
    });
});
