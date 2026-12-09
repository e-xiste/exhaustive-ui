/*
 * The rules under "Leaflet layout" are adapted from leaflet/dist/leaflet.css of Leaflet 1.9.4, scoped under .p-map and themed
 * with design tokens, so that no stylesheet has to be added by the application.
 *
 * Leaflet, BSD 2-Clause License
 * Copyright (c) 2010-2023, Volodymyr Agafonkin
 * Copyright (c) 2010-2011, CloudMade
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following
 * conditions are met:
 * 1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer
 *    in the documentation and/or other materials provided with the distribution.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT
 * NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL
 * THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
 * (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE
 * OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */
export const style = /*css*/ `
    .p-map {
        display: flex;
        flex-direction: column;
        gap: dt('map.gap');
        min-width: 0;
    }

    .p-map-viewport {
        position: relative;
        isolation: isolate;
        height: dt('map.height');
        min-height: 4rem;
        border: 1px solid dt('map.border.color');
        border-radius: dt('map.border.radius');
        overflow: hidden;
        background: dt('map.background');
    }

    .p-map-container {
        position: absolute;
        inset: 0;
        font-family: inherit;
        font-size: dt('map.font.size');
        line-height: 1.5;
        background: dt('map.background');
        outline-color: transparent;
    }

    .p-map-container:focus-visible {
        box-shadow: dt('map.focus.ring.shadow');
        outline: dt('map.focus.ring.width') dt('map.focus.ring.style') dt('map.focus.ring.color');
        outline-offset: dt('map.focus.ring.offset');
    }

    .p-map-loading-placeholder,
    .p-map-error-message {
        position: absolute;
        inset: 0;
        z-index: 1100;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        padding: 1rem;
        text-align: center;
        font-size: dt('map.message.font.size');
    }

    .p-map-loading-placeholder {
        background: linear-gradient(90deg, dt('map.loading.background') 0%, dt('map.loading.highlight.background') 50%, dt('map.loading.background') 100%);
        background-size: 200% 100%;
        color: dt('map.loading.color');
        animation: p-map-shimmer 1.5s linear infinite;
    }

    .p-map-loading-icon {
        width: dt('map.loading.icon.size');
        height: dt('map.loading.icon.size');
    }

    .p-map-error-message {
        background: dt('map.error.background');
        color: dt('map.error.color');
    }

    @keyframes p-map-shimmer {
        from {
            background-position: 100% 0;
        }
        to {
            background-position: -100% 0;
        }
    }

    .p-map-scroll-hint {
        position: absolute;
        inset: 0;
        z-index: 1050;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
        text-align: center;
        background: dt('map.scroll.hint.background');
        color: dt('map.scroll.hint.color');
        font-size: dt('map.scroll.hint.font.size');
        font-weight: dt('map.scroll.hint.font.weight');
        opacity: 0;
        pointer-events: none;
        transition: opacity dt('map.transition.duration');
    }

    .p-map-scroll-hint-visible {
        opacity: 1;
    }

    /* Markers */

    .p-map .p-map-marker {
        width: auto;
        height: auto;
        translate: -50% -100%;
        line-height: 0;
        outline: none;
        background: none;
        border: 0;
    }

    .p-map-marker-content {
        display: block;
        border-radius: dt('map.marker.border.radius');
        transition: transform dt('map.transition.duration');
        transform-origin: 50% 100%;
    }

    .p-map-marker:hover .p-map-marker-content,
    .p-map-marker-active .p-map-marker-content {
        transform: scale(1.15);
    }

    .p-map-marker:focus-visible .p-map-marker-content {
        box-shadow: dt('map.marker.focus.ring.shadow');
        outline: dt('map.marker.focus.ring.width') dt('map.marker.focus.ring.style') dt('map.marker.focus.ring.color');
        outline-offset: dt('map.marker.focus.ring.offset');
    }

    .p-map-marker-pin {
        display: block;
        filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35));
    }

    .p-map-marker-pin-shape {
        fill: dt('map.marker.background');
        stroke: dt('map.marker.border.color');
        stroke-width: 1.5;
    }

    .p-map-marker-active .p-map-marker-pin-shape {
        fill: dt('map.marker.active.background');
    }

    .p-map-marker-pin-dot {
        fill: dt('map.marker.dot.color');
    }

    /* Popup */

    .p-map-popup {
        display: flex;
        flex-direction: column;
        gap: dt('map.popup.gap');
    }

    .p-map-popup-title {
        font-weight: dt('map.popup.title.font.weight');
        font-size: dt('map.popup.title.font.size');
    }

    .p-map-popup-description {
        color: dt('map.popup.description.color');
    }

    /* List of places */

    .p-map-list-toggle {
        align-self: flex-start;
        display: inline-flex;
        align-items: center;
        gap: dt('map.list.toggle.gap');
        padding: dt('map.list.toggle.padding');
        border: 1px solid dt('map.list.toggle.border.color');
        border-radius: dt('map.list.toggle.border.radius');
        background: dt('map.list.toggle.background');
        color: dt('map.list.toggle.color');
        font-family: inherit;
        font-size: dt('map.list.toggle.font.size');
        font-weight: dt('map.list.toggle.font.weight');
        cursor: pointer;
        outline-color: transparent;
        transition:
            background dt('map.transition.duration'),
            color dt('map.transition.duration'),
            outline-color dt('map.transition.duration');
    }

    .p-map-list-toggle:hover {
        background: dt('map.list.toggle.hover.background');
        color: dt('map.list.toggle.hover.color');
    }

    .p-map-list-toggle:focus-visible,
    .p-map-list-button:focus-visible {
        box-shadow: dt('map.list.focus.ring.shadow');
        outline: dt('map.list.focus.ring.width') dt('map.list.focus.ring.style') dt('map.list.focus.ring.color');
        outline-offset: dt('map.list.focus.ring.offset');
    }

    .p-map-list-toggle-icon {
        width: 1rem;
        height: 1rem;
        flex-shrink: 0;
    }

    .p-map-list {
        list-style: none;
        margin: 0;
        padding: dt('map.list.padding');
        display: flex;
        flex-direction: column;
        gap: dt('map.list.gap');
        border: 1px solid dt('map.list.border.color');
        border-radius: dt('map.list.border.radius');
        background: dt('map.list.background');
    }

    .p-map-list[hidden] {
        display: none;
    }

    .p-map-list-button {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.125rem;
        width: 100%;
        padding: dt('map.list.item.padding');
        border: 0;
        border-radius: dt('map.list.item.border.radius');
        background: transparent;
        color: dt('map.list.item.color');
        font-family: inherit;
        font-size: dt('map.list.item.font.size');
        text-align: start;
        cursor: pointer;
        outline-color: transparent;
        transition: background dt('map.transition.duration');
    }

    .p-map-list-button:hover {
        background: dt('map.list.item.hover.background');
    }

    .p-map-list-item-active .p-map-list-button {
        background: dt('map.list.item.active.background');
        color: dt('map.list.item.active.color');
    }

    .p-map-list-title {
        font-weight: dt('map.list.item.title.font.weight');
    }

    .p-map-list-description {
        color: dt('map.list.item.description.color');
    }

    .p-map-list-item-active .p-map-list-description {
        color: inherit;
    }

    .p-map-list-empty {
        padding: dt('map.list.item.padding');
        color: dt('map.list.item.description.color');
        font-size: dt('map.list.item.font.size');
    }

    /* Leaflet layout */
    /* rtl-physical-begin: Leaflet places panes, controls, popups and tooltips in map pixels and named corners, which do not mirror */

    .p-map .leaflet-pane,
    .p-map .leaflet-tile,
    .p-map .leaflet-marker-icon,
    .p-map .leaflet-marker-shadow,
    .p-map .leaflet-tile-container,
    .p-map .leaflet-pane > svg,
    .p-map .leaflet-pane > canvas,
    .p-map .leaflet-zoom-box,
    .p-map .leaflet-image-layer,
    .p-map .leaflet-layer {
        position: absolute;
        left: 0;
        top: 0;
    }

    .p-map .leaflet-container {
        overflow: hidden;
        -webkit-tap-highlight-color: transparent;
    }

    .p-map .leaflet-tile,
    .p-map .leaflet-marker-icon,
    .p-map .leaflet-marker-shadow {
        user-select: none;
        -webkit-user-drag: none;
    }

    .p-map .leaflet-tile::selection {
        background: transparent;
    }

    .p-map .leaflet-safari .leaflet-tile {
        image-rendering: -webkit-optimize-contrast;
    }

    .p-map .leaflet-safari .leaflet-tile-container {
        width: 1600px;
        height: 1600px;
        -webkit-transform-origin: 0 0;
    }

    .p-map .leaflet-marker-icon,
    .p-map .leaflet-marker-shadow {
        display: block;
    }

    .p-map .leaflet-container .leaflet-overlay-pane svg {
        max-width: none !important;
        max-height: none !important;
    }

    .p-map .leaflet-container .leaflet-marker-pane img,
    .p-map .leaflet-container .leaflet-shadow-pane img,
    .p-map .leaflet-container .leaflet-tile-pane img,
    .p-map .leaflet-container img.leaflet-image-layer,
    .p-map .leaflet-container .leaflet-tile {
        max-width: none !important;
        max-height: none !important;
        width: auto;
        padding: 0;
    }

    .p-map .leaflet-container img.leaflet-tile {
        mix-blend-mode: plus-lighter;
        filter: dt('map.tile.filter');
    }

    .p-map .leaflet-container.leaflet-touch-zoom {
        touch-action: pan-x pan-y;
    }

    .p-map .leaflet-container.leaflet-touch-drag {
        touch-action: pinch-zoom;
    }

    .p-map .leaflet-container.leaflet-touch-drag.leaflet-touch-zoom {
        touch-action: none;
    }

    .p-map .leaflet-tile {
        visibility: hidden;
    }

    .p-map .leaflet-tile-loaded {
        visibility: inherit;
    }

    .p-map .leaflet-zoom-box {
        width: 0;
        height: 0;
        box-sizing: border-box;
        z-index: 800;
        border: 2px dotted dt('map.zoom.box.border.color');
        background: dt('map.zoom.box.background');
    }

    .p-map .leaflet-overlay-pane svg {
        user-select: none;
    }

    .p-map .leaflet-pane {
        z-index: 400;
    }

    .p-map .leaflet-tile-pane {
        z-index: 200;
    }

    .p-map .leaflet-overlay-pane {
        z-index: 400;
    }

    .p-map .leaflet-shadow-pane {
        z-index: 500;
    }

    .p-map .leaflet-marker-pane {
        z-index: 600;
    }

    .p-map .leaflet-tooltip-pane {
        z-index: 650;
    }

    .p-map .leaflet-popup-pane {
        z-index: 700;
    }

    .p-map .leaflet-map-pane canvas {
        z-index: 100;
    }

    .p-map .leaflet-map-pane svg {
        z-index: 200;
    }

    .p-map .leaflet-control {
        position: relative;
        z-index: 800;
        pointer-events: auto;
        float: left;
        clear: both;
        cursor: auto;
    }

    .p-map .leaflet-top,
    .p-map .leaflet-bottom {
        position: absolute;
        z-index: 1000;
        pointer-events: none;
    }

    .p-map .leaflet-top {
        top: 0;
    }

    .p-map .leaflet-right {
        right: 0;
    }

    .p-map .leaflet-bottom {
        bottom: 0;
    }

    .p-map .leaflet-left {
        left: 0;
    }

    .p-map .leaflet-right .leaflet-control {
        float: right;
    }

    .p-map .leaflet-top .leaflet-control {
        margin-top: dt('map.control.margin');
    }

    .p-map .leaflet-bottom .leaflet-control {
        margin-bottom: dt('map.control.margin');
    }

    .p-map .leaflet-left .leaflet-control {
        margin-left: dt('map.control.margin');
    }

    .p-map .leaflet-right .leaflet-control {
        margin-right: dt('map.control.margin');
    }

    .p-map .leaflet-fade-anim .leaflet-popup {
        opacity: 0;
        transition: opacity 0.2s linear;
    }

    .p-map .leaflet-fade-anim .leaflet-map-pane .leaflet-popup {
        opacity: 1;
    }

    .p-map .leaflet-zoom-animated {
        transform-origin: 0 0;
    }

    .p-map svg.leaflet-zoom-animated {
        will-change: transform;
    }

    .p-map .leaflet-zoom-anim .leaflet-zoom-animated {
        transition: transform 0.25s cubic-bezier(0, 0, 0.25, 1);
    }

    .p-map .leaflet-zoom-anim .leaflet-tile,
    .p-map .leaflet-pan-anim .leaflet-tile {
        transition: none;
    }

    .p-map .leaflet-zoom-anim .leaflet-zoom-hide {
        visibility: hidden;
    }

    .p-map .leaflet-interactive {
        cursor: pointer;
    }

    .p-map .leaflet-grab {
        cursor: grab;
    }

    .p-map .leaflet-crosshair,
    .p-map .leaflet-crosshair .leaflet-interactive {
        cursor: crosshair;
    }

    .p-map .leaflet-popup-pane {
        cursor: auto;
    }

    .p-map .leaflet-dragging .leaflet-grab,
    .p-map .leaflet-dragging .leaflet-grab .leaflet-interactive,
    .p-map .leaflet-dragging .leaflet-marker-draggable {
        cursor: grabbing;
    }

    .p-map .leaflet-marker-icon,
    .p-map .leaflet-marker-shadow,
    .p-map .leaflet-image-layer,
    .p-map .leaflet-pane > svg path,
    .p-map .leaflet-tile-container {
        pointer-events: none;
    }

    .p-map .leaflet-marker-icon.leaflet-interactive,
    .p-map .leaflet-image-layer.leaflet-interactive,
    .p-map .leaflet-pane > svg path.leaflet-interactive,
    .p-map svg.leaflet-image-layer.leaflet-interactive path {
        pointer-events: auto;
    }

    /* Zoom control */

    .p-map .leaflet-bar {
        border: 1px solid dt('map.control.border.color');
        border-radius: dt('map.control.border.radius');
        box-shadow: dt('map.control.shadow');
        background: dt('map.control.background');
        overflow: hidden;
    }

    .p-map .leaflet-bar a {
        display: flex;
        align-items: center;
        justify-content: center;
        width: dt('map.control.size');
        height: dt('map.control.size');
        background: dt('map.control.background');
        border-bottom: 1px solid dt('map.control.border.color');
        color: dt('map.control.color');
        font-family: inherit;
        font-size: dt('map.control.font.size');
        font-weight: 500;
        line-height: 1;
        text-decoration: none;
        outline-color: transparent;
        transition:
            background dt('map.transition.duration'),
            color dt('map.transition.duration');
    }

    .p-map .leaflet-bar a:last-child {
        border-bottom: none;
    }

    .p-map .leaflet-bar a:hover {
        background: dt('map.control.hover.background');
        color: dt('map.control.hover.color');
    }

    .p-map .leaflet-bar a:focus-visible,
    .p-map .leaflet-control-attribution a:focus-visible,
    .p-map .leaflet-popup-close-button:focus-visible {
        box-shadow: dt('map.control.focus.ring.shadow');
        outline: dt('map.control.focus.ring.width') dt('map.control.focus.ring.style') dt('map.control.focus.ring.color');
        outline-offset: dt('map.control.focus.ring.offset');
    }

    .p-map .leaflet-bar a.leaflet-disabled {
        cursor: default;
        background: dt('map.control.background');
        color: dt('map.control.disabled.color');
    }

    /* Attribution */

    .p-map .leaflet-container .leaflet-control-attribution {
        margin: 0;
        padding: dt('map.attribution.padding');
        background: dt('map.attribution.background');
        color: dt('map.attribution.color');
        font-size: dt('map.attribution.font.size');
        line-height: 1.4;
        border-start-start-radius: dt('map.attribution.border.radius');
    }

    .p-map .leaflet-control-attribution a {
        color: dt('map.attribution.link.color');
        text-decoration: underline;
        border-radius: 2px;
    }

    .p-map .leaflet-attribution-flag {
        display: none !important;
    }

    /* Popup */

    .p-map .leaflet-popup {
        position: absolute;
        text-align: center;
        margin-bottom: 20px;
    }

    .p-map .leaflet-popup-content-wrapper {
        padding: 1px;
        text-align: start;
        border-radius: dt('map.popup.border.radius');
    }

    .p-map .leaflet-popup-content {
        margin: dt('map.popup.padding');
        margin-inline-end: calc(dt('map.popup.close.button.size') + 0.25rem);
        line-height: 1.4;
        font-size: dt('map.popup.font.size');
        min-height: 1px;
    }

    .p-map .leaflet-popup-content p {
        margin: 0.5em 0;
    }

    .p-map .leaflet-popup-tip-container {
        width: 40px;
        height: 20px;
        position: absolute;
        left: 50%;
        margin-top: -1px;
        margin-left: -20px;
        overflow: hidden;
        pointer-events: none;
    }

    .p-map .leaflet-popup-tip {
        width: 17px;
        height: 17px;
        padding: 1px;
        margin: -10px auto 0;
        pointer-events: auto;
        transform: rotate(45deg);
    }

    .p-map .leaflet-popup-content-wrapper,
    .p-map .leaflet-popup-tip {
        background: dt('map.popup.background');
        color: dt('map.popup.color');
        box-shadow: dt('map.popup.shadow');
        border: 1px solid dt('map.popup.border.color');
    }

    .p-map .leaflet-popup-tip {
        border-top: 0;
        border-left: 0;
    }

    .p-map .leaflet-popup:focus-visible {
        outline: none;
    }

    .p-map .leaflet-popup:focus-visible .leaflet-popup-content-wrapper {
        box-shadow: dt('map.popup.focus.ring.shadow');
        outline: dt('map.popup.focus.ring.width') dt('map.popup.focus.ring.style') dt('map.popup.focus.ring.color');
        outline-offset: dt('map.popup.focus.ring.offset');
    }

    .p-map .leaflet-container a.leaflet-popup-close-button {
        position: absolute;
        top: 0.25rem;
        inset-inline-end: 0.25rem;
        display: flex;
        align-items: center;
        justify-content: center;
        width: dt('map.popup.close.button.size');
        height: dt('map.popup.close.button.size');
        border: none;
        border-radius: 50%;
        font-family: inherit;
        font-size: 1.125rem;
        line-height: 1;
        color: dt('map.popup.close.button.color');
        text-decoration: none;
        background: transparent;
    }

    .p-map .leaflet-container a.leaflet-popup-close-button:hover {
        color: dt('map.popup.close.button.hover.color');
        background: dt('map.popup.close.button.hover.background');
    }

    .p-map .leaflet-popup-scrolled {
        overflow: auto;
    }

    .p-map .leaflet-div-icon {
        background: dt('map.popup.background');
        border: 1px solid dt('map.popup.border.color');
    }

    /* Tooltip, for the tooltips added through the Leaflet map */

    .p-map .leaflet-tooltip {
        position: absolute;
        padding: 0.375rem 0.5rem;
        background: dt('map.popup.background');
        border: 1px solid dt('map.popup.border.color');
        border-radius: dt('map.control.border.radius');
        color: dt('map.popup.color');
        white-space: nowrap;
        user-select: none;
        pointer-events: none;
        box-shadow: dt('map.control.shadow');
    }

    .p-map .leaflet-tooltip.leaflet-interactive {
        cursor: pointer;
        pointer-events: auto;
    }

    .p-map .leaflet-tooltip-top:before,
    .p-map .leaflet-tooltip-bottom:before,
    .p-map .leaflet-tooltip-left:before,
    .p-map .leaflet-tooltip-right:before {
        position: absolute;
        pointer-events: none;
        border: 6px solid transparent;
        background: transparent;
        content: '';
    }

    .p-map .leaflet-tooltip-bottom {
        margin-top: 6px;
    }

    .p-map .leaflet-tooltip-top {
        margin-top: -6px;
    }

    .p-map .leaflet-tooltip-bottom:before,
    .p-map .leaflet-tooltip-top:before {
        left: 50%;
        margin-left: -6px;
    }

    .p-map .leaflet-tooltip-top:before {
        bottom: 0;
        margin-bottom: -12px;
        border-top-color: dt('map.popup.background');
    }

    .p-map .leaflet-tooltip-bottom:before {
        top: 0;
        margin-top: -12px;
        border-bottom-color: dt('map.popup.background');
    }

    .p-map .leaflet-tooltip-left {
        margin-left: -6px;
    }

    .p-map .leaflet-tooltip-right {
        margin-left: 6px;
    }

    .p-map .leaflet-tooltip-left:before,
    .p-map .leaflet-tooltip-right:before {
        top: 50%;
        margin-top: -6px;
    }

    .p-map .leaflet-tooltip-left:before {
        right: 0;
        margin-right: -12px;
        border-left-color: dt('map.popup.background');
    }

    .p-map .leaflet-tooltip-right:before {
        left: 0;
        margin-left: -12px;
        border-right-color: dt('map.popup.background');
    }
    /* rtl-physical-end */

    @media print {
        .p-map .leaflet-control {
            print-color-adjust: exact;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-map-loading-placeholder {
            animation: none;
        }

        .p-map-scroll-hint,
        .p-map-marker-content,
        .p-map-list-toggle,
        .p-map-list-button,
        .p-map .leaflet-bar a,
        .p-map .leaflet-fade-anim .leaflet-popup,
        .p-map .leaflet-zoom-anim .leaflet-zoom-animated {
            transition: none;
        }
    }
`;
