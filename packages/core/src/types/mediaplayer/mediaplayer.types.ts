import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link MediaPlayer.pt}
 * @group Interface
 */
export interface MediaPlayerPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element, a region named after the player.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the focusable area that holds the video, the captions and the controls.
     */
    stage?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the native video or audio element.
     */
    media?: PassThroughOption<HTMLMediaElement, I>;
    /**
     * Used to pass attributes to the play indicator in the middle of a paused video.
     */
    indicator?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the loading indicator.
     */
    loading?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the error message.
     */
    error?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the element that displays the captions.
     */
    captions?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the text of the captions.
     */
    captionsText?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the bar of the controls.
     */
    controls?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to each button of the controls.
     */
    button?: PassThroughOption<HTMLButtonElement | HTMLAnchorElement, I>;
    /**
     * Used to pass attributes to the row of buttons of the controls.
     */
    bar?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the seek slider.
     */
    seek?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the track of the seek and volume sliders.
     */
    sliderTrack?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the buffered part of the seek slider.
     */
    buffered?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the filled part of the seek and volume sliders.
     */
    sliderRange?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the thumb of the seek and volume sliders.
     */
    sliderThumb?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to each chapter marker of the seek slider.
     */
    chapterMarker?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the time tooltip of the seek slider.
     */
    tooltip?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the current and total time.
     */
    time?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the group of the mute button and the volume slider.
     */
    volume?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the volume slider.
     */
    volumeSlider?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the popup menus of the speed, the captions and the chapters.
     */
    menu?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to each item of the popup menus.
     */
    menuItem?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the polite live region that announces the changes of state.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in MediaPlayer component.
 * @see {@link MediaPlayerPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type MediaPlayerPassThrough<I = unknown> = PassThrough<I, MediaPlayerPassThroughOptions<I>>;

/**
 * Kind of media.
 * - `video`: a video area with captions and controls over it, that hide during playback.
 * - `audio`: a compact bar of controls, without video area.
 * @group Types
 */
export type MediaPlayerType = 'video' | 'audio';

/**
 * How much of the media the browser loads before playback, the `preload` attribute of the media element.
 * @group Types
 */
export type MediaPlayerPreload = 'none' | 'metadata' | 'auto';

/**
 * Kind of a text track, the `kind` attribute of the track element.
 * @group Types
 */
export type MediaPlayerTrackKind = 'captions' | 'subtitles' | 'chapters' | 'descriptions' | 'metadata';

/**
 * A source of the media, rendered as a `source` element. The browser plays the first one it supports.
 * @group Interface
 */
export interface MediaPlayerSource {
    /**
     * URL of the file.
     */
    src: string;
    /**
     * MIME type of the file, with its codecs if needed, for example `video/webm` or `video/mp4; codecs="avc1.42E01E, mp4a.40.2"`.
     */
    type?: string;
    /**
     * Media query of the source, for example `(min-width: 800px)`.
     */
    media?: string;
}

/**
 * A WebVTT text track: captions, subtitles or chapters.
 * @group Interface
 */
export interface MediaPlayerTrack {
    /**
     * URL of the WebVTT file. A file on another origin needs CORS and the `crossOrigin` input.
     */
    src: string;
    /**
     * Kind of track. Captions and subtitles are listed in the captions menu, chapters in the chapters menu and on the seek slider.
     */
    kind: MediaPlayerTrackKind;
    /**
     * Language of the track, for example `en` or `fr`.
     */
    srclang?: string;
    /**
     * Name of the track in the captions menu. Defaults to the language.
     */
    label?: string;
    /**
     * Whether the captions or subtitles are on from the start. The first default track wins.
     */
    default?: boolean;
}

/**
 * A chapter of the media.
 * @group Interface
 */
export interface MediaPlayerChapter {
    /**
     * Start of the chapter, in seconds.
     */
    start: number;
    /**
     * End of the chapter, in seconds. Defaults to the start of the next chapter, or to the end of the media.
     */
    end?: number;
    /**
     * Title of the chapter, displayed in the chapters menu and in the tooltip of the seek slider.
     */
    title: string;
}

/**
 * A captions or subtitles track listed in the captions menu.
 * @group Interface
 */
export interface MediaPlayerCaptionTrack {
    /**
     * Position of the track in the `tracks` input.
     */
    index: number;
    /**
     * Name of the track: its label, else its language.
     */
    label: string;
    /**
     * Language of the track.
     */
    srclang?: string;
    /**
     * Kind of the track.
     */
    kind: 'captions' | 'subtitles';
}

/**
 * State of the player, given to the templates.
 * @group Interface
 */
export interface MediaPlayerState {
    /**
     * Whether the media is playing.
     */
    playing: boolean;
    /**
     * Whether the media reached its end.
     */
    ended: boolean;
    /**
     * Whether playback waits for data.
     */
    waiting: boolean;
    /**
     * Current position, in seconds.
     */
    currentTime: number;
    /**
     * Duration, in seconds; 0 until the metadata is loaded, Infinity for a live stream.
     */
    duration: number;
    /**
     * End of the buffered range around the current position, in seconds.
     */
    buffered: number;
    /**
     * Volume, from 0 to 1.
     */
    volume: number;
    /**
     * Whether the sound is muted.
     */
    muted: boolean;
    /**
     * Playback speed, 1 for the normal speed.
     */
    playbackRate: number;
    /**
     * Whether the player is in fullscreen.
     */
    fullscreen: boolean;
    /**
     * Whether the video is in a Picture-in-Picture window.
     */
    pictureInPicture: boolean;
    /**
     * Index in `tracks` of the captions or subtitles that are on, null when they are off.
     */
    captionTrack: number | null;
    /**
     * The chapter of the current position, if any.
     */
    chapter: MediaPlayerChapter | null;
}

/**
 * Context of the controls, start and end templates.
 * @group Interface
 */
export interface MediaPlayerControlsTemplateContext {
    /**
     * State of the player.
     */
    $implicit: MediaPlayerState;
    /**
     * State of the player.
     */
    state: MediaPlayerState;
    /**
     * The player, to call its methods: `togglePlay()`, `seek(time)`, `toggleMute()`...
     */
    player: MediaPlayerApi;
}

/**
 * Methods of the player, given to the templates.
 * @group Interface
 */
export interface MediaPlayerApi {
    /** Starts playback; the promise rejects when the browser blocks it. */
    play(): Promise<void>;
    /** Pauses playback. */
    pause(): void;
    /** Plays a paused media, pauses a playing one. */
    togglePlay(): void;
    /** Moves to a position, in seconds, clamped to the duration. */
    seek(time: number): void;
    /** Moves forward, or backward with a negative number of seconds. */
    skip(seconds: number): void;
    /** Sets the volume, from 0 to 1, and unmutes. */
    setVolume(volume: number): void;
    /** Mutes or unmutes. */
    toggleMute(): void;
    /** Sets the playback speed. */
    setPlaybackRate(rate: number): void;
    /** Turns on the captions or subtitles at this index of `tracks`, or turns them off with null. */
    setCaptions(index: number | null): void;
    /** Enters or leaves fullscreen. */
    toggleFullscreen(): Promise<void>;
    /** Enters or leaves Picture-in-Picture. */
    togglePictureInPicture(): Promise<void>;
}

/**
 * Event of the time updates.
 * @group Events
 */
export interface MediaPlayerTimeUpdateEvent {
    /**
     * Current position, in seconds.
     */
    currentTime: number;
    /**
     * Duration, in seconds.
     */
    duration: number;
}

/**
 * Event of the volume changes.
 * @group Events
 */
export interface MediaPlayerVolumeChangeEvent {
    /**
     * Volume, from 0 to 1.
     */
    volume: number;
    /**
     * Whether the sound is muted.
     */
    muted: boolean;
}

/**
 * Event of the playback speed changes.
 * @group Events
 */
export interface MediaPlayerRateChangeEvent {
    /**
     * Playback speed, 1 for the normal speed.
     */
    playbackRate: number;
}

/**
 * Event of a media error.
 * @group Events
 */
export interface MediaPlayerErrorEvent {
    /**
     * Code of the `MediaError`: 1 aborted, 2 network, 3 decode, 4 source not supported.
     */
    code: number;
    /**
     * Message of the browser, if any.
     */
    message: string;
    /**
     * Browser event.
     */
    originalEvent?: Event;
}

/**
 * Texts of the component. `{0}` and `{1}` are replaced by values.
 * @group Interface
 */
export interface MediaPlayerLabels {
    /** Accessible name of a video player without `ariaLabel` or `ariaLabelledBy`. */
    videoPlayer: string;
    /** Accessible name of an audio player without `ariaLabel` or `ariaLabelledBy`. */
    audioPlayer: string;
    /** Name of the play button. */
    play: string;
    /** Name of the pause button. */
    pause: string;
    /** Name of the play button once the media ended. */
    replay: string;
    /** Name of the mute button. */
    mute: string;
    /** Name of the unmute button. */
    unmute: string;
    /** Name of the volume slider. */
    volume: string;
    /** Value text of the volume slider, `{0}` is the percentage. */
    volumeValue: string;
    /** Value text of the volume slider and announcement when the sound is muted. */
    muted: string;
    /** Announcement when the sound is unmuted, `{0}` is the volume percentage. */
    unmuted: string;
    /** Name of the seek slider. */
    seek: string;
    /** Value text of the seek slider, `{0}` is the position and `{1}` the duration. */
    timeOf: string;
    /** Value text of the seek slider before the duration is known. */
    unknownDuration: string;
    /**
     * A number of hours, as an ICU plural message: `{count}` (or `{0}`) is the number, such as `{count, plural, one {# hour} other {# hours}}`.
     * A text without plural, such as `{0} hours`, is still read for several hours, with `hour` for one.
     */
    hours: string;
    /** A number of minutes, as an ICU plural message: `{count}` (or `{0}`) is the number, such as `{count, plural, one {# minute} other {# minutes}}`. */
    minutes: string;
    /** A number of seconds, as an ICU plural message: `{count}` (or `{0}`) is the number, such as `{count, plural, one {# second} other {# seconds}}`. */
    seconds: string;
    /**
     * One hour, `{0}` is 1. Only read when `hours` is not a plural message.
     * @deprecated Write `hours` as an ICU plural message.
     */
    hour?: string;
    /**
     * One minute, `{0}` is 1. Only read when `minutes` is not a plural message.
     * @deprecated Write `minutes` as an ICU plural message.
     */
    minute?: string;
    /**
     * One second, `{0}` is 1. Only read when `seconds` is not a plural message.
     * @deprecated Write `seconds` as an ICU plural message.
     */
    second?: string;
    /** Name of the speed menu button, `{0}` is the current speed. */
    playbackSpeed: string;
    /** Name of the normal speed in the speed menu. */
    normalSpeed: string;
    /** Announcement of a speed change, `{0}` is the speed. */
    speedChanged: string;
    /** Name of the captions menu button. */
    captions: string;
    /** Name of the item that turns the captions off. */
    captionsOff: string;
    /** Announcement when captions are turned on, `{0}` is the track. */
    captionsOn: string;
    /** Announcement when captions are turned off. */
    captionsTurnedOff: string;
    /** Name of the chapters menu button. */
    chapters: string;
    /** Announcement of a chapter jump, `{0}` is its title. */
    chapterChanged: string;
    /** Name of the Picture-in-Picture button. */
    pictureInPicture: string;
    /** Name of the Picture-in-Picture button while the video is in a Picture-in-Picture window. */
    exitPictureInPicture: string;
    /** Name of the fullscreen button. */
    fullscreen: string;
    /** Name of the fullscreen button in fullscreen. */
    exitFullscreen: string;
    /** Name of the download link. */
    download: string;
    /** Announcement when playback starts. */
    playing: string;
    /** Announcement when playback pauses. */
    paused: string;
    /** Announcement when the media ends. */
    ended: string;
    /** Announcement of a jump in time, `{0}` is the new position. */
    seeked: string;
    /** Message when the media cannot be loaded or played. */
    error: string;
    /** Message of the `onError` event when none of the sources could be played. */
    noSource: string;
}

/**
 * Defines valid templates in MediaPlayer.
 * @group Templates
 */
export interface MediaPlayerTemplates {
    /**
     * Custom controls, in place of the default bar.
     * @param {MediaPlayerControlsTemplateContext} context - controls context.
     */
    controls(context: MediaPlayerControlsTemplateContext): TemplateRef<MediaPlayerControlsTemplateContext>;
    /**
     * Additional buttons after the time, at the start of the bar.
     * @param {MediaPlayerControlsTemplateContext} context - controls context.
     */
    start(context: MediaPlayerControlsTemplateContext): TemplateRef<MediaPlayerControlsTemplateContext>;
    /**
     * Additional buttons before the menus, at the end of the bar.
     * @param {MediaPlayerControlsTemplateContext} context - controls context.
     */
    end(context: MediaPlayerControlsTemplateContext): TemplateRef<MediaPlayerControlsTemplateContext>;
}
