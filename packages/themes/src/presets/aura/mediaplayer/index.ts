import type { MediaPlayerDesignTokens, MediaPlayerTokenSections } from '@exhaustive-ui/themes/types/mediaplayer';

export const root: MediaPlayerTokenSections.Root = {
    borderRadius: '{content.border.radius}',
    color: '{text.color}',
    transitionDuration: '{transition.duration}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const stage: MediaPlayerTokenSections.Stage = {
    background: '#000000'
};

export const controls: MediaPlayerTokenSections.Controls = {
    background: 'linear-gradient(to top, rgba(0, 0, 0, 0.82), rgba(0, 0, 0, 0.5) 55%, rgba(0, 0, 0, 0))',
    color: '#ffffff',
    padding: '2rem 0.75rem 0.5rem 0.75rem',
    gap: '0.25rem',
    hideDuration: '0.3s',
    focusRingColor: '#ffffff'
};

export const bar: MediaPlayerTokenSections.Bar = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    color: '{text.color}',
    padding: '0.375rem 0.5rem',
    gap: '0.25rem'
};

export const button: MediaPlayerTokenSections.Button = {
    size: '2.5rem',
    borderRadius: '{border.radius.md}',
    iconSize: '1.25rem',
    color: '{text.muted.color}',
    hoverColor: '{text.hover.color}',
    hoverBackground: '{content.hover.background}',
    overlayColor: '#ffffff',
    overlayHoverBackground: 'rgba(255, 255, 255, 0.18)',
    fontSize: '0.875rem',
    fontWeight: '600'
};

export const slider: MediaPlayerTokenSections.Slider = {
    trackSize: '0.25rem',
    trackHoverSize: '0.375rem',
    trackBorderRadius: '999px',
    thumbSize: '0.875rem',
    rangeBackground: '{primary.color}',
    thumbBackground: '{primary.color}',
    overlayTrackBackground: 'rgba(255, 255, 255, 0.28)',
    overlayBufferedBackground: 'rgba(255, 255, 255, 0.55)',
    overlayRangeBackground: '#ffffff',
    overlayThumbBackground: '#ffffff',
    volumeWidth: '5rem'
};

export const chapterMarker: MediaPlayerTokenSections.ChapterMarker = {
    width: '3px',
    overlayBackground: 'rgba(0, 0, 0, 0.75)'
};

export const time: MediaPlayerTokenSections.Time = {
    fontSize: '0.875rem',
    color: '{text.muted.color}',
    overlayColor: '#ffffff'
};

export const captions: MediaPlayerTokenSections.Captions = {
    background: 'rgba(0, 0, 0, 0.78)',
    color: '#ffffff',
    fontSize: 'clamp(0.875rem, 3.2cqi, 2.25rem)',
    fontWeight: '500',
    lineHeight: '1.4',
    padding: '0.125rem 0.5rem',
    borderRadius: '0.25rem',
    offset: '0.75rem',
    audioColor: '{text.color}',
    audioFontSize: '0.9375rem'
};

export const indicator: MediaPlayerTokenSections.Indicator = {
    size: '4rem',
    iconSize: '2rem',
    background: 'rgba(0, 0, 0, 0.6)',
    color: '#ffffff'
};

export const tooltip: MediaPlayerTokenSections.Tooltip = {
    background: '{surface.800}',
    color: '{surface.0}',
    padding: '0.25rem 0.5rem',
    borderRadius: '{border.radius.sm}',
    fontSize: '0.75rem'
};

export const menu: MediaPlayerTokenSections.Menu = {
    background: '{overlay.popover.background}',
    borderColor: '{overlay.popover.border.color}',
    color: '{overlay.popover.color}',
    borderRadius: '{overlay.popover.border.radius}',
    shadow: '{overlay.popover.shadow}',
    padding: '{list.padding}',
    gap: '{list.gap}',
    minWidth: '10rem',
    maxHeight: '15rem'
};

export const menuItem: MediaPlayerTokenSections.MenuItem = {
    padding: '{list.option.padding}',
    borderRadius: '{list.option.border.radius}',
    gap: '0.5rem',
    color: '{list.option.color}',
    focusBackground: '{list.option.focus.background}',
    focusColor: '{list.option.focus.color}',
    checkedBackground: '{list.option.selected.background}',
    checkedColor: '{list.option.selected.color}',
    checkedFocusBackground: '{list.option.selected.focus.background}',
    checkedFocusColor: '{list.option.selected.focus.color}',
    detailColor: '{text.muted.color}'
};

export const error: MediaPlayerTokenSections.Error = {
    color: '#ffffff',
    background: 'rgba(0, 0, 0, 0.75)',
    padding: '0.5rem 0.75rem',
    audioColor: '{text.muted.color}'
};

/* The controls over a video stay light on a dark gradient in both color schemes: only the audio bar follows the scheme. */
export const colorScheme: MediaPlayerTokenSections.ColorScheme = {
    light: {
        slider: {
            trackBackground: '{surface.200}',
            bufferedBackground: '{surface.400}'
        },
        chapterMarker: {
            background: '{surface.0}'
        }
    },
    dark: {
        slider: {
            trackBackground: '{surface.700}',
            bufferedBackground: '{surface.500}'
        },
        chapterMarker: {
            background: '{surface.900}'
        }
    }
};

export default {
    root,
    stage,
    controls,
    bar,
    button,
    slider,
    chapterMarker,
    time,
    captions,
    indicator,
    tooltip,
    menu,
    menuItem,
    error,
    colorScheme
} satisfies MediaPlayerDesignTokens;
