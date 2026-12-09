# Angular MediaPlayer Component

MediaPlayer plays a video or an audio file with accessible custom controls: a seek slider with the buffered range and chapter markers, volume, playback speed, captions rendered by the component, Picture-in-Picture, fullscreen and keyboard shortcuts. It wraps the native media element, with no dependency.

## Basic

MediaPlayer wraps a native video element with its own controls: play and pause, a seek slider that shows the buffered part and the time under the pointer, the current and total time, the volume, the playback speed, and fullscreen and Picture-in-Picture where the browser supports them. src takes a single file; sources lists several formats, and the browser plays the first one it supports. poster is displayed until the video plays. The controls hide during playback after a few seconds without activity, and come back when the pointer moves or a key is pressed. Click the video to play or pause it, double-click it for fullscreen.

```typescript
import { Component } from '@angular/core';
import { MediaPlayerModule, MediaPlayerSource } from '@exhaustive-ui/core/mediaplayer';

@Component({
    template: `
        <div class="card">
            <p-media-player [sources]="sources" poster="/demo/media/poster.jpg" ariaLabel="Test pattern clip" class="max-w-2xl mx-auto" />
        </div>
    `,
    standalone: true,
    imports: [MediaPlayerModule]
})
export class MediaplayerBasicDemo {
    sources: MediaPlayerSource[] = [
        { src: '/demo/media/sample.webm', type: 'video/webm' },
        { src: '/demo/media/sample.mp4', type: 'video/mp4' }
    ];
}
```

## Captions and Subtitles

tracks lists WebVTT files. Captions and subtitles appear in the captions menu with an Off item, and the track marked default is on from the start. The player displays the captions itself rather than letting the browser draw them: they are styled by the design tokens, they move up when the controls are visible so that the two never overlap, they keep their size relative to the player, and they stay on screen in fullscreen. The C key turns them on and off.

```typescript
import { Component } from '@angular/core';
import { MediaPlayerModule, MediaPlayerSource, MediaPlayerTrack } from '@exhaustive-ui/core/mediaplayer';

@Component({
    template: `
        <div class="card">
            <p-media-player [sources]="sources" [tracks]="tracks" poster="/demo/media/poster.jpg" ariaLabel="Test pattern clip with captions" class="max-w-2xl mx-auto" />
        </div>
    `,
    standalone: true,
    imports: [MediaPlayerModule]
})
export class MediaplayerCaptionsDemo {
    sources: MediaPlayerSource[] = [
        { src: '/demo/media/sample.webm', type: 'video/webm' },
        { src: '/demo/media/sample.mp4', type: 'video/mp4' }
    ];

    tracks: MediaPlayerTrack[] = [
        { kind: 'captions', src: '/demo/media/captions-en.vtt', srclang: 'en', label: 'English', default: true },
        { kind: 'subtitles', src: '/demo/media/captions-fr.vtt', srclang: 'fr', label: 'Français' }
    ];
}
```

## Chapters

A track of kind chapters divides the media into chapters: they are listed in the chapters menu with their start time, marked on the seek slider, named in the time tooltip and read with the position by screen readers. chapters sets them from code instead, with a start in seconds and a title ; the end of each chapter is the start of the next one.

```typescript
import { Component } from '@angular/core';
import { MediaPlayerChapter, MediaPlayerModule, MediaPlayerSource, MediaPlayerTrack } from '@exhaustive-ui/core/mediaplayer';

@Component({
    template: `
        <div class="card grid gap-6 lg:grid-cols-2">
            <p-media-player [sources]="sources" [tracks]="tracks" ariaLabel="Clip with a chapters track" />
            <p-media-player [sources]="sources" [chapters]="chapters" ariaLabel="Clip with chapters from code" />
        </div>
    `,
    standalone: true,
    imports: [MediaPlayerModule]
})
export class MediaplayerChaptersDemo {
    sources: MediaPlayerSource[] = [
        { src: '/demo/media/sample.webm', type: 'video/webm' },
        { src: '/demo/media/sample.mp4', type: 'video/mp4' }
    ];

    tracks: MediaPlayerTrack[] = [{ kind: 'chapters', src: '/demo/media/chapters.vtt', srclang: 'en' }];

    chapters: MediaPlayerChapter[] = [
        { start: 0, title: 'Opening' },
        { start: 6, title: 'Second half' }
    ];
}
```

## Audio

type set to audio plays an audio element in a compact bar: the current time, the seek slider and the duration sit between the play button and the volume, and there is no video area, no fullscreen and no Picture-in-Picture. Captions are displayed above the bar, as a transcript line for listeners who cannot hear the sound. The controls never hide.

```typescript
import { Component } from '@angular/core';
import { MediaPlayerModule, MediaPlayerTrack } from '@exhaustive-ui/core/mediaplayer';

@Component({
    template: `
        <div class="card">
            <p-media-player type="audio" src="/demo/media/chord.m4a" [tracks]="tracks" ariaLabel="A major chord" download="chord.m4a" class="max-w-xl mx-auto" />
        </div>
    `,
    standalone: true,
    imports: [MediaPlayerModule]
})
export class MediaplayerAudioDemo {
    tracks: MediaPlayerTrack[] = [{ kind: 'captions', src: '/demo/media/chord-captions.vtt', srclang: 'en', label: 'English', default: true }];
}
```

## Options

playbackRates sets the speeds of the speed menu, and an empty list hides it. showVolume , showSpeed , showCaptions , showChapters , showFullscreen and pictureInPicture hide a control; download adds a download link, named after the file or after the string it is given. autoHide set to false keeps the controls visible during playback, hideDelay changes the time before they hide, and seekStep and jumpStep the seconds moved by the arrow keys and by J and L . loop , preload , playsInline and crossOrigin are passed to the media element. autoplay only works for muted media in most browsers, so set muted with it: a video that starts on its own with sound is blocked, and it surprises users of screen readers.

```typescript
import { Component } from '@angular/core';
import { MediaPlayerModule, MediaPlayerSource } from '@exhaustive-ui/core/mediaplayer';

@Component({
    template: `
        <div class="card">
            <p-media-player [sources]="sources" [playbackRates]="[0.75, 1, 1.5]" [download]="true" [autoHide]="false" [seekStep]="2" [loop]="true" [pictureInPicture]="false" ariaLabel="Looping clip" class="max-w-2xl mx-auto" />
        </div>
    `,
    standalone: true,
    imports: [MediaPlayerModule]
})
export class MediaplayerOptionsDemo {
    sources: MediaPlayerSource[] = [
        { src: '/demo/media/sample.webm', type: 'video/webm' },
        { src: '/demo/media/sample.mp4', type: 'video/mp4' }
    ];
}
```

## Events and Methods

The player emits onPlay , onPause , onTimeUpdate , onEnded , onVolumeChange , onRateChange and onError . volume , muted and playbackRate are two-way bindable, and its state is readable as signals: playing() , currentTime() , duration() , currentChapter() ... The methods play() , pause() , togglePlay() , seek(time) , skip(seconds) , setVolume(volume) , setCaptions(index) , toggleFullscreen() and togglePictureInPicture() control it from the outside, and media gives the native element.

```typescript
import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { MediaPlayerModule, MediaPlayerSource, MediaPlayerTimeUpdateEvent } from '@exhaustive-ui/core/mediaplayer';

@Component({
    template: `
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
    `,
    standalone: true,
    imports: [MediaPlayerModule, ButtonModule]
})
export class MediaplayerApiDemo {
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
```

## Templates

The start and end templates add buttons to the bar, after the time and before the menus. The controls template replaces the whole bar. They receive the state of the player as implicit variable, with playing , currentTime , duration , volume , muted , chapter ..., and the player to call its methods. Give your buttons a visible or accessible name; the keyboard shortcuts keep working with custom controls.

```typescript
import { Component } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { MediaPlayerModule, MediaPlayerSource } from '@exhaustive-ui/core/mediaplayer';

@Component({
    template: `
        <div class="card grid gap-6 lg:grid-cols-2">
            <p-media-player [sources]="sources" [showSpeed]="false" ariaLabel="Clip with extra buttons">
                <ng-template #start let-player="player">
                    <button type="button" class="p-mediaplayer-button" (click)="player.skip(-10)">Back 10 s</button>
                    <button type="button" class="p-mediaplayer-button" (click)="player.skip(10)">Forward 10 s</button>
                </ng-template>
            </p-media-player>
            <p-media-player [sources]="sources" [autoHide]="false" ariaLabel="Clip with custom controls">
                <ng-template #controls let-state let-player="player">
                    <div class="flex items-center gap-3 px-1">
                        <p-button [label]="state.playing ? 'Pause' : 'Play'" [icon]="state.playing ? 'pi pi-pause' : 'pi pi-play'" size="small" (onClick)="player.togglePlay()" />
                        <span class="text-sm tabular-nums">{{ state.currentTime.toFixed(1) }} / {{ state.duration.toFixed(1) }} s</span>
                        <p-button [label]="state.muted ? 'Unmute' : 'Mute'" size="small" severity="secondary" (onClick)="player.toggleMute()" class="ms-auto" />
                    </div>
                </ng-template>
            </p-media-player>
        </div>
    `,
    standalone: true,
    imports: [MediaPlayerModule, ButtonModule]
})
export class MediaplayerTemplateDemo {
    sources: MediaPlayerSource[] = [
        { src: '/demo/media/sample.webm', type: 'video/webm' },
        { src: '/demo/media/sample.mp4', type: 'video/mp4' }
    ];
}
```

## Limitations

MediaPlayer relies on the media elements of the browser, without a dependency, which sets a few limits: it plays the formats the browser supports, from a URL: no adaptive streaming (HLS or DASH) out of the box, though the native element from media can be given to a streaming library; tracks and media on another origin need CORS headers and the crossOrigin input; captions are WebVTT files, rendered as plain text without the positions and styles of the cues; Picture-in-Picture is not available in every browser yet: its button only appears where the browser supports it, and the captions of the component are not shown in the Picture-in-Picture window; on iPhone, where pages cannot go fullscreen, the fullscreen button opens the player of the system, which shows its own controls and draws the captions itself; browsers block playback with sound until the user interacts with the page, and some of them block audio elements until then even when muted; during the server rendering, the media element and the controls are rendered, and the fullscreen and Picture-in-Picture buttons appear once the page runs in the browser.

## Accessibility

Screen Reader The player is a region named "Video player" or "Audio player"; ariaLabel and ariaLabelledBy give it the name of the media. Every button has a name that follows its state, "Play" or "Pause", "Mute" or "Unmute", "Fullscreen" or "Exit fullscreen", and the speed button includes the current speed, which it also displays. The seek and volume controls follow the slider pattern: the slider role with aria-valuemin , aria-valuemax and aria-valuenow , and an aria-valuetext that reads the position as a duration, "1 minute 5 seconds of 3 minutes", followed by the current chapter, and the volume as a percentage or "Muted". The speed, captions and chapters menus follow the menu button pattern, with menuitemradio items whose aria-checked marks the current choice. A polite live region announces the changes that have no other feedback: playing, paused and ended, a jump made with a shortcut, the volume changed with the arrow keys, muted and unmuted, a new speed, captions on and off, a chapter, and errors. Every text comes from labels or from the mediaPlayer section of the translation , such as provideExhaustive({{ '{' }} translation: {{ '{' }} mediaPlayer: {{ '{' }} play: 'Lire' {{ '}' }} {{ '}' }} {{ '}' }}) ; the times read aloud use the ICU plural messages hours , minutes and seconds . Captions are displayed by the component, in the language of their track, and the play indicator over the video is hidden from assistive technologies, as are the time tooltip and the loading spinner. The controls of a playing video fade out without activity but stay in the page: they come back on any pointer move or key press, and stay visible while the keyboard focus is in them, while a menu is open and while a slider is dragged.

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host's DOM element, a region named after the player. |
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element, the host. |
| stage | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the focusable area that holds the video, the captions and the controls. |
| media | PassThroughOption<HTMLMediaElement, I> | Used to pass attributes to the native video or audio element. |
| indicator | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the play indicator in the middle of a paused video. |
| loading | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the loading indicator. |
| error | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the error message. |
| captions | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the element that displays the captions. |
| captionsText | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the text of the captions. |
| controls | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the bar of the controls. |
| button | PassThroughOption<HTMLAnchorElement \| HTMLButtonElement, I> | Used to pass attributes to each button of the controls. |
| bar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the row of buttons of the controls. |
| seek | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the seek slider. |
| sliderTrack | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the track of the seek and volume sliders. |
| buffered | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the buffered part of the seek slider. |
| sliderRange | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the filled part of the seek and volume sliders. |
| sliderThumb | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the thumb of the seek and volume sliders. |
| chapterMarker | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to each chapter marker of the seek slider. |
| tooltip | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the time tooltip of the seek slider. |
| time | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the current and total time. |
| volume | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the group of the mute button and the volume slider. |
| volumeSlider | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the volume slider. |
| menu | PassThroughOption<HTMLUListElement, I> | Used to pass attributes to the popup menus of the speed, the captions and the chapters. |
| menuItem | PassThroughOption<HTMLLIElement, I> | Used to pass attributes to each item of the popup menus. |
| liveRegion | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the polite live region that announces the changes of state. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-mediaplayer | Class name of the root element |
| p-mediaplayer-stage | Class name of the area of the video |
| p-mediaplayer-media | Class name of the video or audio element |
| p-mediaplayer-indicator | Class name of the play indicator of a paused video |
| p-mediaplayer-loading | Class name of the loading indicator |
| p-mediaplayer-error | Class name of the error message |
| p-mediaplayer-captions | Class name of the captions |
| p-mediaplayer-captions-text | Class name of the text of the captions |
| p-mediaplayer-controls | Class name of the controls |
| p-mediaplayer-bar | Class name of the row of buttons |
| p-mediaplayer-icon | Class name of the icons |
| p-mediaplayer-button | Class name of the buttons |
| p-mediaplayer-button-text | Class name of the text of a button |
| p-mediaplayer-seek | Class name of the seek slider |
| p-mediaplayer-volume | Class name of the group of the mute button and the volume slider |
| p-mediaplayer-volume-slider | Class name of the volume slider |
| p-mediaplayer-slider-track | Class name of the track of the sliders |
| p-mediaplayer-buffered | Class name of the buffered range |
| p-mediaplayer-slider-range | Class name of the filled part of the sliders |
| p-mediaplayer-slider-thumb | Class name of the thumb of the sliders |
| p-mediaplayer-chapter-marker | Class name of the chapter markers |
| p-mediaplayer-tooltip | Class name of the time tooltip |
| p-mediaplayer-tooltip-chapter | Class name of the chapter in the time tooltip |
| p-mediaplayer-time | Class name of the time |
| p-mediaplayer-spacer | Class name of the space between the start and the end of the bar |
| p-mediaplayer-menu | Class name of the menus |
| p-mediaplayer-menu-item | Class name of the menu items |
| p-mediaplayer-menu-check | Class name of the check of a menu item |
| p-mediaplayer-menu-label | Class name of the label of a menu item |
| p-mediaplayer-menu-detail | Class name of the detail of a menu item |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| mediaplayer.border.radius | --p-mediaplayer-border-radius | Border radius of root |
| mediaplayer.color | --p-mediaplayer-color | Color of root |
| mediaplayer.transition.duration | --p-mediaplayer-transition-duration | Transition duration of root |
| mediaplayer.focus.ring.width | --p-mediaplayer-focus-ring-width | Focus ring width of root |
| mediaplayer.focus.ring.style | --p-mediaplayer-focus-ring-style | Focus ring style of root |
| mediaplayer.focus.ring.color | --p-mediaplayer-focus-ring-color | Focus ring color of root |
| mediaplayer.focus.ring.offset | --p-mediaplayer-focus-ring-offset | Focus ring offset of root |
| mediaplayer.focus.ring.shadow | --p-mediaplayer-focus-ring-shadow | Focus ring shadow of root |
| mediaplayer.stage.background | --p-mediaplayer-stage-background | Background of the video area, behind the letterboxing |
| mediaplayer.controls.background | --p-mediaplayer-controls-background | Background of the controls over a video |
| mediaplayer.controls.color | --p-mediaplayer-controls-color | Color of the controls over a video |
| mediaplayer.controls.padding | --p-mediaplayer-controls-padding | Padding of the controls over a video |
| mediaplayer.controls.gap | --p-mediaplayer-controls-gap | Gap between the seek slider and the buttons over a video |
| mediaplayer.controls.hide.duration | --p-mediaplayer-controls-hide-duration | Duration of the fade of the controls |
| mediaplayer.controls.focus.ring.color | --p-mediaplayer-controls-focus-ring-color | Focus ring color of the controls over a video |
| mediaplayer.bar.background | --p-mediaplayer-bar-background | Background of the bar of an audio player |
| mediaplayer.bar.border.color | --p-mediaplayer-bar-border-color | Border color of the bar of an audio player |
| mediaplayer.bar.color | --p-mediaplayer-bar-color | Color of the bar of an audio player |
| mediaplayer.bar.padding | --p-mediaplayer-bar-padding | Padding of the bar of an audio player |
| mediaplayer.bar.gap | --p-mediaplayer-bar-gap | Gap between the controls |
| mediaplayer.button.size | --p-mediaplayer-button-size | Width and height of button |
| mediaplayer.button.border.radius | --p-mediaplayer-button-border-radius | Border radius of button |
| mediaplayer.button.icon.size | --p-mediaplayer-button-icon-size | Icon size of button |
| mediaplayer.button.color | --p-mediaplayer-button-color | Color of button in an audio player |
| mediaplayer.button.hover.color | --p-mediaplayer-button-hover-color | Hover color of button in an audio player |
| mediaplayer.button.hover.background | --p-mediaplayer-button-hover-background | Hover background of button in an audio player |
| mediaplayer.button.overlay.color | --p-mediaplayer-button-overlay-color | Color of button over a video |
| mediaplayer.button.overlay.hover.background | --p-mediaplayer-button-overlay-hover-background | Hover background of button over a video |
| mediaplayer.button.font.size | --p-mediaplayer-button-font-size | Font size of the text of the speed button |
| mediaplayer.button.font.weight | --p-mediaplayer-button-font-weight | Font weight of the text of the speed button |
| mediaplayer.slider.track.size | --p-mediaplayer-slider-track-size | Height of the track of slider |
| mediaplayer.slider.track.hover.size | --p-mediaplayer-slider-track-hover-size | Height of the track of slider on hover and focus |
| mediaplayer.slider.track.border.radius | --p-mediaplayer-slider-track-border-radius | Border radius of the track of slider |
| mediaplayer.slider.thumb.size | --p-mediaplayer-slider-thumb-size | Size of the thumb of slider |
| mediaplayer.slider.range.background | --p-mediaplayer-slider-range-background | Background of the filled part of slider in an audio player |
| mediaplayer.slider.thumb.background | --p-mediaplayer-slider-thumb-background | Background of the thumb of slider in an audio player |
| mediaplayer.slider.overlay.track.background | --p-mediaplayer-slider-overlay-track-background | Background of the track of slider over a video |
| mediaplayer.slider.overlay.buffered.background | --p-mediaplayer-slider-overlay-buffered-background | Background of the buffered part of the seek slider over a video |
| mediaplayer.slider.overlay.range.background | --p-mediaplayer-slider-overlay-range-background | Background of the filled part of slider over a video |
| mediaplayer.slider.overlay.thumb.background | --p-mediaplayer-slider-overlay-thumb-background | Background of the thumb of slider over a video |
| mediaplayer.slider.volume.width | --p-mediaplayer-slider-volume-width | Width of the volume slider |
| mediaplayer.slider.track.background | --p-mediaplayer-slider-track-background | Background of the track of slider in an audio player |
| mediaplayer.slider.buffered.background | --p-mediaplayer-slider-buffered-background | Background of the buffered part of the seek slider in an audio player |
| mediaplayer.chapter.marker.width | --p-mediaplayer-chapter-marker-width | Width of chapter marker |
| mediaplayer.chapter.marker.overlay.background | --p-mediaplayer-chapter-marker-overlay-background | Background of chapter marker over a video |
| mediaplayer.chapter.marker.background | --p-mediaplayer-chapter-marker-background | Background of chapter marker in an audio player |
| mediaplayer.time.font.size | --p-mediaplayer-time-font-size | Font size of time |
| mediaplayer.time.color | --p-mediaplayer-time-color | Color of time in an audio player |
| mediaplayer.time.overlay.color | --p-mediaplayer-time-overlay-color | Color of time over a video |
| mediaplayer.captions.background | --p-mediaplayer-captions-background | Background of captions over a video |
| mediaplayer.captions.color | --p-mediaplayer-captions-color | Color of captions over a video |
| mediaplayer.captions.font.size | --p-mediaplayer-captions-font-size | Font size of captions over a video, relative to the width of the player |
| mediaplayer.captions.font.weight | --p-mediaplayer-captions-font-weight | Font weight of captions |
| mediaplayer.captions.line.height | --p-mediaplayer-captions-line-height | Line height of captions |
| mediaplayer.captions.padding | --p-mediaplayer-captions-padding | Padding of captions |
| mediaplayer.captions.border.radius | --p-mediaplayer-captions-border-radius | Border radius of captions |
| mediaplayer.captions.offset | --p-mediaplayer-captions-offset | Space between captions and the bottom of the video or the controls |
| mediaplayer.captions.audio.color | --p-mediaplayer-captions-audio-color | Color of captions in an audio player |
| mediaplayer.captions.audio.font.size | --p-mediaplayer-captions-audio-font-size | Font size of captions in an audio player |
| mediaplayer.indicator.size | --p-mediaplayer-indicator-size | Size of the play indicator of a paused video |
| mediaplayer.indicator.icon.size | --p-mediaplayer-indicator-icon-size | Icon size of the play indicator |
| mediaplayer.indicator.background | --p-mediaplayer-indicator-background | Background of the play indicator |
| mediaplayer.indicator.color | --p-mediaplayer-indicator-color | Color of the play indicator |
| mediaplayer.tooltip.background | --p-mediaplayer-tooltip-background | Background of the time tooltip |
| mediaplayer.tooltip.color | --p-mediaplayer-tooltip-color | Color of the time tooltip |
| mediaplayer.tooltip.padding | --p-mediaplayer-tooltip-padding | Padding of the time tooltip |
| mediaplayer.tooltip.border.radius | --p-mediaplayer-tooltip-border-radius | Border radius of the time tooltip |
| mediaplayer.tooltip.font.size | --p-mediaplayer-tooltip-font-size | Font size of the time tooltip |
| mediaplayer.menu.background | --p-mediaplayer-menu-background | Background of menu |
| mediaplayer.menu.border.color | --p-mediaplayer-menu-border-color | Border color of menu |
| mediaplayer.menu.color | --p-mediaplayer-menu-color | Color of menu |
| mediaplayer.menu.border.radius | --p-mediaplayer-menu-border-radius | Border radius of menu |
| mediaplayer.menu.shadow | --p-mediaplayer-menu-shadow | Shadow of menu |
| mediaplayer.menu.padding | --p-mediaplayer-menu-padding | Padding of menu |
| mediaplayer.menu.gap | --p-mediaplayer-menu-gap | Gap between the items of menu |
| mediaplayer.menu.min.width | --p-mediaplayer-menu-min-width | Minimum width of menu |
| mediaplayer.menu.max.height | --p-mediaplayer-menu-max-height | Maximum height of menu |
| mediaplayer.menu.item.padding | --p-mediaplayer-menu-item-padding | Padding of menu item |
| mediaplayer.menu.item.border.radius | --p-mediaplayer-menu-item-border-radius | Border radius of menu item |
| mediaplayer.menu.item.gap | --p-mediaplayer-menu-item-gap | Gap of menu item |
| mediaplayer.menu.item.color | --p-mediaplayer-menu-item-color | Color of menu item |
| mediaplayer.menu.item.focus.background | --p-mediaplayer-menu-item-focus-background | Focus background of menu item |
| mediaplayer.menu.item.focus.color | --p-mediaplayer-menu-item-focus-color | Focus color of menu item |
| mediaplayer.menu.item.checked.background | --p-mediaplayer-menu-item-checked-background | Background of the checked menu item |
| mediaplayer.menu.item.checked.color | --p-mediaplayer-menu-item-checked-color | Color of the checked menu item |
| mediaplayer.menu.item.checked.focus.background | --p-mediaplayer-menu-item-checked-focus-background | Focus background of the checked menu item |
| mediaplayer.menu.item.checked.focus.color | --p-mediaplayer-menu-item-checked-focus-color | Focus color of the checked menu item |
| mediaplayer.menu.item.detail.color | --p-mediaplayer-menu-item-detail-color | Color of the time of a chapter |
| mediaplayer.error.color | --p-mediaplayer-error-color | Color of the error message over a video |
| mediaplayer.error.background | --p-mediaplayer-error-background | Background of the error message over a video |
| mediaplayer.error.padding | --p-mediaplayer-error-padding | Padding of the error message |
| mediaplayer.error.audio.color | --p-mediaplayer-error-audio-color | Color of the error message in an audio player |

