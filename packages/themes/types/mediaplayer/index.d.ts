/**
 *
 * MediaPlayer Design Tokens
 *
 * @module mediaplayer
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace MediaPlayerTokenSections {
    interface Root {
        /**
         * Border radius of root
         *
         * @designToken mediaplayer.border.radius
         */
        borderRadius?: string;
        /**
         * Color of root
         *
         * @designToken mediaplayer.color
         */
        color?: string;
        /**
         * Transition duration of root
         *
         * @designToken mediaplayer.transition.duration
         */
        transitionDuration?: string;
        /**
         * Focus ring of root
         */
        focusRing?: {
            /**
             * Focus ring width of root
             *
             * @designToken mediaplayer.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of root
             *
             * @designToken mediaplayer.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of root
             *
             * @designToken mediaplayer.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of root
             *
             * @designToken mediaplayer.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of root
             *
             * @designToken mediaplayer.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Stage {
        /**
         * Background of the video area, behind the letterboxing
         *
         * @designToken mediaplayer.stage.background
         */
        background?: string;
    }

    interface Controls {
        /**
         * Background of the controls over a video
         *
         * @designToken mediaplayer.controls.background
         */
        background?: string;
        /**
         * Color of the controls over a video
         *
         * @designToken mediaplayer.controls.color
         */
        color?: string;
        /**
         * Padding of the controls over a video
         *
         * @designToken mediaplayer.controls.padding
         */
        padding?: string;
        /**
         * Gap between the seek slider and the buttons over a video
         *
         * @designToken mediaplayer.controls.gap
         */
        gap?: string;
        /**
         * Duration of the fade of the controls
         *
         * @designToken mediaplayer.controls.hide.duration
         */
        hideDuration?: string;
        /**
         * Focus ring color of the controls over a video
         *
         * @designToken mediaplayer.controls.focus.ring.color
         */
        focusRingColor?: string;
    }

    interface Bar {
        /**
         * Background of the bar of an audio player
         *
         * @designToken mediaplayer.bar.background
         */
        background?: string;
        /**
         * Border color of the bar of an audio player
         *
         * @designToken mediaplayer.bar.border.color
         */
        borderColor?: string;
        /**
         * Color of the bar of an audio player
         *
         * @designToken mediaplayer.bar.color
         */
        color?: string;
        /**
         * Padding of the bar of an audio player
         *
         * @designToken mediaplayer.bar.padding
         */
        padding?: string;
        /**
         * Gap between the controls
         *
         * @designToken mediaplayer.bar.gap
         */
        gap?: string;
    }

    interface Button {
        /**
         * Width and height of button
         *
         * @designToken mediaplayer.button.size
         */
        size?: string;
        /**
         * Border radius of button
         *
         * @designToken mediaplayer.button.border.radius
         */
        borderRadius?: string;
        /**
         * Icon size of button
         *
         * @designToken mediaplayer.button.icon.size
         */
        iconSize?: string;
        /**
         * Color of button in an audio player
         *
         * @designToken mediaplayer.button.color
         */
        color?: string;
        /**
         * Hover color of button in an audio player
         *
         * @designToken mediaplayer.button.hover.color
         */
        hoverColor?: string;
        /**
         * Hover background of button in an audio player
         *
         * @designToken mediaplayer.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Color of button over a video
         *
         * @designToken mediaplayer.button.overlay.color
         */
        overlayColor?: string;
        /**
         * Hover background of button over a video
         *
         * @designToken mediaplayer.button.overlay.hover.background
         */
        overlayHoverBackground?: string;
        /**
         * Font size of the text of the speed button
         *
         * @designToken mediaplayer.button.font.size
         */
        fontSize?: string;
        /**
         * Font weight of the text of the speed button
         *
         * @designToken mediaplayer.button.font.weight
         */
        fontWeight?: string;
    }

    interface Slider {
        /**
         * Height of the track of slider
         *
         * @designToken mediaplayer.slider.track.size
         */
        trackSize?: string;
        /**
         * Height of the track of slider on hover and focus
         *
         * @designToken mediaplayer.slider.track.hover.size
         */
        trackHoverSize?: string;
        /**
         * Border radius of the track of slider
         *
         * @designToken mediaplayer.slider.track.border.radius
         */
        trackBorderRadius?: string;
        /**
         * Size of the thumb of slider
         *
         * @designToken mediaplayer.slider.thumb.size
         */
        thumbSize?: string;
        /**
         * Background of the filled part of slider in an audio player
         *
         * @designToken mediaplayer.slider.range.background
         */
        rangeBackground?: string;
        /**
         * Background of the thumb of slider in an audio player
         *
         * @designToken mediaplayer.slider.thumb.background
         */
        thumbBackground?: string;
        /**
         * Background of the track of slider over a video
         *
         * @designToken mediaplayer.slider.overlay.track.background
         */
        overlayTrackBackground?: string;
        /**
         * Background of the buffered part of the seek slider over a video
         *
         * @designToken mediaplayer.slider.overlay.buffered.background
         */
        overlayBufferedBackground?: string;
        /**
         * Background of the filled part of slider over a video
         *
         * @designToken mediaplayer.slider.overlay.range.background
         */
        overlayRangeBackground?: string;
        /**
         * Background of the thumb of slider over a video
         *
         * @designToken mediaplayer.slider.overlay.thumb.background
         */
        overlayThumbBackground?: string;
        /**
         * Width of the volume slider
         *
         * @designToken mediaplayer.slider.volume.width
         */
        volumeWidth?: string;
        /**
         * Background of the track of slider in an audio player
         *
         * @designToken mediaplayer.slider.track.background
         */
        trackBackground?: string;
        /**
         * Background of the buffered part of the seek slider in an audio player
         *
         * @designToken mediaplayer.slider.buffered.background
         */
        bufferedBackground?: string;
    }

    interface ChapterMarker {
        /**
         * Width of chapter marker
         *
         * @designToken mediaplayer.chapter.marker.width
         */
        width?: string;
        /**
         * Background of chapter marker over a video
         *
         * @designToken mediaplayer.chapter.marker.overlay.background
         */
        overlayBackground?: string;
        /**
         * Background of chapter marker in an audio player
         *
         * @designToken mediaplayer.chapter.marker.background
         */
        background?: string;
    }

    interface Time {
        /**
         * Font size of time
         *
         * @designToken mediaplayer.time.font.size
         */
        fontSize?: string;
        /**
         * Color of time in an audio player
         *
         * @designToken mediaplayer.time.color
         */
        color?: string;
        /**
         * Color of time over a video
         *
         * @designToken mediaplayer.time.overlay.color
         */
        overlayColor?: string;
    }

    interface Captions {
        /**
         * Background of captions over a video
         *
         * @designToken mediaplayer.captions.background
         */
        background?: string;
        /**
         * Color of captions over a video
         *
         * @designToken mediaplayer.captions.color
         */
        color?: string;
        /**
         * Font size of captions over a video, relative to the width of the player
         *
         * @designToken mediaplayer.captions.font.size
         */
        fontSize?: string;
        /**
         * Font weight of captions
         *
         * @designToken mediaplayer.captions.font.weight
         */
        fontWeight?: string;
        /**
         * Line height of captions
         *
         * @designToken mediaplayer.captions.line.height
         */
        lineHeight?: string;
        /**
         * Padding of captions
         *
         * @designToken mediaplayer.captions.padding
         */
        padding?: string;
        /**
         * Border radius of captions
         *
         * @designToken mediaplayer.captions.border.radius
         */
        borderRadius?: string;
        /**
         * Space between captions and the bottom of the video or the controls
         *
         * @designToken mediaplayer.captions.offset
         */
        offset?: string;
        /**
         * Color of captions in an audio player
         *
         * @designToken mediaplayer.captions.audio.color
         */
        audioColor?: string;
        /**
         * Font size of captions in an audio player
         *
         * @designToken mediaplayer.captions.audio.font.size
         */
        audioFontSize?: string;
    }

    interface Indicator {
        /**
         * Size of the play indicator of a paused video
         *
         * @designToken mediaplayer.indicator.size
         */
        size?: string;
        /**
         * Icon size of the play indicator
         *
         * @designToken mediaplayer.indicator.icon.size
         */
        iconSize?: string;
        /**
         * Background of the play indicator
         *
         * @designToken mediaplayer.indicator.background
         */
        background?: string;
        /**
         * Color of the play indicator
         *
         * @designToken mediaplayer.indicator.color
         */
        color?: string;
    }

    interface Tooltip {
        /**
         * Background of the time tooltip
         *
         * @designToken mediaplayer.tooltip.background
         */
        background?: string;
        /**
         * Color of the time tooltip
         *
         * @designToken mediaplayer.tooltip.color
         */
        color?: string;
        /**
         * Padding of the time tooltip
         *
         * @designToken mediaplayer.tooltip.padding
         */
        padding?: string;
        /**
         * Border radius of the time tooltip
         *
         * @designToken mediaplayer.tooltip.border.radius
         */
        borderRadius?: string;
        /**
         * Font size of the time tooltip
         *
         * @designToken mediaplayer.tooltip.font.size
         */
        fontSize?: string;
    }

    interface Menu {
        /**
         * Background of menu
         *
         * @designToken mediaplayer.menu.background
         */
        background?: string;
        /**
         * Border color of menu
         *
         * @designToken mediaplayer.menu.border.color
         */
        borderColor?: string;
        /**
         * Color of menu
         *
         * @designToken mediaplayer.menu.color
         */
        color?: string;
        /**
         * Border radius of menu
         *
         * @designToken mediaplayer.menu.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of menu
         *
         * @designToken mediaplayer.menu.shadow
         */
        shadow?: string;
        /**
         * Padding of menu
         *
         * @designToken mediaplayer.menu.padding
         */
        padding?: string;
        /**
         * Gap between the items of menu
         *
         * @designToken mediaplayer.menu.gap
         */
        gap?: string;
        /**
         * Minimum width of menu
         *
         * @designToken mediaplayer.menu.min.width
         */
        minWidth?: string;
        /**
         * Maximum height of menu
         *
         * @designToken mediaplayer.menu.max.height
         */
        maxHeight?: string;
    }

    interface MenuItem {
        /**
         * Padding of menu item
         *
         * @designToken mediaplayer.menu.item.padding
         */
        padding?: string;
        /**
         * Border radius of menu item
         *
         * @designToken mediaplayer.menu.item.border.radius
         */
        borderRadius?: string;
        /**
         * Gap of menu item
         *
         * @designToken mediaplayer.menu.item.gap
         */
        gap?: string;
        /**
         * Color of menu item
         *
         * @designToken mediaplayer.menu.item.color
         */
        color?: string;
        /**
         * Focus background of menu item
         *
         * @designToken mediaplayer.menu.item.focus.background
         */
        focusBackground?: string;
        /**
         * Focus color of menu item
         *
         * @designToken mediaplayer.menu.item.focus.color
         */
        focusColor?: string;
        /**
         * Background of the checked menu item
         *
         * @designToken mediaplayer.menu.item.checked.background
         */
        checkedBackground?: string;
        /**
         * Color of the checked menu item
         *
         * @designToken mediaplayer.menu.item.checked.color
         */
        checkedColor?: string;
        /**
         * Focus background of the checked menu item
         *
         * @designToken mediaplayer.menu.item.checked.focus.background
         */
        checkedFocusBackground?: string;
        /**
         * Focus color of the checked menu item
         *
         * @designToken mediaplayer.menu.item.checked.focus.color
         */
        checkedFocusColor?: string;
        /**
         * Color of the time of a chapter
         *
         * @designToken mediaplayer.menu.item.detail.color
         */
        detailColor?: string;
    }

    interface Error {
        /**
         * Color of the error message over a video
         *
         * @designToken mediaplayer.error.color
         */
        color?: string;
        /**
         * Background of the error message over a video
         *
         * @designToken mediaplayer.error.background
         */
        background?: string;
        /**
         * Padding of the error message
         *
         * @designToken mediaplayer.error.padding
         */
        padding?: string;
        /**
         * Color of the error message in an audio player
         *
         * @designToken mediaplayer.error.audio.color
         */
        audioColor?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<MediaPlayerDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _MediaPlayer Design Tokens_
 *
 * @group components
 * @module mediaplayer
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface MediaPlayerDesignTokens extends DesignTokens<MediaPlayerDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: MediaPlayerTokenSections.Root;
    /**
     * Used to pass tokens of the stage section
     */
    stage?: MediaPlayerTokenSections.Stage;
    /**
     * Used to pass tokens of the controls section
     */
    controls?: MediaPlayerTokenSections.Controls;
    /**
     * Used to pass tokens of the bar section
     */
    bar?: MediaPlayerTokenSections.Bar;
    /**
     * Used to pass tokens of the button section
     */
    button?: MediaPlayerTokenSections.Button;
    /**
     * Used to pass tokens of the slider section
     */
    slider?: MediaPlayerTokenSections.Slider;
    /**
     * Used to pass tokens of the chapter marker section
     */
    chapterMarker?: MediaPlayerTokenSections.ChapterMarker;
    /**
     * Used to pass tokens of the time section
     */
    time?: MediaPlayerTokenSections.Time;
    /**
     * Used to pass tokens of the captions section
     */
    captions?: MediaPlayerTokenSections.Captions;
    /**
     * Used to pass tokens of the indicator section
     */
    indicator?: MediaPlayerTokenSections.Indicator;
    /**
     * Used to pass tokens of the tooltip section
     */
    tooltip?: MediaPlayerTokenSections.Tooltip;
    /**
     * Used to pass tokens of the menu section
     */
    menu?: MediaPlayerTokenSections.Menu;
    /**
     * Used to pass tokens of the menu item section
     */
    menuItem?: MediaPlayerTokenSections.MenuItem;
    /**
     * Used to pass tokens of the error section
     */
    error?: MediaPlayerTokenSections.Error;
}
