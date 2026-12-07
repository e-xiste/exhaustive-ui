import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { MediaPlayerModule, MediaPlayerSource, MediaPlayerTimeUpdateEvent } from '@exhaustive-ui/core/mediaplayer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'api-doc',
    standalone: true,
    imports: [MediaPlayerModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The player emits <i>onPlay</i>, <i>onPause</i>, <i>onTimeUpdate</i>, <i>onEnded</i>, <i>onVolumeChange</i>, <i>onRateChange</i> and <i>onError</i>. <i>volume</i>, <i>muted</i> and <i>playbackRate</i> are two-way bindable, and its
                state is readable as signals: <i>playing()</i>, <i>currentTime()</i>, <i>duration()</i>, <i>currentChapter()</i>... The methods <i>play()</i>, <i>pause()</i>, <i>togglePlay()</i>, <i>seek(time)</i>, <i>skip(seconds)</i>,
                <i>setVolume(volume)</i>, <i>setCaptions(index)</i>, <i>toggleFullscreen()</i> and <i>togglePictureInPicture()</i> control it from the outside, and <i>media</i> gives the native element.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-media-player
                #player
                [sources]="sources"
                [(volume)]="volume"
                [(playbackRate)]="rate"
                (onPlay)="log('play')"
                (onPause)="log('pause')"
                (onEnded)="log('ended')"
                (onTimeUpdate)="onTime($event)"
                ariaLabel="Controlled clip"
                class="w-full max-w-2xl mx-auto"
            />
            <div class="flex flex-wrap items-center justify-center gap-2">
                <p-button label="Play" icon="pi pi-play" size="small" (onClick)="player.play()" />
                <p-button label="Pause" icon="pi pi-pause" size="small" severity="secondary" (onClick)="player.pause()" />
                <p-button label="Go to 0:08" size="small" severity="secondary" (onClick)="player.seek(8)" />
                <p-button label="Double speed" size="small" severity="secondary" (onClick)="rate.set(2)" />
                <p-button label="Half volume" size="small" severity="secondary" (onClick)="volume.set(0.5)" />
            </div>
            <p class="text-center text-sm text-muted-color m-0">Position {{ time() }} s, volume {{ volume() }}, speed {{ rate() }}×, last event: {{ last() || 'none' }}</p>
        </div>
        <app-code></app-code>
    `
})
export class ApiDoc {
    sources: MediaPlayerSource[] = [
        { src: '/demo/media/sample.webm', type: 'video/webm' },
        { src: '/demo/media/sample.mp4', type: 'video/mp4' }
    ];

    volume = signal(1);

    rate = signal(1);

    time = signal(0);

    last = signal('');

    log(event: string) {
        this.last.set(event);
    }

    onTime(event: MediaPlayerTimeUpdateEvent) {
        this.time.set(Math.floor(event.currentTime));
    }
}
