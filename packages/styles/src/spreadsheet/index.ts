export const style = /*css*/ `
    .p-spreadsheet {
        --p-spreadsheet-ref-1: dt('spreadsheet.reference.color1');
        --p-spreadsheet-ref-2: dt('spreadsheet.reference.color2');
        --p-spreadsheet-ref-3: dt('spreadsheet.reference.color3');
        --p-spreadsheet-ref-4: dt('spreadsheet.reference.color4');
        --p-spreadsheet-ref-5: dt('spreadsheet.reference.color5');
        --p-spreadsheet-fill-color: dt('spreadsheet.fill.handle.background');
        --p-spreadsheet-clip-color: dt('spreadsheet.active.cell.outline.color');
        position: relative;
        display: flex;
        flex-direction: column;
        width: dt('spreadsheet.width');
        max-width: 100%;
        min-width: 0;
        background: dt('spreadsheet.background');
        color: dt('spreadsheet.color');
        border: 1px solid dt('spreadsheet.border.color');
        border-radius: dt('spreadsheet.border.radius');
        font-size: dt('spreadsheet.font.size');
        overflow: hidden;
    }

    .p-spreadsheet-fluid {
        width: 100%;
    }

    .p-spreadsheet-invalid {
        border-color: dt('spreadsheet.invalid.border.color');
    }

    /* the controls and the grid are dimmed; the labels and the status bar stay readable */
    .p-spreadsheet-disabled > .p-spreadsheet-toolbar,
    .p-spreadsheet-disabled > .p-spreadsheet-grid,
    .p-spreadsheet-disabled > .p-spreadsheet-formula-bar > :not(.p-spreadsheet-formula-label) {
        opacity: dt('spreadsheet.disabled.opacity');
    }

    .p-spreadsheet-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('spreadsheet.toolbar.gap');
        padding: dt('spreadsheet.toolbar.padding');
        background: dt('spreadsheet.toolbar.background');
        border-block-end: 1px solid dt('spreadsheet.toolbar.border.color');
    }

    .p-spreadsheet-toolbar-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.375rem;
        min-width: dt('spreadsheet.toolbar.button.size');
        height: dt('spreadsheet.toolbar.button.size');
        padding: 0;
        border: 1px solid transparent;
        border-radius: dt('spreadsheet.toolbar.button.border.radius');
        background: transparent;
        color: dt('spreadsheet.toolbar.button.color');
        font-family: inherit;
        font-size: inherit;
        cursor: pointer;
        outline-color: transparent;
        transition:
            background dt('spreadsheet.transition.duration'),
            color dt('spreadsheet.transition.duration'),
            outline-color dt('spreadsheet.transition.duration');
    }

    .p-spreadsheet-toolbar-button-text {
        padding: dt('spreadsheet.toolbar.button.padding');
    }

    .p-spreadsheet-toolbar-button:not(:disabled):hover {
        background: dt('spreadsheet.toolbar.button.hover.background');
        color: dt('spreadsheet.toolbar.button.hover.color');
    }

    .p-spreadsheet-toolbar-button[aria-pressed='true'] {
        background: dt('spreadsheet.toolbar.button.pressed.background');
        color: dt('spreadsheet.toolbar.button.pressed.color');
        border-color: dt('spreadsheet.toolbar.button.pressed.border.color');
    }

    .p-spreadsheet-toolbar-button:disabled {
        opacity: dt('spreadsheet.disabled.opacity');
        cursor: default;
    }

    .p-spreadsheet-toolbar-button:focus-visible,
    .p-spreadsheet-format-select:focus-visible {
        outline: dt('spreadsheet.focus.ring.width') dt('spreadsheet.focus.ring.style') dt('spreadsheet.focus.ring.color');
        outline-offset: dt('spreadsheet.focus.ring.offset');
        box-shadow: dt('spreadsheet.focus.ring.shadow');
    }

    .p-spreadsheet-toolbar-icon {
        width: 1rem;
        height: 1rem;
        flex: none;
    }

    .p-spreadsheet-toolbar-icon-flip:dir(rtl) {
        transform: scaleX(-1);
    }

    .p-spreadsheet-toolbar-separator {
        width: 1px;
        height: 1.25rem;
        margin-inline: 0.25rem;
        background: dt('spreadsheet.toolbar.border.color');
    }

    .p-spreadsheet-toolbar-spacer,
    .p-spreadsheet-status-spacer {
        flex: 1 1 auto;
    }

    .p-spreadsheet-format-label {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        color: dt('spreadsheet.toolbar.label.color');
    }

    .p-spreadsheet-format-select {
        height: dt('spreadsheet.toolbar.button.size');
        padding-inline: 0.5rem;
        border: 1px solid dt('spreadsheet.toolbar.select.border.color');
        border-radius: dt('spreadsheet.toolbar.button.border.radius');
        background: dt('spreadsheet.toolbar.select.background');
        color: dt('spreadsheet.color');
        font-family: inherit;
        font-size: inherit;
    }

    .p-spreadsheet-format-select:disabled {
        opacity: dt('spreadsheet.disabled.opacity');
    }

    .p-spreadsheet-formula-bar {
        display: flex;
        align-items: stretch;
        min-height: dt('spreadsheet.formula.bar.height');
        background: dt('spreadsheet.formula.bar.background');
        border-block-end: 1px solid dt('spreadsheet.formula.bar.border.color');
    }

    .p-spreadsheet-name-box,
    .p-spreadsheet-formula-input {
        min-width: 0;
        margin: 0;
        border: 0;
        border-radius: 0;
        background: transparent;
        color: dt('spreadsheet.color');
        font-size: inherit;
        outline: none;
    }

    .p-spreadsheet-name-box {
        flex: none;
        width: dt('spreadsheet.formula.bar.name.box.width');
        padding-inline: 0.75rem;
        border-inline-end: 1px solid dt('spreadsheet.formula.bar.border.color');
        font-family: dt('spreadsheet.formula.bar.font.family');
        font-weight: 600;
    }

    .p-spreadsheet-formula-label {
        display: flex;
        align-items: center;
        padding-inline: 0.75rem;
        border-inline-end: 1px solid dt('spreadsheet.formula.bar.border.color');
        color: dt('spreadsheet.formula.bar.label.color');
        font-style: italic;
        font-weight: 600;
        user-select: none;
    }

    .p-spreadsheet-formula-input {
        flex: 1 1 auto;
        padding-inline: 0.75rem;
        font-family: dt('spreadsheet.formula.bar.font.family');
    }

    .p-spreadsheet-name-box:focus-visible,
    .p-spreadsheet-formula-input:focus-visible {
        box-shadow: inset 0 0 0 2px dt('spreadsheet.active.cell.outline.color');
    }

    .p-spreadsheet-grid {
        position: relative;
        flex: 1 1 auto;
        min-height: 6rem;
        overflow: auto;
        outline: none;
        background: dt('spreadsheet.cell.background');
        overscroll-behavior: contain;
    }

    .p-spreadsheet-grid:focus-visible {
        outline: none;
    }

    /* the ring goes around the whole sheet: drawn on the grid, the cells would cover most of it */
    .p-spreadsheet:has(> .p-spreadsheet-grid:focus-visible) {
        outline: dt('spreadsheet.focus.ring.width') dt('spreadsheet.focus.ring.style') dt('spreadsheet.focus.ring.color');
        outline-offset: dt('spreadsheet.focus.ring.offset');
    }

    .p-spreadsheet-content {
        position: relative;
    }

    .p-spreadsheet-header-row,
    .p-spreadsheet-row {
        display: flex;
        width: max-content;
        min-width: 100%;
    }

    .p-spreadsheet-header-row {
        position: sticky;
        top: 0;
        z-index: 4;
    }

    .p-spreadsheet-row[data-p-frozen] {
        position: sticky;
        z-index: 3;
    }

    .p-spreadsheet-spacer {
        flex: none;
    }

    .p-spreadsheet-corner,
    .p-spreadsheet-column-header,
    .p-spreadsheet-row-header {
        flex: none;
        box-sizing: border-box;
        background: dt('spreadsheet.header.background');
        color: dt('spreadsheet.header.color');
        border-inline-end: 1px solid dt('spreadsheet.header.border.color');
        border-block-end: 1px solid dt('spreadsheet.header.border.color');
        font-size: dt('spreadsheet.header.font.size');
        user-select: none;
    }

    .p-spreadsheet-corner {
        position: sticky;
        inset-inline-start: 0;
        z-index: 3;
        cursor: cell;
    }

    .p-spreadsheet-column-header {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.125rem;
        padding-inline: 0.5rem;
        overflow: hidden;
        cursor: s-resize;
    }

    .p-spreadsheet-column-header.p-spreadsheet-frozen {
        position: sticky;
        z-index: 2;
    }

    .p-spreadsheet-column-letter {
        line-height: 1;
    }

    .p-spreadsheet-column-caption {
        max-width: 100%;
        overflow: hidden;
        color: dt('spreadsheet.header.caption.color');
        font-weight: dt('spreadsheet.header.caption.font.weight');
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .p-spreadsheet-row-header {
        position: sticky;
        inset-inline-start: 0;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: e-resize;
    }

    .p-spreadsheet-header-selected {
        background: dt('spreadsheet.header.selected.background');
        color: dt('spreadsheet.header.selected.color');
        font-weight: 600;
    }

    .p-spreadsheet-header-selected .p-spreadsheet-column-caption {
        color: dt('spreadsheet.header.selected.color');
    }

    .p-spreadsheet-column-resizer {
        position: absolute;
        inset-block: 0;
        inset-inline-end: 0;
        width: 6px;
        cursor: col-resize;
    }

    .p-spreadsheet-column-resizer:hover {
        background: dt('spreadsheet.frozen.divider.color');
    }

    .p-spreadsheet-cell {
        position: relative;
        flex: none;
        display: flex;
        align-items: center;
        box-sizing: border-box;
        padding: dt('spreadsheet.cell.padding');
        overflow: hidden;
        background: dt('spreadsheet.cell.background');
        border-inline-end: 1px solid dt('spreadsheet.gridline.color');
        border-block-end: 1px solid dt('spreadsheet.gridline.color');
        white-space: nowrap;
        cursor: cell;
    }

    .p-spreadsheet-no-gridlines .p-spreadsheet-cell {
        border-color: transparent;
    }

    .p-spreadsheet-cell.p-spreadsheet-frozen {
        position: sticky;
        z-index: 1;
    }

    .p-spreadsheet-frozen-column-end {
        border-inline-end: dt('spreadsheet.frozen.divider.width') solid dt('spreadsheet.frozen.divider.color');
    }

    .p-spreadsheet-frozen-row-end {
        border-block-end: dt('spreadsheet.frozen.divider.width') solid dt('spreadsheet.frozen.divider.color');
    }

    .p-spreadsheet-cell-text {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .p-spreadsheet-cell-center .p-spreadsheet-cell-text {
        text-align: center;
    }

    .p-spreadsheet-cell-end .p-spreadsheet-cell-text {
        text-align: end;
        font-variant-numeric: tabular-nums;
    }

    .p-spreadsheet-cell-selected {
        background: dt('spreadsheet.selection.background');
    }

    .p-spreadsheet-cell-active {
        outline: dt('spreadsheet.active.cell.outline.width') solid dt('spreadsheet.active.cell.outline.color');
        outline-offset: calc(-1 * dt('spreadsheet.active.cell.outline.width'));
        z-index: 1;
    }

    .p-spreadsheet-cell-active.p-spreadsheet-frozen {
        z-index: 2;
    }

    .p-spreadsheet-cell-error {
        color: dt('spreadsheet.cell.error.color');
    }

    .p-spreadsheet-cell-invalid {
        color: dt('spreadsheet.cell.invalid.color');
        text-decoration: underline wavy dt('spreadsheet.cell.invalid.color');
        text-underline-offset: 3px;
    }

    .p-spreadsheet-cell-readonly {
        color: dt('spreadsheet.cell.readonly.color');
    }

    .p-spreadsheet-marks {
        position: absolute;
        inset: 0;
        box-sizing: border-box;
        pointer-events: none;
    }

    .p-spreadsheet-cell-editor {
        position: absolute;
        inset: 0;
        z-index: 2;
        box-sizing: border-box;
        width: 100%;
        margin: 0;
        padding: dt('spreadsheet.cell.padding');
        border: 0;
        border-radius: 0;
        background: dt('spreadsheet.editor.background');
        color: dt('spreadsheet.editor.color');
        box-shadow: dt('spreadsheet.editor.shadow');
        outline: dt('spreadsheet.active.cell.outline.width') solid dt('spreadsheet.active.cell.outline.color');
        outline-offset: calc(-1 * dt('spreadsheet.active.cell.outline.width'));
        font: inherit;
    }

    .p-spreadsheet-fill-handle {
        position: absolute;
        inset-block-end: 0;
        inset-inline-end: 0;
        z-index: 3;
        width: dt('spreadsheet.fill.handle.size');
        height: dt('spreadsheet.fill.handle.size');
        box-sizing: border-box;
        background: dt('spreadsheet.fill.handle.background');
        border: 1px solid dt('spreadsheet.fill.handle.border.color');
        cursor: crosshair;
    }

    .p-spreadsheet-suggestions {
        position: absolute;
        z-index: 10;
        min-width: 18rem;
        max-width: min(28rem, 100%);
        margin: 0;
        padding: dt('spreadsheet.suggestions.padding');
        list-style: none;
        background: dt('spreadsheet.suggestions.background');
        color: dt('spreadsheet.suggestions.color');
        border: 1px solid dt('spreadsheet.suggestions.border.color');
        border-radius: dt('spreadsheet.suggestions.border.radius');
        box-shadow: dt('spreadsheet.suggestions.shadow');
    }

    .p-spreadsheet-suggestion {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
        padding: dt('spreadsheet.suggestions.option.padding');
        border-radius: dt('spreadsheet.suggestions.option.border.radius');
        cursor: pointer;
    }

    .p-spreadsheet-suggestion-active {
        background: dt('spreadsheet.suggestions.option.active.background');
        color: dt('spreadsheet.suggestions.option.active.color');
    }

    .p-spreadsheet-suggestion-signature {
        font-family: dt('spreadsheet.formula.bar.font.family');
        font-weight: 600;
    }

    .p-spreadsheet-suggestion-description {
        color: dt('spreadsheet.suggestions.description.color');
        font-size: 0.875em;
    }

    .p-spreadsheet-suggestion-active .p-spreadsheet-suggestion-description {
        color: inherit;
    }

    .p-spreadsheet-signature-hint {
        position: absolute;
        z-index: 10;
        padding: 0.25rem 0.5rem;
        background: dt('spreadsheet.suggestions.background');
        color: dt('spreadsheet.suggestions.description.color');
        border: 1px solid dt('spreadsheet.suggestions.border.color');
        border-radius: dt('spreadsheet.suggestions.border.radius');
        box-shadow: dt('spreadsheet.suggestions.shadow');
        font-family: dt('spreadsheet.formula.bar.font.family');
        font-size: 0.875em;
        white-space: nowrap;
        pointer-events: none;
    }

    .p-spreadsheet-signature-param-active {
        color: dt('spreadsheet.suggestions.color');
        font-weight: 700;
    }

    .p-spreadsheet-status-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('spreadsheet.status.bar.gap');
        padding: dt('spreadsheet.status.bar.padding');
        background: dt('spreadsheet.status.bar.background');
        color: dt('spreadsheet.status.bar.color');
        border-block-start: 1px solid dt('spreadsheet.status.bar.border.color');
        font-size: dt('spreadsheet.status.bar.font.size');
    }

    .p-spreadsheet-mode {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
    }

    .p-spreadsheet-mode-dot {
        width: 0.5rem;
        height: 0.5rem;
        border-radius: 50%;
        background: dt('spreadsheet.status.bar.color');
    }

    .p-spreadsheet-editing .p-spreadsheet-mode-dot {
        background: dt('spreadsheet.active.cell.outline.color');
    }

    .p-spreadsheet-stat strong {
        color: dt('spreadsheet.status.bar.value.color');
        font-weight: 600;
        font-variant-numeric: tabular-nums;
    }

    .p-spreadsheet-sm {
        font-size: dt('spreadsheet.sm.font.size');
    }

    .p-spreadsheet-lg {
        font-size: dt('spreadsheet.lg.font.size');
    }

    @media (forced-colors: active) {
        .p-spreadsheet-cell-selected {
            background: Highlight;
            color: HighlightText;
        }

        .p-spreadsheet-cell-active,
        .p-spreadsheet-cell-editor {
            outline-color: CanvasText;
        }

        .p-spreadsheet-fill-handle {
            background: CanvasText;
        }
    }
`;
