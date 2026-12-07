import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/mediaplayer';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-mediaplayer p-component',
        `p-mediaplayer-${instance.type()}`,
        {
            'p-mediaplayer-playing': instance.playing(),
            'p-mediaplayer-fullscreen': instance.fullscreen(),
            'p-mediaplayer-controls-hidden': !instance.controlsVisible()
        }
    ],
    stage: 'p-mediaplayer-stage',
    media: 'p-mediaplayer-media',
    indicator: 'p-mediaplayer-indicator',
    loading: 'p-mediaplayer-loading',
    error: 'p-mediaplayer-error',
    captions: 'p-mediaplayer-captions',
    captionsText: 'p-mediaplayer-captions-text',
    controls: 'p-mediaplayer-controls',
    bar: 'p-mediaplayer-bar',
    icon: 'p-mediaplayer-icon',
    button: ({ action }) => ['p-mediaplayer-button', `p-mediaplayer-${action}-button`],
    buttonText: 'p-mediaplayer-button-text',
    seek: 'p-mediaplayer-seek p-mediaplayer-slider',
    volume: 'p-mediaplayer-volume',
    volumeSlider: 'p-mediaplayer-volume-slider p-mediaplayer-slider',
    sliderTrack: 'p-mediaplayer-slider-track',
    buffered: 'p-mediaplayer-buffered',
    sliderRange: 'p-mediaplayer-slider-range',
    sliderThumb: 'p-mediaplayer-slider-thumb',
    chapterMarker: 'p-mediaplayer-chapter-marker',
    tooltip: 'p-mediaplayer-tooltip',
    tooltipChapter: 'p-mediaplayer-tooltip-chapter',
    time: 'p-mediaplayer-time',
    spacer: 'p-mediaplayer-spacer',
    menu: 'p-mediaplayer-menu',
    menuItem: ({ checked }) => ['p-mediaplayer-menu-item', { 'p-mediaplayer-menu-item-checked': checked }],
    menuCheck: 'p-mediaplayer-menu-check',
    menuLabel: 'p-mediaplayer-menu-label',
    menuDetail: 'p-mediaplayer-menu-detail'
};

@Injectable()
export class MediaPlayerStyle extends BaseStyle {
    name = 'mediaplayer';

    style = style;

    classes = classes;
}

/**
 *
 * MediaPlayer plays a video or an audio file with accessible custom controls, captions, chapters and keyboard shortcuts.
 *
 * [Live Demo](https://exhaustive-ui.com/mediaplayer/)
 *
 * @module mediaplayerstyle
 *
 */
export enum MediaPlayerClasses {
    /**
     * Class name of the root element
     */
    root = 'p-mediaplayer',
    /**
     * Class name of the area of the video
     */
    stage = 'p-mediaplayer-stage',
    /**
     * Class name of the video or audio element
     */
    media = 'p-mediaplayer-media',
    /**
     * Class name of the play indicator of a paused video
     */
    indicator = 'p-mediaplayer-indicator',
    /**
     * Class name of the loading indicator
     */
    loading = 'p-mediaplayer-loading',
    /**
     * Class name of the error message
     */
    error = 'p-mediaplayer-error',
    /**
     * Class name of the captions
     */
    captions = 'p-mediaplayer-captions',
    /**
     * Class name of the text of the captions
     */
    captionsText = 'p-mediaplayer-captions-text',
    /**
     * Class name of the controls
     */
    controls = 'p-mediaplayer-controls',
    /**
     * Class name of the row of buttons
     */
    bar = 'p-mediaplayer-bar',
    /**
     * Class name of the icons
     */
    icon = 'p-mediaplayer-icon',
    /**
     * Class name of the buttons
     */
    button = 'p-mediaplayer-button',
    /**
     * Class name of the text of a button
     */
    buttonText = 'p-mediaplayer-button-text',
    /**
     * Class name of the seek slider
     */
    seek = 'p-mediaplayer-seek',
    /**
     * Class name of the group of the mute button and the volume slider
     */
    volume = 'p-mediaplayer-volume',
    /**
     * Class name of the volume slider
     */
    volumeSlider = 'p-mediaplayer-volume-slider',
    /**
     * Class name of the track of the sliders
     */
    sliderTrack = 'p-mediaplayer-slider-track',
    /**
     * Class name of the buffered range
     */
    buffered = 'p-mediaplayer-buffered',
    /**
     * Class name of the filled part of the sliders
     */
    sliderRange = 'p-mediaplayer-slider-range',
    /**
     * Class name of the thumb of the sliders
     */
    sliderThumb = 'p-mediaplayer-slider-thumb',
    /**
     * Class name of the chapter markers
     */
    chapterMarker = 'p-mediaplayer-chapter-marker',
    /**
     * Class name of the time tooltip
     */
    tooltip = 'p-mediaplayer-tooltip',
    /**
     * Class name of the chapter in the time tooltip
     */
    tooltipChapter = 'p-mediaplayer-tooltip-chapter',
    /**
     * Class name of the time
     */
    time = 'p-mediaplayer-time',
    /**
     * Class name of the space between the start and the end of the bar
     */
    spacer = 'p-mediaplayer-spacer',
    /**
     * Class name of the menus
     */
    menu = 'p-mediaplayer-menu',
    /**
     * Class name of the menu items
     */
    menuItem = 'p-mediaplayer-menu-item',
    /**
     * Class name of the check of a menu item
     */
    menuCheck = 'p-mediaplayer-menu-check',
    /**
     * Class name of the label of a menu item
     */
    menuLabel = 'p-mediaplayer-menu-label',
    /**
     * Class name of the detail of a menu item
     */
    menuDetail = 'p-mediaplayer-menu-detail'
}
