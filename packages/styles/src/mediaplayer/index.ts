export const style = /*css*/ `
    .p-mediaplayer {
        position: relative;
        display: block;
        color: dt('mediaplayer.color');
        border-radius: dt('mediaplayer.border.radius');
        container-type: inline-size;
    }

    .p-mediaplayer:focus-visible,
    .p-mediaplayer-button:focus-visible,
    .p-mediaplayer-slider:focus-visible,
    .p-mediaplayer-menu-item:focus-visible {
        outline: dt('mediaplayer.focus.ring.width') dt('mediaplayer.focus.ring.style') dt('mediaplayer.focus.ring.color');
        outline-offset: dt('mediaplayer.focus.ring.offset');
        box-shadow: dt('mediaplayer.focus.ring.shadow');
    }

    .p-mediaplayer-menu-item:focus-visible {
        outline-offset: calc(-1 * dt('mediaplayer.focus.ring.width'));
    }

    /* Video */

    .p-mediaplayer-video {
        overflow: hidden;
        background: dt('mediaplayer.stage.background');
        line-height: normal;
    }

    .p-mediaplayer-video[data-p-idle] {
        cursor: none;
    }

    .p-mediaplayer-stage {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        background: dt('mediaplayer.stage.background');
        cursor: pointer;
    }

    .p-mediaplayer-video[data-p-idle] .p-mediaplayer-stage {
        cursor: none;
    }

    .p-mediaplayer-video .p-mediaplayer-media {
        display: block;
        width: 100%;
        height: auto;
        max-height: 100%;
    }

    .p-mediaplayer-fullscreen {
        border-radius: 0;
    }

    .p-mediaplayer-fullscreen,
    .p-mediaplayer-fullscreen .p-mediaplayer-stage {
        width: 100%;
        height: 100%;
    }

    .p-mediaplayer-fullscreen .p-mediaplayer-media {
        width: 100%;
        height: 100%;
        object-fit: contain;
    }

    .p-mediaplayer-indicator {
        position: absolute;
        top: 50%;
        left: 50%; /* rtl-physical: centred with translate(-50%) */
        display: flex;
        align-items: center;
        justify-content: center;
        width: dt('mediaplayer.indicator.size');
        height: dt('mediaplayer.indicator.size');
        margin-top: calc(dt('mediaplayer.indicator.size') / -2 - var(--p-mediaplayer-controls-offset, 0px) / 2);
        margin-left: calc(dt('mediaplayer.indicator.size') / -2); /* rtl-physical: centres the indicator */
        border-radius: 50%;
        background: dt('mediaplayer.indicator.background');
        color: dt('mediaplayer.indicator.color');
        pointer-events: none;
    }

    .p-mediaplayer-indicator .p-mediaplayer-icon {
        width: dt('mediaplayer.indicator.icon.size');
        height: dt('mediaplayer.indicator.icon.size');
    }

    .p-mediaplayer-loading {
        position: absolute;
        top: 50%;
        left: 50%; /* rtl-physical: centred with translate(-50%) */
        transform: translate(-50%, -50%);
        color: dt('mediaplayer.indicator.color');
        pointer-events: none;
    }

    .p-mediaplayer-loading svg {
        width: dt('mediaplayer.indicator.icon.size');
        height: dt('mediaplayer.indicator.icon.size');
    }

    .p-mediaplayer-video .p-mediaplayer-error {
        position: absolute;
        top: 50%;
        left: 50%; /* rtl-physical: centred with translate(-50%) */
        max-width: 90%;
        transform: translate(-50%, -50%);
        padding: dt('mediaplayer.error.padding');
        border-radius: dt('mediaplayer.captions.border.radius');
        background: dt('mediaplayer.error.background');
        color: dt('mediaplayer.error.color');
        text-align: center;
    }

    .p-mediaplayer-video .p-mediaplayer-captions {
        position: absolute;
        inset-inline: 5%;
        bottom: calc(var(--p-mediaplayer-controls-offset, 0px) + dt('mediaplayer.captions.offset'));
        display: flex;
        justify-content: center;
        text-align: center;
        pointer-events: none;
        transition: bottom dt('mediaplayer.controls.hide.duration') ease;
    }

    .p-mediaplayer-captions-text {
        white-space: pre-line;
        font-weight: dt('mediaplayer.captions.font.weight');
        line-height: dt('mediaplayer.captions.line.height');
    }

    .p-mediaplayer-video .p-mediaplayer-captions-text {
        padding: dt('mediaplayer.captions.padding');
        border-radius: dt('mediaplayer.captions.border.radius');
        background: dt('mediaplayer.captions.background');
        color: dt('mediaplayer.captions.color');
        font-size: dt('mediaplayer.captions.font.size');
        box-decoration-break: clone;
        -webkit-box-decoration-break: clone;
    }

    .p-mediaplayer-video .p-mediaplayer-controls {
        position: absolute;
        inset-inline: 0;
        bottom: 0;
        display: flex;
        flex-direction: column;
        gap: dt('mediaplayer.controls.gap');
        padding: dt('mediaplayer.controls.padding');
        background: dt('mediaplayer.controls.background');
        color: dt('mediaplayer.controls.color');
        opacity: 1;
        transition: opacity dt('mediaplayer.controls.hide.duration') ease;
    }

    .p-mediaplayer-video.p-mediaplayer-controls-hidden .p-mediaplayer-controls {
        opacity: 0;
    }

    .p-mediaplayer-video .p-mediaplayer-controls :focus-visible {
        outline-color: dt('mediaplayer.controls.focus.ring.color');
    }

    .p-mediaplayer-video .p-mediaplayer-controls .p-mediaplayer-menu :focus-visible {
        outline-color: dt('mediaplayer.focus.ring.color');
    }

    /* Bar and buttons */

    .p-mediaplayer-bar {
        display: flex;
        align-items: center;
        gap: dt('mediaplayer.bar.gap');
        min-width: 0;
    }

    .p-mediaplayer-spacer {
        flex: 1 1 auto;
    }

    .p-mediaplayer-button {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        position: relative;
        min-width: dt('mediaplayer.button.size');
        height: dt('mediaplayer.button.size');
        padding: 0 0.375rem;
        margin: 0;
        border: 0 none;
        border-radius: dt('mediaplayer.button.border.radius');
        background: transparent;
        color: dt('mediaplayer.button.color');
        font: inherit;
        font-size: dt('mediaplayer.button.font.size');
        font-weight: dt('mediaplayer.button.font.weight');
        text-decoration: none;
        cursor: pointer;
        user-select: none;
        transition:
            background dt('mediaplayer.transition.duration'),
            color dt('mediaplayer.transition.duration');
    }

    .p-mediaplayer-button:hover {
        background: dt('mediaplayer.button.hover.background');
        color: dt('mediaplayer.button.hover.color');
    }

    .p-mediaplayer-video .p-mediaplayer-controls .p-mediaplayer-button {
        color: dt('mediaplayer.button.overlay.color');
    }

    .p-mediaplayer-video .p-mediaplayer-controls .p-mediaplayer-button:hover {
        background: dt('mediaplayer.button.overlay.hover.background');
        color: dt('mediaplayer.button.overlay.color');
    }

    .p-mediaplayer-button[data-p-active]::after {
        content: '';
        position: absolute;
        inset-inline: 25%;
        bottom: 0.3125rem;
        height: 2px;
        border-radius: 1px;
        background: currentColor;
    }

    .p-mediaplayer-icon {
        flex: 0 0 auto;
        width: dt('mediaplayer.button.icon.size');
        height: dt('mediaplayer.button.icon.size');
    }

    .p-mediaplayer-button-text {
        min-width: 2.25em;
        font-variant-numeric: tabular-nums;
    }

    .p-mediaplayer-time {
        flex: 0 0 auto;
        padding: 0 0.25rem;
        font-size: dt('mediaplayer.time.font.size');
        font-variant-numeric: tabular-nums;
        color: dt('mediaplayer.time.color');
        white-space: nowrap;
    }

    .p-mediaplayer-video .p-mediaplayer-time {
        color: dt('mediaplayer.time.overlay.color');
    }

    /* Sliders */

    .p-mediaplayer-slider {
        position: relative;
        display: flex;
        align-items: center;
        height: 1.25rem;
        cursor: pointer;
        touch-action: none;
        border-radius: dt('mediaplayer.slider.track.border.radius');
    }

    .p-mediaplayer-seek {
        flex: 1 1 auto;
        min-width: 4rem;
    }

    .p-mediaplayer-seek[aria-disabled='true'] {
        cursor: default;
    }

    .p-mediaplayer-volume {
        display: flex;
        align-items: center;
    }

    .p-mediaplayer-volume-slider {
        width: dt('mediaplayer.slider.volume.width');
        margin-inline: 0.375rem 0.5rem;
    }

    .p-mediaplayer-slider-track {
        position: relative;
        width: 100%;
        height: dt('mediaplayer.slider.track.size');
        overflow: hidden;
        border-radius: dt('mediaplayer.slider.track.border.radius');
        background: dt('mediaplayer.slider.track.background');
        transition: height dt('mediaplayer.transition.duration');
    }

    .p-mediaplayer-slider:hover .p-mediaplayer-slider-track,
    .p-mediaplayer-slider:focus-visible .p-mediaplayer-slider-track,
    .p-mediaplayer-slider[data-p-dragging] .p-mediaplayer-slider-track {
        height: dt('mediaplayer.slider.track.hover.size');
    }

    .p-mediaplayer-buffered,
    .p-mediaplayer-slider-range {
        position: absolute;
        inset-inline-start: 0;
        top: 0;
        bottom: 0;
    }

    .p-mediaplayer-buffered {
        background: dt('mediaplayer.slider.buffered.background');
    }

    .p-mediaplayer-slider-range {
        background: dt('mediaplayer.slider.range.background');
    }

    .p-mediaplayer-chapter-marker {
        position: absolute;
        top: 0;
        bottom: 0;
        width: dt('mediaplayer.chapter.marker.width');
        transform: translateX(-50%);
        background: dt('mediaplayer.chapter.marker.background');
    }

    .p-mediaplayer-slider-thumb {
        position: absolute;
        top: 50%;
        width: dt('mediaplayer.slider.thumb.size');
        height: dt('mediaplayer.slider.thumb.size');
        margin-inline-start: calc(dt('mediaplayer.slider.thumb.size') / -2);
        transform: translateY(-50%);
        border-radius: 50%;
        background: dt('mediaplayer.slider.thumb.background');
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
        pointer-events: none;
    }

    .p-mediaplayer-video .p-mediaplayer-slider-track {
        background: dt('mediaplayer.slider.overlay.track.background');
    }

    .p-mediaplayer-video .p-mediaplayer-buffered {
        background: dt('mediaplayer.slider.overlay.buffered.background');
    }

    .p-mediaplayer-video .p-mediaplayer-slider-range {
        background: dt('mediaplayer.slider.overlay.range.background');
    }

    .p-mediaplayer-video .p-mediaplayer-slider-thumb {
        background: dt('mediaplayer.slider.overlay.thumb.background');
    }

    .p-mediaplayer-video .p-mediaplayer-chapter-marker {
        background: dt('mediaplayer.chapter.marker.overlay.background');
    }

    .p-mediaplayer-tooltip {
        position: absolute;
        bottom: calc(100% + 0.375rem);
        display: flex;
        flex-direction: column;
        align-items: center;
        max-width: 12rem;
        padding: dt('mediaplayer.tooltip.padding');
        transform: translateX(-50%);
        border-radius: dt('mediaplayer.tooltip.border.radius');
        background: dt('mediaplayer.tooltip.background');
        color: dt('mediaplayer.tooltip.color');
        font-size: dt('mediaplayer.tooltip.font.size');
        font-variant-numeric: tabular-nums;
        line-height: 1.3;
        white-space: nowrap;
        pointer-events: none;
    }

    .p-mediaplayer-tooltip-chapter {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        font-weight: 600;
    }

    .p-mediaplayer:dir(rtl) .p-mediaplayer-tooltip,
    .p-mediaplayer:dir(rtl) .p-mediaplayer-chapter-marker {
        transform: translateX(50%);
    }

    /* Menus */

    .p-mediaplayer-controls {
        position: relative;
    }

    .p-mediaplayer-menu {
        position: absolute;
        bottom: calc(100% - 0.25rem);
        inset-inline-end: 0.5rem;
        z-index: 1;
        display: flex;
        flex-direction: column;
        gap: dt('mediaplayer.menu.gap');
        min-width: dt('mediaplayer.menu.min.width');
        max-height: dt('mediaplayer.menu.max.height');
        margin: 0;
        padding: dt('mediaplayer.menu.padding');
        overflow-y: auto;
        list-style: none;
        border: 1px solid dt('mediaplayer.menu.border.color');
        border-radius: dt('mediaplayer.menu.border.radius');
        background: dt('mediaplayer.menu.background');
        color: dt('mediaplayer.menu.color');
        box-shadow: dt('mediaplayer.menu.shadow');
        font-size: 0.875rem;
        line-height: normal;
        cursor: default;
    }

    .p-mediaplayer-menu-item {
        display: flex;
        align-items: center;
        gap: dt('mediaplayer.menu.item.gap');
        padding: dt('mediaplayer.menu.item.padding');
        border-radius: dt('mediaplayer.menu.item.border.radius');
        color: dt('mediaplayer.menu.item.color');
        cursor: pointer;
        white-space: nowrap;
    }

    .p-mediaplayer-menu-item:hover,
    .p-mediaplayer-menu-item:focus {
        background: dt('mediaplayer.menu.item.focus.background');
        color: dt('mediaplayer.menu.item.focus.color');
    }

    .p-mediaplayer-menu-item-checked {
        background: dt('mediaplayer.menu.item.checked.background');
        color: dt('mediaplayer.menu.item.checked.color');
    }

    .p-mediaplayer-menu-item-checked:hover,
    .p-mediaplayer-menu-item-checked:focus {
        background: dt('mediaplayer.menu.item.checked.focus.background');
        color: dt('mediaplayer.menu.item.checked.focus.color');
    }

    .p-mediaplayer-menu-check {
        display: inline-flex;
        flex: 0 0 auto;
        width: 1rem;
        height: 1rem;
    }

    .p-mediaplayer-menu-check .p-mediaplayer-icon {
        width: 1rem;
        height: 1rem;
    }

    .p-mediaplayer-menu-label {
        flex: 1 1 auto;
    }

    .p-mediaplayer-menu-detail {
        margin-inline-start: 1rem;
        color: dt('mediaplayer.menu.item.detail.color');
        font-variant-numeric: tabular-nums;
    }

    .p-mediaplayer-menu-item-checked .p-mediaplayer-menu-detail {
        color: inherit;
    }

    /* Audio */

    .p-mediaplayer-audio .p-mediaplayer-controls {
        padding: dt('mediaplayer.bar.padding');
        border: 1px solid dt('mediaplayer.bar.border.color');
        border-radius: dt('mediaplayer.border.radius');
        background: dt('mediaplayer.bar.background');
        color: dt('mediaplayer.bar.color');
    }

    .p-mediaplayer-audio .p-mediaplayer-spacer {
        display: none;
    }

    .p-mediaplayer-audio .p-mediaplayer-seek {
        margin-inline: 0.375rem;
    }

    .p-mediaplayer-audio .p-mediaplayer-captions {
        margin-bottom: 0.5rem;
        color: dt('mediaplayer.captions.audio.color');
        font-size: dt('mediaplayer.captions.audio.font.size');
        text-align: center;
    }

    .p-mediaplayer-audio .p-mediaplayer-error {
        margin-bottom: 0.5rem;
        color: dt('mediaplayer.error.audio.color');
        font-size: 0.875rem;
    }

    @container (max-width: 30rem) {
        .p-mediaplayer-volume-slider {
            display: none;
        }
    }

    @container (max-width: 22rem) {
        .p-mediaplayer-audio .p-mediaplayer-time {
            display: none;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-mediaplayer-video .p-mediaplayer-controls,
        .p-mediaplayer-video .p-mediaplayer-captions,
        .p-mediaplayer-slider-track,
        .p-mediaplayer-button {
            transition: none;
        }
    }
`;
