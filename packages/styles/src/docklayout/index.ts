export const style = /*css*/ `
    .p-docklayout {
        --docklayout-gap: dt('docklayout.gap');
        --docklayout-header-height: dt('docklayout.header.height');
        --docklayout-border-width: 1px;
        --docklayout-overlay-width: dt('docklayout.overlay.width');
        --docklayout-overlay-height: dt('docklayout.overlay.height');
        --docklayout-handle-size: dt('docklayout.resize.handle.size');
        display: grid;
        height: 100%;
        min-width: 0;
        min-height: 0;
        color: dt('docklayout.group.color');
    }

    .p-docklayout-group {
        background: dt('docklayout.group.background');
        color: dt('docklayout.group.color');
        border: var(--docklayout-border-width) solid dt('docklayout.group.border.color');
        border-radius: dt('docklayout.group.border.radius');
        container: p-docklayout-group / inline-size;
    }

    .p-docklayout-group-active:not(.p-docklayout-group-stack),
    .p-docklayout-group-floating,
    .p-docklayout-group-overlay {
        border-color: dt('docklayout.group.active.border.color');
    }

    .p-docklayout-group-floating {
        box-shadow: dt('docklayout.group.floating.shadow');
    }

    .p-docklayout-group-overlay {
        box-shadow: dt('docklayout.group.overlay.shadow');
    }

    .p-docklayout-header {
        position: relative;
        /* over the hit zone of the separators */
        z-index: 2;
        display: flex;
        align-items: center;
        gap: 0.125rem;
        padding-inline-end: 0.25rem;
        overflow: hidden;
        background: dt('docklayout.header.background');
        border-block-end: 1px solid dt('docklayout.header.border.color');
        border-start-start-radius: calc(dt('docklayout.group.border.radius') - var(--docklayout-border-width));
        border-start-end-radius: calc(dt('docklayout.group.border.radius') - var(--docklayout-border-width));
        user-select: none;
    }

    /* a narrow group leaves the room to its tabs: its menu has these two actions */
    @container p-docklayout-group (max-width: 15rem) {
        .p-docklayout-header:has([data-p-menu]) > [data-p-maximize],
        .p-docklayout-header:has([data-p-menu]) > [data-p-close] {
            display: none;
        }
    }

    .p-docklayout-header-draggable {
        cursor: grab;
        touch-action: none;
    }

    .p-docklayout-group-floating > .p-docklayout-header-draggable {
        cursor: move;
    }

    .p-docklayout-tab-list {
        display: flex;
        flex: 1 1 auto;
        align-self: stretch;
        min-width: 0;
        overflow-x: auto;
        overflow-y: hidden;
        scrollbar-width: none;
        touch-action: pan-x;
    }

    .p-docklayout-tab-list::-webkit-scrollbar {
        display: none;
    }

    /* there are more tabs on this side, as the user sees it */
    .p-docklayout-tab-list[data-p-more] {
        --docklayout-fade-left: 0px;
        --docklayout-fade-right: 0px;
        mask-image: linear-gradient(to right, transparent, #000 var(--docklayout-fade-left), #000 calc(100% - var(--docklayout-fade-right)), transparent);
    }

    .p-docklayout-tab-list[data-p-more~='left'] {
        --docklayout-fade-left: 24px;
    }

    .p-docklayout-tab-list[data-p-more~='right'] {
        --docklayout-fade-right: 24px;
    }

    .p-docklayout-tab {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        gap: dt('docklayout.tab.gap');
        max-width: dt('docklayout.tab.max.width');
        margin: 0;
        padding: dt('docklayout.tab.padding');
        background: transparent;
        color: dt('docklayout.tab.color');
        border: 0 none;
        border-inline-end: 1px solid dt('docklayout.tab.border.color');
        border-radius: 0;
        font: inherit;
        font-size: dt('docklayout.tab.font.size');
        white-space: nowrap;
        cursor: pointer;
        touch-action: pan-x;
        -webkit-touch-callout: none;
        transition:
            background dt('docklayout.transition.duration'),
            color dt('docklayout.transition.duration');
    }

    .p-docklayout-tab-draggable {
        cursor: grab;
    }

    .p-docklayout-tab:hover {
        background: dt('docklayout.tab.hover.background');
        color: dt('docklayout.tab.hover.color');
    }

    .p-docklayout-tab-active,
    .p-docklayout-tab-active:hover {
        background: dt('docklayout.tab.active.background');
        color: dt('docklayout.tab.active.color');
        font-weight: dt('docklayout.tab.active.font.weight');
    }

    .p-docklayout-tab-dragged {
        opacity: 0.5;
    }

    .p-docklayout-tab-icon {
        flex: 0 0 auto;
        width: dt('docklayout.tab.icon.size');
        height: dt('docklayout.tab.icon.size');
        font-size: dt('docklayout.tab.icon.size');
        line-height: 1;
    }

    .p-docklayout-tab-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .p-docklayout-tab-badge {
        flex: 0 0 auto;
        box-sizing: border-box;
        /* logical: a rail button may be written from top to bottom */
        min-inline-size: 1.125rem;
        padding-block: 0;
        padding-inline: 0.3125rem;
        background: dt('docklayout.tab.badge.background');
        color: dt('docklayout.tab.badge.color');
        border-radius: 0.5625rem;
        font-size: 0.6875rem;
        font-weight: 600;
        line-height: 1.125rem;
        text-align: center;
    }

    .p-docklayout-unsaved-mark {
        position: relative;
        flex: 0 0 auto;
        width: 0.4375rem;
        height: 0.4375rem;
        background: dt('docklayout.tab.unsaved.color');
        border-radius: 50%;
    }

    .p-docklayout-button {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        width: dt('docklayout.button.size');
        height: dt('docklayout.button.size');
        margin: 0;
        padding: 0;
        background: transparent;
        color: dt('docklayout.button.color');
        border: 0 none;
        border-radius: dt('docklayout.button.border.radius');
        cursor: pointer;
        transition:
            background dt('docklayout.transition.duration'),
            color dt('docklayout.transition.duration');
    }

    .p-docklayout-button:hover,
    .p-docklayout-button[aria-expanded='true'] {
        background: dt('docklayout.button.hover.background');
        color: dt('docklayout.button.hover.color');
    }

    .p-docklayout-button-icon {
        width: dt('docklayout.button.icon.size');
        height: dt('docklayout.button.icon.size');
    }

    .p-docklayout-panel {
        color: dt('docklayout.group.color');
        border-end-start-radius: calc(dt('docklayout.group.border.radius') - var(--docklayout-border-width));
        border-end-end-radius: calc(dt('docklayout.group.border.radius') - var(--docklayout-border-width));
    }

    .p-docklayout-separator {
        z-index: 1;
        background: transparent;
        border-radius: dt('docklayout.separator.border.radius');
        touch-action: none;
        user-select: none;
        transition: background dt('docklayout.transition.duration');
    }

    .p-docklayout-separator[tabindex]:hover,
    .p-docklayout-separator:focus-visible {
        background: dt('docklayout.separator.hover.background');
    }

    .p-docklayout-separator-vertical[tabindex] {
        cursor: col-resize;
    }

    .p-docklayout-separator-horizontal[tabindex] {
        cursor: row-resize;
    }

    /* the gap is thin: what takes the pointer is wider */
    .p-docklayout-separator[tabindex]::before {
        content: '';
        position: absolute;
        inset: calc((100% - max(100%, 0.75rem)) / 2);
    }

    .p-docklayout-separator-vertical[tabindex]::before {
        inset-block: 0;
    }

    .p-docklayout-separator-horizontal[tabindex]::before {
        inset-inline: 0;
    }

    @media (pointer: coarse) {
        .p-docklayout-separator[tabindex]::before {
            inset: calc((100% - 44px) / 2);
        }

        .p-docklayout-separator-vertical[tabindex]::before {
            inset-block: 0;
        }

        .p-docklayout-separator-horizontal[tabindex]::before {
            inset-inline: 0;
        }
    }

    .p-docklayout-resize-handle {
        margin: 0;
        padding: 0;
        background: transparent;
        color: dt('docklayout.resize.handle.color');
        border: 0 none;
        border-end-end-radius: dt('docklayout.group.border.radius');
        cursor: nwse-resize;
        touch-action: none;
    }

    .p-docklayout-resize-handle:dir(rtl) {
        cursor: nesw-resize;
    }

    .p-docklayout-resize-handle::after {
        content: '';
        position: absolute;
        inset-block-end: 0.3125rem;
        inset-inline-end: 0.3125rem;
        width: 0.5rem;
        height: 0.5rem;
        border-block-end: 2px solid currentColor;
        border-inline-end: 2px solid currentColor;
    }

    .p-docklayout-resize-handle:hover {
        color: dt('docklayout.resize.handle.hover.color');
    }

    .p-docklayout-drop-indicator {
        z-index: 1001;
        box-sizing: border-box;
        background: dt('docklayout.drop.indicator.background');
        border: dt('docklayout.drop.indicator.border.width') solid dt('docklayout.drop.indicator.border.color');
        border-radius: dt('docklayout.group.border.radius');
    }

    /* between two tabs, a line */
    .p-docklayout-drop-indicator[data-p-between] {
        background: dt('docklayout.drop.indicator.border.color');
        border-radius: 1px;
    }

    .p-docklayout-drag-preview {
        z-index: 1002;
        box-sizing: border-box;
        max-width: 16rem;
        padding: 0.375rem 0.875rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        background: dt('docklayout.drag.preview.background');
        color: dt('docklayout.drag.preview.color');
        border: 1px solid dt('docklayout.drag.preview.border.color');
        border-radius: dt('docklayout.group.border.radius');
        box-shadow: dt('docklayout.drag.preview.shadow');
        font-size: dt('docklayout.tab.font.size');
        font-weight: dt('docklayout.tab.active.font.weight');
        will-change: transform;
    }

    .p-docklayout-rail {
        display: flex;
        gap: dt('docklayout.rail.gap');
        min-width: 0;
        min-height: 0;
        overflow: auto;
        scrollbar-width: none;
    }

    .p-docklayout-rail-start {
        flex-direction: column;
        margin-inline-end: var(--docklayout-gap);
    }

    .p-docklayout-rail-end {
        flex-direction: column;
        margin-inline-start: var(--docklayout-gap);
    }

    .p-docklayout-rail-bottom {
        margin-block-start: var(--docklayout-gap);
    }

    .p-docklayout-rail-button {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        gap: dt('docklayout.tab.gap');
        box-sizing: border-box;
        max-width: dt('docklayout.tab.max.width');
        height: dt('docklayout.rail.size');
        margin: 0;
        padding: 0 0.875rem;
        background: dt('docklayout.rail.background');
        color: dt('docklayout.rail.color');
        border: 1px solid dt('docklayout.rail.border.color');
        border-radius: dt('docklayout.button.border.radius');
        font: inherit;
        font-size: dt('docklayout.tab.font.size');
        white-space: nowrap;
        cursor: pointer;
        transition: background dt('docklayout.transition.duration');
    }

    .p-docklayout-rail-start > .p-docklayout-rail-button,
    .p-docklayout-rail-end > .p-docklayout-rail-button {
        writing-mode: vertical-rl;
        width: dt('docklayout.rail.size');
        max-width: none;
        height: auto;
        max-height: dt('docklayout.tab.max.width');
        padding: 0.75rem 0;
    }

    /* read from the bottom to the top on the left side of the screen */
    .p-docklayout-rail-start:dir(ltr) > .p-docklayout-rail-button,
    .p-docklayout-rail-end:dir(rtl) > .p-docklayout-rail-button {
        transform: rotate(180deg);
    }

    .p-docklayout-rail-button:hover,
    .p-docklayout-rail-button[aria-expanded='true'] {
        background: dt('docklayout.rail.active.background');
    }

    .p-docklayout-tab:focus-visible,
    .p-docklayout-button:focus-visible,
    .p-docklayout-panel:focus-visible,
    .p-docklayout-separator:focus-visible,
    .p-docklayout-resize-handle:focus-visible,
    .p-docklayout-rail-button:focus-visible,
    .p-docklayout-empty-button:focus-visible {
        outline: dt('docklayout.focus.ring.width') dt('docklayout.focus.ring.style') dt('docklayout.focus.ring.color');
        outline-offset: dt('docklayout.focus.ring.offset');
        box-shadow: dt('docklayout.focus.ring.shadow');
    }

    /* the separator is thinner than an inner outline */
    .p-docklayout-separator:focus-visible {
        outline-offset: 0;
    }

    .p-docklayout-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
        height: 100%;
        min-height: 8rem;
        box-sizing: border-box;
        padding: 1rem;
        color: dt('docklayout.tab.color');
        border: 1px dashed dt('docklayout.group.border.color');
        border-radius: dt('docklayout.group.border.radius');
        text-align: center;
    }

    .p-docklayout-empty-button {
        padding: 0.375rem 0.875rem;
        background: dt('docklayout.group.background');
        color: dt('docklayout.group.color');
        border: 1px solid dt('docklayout.group.active.border.color');
        border-radius: dt('docklayout.button.border.radius');
        font: inherit;
        cursor: pointer;
    }

    .p-docklayout-empty-button:hover {
        background: dt('docklayout.button.hover.background');
    }

    /* during a gesture an iframe would keep the pointer */
    .p-docklayout[data-p-busy] {
        user-select: none;
    }

    .p-docklayout[data-p-busy] .p-docklayout-panel {
        pointer-events: none;
    }

    .p-docklayout[data-p-busy='grabbing'] * {
        cursor: grabbing;
    }

    /* large enough for a finger */
    @media (pointer: coarse) {
        .p-docklayout {
            --docklayout-header-height: max(dt('docklayout.header.height'), 44px);
            --docklayout-handle-size: max(dt('docklayout.resize.handle.size'), 44px);
        }

        .p-docklayout-button {
            width: max(dt('docklayout.button.size'), 44px);
            height: max(dt('docklayout.button.size'), 44px);
        }

        .p-docklayout-rail-button {
            height: max(dt('docklayout.rail.size'), 44px);
        }

        .p-docklayout-rail-start > .p-docklayout-rail-button,
        .p-docklayout-rail-end > .p-docklayout-rail-button {
            width: max(dt('docklayout.rail.size'), 44px);
            height: auto;
        }
    }

    @container p-docklayout-group (max-width: 20rem) {
        @media (pointer: coarse) {
            .p-docklayout-header:has([data-p-menu]) > [data-p-maximize],
            .p-docklayout-header:has([data-p-menu]) > [data-p-close] {
                display: none;
            }
        }
    }

    @media (forced-colors: active) {
        .p-docklayout-tab-active,
        .p-docklayout-separator[tabindex]:hover,
        .p-docklayout-separator:focus-visible {
            forced-color-adjust: none;
            background: Highlight;
            color: HighlightText;
        }

        .p-docklayout-unsaved-mark {
            background: CanvasText;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-docklayout-tab,
        .p-docklayout-button,
        .p-docklayout-separator,
        .p-docklayout-rail-button {
            transition: none;
        }
    }
`;
