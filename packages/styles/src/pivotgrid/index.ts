export const style = /*css*/ `
    .p-pivotgrid {
        position: relative;
        display: flex;
        flex-direction: column;
        max-width: 100%;
        min-width: 0;
        background: dt('pivotgrid.background');
        color: dt('pivotgrid.color');
        border: 1px solid dt('pivotgrid.border.color');
        border-radius: dt('pivotgrid.border.radius');
        font-size: dt('pivotgrid.font.size');
        overflow: hidden;
    }

    .p-pivotgrid-sm {
        font-size: dt('pivotgrid.sm.font.size');
    }

    .p-pivotgrid-lg {
        font-size: dt('pivotgrid.lg.font.size');
    }

    .p-pivotgrid-disabled > .p-pivotgrid-body {
        opacity: dt('pivotgrid.disabled.opacity');
    }

    .p-pivotgrid-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('pivotgrid.toolbar.gap');
        padding: dt('pivotgrid.toolbar.padding');
        background: dt('pivotgrid.toolbar.background');
        border-block-end: 1px solid dt('pivotgrid.toolbar.border.color');
    }

    .p-pivotgrid-toolbar-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.375rem;
        min-width: dt('pivotgrid.toolbar.button.size');
        height: dt('pivotgrid.toolbar.button.size');
        padding: dt('pivotgrid.toolbar.button.padding');
        border: 0;
        border-radius: dt('pivotgrid.toolbar.button.border.radius');
        background: transparent;
        color: dt('pivotgrid.toolbar.button.color');
        font-family: inherit;
        font-size: inherit;
        white-space: nowrap;
        cursor: pointer;
        outline-color: transparent;
        transition:
            background dt('pivotgrid.transition.duration'),
            color dt('pivotgrid.transition.duration'),
            outline-color dt('pivotgrid.transition.duration');
    }

    .p-pivotgrid-toolbar-button:not(:disabled):hover {
        background: dt('pivotgrid.toolbar.button.hover.background');
    }

    .p-pivotgrid-toolbar-button[aria-pressed='true'] {
        background: dt('pivotgrid.toolbar.button.pressed.background');
        color: dt('pivotgrid.toolbar.button.pressed.color');
        font-weight: 500;
    }

    .p-pivotgrid-toolbar-button:disabled,
    .p-pivotgrid-chip-button:disabled,
    .p-pivotgrid-status-link:disabled {
        opacity: dt('pivotgrid.disabled.opacity');
        cursor: default;
    }

    .p-pivotgrid-toolbar-button:focus-visible,
    .p-pivotgrid-chip-button:focus-visible,
    .p-pivotgrid-status-link:focus-visible,
    .p-pivotgrid-filter-input:focus-visible {
        outline: dt('pivotgrid.focus.ring.width') dt('pivotgrid.focus.ring.style') dt('pivotgrid.focus.ring.color');
        outline-offset: dt('pivotgrid.focus.ring.offset');
        box-shadow: dt('pivotgrid.focus.ring.shadow');
    }

    .p-pivotgrid-toolbar-icon {
        width: 1rem;
        height: 1rem;
        flex: none;
    }

    .p-pivotgrid-toolbar-icon-flip:dir(rtl) {
        transform: scaleX(-1);
    }

    .p-pivotgrid-toolbar-separator {
        width: 1px;
        height: 1.25rem;
        margin-inline: 0.25rem;
        background: dt('pivotgrid.toolbar.border.color');
    }

    .p-pivotgrid-toolbar-spacer,
    .p-pivotgrid-status-spacer {
        flex: 1 1 auto;
    }

    .p-pivotgrid-toolbar-label {
        color: dt('pivotgrid.status.bar.color');
        font-size: dt('pivotgrid.header.font.size');
        padding-inline-start: 0.25rem;
    }

    .p-pivotgrid-show-as {
        font-size: inherit;
    }

    .p-pivotgrid-body {
        position: relative;
        display: flex;
        min-height: 0;
        flex: 1 1 auto;
    }

    .p-pivotgrid-field-panel {
        display: flex;
        flex-direction: column;
        gap: dt('pivotgrid.field.panel.gap');
        flex: none;
        width: dt('pivotgrid.field.panel.width');
        box-sizing: border-box;
        padding: dt('pivotgrid.field.panel.padding');
        background: dt('pivotgrid.field.panel.background');
        border-inline-end: 1px solid dt('pivotgrid.field.panel.border.color');
        overflow: auto;
    }

    .p-pivotgrid-zone-title {
        margin: 0 0 0.375rem;
        font-size: dt('pivotgrid.header.font.size');
        font-weight: 600;
        color: dt('pivotgrid.field.panel.title.color');
    }

    .p-pivotgrid-zone {
        display: flex;
        flex-direction: column;
        gap: dt('pivotgrid.zone.gap');
        min-height: dt('pivotgrid.zone.min.height');
        box-sizing: border-box;
        padding: dt('pivotgrid.zone.padding');
        border: 1px dashed dt('pivotgrid.zone.border.color');
        border-radius: dt('pivotgrid.zone.border.radius');
        transition:
            background dt('pivotgrid.transition.duration'),
            border-color dt('pivotgrid.transition.duration');
    }

    .p-pivotgrid-zone-list {
        border-color: transparent;
        padding: 0;
    }

    .p-pivotgrid-zone-over {
        background: dt('pivotgrid.zone.over.background');
        border-color: dt('pivotgrid.zone.over.border.color');
    }

    .p-pivotgrid-zone-list.p-pivotgrid-zone-over {
        padding: dt('pivotgrid.zone.padding');
    }

    .p-pivotgrid-zone-empty {
        padding: 0.375rem;
        color: dt('pivotgrid.zone.empty.color');
        font-size: dt('pivotgrid.header.font.size');
    }

    .p-pivotgrid-chip {
        display: flex;
        align-items: center;
        gap: dt('pivotgrid.chip.gap');
        min-height: dt('pivotgrid.chip.height');
        box-sizing: border-box;
        padding-inline: 0.375rem 0.125rem;
        border-radius: dt('pivotgrid.chip.border.radius');
        background: dt('pivotgrid.chip.background');
        color: dt('pivotgrid.chip.color');
        box-shadow: inset 0 0 0 1px dt('pivotgrid.chip.border.color');
        cursor: grab;
        touch-action: none;
        user-select: none;
    }

    .p-pivotgrid-chip:has(> [data-p-grip]) {
        padding-inline-start: 0.125rem;
    }

    .p-pivotgrid-chip-dragging {
        opacity: 0.45;
    }

    .p-pivotgrid-chip-label {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .p-pivotgrid-grip {
        width: 0.875rem;
        height: 0.875rem;
        flex: none;
        color: dt('pivotgrid.chip.button.color');
    }

    .p-pivotgrid-chip-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: dt('pivotgrid.chip.button.size');
        height: dt('pivotgrid.chip.button.size');
        padding: 0;
        border: 0;
        border-radius: dt('pivotgrid.chip.button.border.radius');
        background: transparent;
        color: dt('pivotgrid.chip.button.color');
        cursor: pointer;
        transition:
            background dt('pivotgrid.transition.duration'),
            color dt('pivotgrid.transition.duration');
    }

    .p-pivotgrid-chip-button[data-p-grip] {
        cursor: grab;
    }

    .p-pivotgrid-chip-button:not(:disabled):hover {
        background: dt('pivotgrid.chip.button.hover.background');
        color: dt('pivotgrid.chip.button.hover.color');
    }

    .p-pivotgrid-chip-button-active {
        color: dt('pivotgrid.chip.button.active.color');
    }

    .p-pivotgrid-chip-button-active .p-pivotgrid-chip-icon path {
        fill: currentColor;
    }

    .p-pivotgrid-chip-icon {
        width: 0.9375rem;
        height: 0.9375rem;
    }

    .p-pivotgrid-chip-value {
        flex-wrap: wrap;
        row-gap: 0.125rem;
        padding-block-end: 0.25rem;
    }

    .p-pivotgrid-value-select {
        order: 1;
        flex: 1 1 100%;
        margin-inline-start: 1.875rem;
        margin-inline-end: 0.25rem;
        font-size: inherit;
    }

    .p-pivotgrid-drop-indicator {
        height: 2px;
        margin-block: -3px;
        border-radius: 1px;
        background: dt('pivotgrid.zone.drop.color');
    }

    .p-pivotgrid-drag-ghost {
        padding: 0.25rem 0.625rem;
        border-radius: dt('pivotgrid.chip.border.radius');
        background: dt('pivotgrid.chip.background');
        color: dt('pivotgrid.chip.color');
        box-shadow:
            inset 0 0 0 1px dt('pivotgrid.zone.drop.color'),
            0 4px 12px rgba(0, 0, 0, 0.15);
        font-size: dt('pivotgrid.font.size');
        white-space: nowrap;
    }

    .p-pivotgrid-dragging,
    .p-pivotgrid-dragging * {
        cursor: grabbing;
    }

    .p-pivotgrid-viewport {
        position: relative;
        flex: 1 1 auto;
        min-width: 0;
        overflow: auto;
        outline: none;
        overscroll-behavior: contain;
        font-variant-numeric: tabular-nums;
    }

    .p-pivotgrid-disabled .p-pivotgrid-viewport {
        overflow: hidden;
    }

    .p-pivotgrid-viewport:focus-visible {
        box-shadow: inset 0 0 0 dt('pivotgrid.focus.width') dt('pivotgrid.focus.color');
    }

    .p-pivotgrid-viewport[aria-activedescendant]:focus-visible {
        box-shadow: none;
    }

    .p-pivotgrid-content {
        position: relative;
    }

    .p-pivotgrid-head {
        position: sticky;
        top: 0;
        z-index: 3;
        background: dt('pivotgrid.header.background');
    }

    .p-pivotgrid-header-row,
    .p-pivotgrid-row {
        position: absolute;
        inset-inline-start: 0;
        display: flex;
    }

    .p-pivotgrid-track {
        position: relative;
        flex: none;
        height: 100%;
    }

    .p-pivotgrid-rows {
        position: relative;
    }

    .p-pivotgrid-column-header {
        position: absolute;
        top: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.25rem;
        box-sizing: border-box;
        padding: dt('pivotgrid.cell.padding');
        background: dt('pivotgrid.header.background');
        color: dt('pivotgrid.header.color');
        font-size: dt('pivotgrid.header.font.size');
        font-weight: dt('pivotgrid.header.font.weight');
        white-space: nowrap;
        border-block-end: 1px solid dt('pivotgrid.header.border.color');
        border-inline-end: 1px solid dt('pivotgrid.row.border.color');
        user-select: none;
    }

    .p-pivotgrid-column-header-last {
        border-block-end-color: dt('pivotgrid.header.border.color');
    }

    .p-pivotgrid-column-header-group,
    .p-pivotgrid-column-header-total,
    .p-pivotgrid-column-header-grand {
        color: dt('pivotgrid.header.strong.color');
    }

    .p-pivotgrid-sortable {
        cursor: pointer;
    }

    .p-pivotgrid-sortable:hover {
        background: dt('pivotgrid.header.hover.background');
        color: dt('pivotgrid.header.strong.color');
    }

    .p-pivotgrid-corner {
        position: sticky;
        inset-inline-start: 0;
        z-index: 2;
        flex: none;
        justify-content: flex-start;
        align-items: flex-end;
        padding-block-end: 0.5rem;
        border-inline-end-color: dt('pivotgrid.header.border.color');
        text-align: start;
    }

    .p-pivotgrid-header-text {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .p-pivotgrid-sort-icon {
        width: 0.75rem;
        height: 0.75rem;
        flex: none;
        color: dt('pivotgrid.header.sorted.color');
    }

    .p-pivotgrid-row {
        background: dt('pivotgrid.background');
    }

    .p-pivotgrid-row-header {
        position: sticky;
        inset-inline-start: 0;
        z-index: 1;
        display: flex;
        align-items: center;
        gap: 0.25rem;
        flex: none;
        box-sizing: border-box;
        height: 100%;
        padding-inline: 0.5rem 0.75rem;
        background: dt('pivotgrid.background');
        border-block-end: 1px solid dt('pivotgrid.row.border.color');
        border-inline-end: 1px solid dt('pivotgrid.header.border.color');
        white-space: nowrap;
        cursor: default;
    }

    .p-pivotgrid-row-header-group {
        font-weight: dt('pivotgrid.group.font.weight');
    }

    .p-pivotgrid-cell {
        position: absolute;
        top: 0;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        box-sizing: border-box;
        height: 100%;
        padding: dt('pivotgrid.cell.padding');
        border-block-end: 1px solid dt('pivotgrid.row.border.color');
        border-inline-end: 1px solid dt('pivotgrid.row.border.color');
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        cursor: cell;
    }

    .p-pivotgrid-cell > bdi {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .p-pivotgrid-row-group .p-pivotgrid-cell {
        font-weight: dt('pivotgrid.group.font.weight');
    }

    .p-pivotgrid-cell-total-column {
        background: dt('pivotgrid.total.background');
    }

    .p-pivotgrid-cell-empty {
        color: dt('pivotgrid.cell.empty.color');
    }

    .p-pivotgrid-row:hover > .p-pivotgrid-row-header,
    .p-pivotgrid-row:hover .p-pivotgrid-cell {
        background-image: linear-gradient(dt('pivotgrid.row.hover.background'), dt('pivotgrid.row.hover.background'));
    }

    .p-pivotgrid-row-grand > .p-pivotgrid-row-header,
    .p-pivotgrid-row-grand .p-pivotgrid-cell {
        background-color: dt('pivotgrid.total.background');
        font-weight: dt('pivotgrid.group.font.weight');
        border-block-start: 1px solid dt('pivotgrid.header.border.color');
    }

    .p-pivotgrid-cell[data-p-selected] {
        background-color: dt('pivotgrid.cell.selected.background');
        color: dt('pivotgrid.cell.selected.color');
    }

    .p-pivotgrid-viewport:focus-visible [data-p-active],
    .p-pivotgrid-viewport:focus [data-p-active] {
        box-shadow: inset 0 0 0 dt('pivotgrid.focus.width') dt('pivotgrid.focus.color');
    }

    .p-pivotgrid-cell[data-p-selected][data-p-active] {
        box-shadow: inset 0 0 0 dt('pivotgrid.focus.width') dt('pivotgrid.focus.color');
    }

    .p-pivotgrid-toggler {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 1.5rem;
        height: 1.5rem;
        border-radius: dt('pivotgrid.chip.button.border.radius');
        color: dt('pivotgrid.chip.button.color');
        cursor: pointer;
    }

    .p-pivotgrid-toggler:hover {
        background: dt('pivotgrid.chip.button.hover.background');
        color: dt('pivotgrid.chip.button.hover.color');
    }

    .p-pivotgrid-toggler-icon {
        width: 0.875rem;
        height: 0.875rem;
        transition: transform dt('pivotgrid.transition.duration');
    }

    .p-pivotgrid-toggler-collapsed .p-pivotgrid-toggler-icon {
        transform: rotate(-90deg);
    }

    .p-pivotgrid-toggler-collapsed .p-pivotgrid-toggler-icon:dir(rtl) {
        transform: rotate(90deg);
    }

    .p-pivotgrid-empty {
        position: sticky;
        inset-inline-start: 0;
        padding: 1.5rem;
        color: dt('pivotgrid.cell.empty.color');
        text-align: center;
    }

    .p-pivotgrid-status-bar {
        display: flex;
        align-items: center;
        gap: dt('pivotgrid.status.bar.gap');
        min-height: dt('pivotgrid.status.bar.height');
        box-sizing: border-box;
        padding: dt('pivotgrid.status.bar.padding');
        background: dt('pivotgrid.status.bar.background');
        color: dt('pivotgrid.status.bar.color');
        border-block-start: 1px solid dt('pivotgrid.status.bar.border.color');
        font-size: dt('pivotgrid.status.bar.font.size');
        white-space: nowrap;
        overflow: hidden;
    }

    .p-pivotgrid-status-text {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .p-pivotgrid-status-value {
        color: dt('pivotgrid.status.bar.value.color');
        font-weight: 600;
    }

    .p-pivotgrid-status-link {
        padding: 0;
        border: 0;
        border-radius: 2px;
        background: transparent;
        color: dt('pivotgrid.status.bar.value.color');
        font: inherit;
        text-decoration: underline;
        cursor: pointer;
    }

    .p-pivotgrid-filter {
        display: flex;
        flex-direction: column;
        gap: 0.625rem;
        width: 17rem;
        max-width: 80vw;
    }

    .p-pivotgrid-filter-title {
        margin: 0;
        font-weight: 600;
    }

    .p-pivotgrid-filter-condition {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .p-pivotgrid-filter-input {
        box-sizing: border-box;
        width: 100%;
        height: 2rem;
        padding: 0 0.625rem;
        border: 1px solid dt('pivotgrid.zone.border.color');
        border-radius: dt('pivotgrid.chip.border.radius');
        background: dt('pivotgrid.background');
        color: dt('pivotgrid.color');
        font: inherit;
    }

    .p-pivotgrid-filter-footer {
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
    }

    .p-pivotgrid-records {
        min-width: 0;
    }

    @media (forced-colors: active) {
        .p-pivotgrid-viewport [data-p-active] {
            outline: 2px solid Highlight;
            outline-offset: -2px;
        }

        .p-pivotgrid-cell[data-p-selected] {
            forced-color-adjust: none;
            background: Highlight;
            color: HighlightText;
        }
    }
`;
