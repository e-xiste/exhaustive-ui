import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    afterRenderEffect,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    DestroyRef,
    effect,
    ElementRef,
    inject,
    input,
    linkedSignal,
    model,
    NgModule,
    numberAttribute,
    output,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { injectLabels, injectLocale, injectTextMatcher } from '@exhaustive-ui/core/config';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { SpinnerIcon } from '@exhaustive-ui/core/icons';
import type {
    MediaPlayerApi,
    MediaPlayerCaptionTrack,
    MediaPlayerChapter,
    MediaPlayerControlsTemplateContext,
    MediaPlayerErrorEvent,
    MediaPlayerLabels,
    MediaPlayerPassThrough,
    MediaPlayerPreload,
    MediaPlayerRateChangeEvent,
    MediaPlayerSource,
    MediaPlayerState,
    MediaPlayerTimeUpdateEvent,
    MediaPlayerTrack,
    MediaPlayerType,
    MediaPlayerVolumeChangeEvent
} from '@exhaustive-ui/core/types/mediaplayer';
import { uuid } from '@exhaustive-ui/utils';
import { MediaPlayerStyle } from './style/mediaplayerstyle';
import { bufferedEnd, chapterAt, clamp, cueToText, formatClock, formatText, isTime, normalizeChapters, spokenTime } from './mediaplayer.utils';

/**
 * Default texts of MediaPlayer.
 * @group Constants
 */
export const MEDIAPLAYER_DEFAULT_LABELS: MediaPlayerLabels = {
    videoPlayer: 'Video player',
    audioPlayer: 'Audio player',
    play: 'Play',
    pause: 'Pause',
    replay: 'Replay',
    mute: 'Mute',
    unmute: 'Unmute',
    volume: 'Volume',
    volumeValue: '{0}%',
    muted: 'Muted',
    unmuted: 'Sound on, volume {0}%',
    seek: 'Seek',
    timeOf: '{0} of {1}',
    unknownDuration: 'Duration unknown',
    hours: '{count, plural, one {# hour} other {# hours}}',
    minutes: '{count, plural, one {# minute} other {# minutes}}',
    seconds: '{count, plural, one {# second} other {# seconds}}',
    playbackSpeed: 'Playback speed {0}',
    normalSpeed: 'Normal',
    speedChanged: 'Speed {0}',
    captions: 'Captions',
    captionsOff: 'Off',
    captionsOn: 'Captions: {0}',
    captionsTurnedOff: 'Captions off',
    chapters: 'Chapters',
    chapterChanged: 'Chapter: {0}',
    pictureInPicture: 'Picture-in-Picture',
    exitPictureInPicture: 'Exit Picture-in-Picture',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit fullscreen',
    download: 'Download',
    playing: 'Playing',
    paused: 'Paused',
    ended: 'Ended',
    seeked: 'Position {0}',
    error: 'The media cannot be played.',
    noSource: 'No source could be played.'
};

/** Paths of the icons, in a 24 × 24 box. `fill` paths are filled, the others are stroked. */
const ICONS: Record<string, { stroke?: string; fill?: string }> = {
    play: { fill: 'M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z' },
    pause: { fill: 'M7 5h3a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM14 5h3a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z' },
    replay: { stroke: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5' },
    volumeHigh: { fill: 'M3 9.5v5a1 1 0 0 0 1 1h3l4.3 3.6a1 1 0 0 0 1.7-.8V5.7a1 1 0 0 0-1.7-.8L7 8.5H4a1 1 0 0 0-1 1z', stroke: 'M16 8.5a5 5 0 0 1 0 7M18.8 5.7a9 9 0 0 1 0 12.6' },
    volumeLow: { fill: 'M3 9.5v5a1 1 0 0 0 1 1h3l4.3 3.6a1 1 0 0 0 1.7-.8V5.7a1 1 0 0 0-1.7-.8L7 8.5H4a1 1 0 0 0-1 1z', stroke: 'M16 8.5a5 5 0 0 1 0 7' },
    muted: { fill: 'M3 9.5v5a1 1 0 0 0 1 1h3l4.3 3.6a1 1 0 0 0 1.7-.8V5.7a1 1 0 0 0-1.7-.8L7 8.5H4a1 1 0 0 0-1 1z', stroke: 'M16 9.5l5 5M21 9.5l-5 5' },
    captions: { stroke: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM10.5 10.2a2.2 2.2 0 1 0 0 3.6M17 10.2a2.2 2.2 0 1 0 0 3.6' },
    chapters: { stroke: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01' },
    speed: { stroke: 'M12 14l4.5-4.5M4.2 18a9 9 0 1 1 15.6 0' },
    pictureInPicture: { stroke: 'M21 11V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h5', fill: 'M14 13h7a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1z' },
    fullscreen: { stroke: 'M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4' },
    exitFullscreen: { stroke: 'M9 4v4a1 1 0 0 1-1 1H4M20 9h-4a1 1 0 0 1-1-1V4M15 20v-4a1 1 0 0 1 1-1h4M4 15h4a1 1 0 0 1 1 1v4' },
    download: { stroke: 'M12 4v11M7 10l5 5 5-5M5 20h14' },
    check: { stroke: 'M5 12.5l4.5 4.5L19 7.5' }
};

type MenuKind = 'speed' | 'captions' | 'chapters';

interface MenuItem {
    key: string;
    label: string;
    detail?: string;
    checked: boolean;
    select: () => void;
}

type Slider = 'seek' | 'volume';

const MEDIA_EVENTS = [
    'play',
    'pause',
    'playing',
    'waiting',
    'canplay',
    'timeupdate',
    'durationchange',
    'loadedmetadata',
    'loadeddata',
    'progress',
    'volumechange',
    'ratechange',
    'ended',
    'error',
    'seeking',
    'seeked',
    'emptied',
    'enterpictureinpicture',
    'leavepictureinpicture'
] as const;

/**
 * MediaPlayer plays a video or an audio file with accessible custom controls: seek slider with buffered range and chapters, volume, speed, captions rendered by the component, Picture-in-Picture, fullscreen and keyboard shortcuts.
 * @group Components
 */
@Component({
    selector: 'p-media-player, p-mediaplayer',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule, SpinnerIcon],
    template: `
        <ng-template #mediaChildren>
            @for (source of sourceList(); track $index) {
                <source [attr.src]="source.src" [attr.type]="source.type || null" [attr.media]="source.media || null" (error)="onSourceError($event, $last)" />
            }
            @for (track of tracks() ?? []; track $index) {
                <track [attr.kind]="track.kind" [attr.src]="track.src" [attr.srclang]="track.srclang || null" [attr.label]="track.label || null" [attr.data-p-index]="$index" (load)="onTrackLoad($index)" (cuechange)="updateCaption()" />
            }
        </ng-template>

        <ng-template #icon let-name>
            @let paths = icons[name];
            <svg [class]="cx('icon')" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                @if (paths.fill) {
                    <path [attr.d]="paths.fill" fill="currentColor" />
                }
                @if (paths.stroke) {
                    <path [attr.d]="paths.stroke" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                }
            </svg>
        </ng-template>

        <ng-template #seekSlider>
            <div
                [class]="cx('seek')"
                role="slider"
                [attr.tabindex]="0"
                [attr.aria-label]="labelOf('seek')"
                aria-valuemin="0"
                [attr.aria-valuemax]="seekable() ? round(duration()) : 0"
                [attr.aria-valuenow]="round(currentTime())"
                [attr.aria-valuetext]="seekValueText()"
                [attr.aria-disabled]="seekable() ? null : 'true'"
                [attr.data-p-dragging]="dragging() === 'seek' ? '' : null"
                (keydown)="onSeekKeydown($event)"
                (pointerdown)="onSliderPointerDown($event, 'seek')"
                (pointermove)="onSliderPointerMove($event, 'seek')"
                (pointerup)="onSliderPointerUp($event)"
                (pointercancel)="onSliderPointerUp($event)"
                (pointerleave)="hoverFraction.set(null)"
                [pBind]="ptm('seek')"
            >
                <div [class]="cx('sliderTrack')" [pBind]="ptm('sliderTrack')">
                    <div [class]="cx('buffered')" [style.width.%]="bufferedPercent()" [pBind]="ptm('buffered')"></div>
                    <div [class]="cx('sliderRange')" [style.width.%]="timePercent()" [pBind]="ptm('sliderRange')"></div>
                    @for (marker of chapterMarkers(); track marker.start) {
                        <div [class]="cx('chapterMarker')" [style.inset-inline-start.%]="marker.percent" [pBind]="ptm('chapterMarker')"></div>
                    }
                </div>
                <div [class]="cx('sliderThumb')" [style.inset-inline-start.%]="timePercent()" [pBind]="ptm('sliderThumb')"></div>
                @if (tooltip(); as tip) {
                    <div [class]="cx('tooltip')" [style.inset-inline-start.%]="tip.percent" aria-hidden="true" [pBind]="ptm('tooltip')">
                        @if (tip.chapter) {
                            <span [class]="cx('tooltipChapter')">{{ tip.chapter }}</span>
                        }
                        <span>{{ tip.time }}</span>
                    </div>
                }
            </div>
        </ng-template>

        <ng-template #menuList let-kind>
            @if (openMenu() === kind) {
                <ul [id]="id + '_' + kind + '_menu'" [class]="cx('menu')" role="menu" [attr.aria-labelledby]="id + '_' + kind + '_button'" (keydown)="onMenuKeydown($event, kind)" [pBind]="ptm('menu')">
                    @for (item of menuItems(); track item.key) {
                        <li [class]="cx('menuItem', { checked: item.checked })" role="menuitemradio" tabindex="-1" [attr.aria-checked]="item.checked" (click)="selectItem(item, kind)" [pBind]="ptm('menuItem', { context: { checked: item.checked } })">
                            <span [class]="cx('menuCheck')">
                                @if (item.checked) {
                                    <ng-container *ngTemplateOutlet="icon; context: { $implicit: 'check' }" />
                                }
                            </span>
                            <span [class]="cx('menuLabel')">{{ item.label }}</span>
                            @if (item.detail) {
                                <span [class]="cx('menuDetail')">{{ item.detail }}</span>
                            }
                        </li>
                    }
                </ul>
            }
        </ng-template>

        <ng-template #menuButton let-kind let-iconName="iconName" let-text="text" let-name="name">
            <button
                type="button"
                [id]="id + '_' + kind + '_button'"
                [class]="cx('button', { action: kind })"
                aria-haspopup="menu"
                [attr.aria-expanded]="openMenu() === kind"
                [attr.aria-controls]="openMenu() === kind ? id + '_' + kind + '_menu' : null"
                [attr.aria-label]="name"
                [attr.title]="name"
                [attr.data-p-active]="kind === 'captions' && captionTrack() !== null ? '' : null"
                (click)="toggleMenu(kind)"
                (keydown)="onMenuButtonKeydown($event, kind)"
                [pBind]="ptm('button', { context: { action: kind } })"
            >
                @if (text) {
                    <span [class]="cx('buttonText')">{{ text }}</span>
                } @else {
                    <ng-container *ngTemplateOutlet="icon; context: { $implicit: iconName }" />
                }
            </button>
            <ng-container *ngTemplateOutlet="menuList; context: { $implicit: kind }" />
        </ng-template>

        @if (type() === 'video') {
            <div [class]="cx('stage')" (click)="onStageClick()" (dblclick)="onStageDblClick()" [pBind]="ptm('stage')">
                <video
                    #media
                    [class]="cx('media')"
                    [attr.src]="directSrc()"
                    [attr.poster]="poster() || null"
                    [attr.preload]="preload()"
                    [attr.crossorigin]="crossOrigin() ?? null"
                    [attr.autoplay]="autoplay() ? '' : null"
                    [attr.loop]="loop() ? '' : null"
                    [attr.muted]="muted() ? '' : null"
                    [attr.playsinline]="playsInline() ? '' : null"
                    [attr.disablepictureinpicture]="pictureInPicture() ? null : ''"
                    [pBind]="ptm('media')"
                >
                    <ng-container *ngTemplateOutlet="mediaChildren" />
                </video>
                @if (error()) {
                    <div [class]="cx('error')" [pBind]="ptm('error')">{{ labelOf('error') }}</div>
                } @else if (waiting() && playing()) {
                    <div [class]="cx('loading')" aria-hidden="true" [pBind]="ptm('loading')">
                        <svg data-p-icon="spinner" [spin]="true" />
                    </div>
                } @else if (!playing()) {
                    <div [class]="cx('indicator')" aria-hidden="true" [pBind]="ptm('indicator')">
                        <ng-container *ngTemplateOutlet="icon; context: { $implicit: ended() ? 'replay' : 'play' }" />
                    </div>
                }
                @if (captionText()) {
                    <div [class]="cx('captions')" [pBind]="ptm('captions')">
                        <span [class]="cx('captionsText')" [attr.lang]="captionLang()" [pBind]="ptm('captionsText')">{{ captionText() }}</span>
                    </div>
                }
            </div>
        } @else {
            <audio
                #media
                [class]="cx('media')"
                [attr.src]="directSrc()"
                [attr.preload]="preload()"
                [attr.crossorigin]="crossOrigin() ?? null"
                [attr.autoplay]="autoplay() ? '' : null"
                [attr.loop]="loop() ? '' : null"
                [attr.muted]="muted() ? '' : null"
                [pBind]="ptm('media')"
            >
                <ng-container *ngTemplateOutlet="mediaChildren" />
            </audio>
            @if (captionText()) {
                <div [class]="cx('captions')" [pBind]="ptm('captions')">
                    <span [class]="cx('captionsText')" [attr.lang]="captionLang()" [pBind]="ptm('captionsText')">{{ captionText() }}</span>
                </div>
            }
            @if (error()) {
                <div [class]="cx('error')" [pBind]="ptm('error')">{{ labelOf('error') }}</div>
            }
        }

        @if (showControls()) {
            <div
                #controls
                [class]="cx('controls')"
                (pointerenter)="onControlsPointer($event, true)"
                (pointerleave)="onControlsPointer($event, false)"
                (focusin)="onControlsFocusIn($event)"
                (focusout)="onControlsFocusOut($event)"
                [pBind]="ptm('controls')"
            >
                @if (controlsTemplate()) {
                    <ng-container *ngTemplateOutlet="controlsTemplate()!; context: templateContext()" />
                } @else {
                    @if (type() === 'video') {
                        <ng-container *ngTemplateOutlet="seekSlider" />
                    }
                    <div [class]="cx('bar')" [pBind]="ptm('bar')">
                        <button type="button" [class]="cx('button', { action: 'play' })" [attr.aria-label]="playLabel()" [attr.title]="playLabel()" (click)="togglePlay()" [pBind]="ptm('button', { context: { action: 'play' } })">
                            <ng-container *ngTemplateOutlet="icon; context: { $implicit: playing() ? 'pause' : ended() ? 'replay' : 'play' }" />
                        </button>
                        @if (type() === 'audio') {
                            <span [class]="cx('time')" [pBind]="ptm('time')">{{ clock(currentTime()) }}</span>
                            <ng-container *ngTemplateOutlet="seekSlider" />
                            <span [class]="cx('time')" [pBind]="ptm('time')">{{ clock(duration()) }}</span>
                        }
                        @if (showVolume()) {
                            <div [class]="cx('volume')" [pBind]="ptm('volume')">
                                <button type="button" [class]="cx('button', { action: 'mute' })" [attr.aria-label]="muteLabel()" [attr.title]="muteLabel()" (click)="toggleMute()" [pBind]="ptm('button', { context: { action: 'mute' } })">
                                    <ng-container *ngTemplateOutlet="icon; context: { $implicit: volumeIcon() }" />
                                </button>
                                <div
                                    [class]="cx('volumeSlider')"
                                    role="slider"
                                    tabindex="0"
                                    [attr.aria-label]="labelOf('volume')"
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                    [attr.aria-valuenow]="volumePercent()"
                                    [attr.aria-valuetext]="volumeValueText()"
                                    [attr.data-p-dragging]="dragging() === 'volume' ? '' : null"
                                    (keydown)="onVolumeKeydown($event)"
                                    (pointerdown)="onSliderPointerDown($event, 'volume')"
                                    (pointermove)="onSliderPointerMove($event, 'volume')"
                                    (pointerup)="onSliderPointerUp($event)"
                                    (pointercancel)="onSliderPointerUp($event)"
                                    [pBind]="ptm('volumeSlider')"
                                >
                                    <div [class]="cx('sliderTrack')" [pBind]="ptm('sliderTrack')">
                                        <div [class]="cx('sliderRange')" [style.width.%]="volumePercent()" [pBind]="ptm('sliderRange')"></div>
                                    </div>
                                    <div [class]="cx('sliderThumb')" [style.inset-inline-start.%]="volumePercent()" [pBind]="ptm('sliderThumb')"></div>
                                </div>
                            </div>
                        }
                        @if (type() === 'video') {
                            <span [class]="cx('time')" [pBind]="ptm('time')">{{ clock(currentTime()) }} / {{ clock(duration()) }}</span>
                        }
                        @if (startTemplate()) {
                            <ng-container *ngTemplateOutlet="startTemplate()!; context: templateContext()" />
                        }
                        <span [class]="cx('spacer')"></span>
                        @if (endTemplate()) {
                            <ng-container *ngTemplateOutlet="endTemplate()!; context: templateContext()" />
                        }
                        @if (showChapters() && resolvedChapters().length) {
                            <ng-container *ngTemplateOutlet="menuButton; context: { $implicit: 'chapters', iconName: 'chapters', name: labelOf('chapters') }" />
                        }
                        @if (showCaptions() && captionTracks().length) {
                            <ng-container *ngTemplateOutlet="menuButton; context: { $implicit: 'captions', iconName: 'captions', name: labelOf('captions') }" />
                        }
                        @if (showSpeed() && rates().length) {
                            <ng-container *ngTemplateOutlet="menuButton; context: { $implicit: 'speed', text: rateText(playbackRate()), name: speedLabel() }" />
                        }
                        @if (pipAvailable()) {
                            <button
                                type="button"
                                [class]="cx('button', { action: 'pictureInPicture' })"
                                [attr.aria-label]="pipLabel()"
                                [attr.title]="pipLabel()"
                                [attr.aria-pressed]="pip()"
                                (click)="togglePictureInPicture()"
                                [pBind]="ptm('button', { context: { action: 'pictureInPicture' } })"
                            >
                                <ng-container *ngTemplateOutlet="icon; context: { $implicit: 'pictureInPicture' }" />
                            </button>
                        }
                        @if (downloadUrl()) {
                            <a
                                [class]="cx('button', { action: 'download' })"
                                [attr.href]="downloadUrl()"
                                [attr.download]="downloadName()"
                                [attr.aria-label]="labelOf('download')"
                                [attr.title]="labelOf('download')"
                                [pBind]="ptm('button', { context: { action: 'download' } })"
                            >
                                <ng-container *ngTemplateOutlet="icon; context: { $implicit: 'download' }" />
                            </a>
                        }
                        @if (fullscreenAvailable()) {
                            <button
                                type="button"
                                [class]="cx('button', { action: 'fullscreen' })"
                                [attr.aria-label]="fullscreenLabel()"
                                [attr.title]="fullscreenLabel()"
                                (click)="toggleFullscreen()"
                                [pBind]="ptm('button', { context: { action: 'fullscreen' } })"
                            >
                                <ng-container *ngTemplateOutlet="icon; context: { $implicit: fullscreen() ? 'exitFullscreen' : 'fullscreen' }" />
                            </button>
                        }
                    </div>
                }
            </div>
        }
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>
    `,
    providers: [MediaPlayerStyle, { provide: PARENT_INSTANCE, useExisting: MediaPlayer }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        role: 'region',
        tabindex: '-1',
        '[attr.aria-label]': 'ariaLabelledBy() ? null : regionLabel()',
        '[attr.aria-labelledby]': 'ariaLabelledBy() || null',
        '[attr.aria-keyshortcuts]': "keyboardShortcuts() ? 'Space K J L M C F Home End ArrowLeft ArrowRight ArrowUp ArrowDown' : null",
        '[attr.data-p]': 'dataP()',
        '[attr.data-p-idle]': "controlsVisible() ? null : ''",
        '[style.--p-mediaplayer-controls-offset]': "controlsVisible() && showControls() ? controlsHeight() + 'px' : '0px'",
        '(keydown)': 'onHostKeydown($event)',
        '(pointermove)': 'onActivity($event)',
        '(pointerdown)': 'onHostPointerDown($event)',
        '(pointerleave)': 'onHostPointerLeave($event)',
        '(focusin)': 'onActivity($event)'
    },
    hostDirectives: [Bind]
})
export class MediaPlayer extends BaseComponent<MediaPlayerPassThrough> implements MediaPlayerApi {
    componentName = 'MediaPlayer';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(MediaPlayerStyle);

    /** Locale of the plurals and numbers: the `locale` of `provideExhaustive`, then the `LOCALE_ID` of the application. */
    private readonly localeSignal = injectLocale();

    /** Matcher of the typeahead of the menus, for the locale of the application. */
    private readonly textMatcher = injectTextMatcher();

    private get locale(): string {
        return this.localeSignal();
    }

    readonly icons = ICONS;

    readonly id = uuid('pn_id_');

    /******************** Inputs ********************/

    /**
     * Kind of media: a video with its controls over it, or a compact audio bar.
     * @defaultValue 'video'
     * @group Props
     */
    readonly type = input<MediaPlayerType>('video');
    /**
     * URL of the media, when there is a single source.
     * @group Props
     */
    readonly src = input<string | undefined>();
    /**
     * Sources of the media, in order of preference, for example a WebM and an MP4 file. The browser plays the first one it supports.
     * @group Props
     */
    readonly sources = input<MediaPlayerSource[] | undefined>();
    /**
     * URL of the image displayed before a video plays.
     * @group Props
     */
    readonly poster = input<string | undefined>();
    /**
     * WebVTT tracks: captions and subtitles, listed in the captions menu and displayed by the component, and chapters, listed in the chapters menu and marked on the seek slider.
     * @group Props
     */
    readonly tracks = input<MediaPlayerTrack[] | undefined>();
    /**
     * Chapters of the media, in place of a chapters track.
     * @group Props
     */
    readonly chapters = input<MediaPlayerChapter[] | undefined>();
    /**
     * Whether playback starts when the page loads. Browsers only allow it for muted media: set `muted` too.
     * @defaultValue false
     * @group Props
     */
    readonly autoplay = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the sound is muted; two-way bindable.
     * @defaultValue false
     * @group Props
     */
    readonly muted = model<boolean>(false);
    /**
     * Volume, from 0 to 1; two-way bindable.
     * @defaultValue 1
     * @group Props
     */
    readonly volume = model<number>(1);
    /**
     * Playback speed, 1 for the normal speed; two-way bindable.
     * @defaultValue 1
     * @group Props
     */
    readonly playbackRate = model<number>(1);
    /**
     * Whether playback starts again at the end.
     * @defaultValue false
     * @group Props
     */
    readonly loop = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * How much of the media the browser loads before playback.
     * @defaultValue 'metadata'
     * @group Props
     */
    readonly preload = input<MediaPlayerPreload>('metadata');
    /**
     * Whether a video plays in the page on mobile phones rather than in the fullscreen player of the system.
     * @defaultValue true
     * @group Props
     */
    readonly playsInline = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * CORS setting of the media and the tracks, needed for tracks on another origin.
     * @group Props
     */
    readonly crossOrigin = input<'anonymous' | 'use-credentials' | undefined>();
    /**
     * Speeds of the speed menu. An empty list hides the menu.
     * @defaultValue [0.5, 0.75, 1, 1.25, 1.5, 2]
     * @group Props
     */
    readonly playbackRates = input<number[] | undefined>();
    /**
     * Seconds moved by the arrow keys.
     * @defaultValue 5
     * @group Props
     */
    readonly seekStep = input<number, unknown>(5, { transform: (value: unknown) => numberAttribute(value, 5) });
    /**
     * Seconds moved by the J and L keys and by Page Up and Page Down on the seek slider.
     * @defaultValue 10
     * @group Props
     */
    readonly jumpStep = input<number, unknown>(10, { transform: (value: unknown) => numberAttribute(value, 10) });
    /**
     * Whether the custom controls are displayed. Without them, the keyboard shortcuts and the methods still work.
     * @defaultValue true
     * @group Props
     */
    readonly showControls = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the mute button and the volume slider are displayed.
     * @defaultValue true
     * @group Props
     */
    readonly showVolume = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the speed menu is displayed.
     * @defaultValue true
     * @group Props
     */
    readonly showSpeed = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the captions menu is displayed when there are captions or subtitles.
     * @defaultValue true
     * @group Props
     */
    readonly showCaptions = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the chapters menu is displayed when there are chapters.
     * @defaultValue true
     * @group Props
     */
    readonly showChapters = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the fullscreen button of a video is displayed, when the browser supports fullscreen.
     * @defaultValue true
     * @group Props
     */
    readonly showFullscreen = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the Picture-in-Picture button of a video is displayed, when the browser supports it. Picture-in-Picture is not available in every browser yet: the button is hidden there.
     * @defaultValue true
     * @experimental
     * @group Props
     */
    readonly pictureInPicture = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Displays a download link: `true` keeps the name of the file, a string names the downloaded file.
     * @defaultValue false
     * @group Props
     */
    readonly download = input<boolean | string>(false);
    /**
     * Whether the controls of a playing video hide after `hideDelay` without pointer or keyboard activity.
     * @defaultValue true
     * @group Props
     */
    readonly autoHide = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Milliseconds without activity before the controls of a playing video hide.
     * @defaultValue 3000
     * @group Props
     */
    readonly hideDelay = input<number, unknown>(3000, { transform: (value: unknown) => numberAttribute(value, 3000) });
    /**
     * Whether the keyboard shortcuts work when the focus is in the player.
     * @defaultValue true
     * @group Props
     */
    readonly keyboardShortcuts = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Accessible name of the player region. Defaults to the `videoPlayer` or `audioPlayer` text of `labels`.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Id of the element that names the player region.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Texts of the component, merged with the `mediaPlayer` texts of the translation. Missing keys keep their default.
     * @group Props
     */
    readonly labels = input<Partial<MediaPlayerLabels> | undefined>();

    /******************** Outputs ********************/

    /**
     * Emits when playback starts.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    readonly onPlay = output<Event>();
    /**
     * Emits when playback pauses.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    readonly onPause = output<Event>();
    /**
     * Emits when the position changes, about four times a second during playback.
     * @param {MediaPlayerTimeUpdateEvent} event - Position and duration.
     * @group Emits
     */
    readonly onTimeUpdate = output<MediaPlayerTimeUpdateEvent>();
    /**
     * Emits when the media reaches its end.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    readonly onEnded = output<Event>();
    /**
     * Emits when the volume or the muted state changes.
     * @param {MediaPlayerVolumeChangeEvent} event - Volume and muted state.
     * @group Emits
     */
    readonly onVolumeChange = output<MediaPlayerVolumeChangeEvent>();
    /**
     * Emits when the playback speed changes.
     * @param {MediaPlayerRateChangeEvent} event - Playback speed.
     * @group Emits
     */
    readonly onRateChange = output<MediaPlayerRateChangeEvent>();
    /**
     * Emits when the media cannot be loaded or played.
     * @param {MediaPlayerErrorEvent} event - Code and message of the error.
     * @group Emits
     */
    readonly onError = output<MediaPlayerErrorEvent>();

    /******************** Templates ********************/

    /**
     * Custom controls, in place of the default bar. Receives the state as implicit variable and the `player` to call its methods.
     * @group Templates
     */
    readonly controlsTemplate = contentChild<TemplateRef<MediaPlayerControlsTemplateContext>>('controls', { descendants: false });
    /**
     * Additional buttons after the time, at the start of the bar.
     * @group Templates
     */
    readonly startTemplate = contentChild<TemplateRef<MediaPlayerControlsTemplateContext>>('start', { descendants: false });
    /**
     * Additional buttons before the menus, at the end of the bar.
     * @group Templates
     */
    readonly endTemplate = contentChild<TemplateRef<MediaPlayerControlsTemplateContext>>('end', { descendants: false });

    /******************** State ********************/

    /**
     * Whether the media is playing.
     * @group Signals
     */
    readonly playing = signal(false);
    /**
     * Whether the media reached its end.
     * @group Signals
     */
    readonly ended = signal(false);
    /**
     * Whether playback waits for data.
     * @group Signals
     */
    readonly waiting = signal(false);
    /**
     * Current position, in seconds.
     * @group Signals
     */
    readonly currentTime = signal(0);
    /**
     * Duration, in seconds; 0 until the metadata is loaded.
     * @group Signals
     */
    readonly duration = signal(0);
    /**
     * End of the buffered range around the current position, in seconds.
     * @group Signals
     */
    readonly buffered = signal(0);
    /**
     * Whether the player is in fullscreen.
     * @group Signals
     */
    readonly fullscreen = signal(false);
    /**
     * Whether the video is in a Picture-in-Picture window.
     * @group Signals
     */
    readonly pip = signal(false);
    /**
     * The last media error, null when the media plays.
     * @group Signals
     */
    readonly error = signal<MediaPlayerErrorEvent | null>(null);

    readonly mediaViewChild = viewChild<ElementRef<HTMLMediaElement>>('media');

    readonly controlsViewChild = viewChild<ElementRef<HTMLElement>>('controls');

    readonly announcement = signal('');

    readonly openMenu = signal<MenuKind | null>(null);

    readonly dragging = signal<Slider | null>(null);

    readonly hoverFraction = signal<number | null>(null);

    readonly captionText = signal('');

    readonly controlsHeight = signal(0);

    private readonly controlsActive = signal(true);

    private readonly pointerInControls = signal(false);

    private readonly focusVisibleInControls = signal(false);

    private readonly trackChapters = signal<MediaPlayerChapter[]>([]);

    private readonly fullscreenSupported = signal(false);

    private readonly pipSupported = signal(false);

    private readonly currentSrc = signal('');

    private readonly rtl = signal(false);

    private hideTimer: ReturnType<typeof setTimeout> | null = null;

    private announceToggle = false;

    private interacted = false;

    private lastPointerType = '';

    private lastVolume = 1;

    /** Values last written to the media element. */
    private applied = { volume: 1, muted: false, rate: 1 };

    /** The texts: `labels`, then the `mediaPlayer` section of the translation, then the English defaults. */
    readonly mergedLabels = injectLabels<MediaPlayerLabels>('mediaPlayer', MEDIAPLAYER_DEFAULT_LABELS, this.labels);

    /**
     * Index in `tracks` of the captions or subtitles that are on, null when they are off. Starts with the first default track.
     * @group Signals
     */
    readonly captionTrack = linkedSignal<number | null>(() => {
        const tracks = this.tracks() ?? [];
        const index = tracks.findIndex((track) => (track.kind === 'captions' || track.kind === 'subtitles') && track.default);

        return index >= 0 ? index : null;
    });

    readonly sourceList = computed<MediaPlayerSource[]>(() => (this.sources() ?? []).filter((source) => !!source?.src));

    readonly directSrc = computed(() => (this.sourceList().length ? null : this.src() || null));

    readonly rates = computed(() => this.playbackRates() ?? [0.5, 0.75, 1, 1.25, 1.5, 2]);

    readonly captionTracks = computed<MediaPlayerCaptionTrack[]>(() =>
        (this.tracks() ?? [])
            .map((track, index) => ({ track, index }))
            .filter(({ track }) => track.kind === 'captions' || track.kind === 'subtitles')
            .map(({ track, index }) => ({ index, label: track.label || track.srclang || `${this.labelOf('captions')} ${index + 1}`, srclang: track.srclang, kind: track.kind as 'captions' | 'subtitles' }))
    );

    readonly captionLang = computed(() => {
        const index = this.captionTrack();

        return index === null ? null : (this.tracks()?.[index]?.srclang ?? null);
    });

    /**
     * Chapters of the media, from the `chapters` input or the chapters track, with their end.
     * @group Signals
     */
    readonly resolvedChapters = computed(() => normalizeChapters(this.chapters() ?? this.trackChapters(), this.duration()));

    /**
     * The chapter of the current position, if any.
     * @group Signals
     */
    readonly currentChapter = computed(() => chapterAt(this.resolvedChapters(), this.currentTime()));

    readonly seekable = computed(() => isTime(this.duration()) && this.duration() > 0);

    readonly timePercent = computed(() => (this.seekable() ? clamp((this.currentTime() / this.duration()) * 100, 0, 100) : 0));

    readonly bufferedPercent = computed(() => (this.seekable() ? clamp((this.buffered() / this.duration()) * 100, 0, 100) : 0));

    readonly chapterMarkers = computed(() =>
        this.seekable()
            ? this.resolvedChapters()
                  .filter((chapter) => chapter.start > 0 && chapter.start < this.duration())
                  .map((chapter) => ({ start: chapter.start, percent: (chapter.start / this.duration()) * 100 }))
            : []
    );

    readonly volumePercent = computed(() => (this.muted() ? 0 : Math.round(clamp(this.volume(), 0, 1) * 100)));

    readonly withHours = computed(() => this.duration() >= 3600);

    readonly tooltip = computed(() => {
        const fraction = this.dragging() === 'seek' ? this.currentTime() / (this.duration() || 1) : this.hoverFraction();

        if (fraction === null || !this.seekable()) return null;
        const time = fraction * this.duration();
        const chapter = chapterAt(this.resolvedChapters(), time);

        return { percent: clamp(fraction * 100, 0, 100), time: this.clock(time), chapter: chapter?.title || '' };
    });

    readonly seekValueText = computed(() => {
        const labels = this.mergedLabels();
        const now = spokenTime(this.currentTime(), labels, this.locale);

        if (!this.seekable()) return this.duration() === Infinity ? now : labels.unknownDuration;
        const text = formatText(labels.timeOf, now, spokenTime(this.duration(), labels, this.locale));
        const chapter = this.currentChapter()?.title;

        return chapter ? `${text}, ${chapter}` : text;
    });

    readonly volumeValueText = computed(() => (this.muted() ? this.labelOf('muted') : formatText(this.labelOf('volumeValue'), this.volumePercent())));

    readonly volumeIcon = computed(() => (this.muted() || this.volume() === 0 ? 'muted' : this.volume() < 0.5 ? 'volumeLow' : 'volumeHigh'));

    readonly regionLabel = computed(() => this.ariaLabel() || this.labelOf(this.type() === 'audio' ? 'audioPlayer' : 'videoPlayer'));

    readonly playLabel = computed(() => this.labelOf(this.playing() ? 'pause' : this.ended() ? 'replay' : 'play'));

    readonly muteLabel = computed(() => this.labelOf(this.muted() || this.volume() === 0 ? 'unmute' : 'mute'));

    readonly speedLabel = computed(() => formatText(this.labelOf('playbackSpeed'), this.rateText(this.playbackRate())));

    readonly pipLabel = computed(() => this.labelOf(this.pip() ? 'exitPictureInPicture' : 'pictureInPicture'));

    readonly fullscreenLabel = computed(() => this.labelOf(this.fullscreen() ? 'exitFullscreen' : 'fullscreen'));

    readonly pipAvailable = computed(() => this.type() === 'video' && this.pictureInPicture() && this.pipSupported());

    readonly fullscreenAvailable = computed(() => this.type() === 'video' && this.showFullscreen() && this.fullscreenSupported());

    readonly downloadUrl = computed(() => {
        if (this.download() === false || this.download() === 'false') return null;

        return this.currentSrc() || this.directSrc() || this.sourceList()[0]?.src || null;
    });

    readonly downloadName = computed(() => (typeof this.download() === 'string' && this.download() !== 'true' && this.download() !== '' ? (this.download() as string) : ''));

    /**
     * Whether the controls are displayed: always, except in a playing video without activity.
     * @group Signals
     */
    readonly controlsVisible = computed(
        () => this.type() === 'audio' || !this.autoHide() || !this.playing() || this.controlsActive() || this.openMenu() !== null || this.dragging() !== null || this.pointerInControls() || this.focusVisibleInControls()
    );

    readonly state = computed<MediaPlayerState>(() => ({
        playing: this.playing(),
        ended: this.ended(),
        waiting: this.waiting(),
        currentTime: this.currentTime(),
        duration: this.duration(),
        buffered: this.buffered(),
        volume: this.volume(),
        muted: this.muted(),
        playbackRate: this.playbackRate(),
        fullscreen: this.fullscreen(),
        pictureInPicture: this.pip(),
        captionTrack: this.captionTrack(),
        chapter: this.currentChapter()
    }));

    readonly templateContext = computed<MediaPlayerControlsTemplateContext>(() => ({ $implicit: this.state(), state: this.state(), player: this }));

    readonly menuItems = computed<MenuItem[]>(() => {
        switch (this.openMenu()) {
            case 'speed':
                return this.rates().map((rate) => ({
                    key: `rate_${rate}`,
                    label: rate === 1 ? this.labelOf('normalSpeed') : this.rateText(rate),
                    checked: Math.abs(rate - this.playbackRate()) < 0.001,
                    select: () => this.setPlaybackRate(rate, true)
                }));
            case 'captions':
                return [
                    { key: 'off', label: this.labelOf('captionsOff'), checked: this.captionTrack() === null, select: () => this.setCaptions(null, true) },
                    ...this.captionTracks().map((track) => ({ key: `track_${track.index}`, label: track.label, checked: this.captionTrack() === track.index, select: () => this.setCaptions(track.index, true) }))
                ];
            case 'chapters': {
                const current = this.currentChapter();

                return this.resolvedChapters().map((chapter, index) => ({
                    key: `chapter_${index}_${chapter.start}`,
                    label: chapter.title,
                    detail: this.clock(chapter.start),
                    checked: chapter === current,
                    select: () => this.seekToChapter(chapter)
                }));
            }
            default:
                return [];
        }
    });

    readonly dataP = computed(() =>
        this.cn({
            [this.type()]: true,
            playing: this.playing(),
            fullscreen: this.fullscreen(),
            'controls-hidden': !this.controlsVisible()
        })
    );

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        if (isPlatformBrowser(this.platformId)) {
            const destroyRef = this.injector.get(DestroyRef);

            /* Listens to the media element, which changes with the type. */
            effect((onCleanup) => {
                const media = this.mediaViewChild()?.nativeElement;

                if (!media) return;
                const listener = (event: Event) => this.onMediaEvent(event);

                MEDIA_EVENTS.forEach((name) => media.addEventListener(name, listener));
                untracked(() => this.syncFromMedia(media));
                onCleanup(() => MEDIA_EVENTS.forEach((name) => media.removeEventListener(name, listener)));
            });

            /* Applies the volume, the muted state and the speed to the media element. */
            effect(() => {
                const media = this.mediaViewChild()?.nativeElement;

                this.volume();
                this.muted();
                this.playbackRate();
                if (media) untracked(() => this.applyToMedia(media));
            });

            /* Reloads the media when the list of sources changes after the first render. */
            let firstSources = true;

            afterRenderEffect(() => {
                const sources = this.sourceList();
                const media = untracked(() => this.mediaViewChild()?.nativeElement);

                if (firstSources) {
                    firstSources = false;

                    return;
                }
                if (media && sources.length) {
                    this.resetState();
                    media.load();
                }
            });

            /* Shows the chosen captions to the component only (mode hidden), and loads the chapters. */
            afterRenderEffect(() => {
                const index = this.captionTrack();
                const media = this.mediaViewChild()?.nativeElement;

                this.tracks();
                if (!media) return;
                untracked(() => {
                    this.trackElements(media).forEach((element) => {
                        const i = Number(element.getAttribute('data-p-index'));
                        const kind = element.getAttribute('kind');
                        const track = element.track;

                        if (!track) return;
                        const mode: TextTrackMode = kind === 'chapters' || ((kind === 'captions' || kind === 'subtitles') && i === index) ? 'hidden' : 'disabled';

                        if (track.mode !== mode) track.mode = mode;
                        if (kind === 'chapters' && track.cues?.length) this.readChapters(track);
                    });
                    this.updateCaption();
                });
            });

            /* Closes the open menu on a click outside of it. */
            effect((onCleanup) => {
                if (!this.openMenu()) return;
                const listener = (event: Event) => {
                    const target = event.target as Node | null;
                    const kind = this.openMenu();

                    if (!kind || !target) return;
                    const menu = this.document.getElementById(`${this.id}_${kind}_menu`);
                    const button = this.document.getElementById(`${this.id}_${kind}_button`);

                    if (!menu?.contains(target) && !button?.contains(target)) this.openMenu.set(null);
                };

                this.document.addEventListener('pointerdown', listener, true);
                onCleanup(() => this.document.removeEventListener('pointerdown', listener, true));
            });

            /* Measures the controls, so that the captions stay above them. */
            effect((onCleanup) => {
                const controls = this.controlsViewChild()?.nativeElement;
                const Observer = this.document.defaultView?.ResizeObserver;

                if (!controls || !Observer) return;
                const observer = new Observer(() => this.controlsHeight.set(Math.round(controls.offsetHeight)));

                observer.observe(controls);
                onCleanup(() => observer.disconnect());
            });

            afterNextRender(() => {
                const view = this.document.defaultView as (Window & typeof globalThis) | null;
                const doc = this.document as Document & { webkitFullscreenEnabled?: boolean };

                this.rtl.set(!!view && view.getComputedStyle(this.el.nativeElement).direction === 'rtl');
                this.fullscreenSupported.set(!!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled || (view && 'webkitEnterFullscreen' in view.HTMLVideoElement.prototype)));
                this.pipSupported.set(!!(view && (doc as Document & { pictureInPictureEnabled?: boolean }).pictureInPictureEnabled && 'requestPictureInPicture' in view.HTMLVideoElement.prototype));

                const onFullscreenChange = () => {
                    const element = (doc.fullscreenElement ?? (doc as Document & { webkitFullscreenElement?: Element }).webkitFullscreenElement) || null;
                    const fullscreen = element === this.el.nativeElement;

                    if (fullscreen !== this.fullscreen()) {
                        this.fullscreen.set(fullscreen);
                        this.showControlsNow();
                    }
                };

                doc.addEventListener('fullscreenchange', onFullscreenChange);
                doc.addEventListener('webkitfullscreenchange', onFullscreenChange);
                destroyRef.onDestroy(() => {
                    doc.removeEventListener('fullscreenchange', onFullscreenChange);
                    doc.removeEventListener('webkitfullscreenchange', onFullscreenChange);
                });
            });

            destroyRef.onDestroy(() => this.clearHideTimer());
        }
    }

    /******************** Public methods ********************/

    /**
     * Starts playback. The promise rejects when the browser blocks it, for example autoplay with sound.
     * @group Method
     */
    play(): Promise<void> {
        const media = this.media;

        if (!media) return Promise.resolve();
        if (this.error()) {
            this.error.set(null);
            media.load();
        }
        /* The muted state must be on the element before play(), for the autoplay policy of the browsers. */
        this.applyToMedia(media);

        return media.play() ?? Promise.resolve();
    }

    /**
     * Pauses playback.
     * @group Method
     */
    pause() {
        this.media?.pause();
    }

    /**
     * Plays a paused media, pauses a playing one.
     * @group Method
     */
    togglePlay() {
        if (!this.media) return;
        if (this.media.paused || this.media.ended) this.play().catch(() => {});
        else this.pause();
    }

    /**
     * Moves to a position, in seconds, clamped between 0 and the duration.
     * @param {number} time - The position.
     * @group Method
     */
    seek(time: number) {
        const media = this.media;

        if (!media || !Number.isFinite(time)) return;
        const duration = media.duration;
        const target = isTime(duration) ? clamp(time, 0, duration) : Math.max(0, time);

        media.currentTime = target;
        this.currentTime.set(target);
        if (target < (isTime(duration) ? duration : Infinity)) this.ended.set(false);
    }

    /**
     * Moves forward, or backward with a negative number of seconds.
     * @param {number} seconds - The offset.
     * @group Method
     */
    skip(seconds: number) {
        this.seek((this.media?.currentTime ?? this.currentTime()) + seconds);
    }

    /**
     * Sets the volume, from 0 to 1, and unmutes when it is above 0.
     * @param {number} volume - The volume.
     * @group Method
     */
    setVolume(volume: number) {
        const value = Math.round(clamp(Number(volume) || 0, 0, 1) * 100) / 100;

        this.volume.set(value);
        if (value > 0) {
            this.lastVolume = value;
            if (this.muted()) this.muted.set(false);
        }
    }

    /**
     * Mutes or unmutes; unmuting at volume 0 restores the last volume.
     * @group Method
     */
    toggleMute() {
        if (this.muted() || this.volume() === 0) {
            if (this.volume() === 0) this.volume.set(this.lastVolume || 1);
            this.muted.set(false);
            this.announce(formatText(this.labelOf('unmuted'), this.volumePercent()));
        } else {
            this.muted.set(true);
            this.announce(this.labelOf('muted'));
        }
    }

    /**
     * Sets the playback speed.
     * @param {number} rate - The speed, 1 for the normal speed.
     * @group Method
     */
    setPlaybackRate(rate: number, announce = false) {
        if (!(rate > 0)) return;
        this.playbackRate.set(rate);
        if (announce) this.announce(formatText(this.labelOf('speedChanged'), this.rateText(rate)));
    }

    /**
     * Turns on the captions or subtitles at this index of `tracks`, or turns them off with null.
     * @param {number | null} index - Index of the track.
     * @group Method
     */
    setCaptions(index: number | null, announce = false) {
        const track = index === null ? null : this.captionTracks().find((item) => item.index === index);

        if (index !== null && !track) return;
        this.captionTrack.set(index);
        if (index === null) this.captionText.set('');
        if (announce) this.announce(track ? formatText(this.labelOf('captionsOn'), track.label) : this.labelOf('captionsTurnedOff'));
    }

    /**
     * Enters or leaves fullscreen. The player, with its captions and controls, fills the screen.
     * @group Method
     */
    async toggleFullscreen() {
        if (!isPlatformBrowser(this.platformId)) return;
        const doc = this.document as Document & { webkitExitFullscreen?: () => Promise<void>; webkitFullscreenElement?: Element };
        const host = this.el.nativeElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };
        const video = this.media as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;

        try {
            if (doc.fullscreenElement === host || doc.webkitFullscreenElement === host) {
                await (doc.exitFullscreen ? doc.exitFullscreen() : doc.webkitExitFullscreen?.());
            } else if (host.requestFullscreen) {
                await host.requestFullscreen();
            } else if (host.webkitRequestFullscreen) {
                await host.webkitRequestFullscreen();
            } else {
                video?.webkitEnterFullscreen?.();
            }
        } catch {
            /* refused by the browser, for example without a user gesture */
        }
    }

    /**
     * Enters or leaves Picture-in-Picture.
     * @group Method
     */
    async togglePictureInPicture() {
        const doc = this.document as Document & { pictureInPictureElement?: Element; exitPictureInPicture?: () => Promise<void> };
        const video = this.media as (HTMLVideoElement & { requestPictureInPicture?: () => Promise<unknown> }) | null;

        if (!video || this.type() !== 'video') return;
        try {
            if (doc.pictureInPictureElement === video) await doc.exitPictureInPicture?.();
            else await video.requestPictureInPicture?.();
        } catch {
            /* refused by the browser */
        }
    }

    /**
     * The native video or audio element.
     * @group Method
     */
    get media(): HTMLMediaElement | null {
        return this.mediaViewChild()?.nativeElement ?? null;
    }

    /******************** Template helpers ********************/

    labelOf(key: keyof MediaPlayerLabels): string {
        return this.mergedLabels()[key] ?? '';
    }

    clock(seconds: number): string {
        return formatClock(seconds, this.withHours());
    }

    round(value: number): number {
        return isTime(value) ? Math.round(value) : 0;
    }

    rateText(rate: number): string {
        let text: string;

        try {
            text = new Intl.NumberFormat(this.locale, { maximumFractionDigits: 2 }).format(rate);
        } catch {
            text = String(rate);
        }

        return `${text}×`;
    }

    /******************** Media events ********************/

    private onMediaEvent(event: Event) {
        const media = event.currentTarget as HTMLMediaElement;

        switch (event.type) {
            case 'play':
                this.playing.set(true);
                this.ended.set(false);
                this.error.set(null);
                if (this.interacted) this.announce(this.labelOf('playing'));
                this.showControlsNow();
                this.onPlay.emit(event);
                break;
            case 'pause':
                this.playing.set(false);
                this.waiting.set(false);
                if (this.interacted && !media.ended) this.announce(this.labelOf('paused'));
                this.showControlsNow();
                this.onPause.emit(event);
                break;
            case 'playing':
                this.waiting.set(false);
                this.playing.set(!media.paused);
                break;
            case 'waiting':
                this.waiting.set(true);
                break;
            case 'canplay':
                this.waiting.set(false);
                break;
            case 'timeupdate':
            case 'seeking':
            case 'seeked':
                if (this.dragging() !== 'seek' || event.type !== 'timeupdate') this.currentTime.set(media.currentTime);
                this.buffered.set(bufferedEnd(media.buffered, media.currentTime));
                this.updateCaption();
                if (event.type === 'timeupdate') this.onTimeUpdate.emit({ currentTime: media.currentTime, duration: media.duration });
                break;
            case 'durationchange':
            case 'loadedmetadata':
            case 'loadeddata':
                this.syncFromMedia(media);
                break;
            case 'progress':
                this.buffered.set(bufferedEnd(media.buffered, media.currentTime));
                break;
            case 'volumechange':
                /* The events of the values the component applied are late echoes: only a change made outside, for example by the browser, updates the models. */
                if (Math.abs(this.applied.volume - media.volume) > 0.001) {
                    this.applied.volume = media.volume;
                    this.volume.set(media.volume);
                }
                if (this.applied.muted !== media.muted) {
                    this.applied.muted = media.muted;
                    this.muted.set(media.muted);
                }
                if (media.volume > 0) this.lastVolume = media.volume;
                this.onVolumeChange.emit({ volume: media.volume, muted: media.muted });
                break;
            case 'ratechange':
                if (Math.abs(this.applied.rate - media.playbackRate) > 0.001) {
                    this.applied.rate = media.playbackRate;
                    this.playbackRate.set(media.playbackRate);
                }
                this.onRateChange.emit({ playbackRate: media.playbackRate });
                break;
            case 'ended':
                this.playing.set(false);
                this.ended.set(true);
                this.announce(this.labelOf('ended'));
                this.showControlsNow();
                this.onEnded.emit(event);
                break;
            case 'error':
                this.reportError(media.error?.code ?? 4, media.error?.message ?? '', event);
                break;
            case 'emptied':
                this.resetState();
                break;
            case 'enterpictureinpicture':
                this.pip.set(true);
                break;
            case 'leavepictureinpicture':
                this.pip.set(false);
                break;
        }
    }

    /** Writes the volume, the muted state and the speed to the media element. */
    private applyToMedia(media: HTMLMediaElement) {
        const volume = clamp(Number(this.volume()) || 0, 0, 1);
        const muted = !!this.muted();
        const rate = Number(this.playbackRate()) || 1;

        this.applied = { volume, muted, rate };
        if (Math.abs(media.volume - volume) > 0.001) media.volume = volume;
        if (media.muted !== muted) media.muted = muted;
        if (Math.abs(media.playbackRate - rate) > 0.001) {
            try {
                media.playbackRate = rate;
            } catch {
                this.applied.rate = media.playbackRate;
            }
        }
    }

    /** Reads the whole state of the media element, after a change of element or of metadata. */
    private syncFromMedia(media: HTMLMediaElement) {
        this.duration.set(isTime(media.duration) || media.duration === Infinity ? media.duration : 0);
        this.currentTime.set(media.currentTime || 0);
        this.playing.set(!media.paused && !media.ended);
        this.ended.set(media.ended);
        this.buffered.set(bufferedEnd(media.buffered, media.currentTime));
        this.currentSrc.set(media.currentSrc || '');
        this.trackElements(media).forEach((element) => {
            if (element.getAttribute('kind') === 'chapters' && element.track?.cues?.length) this.readChapters(element.track);
        });
    }

    private resetState() {
        this.playing.set(false);
        this.ended.set(false);
        this.waiting.set(false);
        this.currentTime.set(0);
        this.duration.set(0);
        this.buffered.set(0);
        this.error.set(null);
        this.captionText.set('');
    }

    private reportError(code: number, message: string, event?: Event) {
        const error: MediaPlayerErrorEvent = { code, message, originalEvent: event };

        this.error.set(error);
        this.playing.set(false);
        this.waiting.set(false);
        this.announce(this.labelOf('error'));
        this.onError.emit(error);
    }

    onSourceError(event: Event, last: boolean) {
        /* With source elements, the media element fires no error: the last source failing means none could be played. */
        if (last) this.reportError(4, this.labelOf('noSource'), event);
    }

    onTrackLoad(index: number) {
        const media = this.media;
        const element = media ? this.trackElements(media).find((item) => Number(item.getAttribute('data-p-index')) === index) : undefined;

        if (!element?.track) return;
        if (element.getAttribute('kind') === 'chapters') this.readChapters(element.track);
        if (index === this.captionTrack()) this.updateCaption();
    }

    /** Displays the active cues of the chosen captions. */
    updateCaption() {
        const media = this.media;
        const index = this.captionTrack();

        if (!media || index === null) {
            if (this.captionText()) this.captionText.set('');

            return;
        }
        const element = this.trackElements(media).find((item) => Number(item.getAttribute('data-p-index')) === index);
        const cues = element?.track?.activeCues;
        const lines: string[] = [];

        if (cues) {
            for (let i = 0; i < cues.length; i++) {
                const text = cueToText((cues[i] as VTTCue).text);

                if (text) lines.push(text);
            }
        }
        const text = lines.join('\n');

        if (text !== this.captionText()) this.captionText.set(text);
    }

    private readChapters(track: TextTrack) {
        const cues = track.cues;
        const chapters: MediaPlayerChapter[] = [];

        if (!cues) return;
        for (let i = 0; i < cues.length; i++) {
            const cue = cues[i] as VTTCue;

            chapters.push({ start: cue.startTime, end: cue.endTime, title: cueToText(cue.text) });
        }
        const current = this.trackChapters();

        if (current.length !== chapters.length || current.some((chapter, i) => chapter.start !== chapters[i].start || chapter.title !== chapters[i].title)) this.trackChapters.set(chapters);
    }

    private trackElements(media: HTMLMediaElement): HTMLTrackElement[] {
        return Array.from(media.querySelectorAll('track'));
    }

    private seekToChapter(chapter: MediaPlayerChapter) {
        this.seek(chapter.start);
        this.announce(formatText(this.labelOf('chapterChanged'), chapter.title));
    }

    /******************** Auto-hide ********************/

    private clearHideTimer() {
        if (this.hideTimer) {
            clearTimeout(this.hideTimer);
            this.hideTimer = null;
        }
    }

    /** Shows the controls and hides them again after the delay, if the video still plays. */
    private showControlsNow() {
        if (!isPlatformBrowser(this.platformId)) return;
        this.controlsActive.set(true);
        this.clearHideTimer();
        if (this.type() !== 'video' || !this.autoHide()) return;
        this.hideTimer = setTimeout(() => {
            this.hideTimer = null;
            if (this.playing()) this.controlsActive.set(false);
        }, this.hideDelay());
    }

    onActivity(event?: Event) {
        if (event?.type === 'pointermove' && (event as PointerEvent).pointerType === 'touch') return;
        this.showControlsNow();
    }

    onHostPointerDown(event: PointerEvent) {
        this.interacted = true;
        this.lastPointerType = event.pointerType;
        if (event.pointerType !== 'touch') this.showControlsNow();
    }

    onHostPointerLeave(event: PointerEvent) {
        if (event.pointerType === 'mouse' && this.playing() && this.autoHide() && !this.dragging()) {
            this.clearHideTimer();
            this.controlsActive.set(false);
        }
    }

    onControlsPointer(event: PointerEvent, inside: boolean) {
        if (event.pointerType === 'mouse') this.pointerInControls.set(inside);
    }

    onControlsFocusIn(event: FocusEvent) {
        const target = event.target as HTMLElement | null;
        let visible = false;

        try {
            visible = !!target?.matches(':focus-visible');
        } catch {
            visible = true;
        }
        this.focusVisibleInControls.set(visible);
    }

    onControlsFocusOut(event: FocusEvent) {
        const next = event.relatedTarget as Node | null;
        const controls = this.controlsViewChild()?.nativeElement;

        if (!next || !controls?.contains(next)) this.focusVisibleInControls.set(false);
        const kind = this.openMenu();

        if (kind && next && !this.document.getElementById(`${this.id}_${kind}_menu`)?.contains(next) && !this.document.getElementById(`${this.id}_${kind}_button`)?.contains(next)) this.openMenu.set(null);
    }

    /******************** Stage ********************/

    onStageClick() {
        this.interacted = true;
        if (this.lastPointerType === 'touch' && !this.controlsVisible()) {
            this.showControlsNow();

            return;
        }
        this.openMenu.set(null);
        this.togglePlay();
        (this.el.nativeElement as HTMLElement).focus({ preventScroll: true });
    }

    onStageDblClick() {
        if (this.fullscreenAvailable()) this.toggleFullscreen();
    }

    /******************** Keyboard ********************/

    private announce(message: string) {
        this.announceToggle = !this.announceToggle;
        this.announcement.set(this.announceToggle ? message : message + ' ');
    }

    private forward(event: KeyboardEvent): number {
        const sign = event.key === 'ArrowLeft' ? -1 : 1;

        return this.rtl() ? -sign : sign;
    }

    onHostKeydown(event: KeyboardEvent) {
        this.interacted = true;
        this.showControlsNow();
        if (!this.keyboardShortcuts() || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
        const target = event.target as HTMLElement;

        if (target.isContentEditable || target.closest('input, textarea, select, [role="menu"], [role="listbox"], [contenteditable=""], [contenteditable="true"]')) return;
        const control = target !== this.el.nativeElement ? target.closest('button, a[href], [role="button"]') : null;
        const menuButton = !!control?.hasAttribute('aria-haspopup');
        const key = event.key;

        switch (key) {
            case ' ':
            case 'Spacebar':
            case 'Enter':
                if (control || key === 'Enter') return;
                this.togglePlay();
                break;
            case 'k':
            case 'K':
                this.togglePlay();
                break;
            case 'ArrowLeft':
            case 'ArrowRight':
                if (menuButton) return;
                this.skipAndAnnounce(this.forward(event) * this.seekStep());
                break;
            case 'ArrowUp':
            case 'ArrowDown':
                if (menuButton) return;
                this.changeVolume(key === 'ArrowUp' ? 0.05 : -0.05, true);
                break;
            case 'j':
            case 'J':
                this.skipAndAnnounce(-this.jumpStep());
                break;
            case 'l':
            case 'L':
                this.skipAndAnnounce(this.jumpStep());
                break;
            case 'm':
            case 'M':
                this.toggleMute();
                break;
            case 'f':
            case 'F':
                if (!this.fullscreenAvailable()) return;
                this.toggleFullscreen();
                break;
            case 'c':
            case 'C':
                if (!this.captionTracks().length) return;
                this.toggleCaptions();
                break;
            case 'Home':
                this.seekAndAnnounce(0);
                break;
            case 'End':
                if (!this.seekable()) return;
                this.seekAndAnnounce(this.duration());
                break;
            default:
                if (/^[0-9]$/.test(key) && this.seekable()) {
                    this.seekAndAnnounce((this.duration() * Number(key)) / 10);
                    break;
                }

                return;
        }
        event.preventDefault();
    }

    /** Turns the captions on with the last chosen track, else the first one, or off. */
    private lastCaptionTrack: number | null = null;

    private toggleCaptions() {
        const current = this.captionTrack();

        if (current !== null) {
            this.lastCaptionTrack = current;
            this.setCaptions(null, true);
        } else {
            const tracks = this.captionTracks();
            const next = tracks.find((track) => track.index === this.lastCaptionTrack) ?? tracks.find((track) => track.srclang && this.locale.toLowerCase().startsWith(track.srclang.toLowerCase())) ?? tracks[0];

            if (next) this.setCaptions(next.index, true);
        }
    }

    private skipAndAnnounce(seconds: number) {
        if (!this.media) return;
        this.skip(seconds);
        this.announce(formatText(this.labelOf('seeked'), spokenTime(this.currentTime(), this.mergedLabels(), this.locale)));
    }

    private seekAndAnnounce(time: number) {
        if (!this.media) return;
        this.seek(time);
        this.announce(formatText(this.labelOf('seeked'), spokenTime(this.currentTime(), this.mergedLabels(), this.locale)));
    }

    private changeVolume(delta: number, announce = false) {
        const base = this.muted() ? 0 : this.volume();

        this.setVolume(base + delta);
        if (announce) this.announce(this.volumeValueText());
    }

    onSeekKeydown(event: KeyboardEvent) {
        if (!this.seekable() || event.ctrlKey || event.metaKey || event.altKey) return;
        const t = this.currentTime();

        switch (event.key) {
            case 'ArrowLeft':
            case 'ArrowRight':
                this.seek(t + this.forward(event) * this.seekStep());
                break;
            case 'ArrowUp':
                this.seek(t + this.seekStep());
                break;
            case 'ArrowDown':
                this.seek(t - this.seekStep());
                break;
            case 'PageUp':
                this.seek(t + this.jumpStep());
                break;
            case 'PageDown':
                this.seek(t - this.jumpStep());
                break;
            case 'Home':
                this.seek(0);
                break;
            case 'End':
                this.seek(this.duration());
                break;
            default:
                return;
        }
        event.preventDefault();
        event.stopPropagation();
        this.showControlsNow();
    }

    onVolumeKeydown(event: KeyboardEvent) {
        if (event.ctrlKey || event.metaKey || event.altKey) return;

        switch (event.key) {
            case 'ArrowLeft':
            case 'ArrowRight':
                this.changeVolume(this.forward(event) * 0.05);
                break;
            case 'ArrowUp':
                this.changeVolume(0.05);
                break;
            case 'ArrowDown':
                this.changeVolume(-0.05);
                break;
            case 'PageUp':
                this.changeVolume(0.1);
                break;
            case 'PageDown':
                this.changeVolume(-0.1);
                break;
            case 'Home':
                this.setVolume(0);
                break;
            case 'End':
                this.setVolume(1);
                break;
            default:
                return;
        }
        event.preventDefault();
        event.stopPropagation();
        this.showControlsNow();
    }

    /******************** Pointer on sliders ********************/

    private fractionOf(event: PointerEvent, element: HTMLElement): number {
        const rect = element.getBoundingClientRect();

        if (!rect.width) return 0;
        const fraction = (event.clientX - rect.left) / rect.width;

        return clamp(this.rtl() ? 1 - fraction : fraction, 0, 1);
    }

    onSliderPointerDown(event: PointerEvent, slider: Slider) {
        if (event.button !== 0 || (slider === 'seek' && !this.seekable())) return;
        const element = event.currentTarget as HTMLElement;

        event.preventDefault();
        element.focus({ preventScroll: true });
        try {
            element.setPointerCapture(event.pointerId);
        } catch {
            /* the pointer is no longer active */
        }
        this.dragging.set(slider);
        this.applySlider(event, element, slider);
    }

    onSliderPointerMove(event: PointerEvent, slider: Slider) {
        const element = event.currentTarget as HTMLElement;

        if (slider === 'seek' && event.pointerType !== 'touch') this.hoverFraction.set(this.seekable() ? this.fractionOf(event, element) : null);
        if (this.dragging() === slider) this.applySlider(event, element, slider);
    }

    onSliderPointerUp(event: PointerEvent) {
        const element = event.currentTarget as HTMLElement;

        try {
            if (element.hasPointerCapture?.(event.pointerId)) element.releasePointerCapture(event.pointerId);
        } catch {
            /* already released */
        }
        if (this.dragging()) {
            this.dragging.set(null);
            this.showControlsNow();
        }
        if (event.type === 'pointercancel' || event.pointerType === 'touch') this.hoverFraction.set(null);
    }

    private applySlider(event: PointerEvent, element: HTMLElement, slider: Slider) {
        const fraction = this.fractionOf(event, element);

        if (slider === 'seek') this.seek(fraction * this.duration());
        else this.setVolume(fraction);
    }

    /******************** Menus ********************/

    toggleMenu(kind: MenuKind, focus: 'checked' | 'first' | 'last' = 'checked') {
        if (this.openMenu() === kind) {
            this.openMenu.set(null);

            return;
        }
        this.openMenu.set(kind);
        afterNextRender(
            () => {
                const menu = this.document.getElementById(`${this.id}_${kind}_menu`);
                const items = Array.from(menu?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? []);
                const item = focus === 'last' ? items[items.length - 1] : focus === 'first' ? items[0] : (items.find((element) => element.getAttribute('aria-checked') === 'true') ?? items[0]);

                item?.focus();
            },
            { injector: this.injector }
        );
    }

    onMenuButtonKeydown(event: KeyboardEvent, kind: MenuKind) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            event.stopPropagation();
            if (this.openMenu() !== kind) this.toggleMenu(kind, event.key === 'ArrowUp' ? 'last' : 'checked');
        }
    }

    onMenuKeydown(event: KeyboardEvent, kind: MenuKind) {
        const menu = event.currentTarget as HTMLElement;
        const items = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitemradio"]'));
        const index = items.indexOf(this.document.activeElement as HTMLElement);
        const focusAt = (i: number) => items[(i + items.length) % items.length]?.focus();

        switch (event.key) {
            case 'ArrowDown':
                focusAt(index + 1);
                break;
            case 'ArrowUp':
                focusAt(index < 0 ? items.length - 1 : index - 1);
                break;
            case 'Home':
                focusAt(0);
                break;
            case 'End':
                focusAt(items.length - 1);
                break;
            case 'Enter':
            case ' ':
                if (index >= 0) items[index].click();
                break;
            case 'Escape':
                this.closeMenu(kind);
                break;
            case 'Tab':
                this.openMenu.set(null);

                return;
            default: {
                const char = event.key.length === 1 ? event.key : '';
                const matcher = this.textMatcher();
                const next = char ? items.findIndex((item, i) => i > index && matcher.startsWith(item.textContent?.trim(), char)) : -1;
                const found = next >= 0 ? next : char ? items.findIndex((item) => matcher.startsWith(item.textContent?.trim(), char)) : -1;

                if (found < 0) return;
                focusAt(found);
            }
        }
        event.preventDefault();
        event.stopPropagation();
    }

    selectItem(item: MenuItem, kind: MenuKind) {
        item.select();
        this.closeMenu(kind);
    }

    private closeMenu(kind: MenuKind) {
        this.openMenu.set(null);
        this.document.getElementById(`${this.id}_${kind}_button`)?.focus();
    }
}

@NgModule({
    imports: [MediaPlayer, SharedModule],
    exports: [MediaPlayer, SharedModule]
})
export class MediaPlayerModule {}
