export const style = /*css*/ `
    .p-formbuilder {
        display: flex;
        flex-direction: column;
        gap: dt('formbuilder.gap');
        color: dt('formbuilder.color');
        min-width: 0;
    }

    .p-formbuilder-toolbar,
    .p-formbuilder-view-switch,
    .p-formbuilder-pane-switch,
    .p-formbuilder-condition-switch,
    .p-formbuilder-json-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('formbuilder.toolbar.gap');
    }

    .p-formbuilder-toolbar-spacer {
        flex: 1 1 auto;
    }

    .p-formbuilder-redo-icon {
        transform: scaleX(-1);
    }

    .p-formbuilder-body {
        display: grid;
        grid-template-columns: minmax(11rem, 14rem) minmax(0, 1fr) minmax(16rem, 22rem);
        gap: dt('formbuilder.gap');
        align-items: start;
    }

    .p-formbuilder-narrow .p-formbuilder-body {
        grid-template-columns: minmax(0, 1fr);
    }

    .p-formbuilder-palette,
    .p-formbuilder-canvas,
    .p-formbuilder-properties {
        display: flex;
        flex-direction: column;
        gap: dt('formbuilder.panel.gap');
        padding: dt('formbuilder.panel.padding');
        background: dt('formbuilder.panel.background');
        border: 1px solid dt('formbuilder.panel.border.color');
        border-radius: dt('formbuilder.panel.border.radius');
        min-width: 0;
    }

    .p-formbuilder-palette[hidden],
    .p-formbuilder-canvas[hidden],
    .p-formbuilder-properties[hidden] {
        display: none;
    }

    .p-formbuilder-canvas {
        background: dt('formbuilder.canvas.background');
        min-height: dt('formbuilder.canvas.min.height');
    }

    .p-formbuilder-canvas-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: dt('formbuilder.toolbar.gap');
    }

    .p-formbuilder-panel-title,
    .p-formbuilder-property-heading {
        font-size: dt('formbuilder.panel.title.font.size');
        font-weight: dt('formbuilder.panel.title.font.weight');
        color: dt('formbuilder.panel.title.color');
        text-transform: uppercase;
        letter-spacing: 0.04em;
    }

    .p-formbuilder-property-heading {
        margin-block-start: 0.5rem;
    }

    .p-formbuilder-hint {
        margin: 0;
        font-size: 0.875rem;
        color: dt('formbuilder.empty.message.color');
    }

    .p-formbuilder-palette-list,
    .p-formbuilder-field-list,
    .p-formbuilder-option-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: dt('formbuilder.panel.gap');
        min-width: 0;
    }

    .p-formbuilder-palette-list {
        gap: 0.375rem;
    }

    .p-formbuilder-palette-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        width: 100%;
        padding: dt('formbuilder.palette.item.padding');
        background: dt('formbuilder.palette.item.background');
        color: dt('formbuilder.palette.item.color');
        border: 1px solid dt('formbuilder.palette.item.border.color');
        border-radius: dt('formbuilder.palette.item.border.radius');
        font: inherit;
        text-align: start;
        cursor: grab;
        transition: background-color 0.2s;
    }

    .p-formbuilder-palette-item:hover {
        background: dt('formbuilder.palette.item.hover.background');
    }

    .p-formbuilder-palette-item:focus-visible,
    .p-formbuilder-field-button:focus-visible,
    .p-formbuilder-container-button:focus-visible {
        outline: dt('focus.ring.width') dt('focus.ring.style') dt('focus.ring.color');
        outline-offset: dt('focus.ring.offset');
    }

    .p-formbuilder-palette-icon {
        flex: 0 0 auto;
        width: 0.75rem;
        height: 0.75rem;
    }

    .p-formbuilder-step,
    .p-formbuilder-section {
        display: flex;
        flex-direction: column;
        gap: dt('formbuilder.panel.gap');
        min-width: 0;
    }

    .p-formbuilder-step-titled {
        padding-block-end: dt('formbuilder.panel.gap');
        border-block-end: 1px dashed dt('formbuilder.panel.border.color');
    }

    .p-formbuilder-section-titled {
        padding: dt('formbuilder.panel.gap');
        border: 1px solid dt('formbuilder.panel.border.color');
        border-radius: dt('formbuilder.panel.border.radius');
        background: dt('formbuilder.panel.background');
    }

    .p-formbuilder-container-header,
    .p-formbuilder-field-header {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        min-width: 0;
    }

    .p-formbuilder-container-button,
    .p-formbuilder-field-button {
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.125rem;
        min-width: 0;
        padding: 0.25rem 0.5rem;
        background: transparent;
        color: inherit;
        border: 0 none;
        border-radius: dt('formbuilder.canvas.field.border.radius');
        font: inherit;
        text-align: start;
        cursor: pointer;
    }

    .p-formbuilder-container-button {
        font-weight: dt('formbuilder.panel.title.font.weight');
    }

    .p-formbuilder-container-selected .p-formbuilder-container-button {
        color: dt('formbuilder.canvas.field.selected.border.color');
    }

    .p-formbuilder-field-label {
        font-weight: dt('formbuilder.panel.title.font.weight');
        overflow-wrap: anywhere;
    }

    .p-formbuilder-field-meta {
        font-size: 0.875rem;
        color: dt('formbuilder.empty.message.color');
        overflow-wrap: anywhere;
    }

    .p-formbuilder-field-actions {
        display: flex;
        flex: 0 0 auto;
        align-items: center;
        gap: 0.125rem;
    }

    .p-formbuilder-field-item {
        display: flex;
        flex-direction: column;
        gap: dt('formbuilder.canvas.field.gap');
        padding: dt('formbuilder.canvas.field.padding');
        background: dt('formbuilder.canvas.field.background');
        border: 1px solid dt('formbuilder.canvas.field.border.color');
        border-radius: dt('formbuilder.canvas.field.border.radius');
        cursor: grab;
        min-width: 0;
    }

    .p-formbuilder-field-item:hover {
        border-color: dt('formbuilder.canvas.field.hover.border.color');
    }

    .p-formbuilder-field-item-selected,
    .p-formbuilder-field-item-selected:hover {
        border-color: dt('formbuilder.canvas.field.selected.border.color');
        box-shadow: 0 0 0 1px dt('formbuilder.canvas.field.selected.border.color');
    }

    .p-formbuilder-field-preview {
        pointer-events: none;
        min-width: 0;
    }

    .p-formbuilder-field-list-nested {
        padding: dt('formbuilder.panel.gap');
        border: 1px dashed dt('formbuilder.panel.border.color');
        border-radius: dt('formbuilder.panel.border.radius');
        min-height: 3rem;
    }

    .p-formbuilder-empty-message {
        padding: dt('formbuilder.empty.message.padding');
        color: dt('formbuilder.empty.message.color');
        text-align: center;
        border: 1px dashed dt('formbuilder.panel.border.color');
        border-radius: dt('formbuilder.panel.border.radius');
    }

    .p-formbuilder .cdk-drag-placeholder {
        opacity: 1;
        background: dt('formbuilder.placeholder.background');
        border: 1px dashed dt('formbuilder.placeholder.border.color');
        border-radius: dt('formbuilder.canvas.field.border.radius');
    }

    .p-formbuilder .cdk-drag-placeholder > * {
        visibility: hidden;
    }

    .p-formbuilder-palette-list .cdk-drag-placeholder {
        visibility: visible;
    }

    .p-formbuilder .cdk-drag-animating,
    .p-formbuilder .cdk-drop-list-dragging .cdk-drag:not(.cdk-drag-placeholder) {
        transition: transform 200ms cubic-bezier(0, 0, 0.2, 1);
    }

    .cdk-drag-preview.p-formbuilder-field-item,
    .cdk-drag-preview.p-formbuilder-palette-entry {
        list-style: none;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
        border-radius: dt('formbuilder.canvas.field.border.radius');
    }

    .p-formbuilder-property-grid {
        display: flex;
        flex-direction: column;
        gap: 0.875rem;
        min-width: 0;
    }

    .p-formbuilder-property-grid-columns {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.875rem 0.75rem;
    }

    .p-formbuilder-property-grid-columns > .p-formbuilder-wide {
        grid-column: 1 / -1;
    }

    .p-formbuilder-switches {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem 1.25rem;
    }

    .p-formbuilder-switch {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    .p-formbuilder-option-row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
        gap: 0.375rem;
        align-items: center;
    }

    .p-formbuilder-option-list {
        gap: 0.375rem;
    }

    .p-formbuilder-preview-view,
    .p-formbuilder-json-view {
        display: flex;
        flex-direction: column;
        gap: dt('formbuilder.panel.gap');
        padding: dt('formbuilder.panel.padding');
        background: dt('formbuilder.panel.background');
        border: 1px solid dt('formbuilder.panel.border.color');
        border-radius: dt('formbuilder.panel.border.radius');
        min-width: 0;
    }

    .p-formbuilder-import-text {
        font-family: monospace;
    }

    @media (prefers-reduced-motion: reduce) {
        .p-formbuilder .cdk-drag-animating,
        .p-formbuilder .cdk-drop-list-dragging .cdk-drag:not(.cdk-drag-placeholder) {
            transition: none;
        }
    }
`;
