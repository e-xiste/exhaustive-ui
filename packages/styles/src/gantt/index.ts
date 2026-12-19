export const style = /*css*/ `
    .p-gantt {
        --p-gantt-row-height: 36px;
        position: relative;
        display: flex;
        flex-direction: column;
        max-width: 100%;
        min-width: 0;
        background: dt('gantt.background');
        color: dt('gantt.color');
        border: 1px solid dt('gantt.border.color');
        border-radius: dt('gantt.border.radius');
        font-size: dt('gantt.font.size');
        overflow: hidden;
    }

    .p-gantt-sm {
        font-size: dt('gantt.sm.font.size');
    }

    .p-gantt-lg {
        font-size: dt('gantt.lg.font.size');
    }

    .p-gantt-disabled > .p-gantt-toolbar,
    .p-gantt-disabled > .p-gantt-body {
        opacity: dt('gantt.disabled.opacity');
    }

    .p-gantt-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('gantt.toolbar.gap');
        padding: dt('gantt.toolbar.padding');
        background: dt('gantt.toolbar.background');
        border-block-end: 1px solid dt('gantt.toolbar.border.color');
    }

    .p-gantt-toolbar-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.375rem;
        min-width: dt('gantt.toolbar.button.size');
        height: dt('gantt.toolbar.button.size');
        padding: dt('gantt.toolbar.button.padding');
        border: 0;
        border-radius: dt('gantt.toolbar.button.border.radius');
        background: transparent;
        color: dt('gantt.toolbar.button.color');
        font-family: inherit;
        font-size: inherit;
        white-space: nowrap;
        cursor: pointer;
        outline-color: transparent;
        transition:
            background dt('gantt.transition.duration'),
            color dt('gantt.transition.duration'),
            outline-color dt('gantt.transition.duration');
    }

    .p-gantt-toolbar-button-icon-only {
        padding: 0;
    }

    .p-gantt-toolbar-button:not(:disabled):hover {
        background: dt('gantt.toolbar.button.hover.background');
    }

    .p-gantt-toolbar-button[aria-pressed='true'] {
        background: dt('gantt.toolbar.button.pressed.background');
        color: dt('gantt.toolbar.button.pressed.color');
        font-weight: 500;
    }

    .p-gantt-toolbar-button:disabled {
        opacity: dt('gantt.disabled.opacity');
        cursor: default;
    }

    .p-gantt-toolbar-button:focus-visible,
    .p-gantt-splitter:focus-visible,
    .p-gantt-toggler:focus-visible {
        outline: dt('gantt.focus.ring.width') dt('gantt.focus.ring.style') dt('gantt.focus.ring.color');
        outline-offset: dt('gantt.focus.ring.offset');
        box-shadow: dt('gantt.focus.ring.shadow');
    }

    .p-gantt-toolbar-icon {
        width: 1rem;
        height: 1rem;
        flex: none;
    }

    .p-gantt-toolbar-icon-flip:dir(rtl) {
        transform: scaleX(-1);
    }

    .p-gantt-toolbar-separator {
        width: 1px;
        height: 1.25rem;
        margin-inline: 0.25rem;
        background: dt('gantt.toolbar.border.color');
    }

    .p-gantt-toolbar-spacer,
    .p-gantt-status-spacer {
        flex: 1 1 auto;
    }

    .p-gantt-view-mode .p-togglebutton {
        font-size: inherit;
    }

    .p-gantt-body {
        position: relative;
        display: flex;
        min-height: 0;
        flex: 1 1 auto;
    }

    .p-gantt-viewport {
        position: relative;
        flex: 1 1 auto;
        min-width: 0;
        overflow: auto;
        outline: none;
        overscroll-behavior: contain;
    }

    .p-gantt-viewport:focus-visible {
        box-shadow: inset 0 0 0 dt('gantt.row.focus.width') dt('gantt.row.focus.color');
    }

    .p-gantt-viewport:focus-visible:has(.p-gantt-row-active) {
        box-shadow: none;
    }

    .p-gantt-head {
        background: dt('gantt.header.background');
        color: dt('gantt.header.color');
        font-size: dt('gantt.header.font.size');
        border-block-end: 1px solid dt('gantt.header.border.color');
    }

    .p-gantt-list-header {
        background: dt('gantt.header.background');
        border-inline-end: 1px solid dt('gantt.list.border.color');
    }

    .p-gantt-column-header {
        display: flex;
        align-items: flex-end;
        padding: dt('gantt.list.cell.padding');
        padding-block-end: 0.5rem;
        box-sizing: border-box;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .p-gantt-column-header-end {
        justify-content: flex-end;
    }

    .p-gantt-list {
        background: dt('gantt.list.background');
        border-inline-end: 1px solid dt('gantt.list.border.color');
    }

    .p-gantt-row {
        display: flex;
        align-items: center;
        box-sizing: border-box;
        border-block-end: 1px solid dt('gantt.row.border.color');
        cursor: default;
    }

    .p-gantt-row:hover,
    .p-gantt-timeline-row-hover {
        background: dt('gantt.row.hover.background');
    }

    .p-gantt-row-selected,
    .p-gantt-row-selected:hover,
    .p-gantt-timeline-row-selected {
        background: dt('gantt.row.selected.background');
        color: dt('gantt.row.selected.color');
    }

    .p-gantt-viewport:focus-visible .p-gantt-row-active {
        box-shadow: inset 0 0 0 dt('gantt.row.focus.width') dt('gantt.row.focus.color');
    }

    .p-gantt-row-summary {
        font-weight: dt('gantt.list.summary.font.weight');
    }

    .p-gantt-cell {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        min-width: 0;
        height: 100%;
        padding: dt('gantt.list.cell.padding');
        box-sizing: border-box;
        white-space: nowrap;
        overflow: hidden;
    }

    .p-gantt-cell-text {
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .p-gantt-cell-muted {
        color: dt('gantt.list.muted.color');
        font-variant-numeric: tabular-nums;
    }

    .p-gantt-row-selected .p-gantt-cell-muted {
        color: inherit;
    }

    .p-gantt-cell-end {
        justify-content: flex-end;
        text-align: end;
    }

    .p-gantt-toggler {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 1.375rem;
        height: 1.375rem;
        border-radius: 0.375rem;
        color: dt('gantt.list.muted.color');
        cursor: pointer;
    }

    .p-gantt-toggler:hover {
        background: dt('gantt.toolbar.button.hover.background');
    }

    .p-gantt-toggler-icon {
        width: 0.875rem;
        height: 0.875rem;
        transition: transform dt('gantt.transition.duration');
    }

    .p-gantt-toggler-collapsed .p-gantt-toggler-icon {
        transform: rotate(-90deg);
    }

    .p-gantt-toggler-collapsed .p-gantt-toggler-icon:dir(rtl) {
        transform: rotate(90deg);
    }

    .p-gantt-toggler-spacer {
        flex: none;
        width: 1.375rem;
    }

    .p-gantt-milestone-icon {
        flex: none;
        width: 0.75rem;
        height: 0.75rem;
        margin-inline: 0.3125rem;
        color: dt('gantt.milestone.background');
    }

    .p-gantt-name-editor {
        flex: 1 1 auto;
        min-width: 0;
        height: calc(100% - 8px);
        padding: 0 0.375rem;
        border: 1px solid dt('gantt.row.focus.color');
        border-radius: 0.25rem;
        background: dt('gantt.background');
        color: dt('gantt.color');
        font: inherit;
        outline: none;
    }

    .p-gantt-scale-cell {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        padding-inline: 0.375rem;
        box-sizing: border-box;
        border-inline-start: 1px solid dt('gantt.header.border.color');
        white-space: nowrap;
        overflow: hidden;
        font-variant-numeric: tabular-nums;
    }

    .p-gantt-scale-cell-top {
        color: dt('gantt.header.top.color');
        font-weight: 500;
    }

    .p-gantt-scale-cell-center {
        justify-content: center;
        padding: 0;
    }

    .p-gantt-scale-row-bottom {
        border-block-start: 1px solid dt('gantt.header.border.color');
    }

    .p-gantt-scale-cell-today {
        color: dt('gantt.today.color');
        font-weight: 600;
    }

    .p-gantt-week-number {
        opacity: 0.85;
    }

    .p-gantt-non-working {
        background: dt('gantt.timeline.non.working.background');
    }

    .p-gantt-timeline-row {
        box-sizing: border-box;
        border-block-end: 1px solid dt('gantt.row.border.color');
    }

    .p-gantt-bar {
        --p-gantt-bar-bg: dt('gantt.bar.background');
        --p-gantt-bar-line: dt('gantt.bar.border.color');
        --p-gantt-bar-fill: dt('gantt.bar.progress.background');
        box-sizing: border-box;
        height: dt('gantt.bar.height');
        margin-block-start: calc(dt('gantt.bar.height') / -2);
        border-radius: dt('gantt.bar.border.radius');
        background: var(--p-gantt-bar-bg);
        box-shadow: inset 0 0 0 1px var(--p-gantt-bar-line);
        cursor: grab;
        touch-action: none;
    }

    .p-gantt-bar-colored {
        --p-gantt-bar-bg: color-mix(in srgb, var(--p-gantt-task-color) 18%, dt('gantt.background'));
        --p-gantt-bar-line: color-mix(in srgb, var(--p-gantt-task-color) 60%, dt('gantt.background'));
        --p-gantt-bar-fill: var(--p-gantt-task-color);
    }

    .p-gantt-bar-critical {
        --p-gantt-bar-bg: dt('gantt.critical.background');
        --p-gantt-bar-line: dt('gantt.critical.border.color');
        --p-gantt-bar-fill: dt('gantt.critical.progress.background');
    }

    .p-gantt-bar-readonly,
    .p-gantt-readonly .p-gantt-bar,
    .p-gantt-disabled .p-gantt-bar {
        cursor: default;
    }

    .p-gantt-bar-dragging {
        cursor: grabbing;
        opacity: 0.92;
    }

    .p-gantt-bar-selected {
        box-shadow:
            inset 0 0 0 1px var(--p-gantt-bar-line),
            0 0 0 2px dt('gantt.background'),
            0 0 0 4px dt('gantt.bar.selected.color');
    }

    .p-gantt-progress {
        border-radius: dt('gantt.bar.border.radius');
        background: var(--p-gantt-bar-fill);
    }

    .p-gantt-progress-handle {
        width: 0;
        height: 0;
        margin-inline-start: -5px;
        border-inline: 5px solid transparent;
        border-block-end: 6px solid dt('gantt.bar.handle.color');
        cursor: ew-resize;
        opacity: 0;
    }

    .p-gantt-resize-handle {
        cursor: ew-resize;
    }

    .p-gantt-link-handle {
        width: 0.5rem;
        height: 0.5rem;
        margin-block-start: -0.25rem;
        border-radius: 50%;
        background: dt('gantt.background');
        box-shadow: inset 0 0 0 1.5px var(--p-gantt-bar-line);
        cursor: crosshair;
        opacity: 0;
    }

    .p-gantt-bar:hover .p-gantt-link-handle,
    .p-gantt-bar:hover .p-gantt-progress-handle,
    .p-gantt-bar-selected .p-gantt-link-handle,
    .p-gantt-bar-selected .p-gantt-progress-handle,
    .p-gantt-milestone:hover .p-gantt-link-handle,
    .p-gantt-linking .p-gantt-link-handle {
        opacity: 1;
    }

    .p-gantt-readonly .p-gantt-link-handle,
    .p-gantt-readonly .p-gantt-progress-handle,
    .p-gantt-readonly .p-gantt-resize-handle,
    .p-gantt-bar-readonly .p-gantt-link-handle,
    .p-gantt-bar-readonly .p-gantt-progress-handle,
    .p-gantt-bar-readonly .p-gantt-resize-handle {
        display: none;
    }

    .p-gantt-link-target {
        box-shadow:
            inset 0 0 0 1px var(--p-gantt-bar-line),
            0 0 0 2px dt('gantt.link.selected.color');
    }

    .p-gantt-label {
        line-height: dt('gantt.bar.height');
        margin-block-start: calc(dt('gantt.bar.height') / -2);
        white-space: nowrap;
        color: dt('gantt.bar.label.color');
        font-size: 0.75rem;
        pointer-events: none;
    }

    .p-gantt-summary {
        height: dt('gantt.summary.height');
        margin-block-start: calc(dt('gantt.summary.height') / -1.4);
        background: dt('gantt.summary.background');
        border-start-start-radius: 2px;
        border-start-end-radius: 2px;
    }

    .p-gantt-summary::before,
    .p-gantt-summary::after {
        content: '';
        position: absolute;
        top: 100%;
        border-block-start: 6px solid dt('gantt.summary.background');
        border-inline: 5px solid transparent;
    }

    .p-gantt-summary::before {
        inset-inline-start: 0;
    }

    .p-gantt-summary::after {
        inset-inline-end: 0;
    }

    .p-gantt-summary-selected {
        outline: 2px solid dt('gantt.bar.selected.color');
        outline-offset: 3px;
    }

    .p-gantt-milestone {
        width: dt('gantt.milestone.size');
        height: dt('gantt.milestone.size');
        margin-block-start: calc(dt('gantt.milestone.size') / -2);
        margin-inline-start: calc(dt('gantt.milestone.size') / -2);
        cursor: pointer;
    }

    .p-gantt-milestone-shape {
        position: absolute;
        inset: 0;
        border-radius: 2px;
        background: dt('gantt.milestone.background');
        transform: rotate(45deg);
    }

    .p-gantt-milestone-critical .p-gantt-milestone-shape {
        background: dt('gantt.critical.progress.background');
    }

    .p-gantt-milestone-selected .p-gantt-milestone-shape {
        box-shadow:
            0 0 0 2px dt('gantt.background'),
            0 0 0 4px dt('gantt.bar.selected.color');
    }

    .p-gantt-links {
        overflow: visible;
        pointer-events: none;
    }

    .p-gantt-link {
        fill: none;
        stroke: dt('gantt.link.color');
        stroke-width: dt('gantt.link.width');
    }

    .p-gantt-link-head {
        fill: dt('gantt.link.color');
    }

    .p-gantt-link-hit {
        fill: none;
        stroke: transparent;
        stroke-width: 10;
        pointer-events: stroke;
        cursor: pointer;
    }

    .p-gantt-link-group:hover .p-gantt-link {
        stroke: dt('gantt.link.hover.color');
    }

    .p-gantt-link-group:hover .p-gantt-link-head {
        fill: dt('gantt.link.hover.color');
    }

    .p-gantt-link-critical .p-gantt-link {
        stroke: dt('gantt.critical.color');
    }

    .p-gantt-link-critical .p-gantt-link-head {
        fill: dt('gantt.critical.color');
    }

    .p-gantt-link-broken .p-gantt-link {
        stroke: dt('gantt.critical.color');
        stroke-dasharray: 4 3;
    }

    .p-gantt-link-broken .p-gantt-link-head {
        fill: dt('gantt.critical.color');
    }

    .p-gantt-link-selected .p-gantt-link,
    .p-gantt-link-selected:hover .p-gantt-link {
        stroke: dt('gantt.link.selected.color');
        stroke-width: calc(dt('gantt.link.width') * 2);
    }

    .p-gantt-link-selected .p-gantt-link-head,
    .p-gantt-link-selected:hover .p-gantt-link-head {
        fill: dt('gantt.link.selected.color');
    }

    .p-gantt-link-preview {
        fill: none;
        stroke: dt('gantt.link.selected.color');
        stroke-width: 1.5;
        stroke-dasharray: 4 3;
    }

    .p-gantt-today {
        width: dt('gantt.today.width');
        margin-inline-start: calc(dt('gantt.today.width') / -2);
        background: dt('gantt.today.color');
        pointer-events: none;
    }

    .p-gantt-today::before {
        content: '';
        position: absolute;
        top: -4px;
        inset-inline-start: calc(50% - 4px);
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: dt('gantt.today.color');
    }

    .p-gantt-tooltip {
        padding: dt('gantt.tooltip.padding');
        border-radius: dt('gantt.tooltip.border.radius');
        background: dt('gantt.tooltip.background');
        color: dt('gantt.tooltip.color');
        font-size: dt('gantt.tooltip.font.size');
        white-space: nowrap;
        pointer-events: none;
    }

    .p-gantt-splitter {
        width: dt('gantt.splitter.size');
        margin-inline-start: calc(dt('gantt.splitter.size') / -2);
        cursor: col-resize;
        touch-action: none;
        outline-color: transparent;
    }

    .p-gantt-splitter:hover,
    .p-gantt-splitter-active {
        background: dt('gantt.splitter.hover.background');
    }

    .p-gantt-status-bar {
        display: flex;
        align-items: center;
        gap: dt('gantt.status.bar.gap');
        min-height: dt('gantt.status.bar.height');
        padding: dt('gantt.status.bar.padding');
        box-sizing: border-box;
        border-block-start: 1px solid dt('gantt.status.bar.border.color');
        background: dt('gantt.status.bar.background');
        color: dt('gantt.status.bar.color');
        font-size: dt('gantt.status.bar.font.size');
        white-space: nowrap;
        overflow: hidden;
    }

    .p-gantt-status-name {
        color: dt('gantt.status.bar.value.color');
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .p-gantt-status-critical {
        color: dt('gantt.critical.color');
        font-weight: 500;
    }

    .p-gantt-status-hint {
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .p-gantt-link-dialog-body {
        display: flex;
        flex-direction: column;
        gap: 0.875rem;
        min-width: min(26rem, 80vw);
    }

    .p-gantt-link-dialog-field {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
    }

    .p-gantt-link-dialog-label {
        font-weight: 500;
    }

    .p-gantt-link-dialog-footer {
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
    }

    @media (prefers-reduced-motion: reduce) {
        .p-gantt-toggler-icon,
        .p-gantt-toolbar-button {
            transition: none;
        }
    }
`;
