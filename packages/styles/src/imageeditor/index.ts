export const style = /*css*/ `
    .p-imageeditor {
        position: relative;
        display: flex;
        flex-direction: column;
        width: 100%;
        min-width: 0;
        height: dt('imageeditor.height');
        overflow: hidden;
        container-type: inline-size;
        box-sizing: border-box;
        color: dt('imageeditor.color');
        background: dt('imageeditor.background');
        border: 1px solid dt('imageeditor.border.color');
        border-radius: dt('imageeditor.border.radius');
    }

    .p-imageeditor-toolbar-button,
    .p-imageeditor-icon-button,
    .p-imageeditor-panel,
    .p-imageeditor-option,
    .p-imageeditor-button,
    .p-imageeditor-filter,
    .p-imageeditor-layer-button,
    .p-imageeditor-message,
    .p-imageeditor-text-input {
        box-sizing: border-box;
    }

    .p-imageeditor-toolbar {
        display: flex;
        flex: none;
        align-items: center;
        gap: dt('imageeditor.toolbar.gap');
        padding: dt('imageeditor.toolbar.padding');
        overflow-x: auto;
        scrollbar-width: thin;
        border-block-end: 1px solid dt('imageeditor.border.color');
    }

    .p-imageeditor-toolbar-button,
    .p-imageeditor-icon-button {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        width: dt('imageeditor.toolbar.button.size');
        height: dt('imageeditor.toolbar.button.size');
        padding: 0;
        margin: 0;
        border: 0;
        border-radius: dt('imageeditor.toolbar.button.border.radius');
        background: transparent;
        color: dt('imageeditor.toolbar.button.color');
        font: inherit;
        cursor: pointer;
        transition:
            background dt('imageeditor.transition.duration'),
            color dt('imageeditor.transition.duration');
    }

    .p-imageeditor-toolbar-button:not([aria-disabled='true']):hover,
    .p-imageeditor-icon-button:hover {
        background: dt('imageeditor.toolbar.button.hover.background');
        color: dt('imageeditor.toolbar.button.hover.color');
    }

    .p-imageeditor-toolbar-button-active,
    .p-imageeditor-toolbar-button-active:not([aria-disabled='true']):hover {
        background: dt('imageeditor.toolbar.button.active.background');
        color: dt('imageeditor.toolbar.button.active.color');
    }

    .p-imageeditor-toolbar-button[aria-disabled='true'] {
        opacity: dt('imageeditor.disabled.opacity');
        cursor: default;
    }

    .p-imageeditor-toolbar-button:focus-visible,
    .p-imageeditor-icon-button:focus-visible {
        outline: dt('imageeditor.toolbar.button.focus.ring.width') dt('imageeditor.toolbar.button.focus.ring.style') dt('imageeditor.toolbar.button.focus.ring.color');
        outline-offset: dt('imageeditor.toolbar.button.focus.ring.offset');
        box-shadow: dt('imageeditor.toolbar.button.focus.ring.shadow');
    }

    .p-imageeditor-icon {
        width: dt('imageeditor.toolbar.button.icon.size');
        height: dt('imageeditor.toolbar.button.icon.size');
        flex: none;
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
    }

    .p-imageeditor-toolbar-separator {
        flex: none;
        align-self: stretch;
        width: 1px;
        margin: 0.25rem 0.25rem;
        background: dt('imageeditor.border.color');
    }

    .p-imageeditor-zoom-level {
        flex: none;
        min-width: 3.25rem;
        text-align: center;
        font-size: dt('imageeditor.value.font.size');
        font-variant-numeric: tabular-nums;
        color: dt('imageeditor.value.color');
    }

    .p-imageeditor-body {
        position: relative;
        display: flex;
        flex: 1 1 auto;
        min-height: 0;
    }

    .p-imageeditor-stage {
        position: relative;
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        background: dt('imageeditor.stage.background');
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-tap-highlight-color: transparent;
    }

    .p-imageeditor-stage[hidden] {
        display: none;
    }

    .p-imageeditor-stage:focus-visible {
        outline: dt('imageeditor.stage.focus.ring.width') dt('imageeditor.stage.focus.ring.style') dt('imageeditor.stage.focus.ring.color');
        outline-offset: calc(-1 * dt('imageeditor.stage.focus.ring.width'));
    }

    .p-imageeditor-annotating .p-imageeditor-stage {
        cursor: crosshair;
    }

    .p-imageeditor-canvas {
        position: absolute;
        inset: 0;
        display: block;
        width: 100%;
        height: 100%;
    }

    .p-imageeditor-cropper.p-imagecropper {
        flex: 1 1 auto;
        min-width: 0;
        height: auto;
    }

    .p-imageeditor-cropper .p-imagecropper-viewport {
        border-radius: 0;
    }

    .p-imageeditor-panel {
        display: flex;
        flex: none;
        flex-direction: column;
        width: dt('imageeditor.panel.width');
        min-height: 0;
        background: dt('imageeditor.background');
        border-inline-start: 1px solid dt('imageeditor.border.color');
    }

    .p-imageeditor-panel-header {
        display: flex;
        flex: none;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        padding: 0.375rem;
        padding-inline-start: dt('imageeditor.panel.padding');
        border-block-end: 1px solid dt('imageeditor.border.color');
    }

    .p-imageeditor-panel-title {
        font-weight: 600;
    }

    .p-imageeditor-panel-content {
        display: flex;
        flex-direction: column;
        gap: dt('imageeditor.panel.gap');
        padding: dt('imageeditor.panel.padding');
        overflow-y: auto;
        overscroll-behavior: contain;
    }

    @container (max-width: 40rem) {
        .p-imageeditor-panel {
            position: absolute;
            inset-inline: 0;
            bottom: 0;
            z-index: 1;
            width: auto;
            max-height: dt('imageeditor.panel.sheet.max.height');
            border-inline-start: 0;
            border-block-start: 1px solid dt('imageeditor.border.color');
            border-radius: dt('imageeditor.border.radius') dt('imageeditor.border.radius') 0 0;
            box-shadow: dt('imageeditor.panel.sheet.shadow');
        }
    }

    .p-imageeditor-section {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        min-width: 0;
    }

    .p-imageeditor-slider-header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 0.5rem;
    }

    .p-imageeditor-section .p-slider {
        margin: 0.5rem 0.5rem 0.25rem;
    }

    .p-imageeditor-label {
        color: dt('imageeditor.label.color');
        font-size: dt('imageeditor.label.font.size');
        font-weight: dt('imageeditor.label.font.weight');
    }

    .p-imageeditor-value,
    .p-imageeditor-hint {
        color: dt('imageeditor.value.color');
        font-size: dt('imageeditor.value.font.size');
        font-variant-numeric: tabular-nums;
    }

    .p-imageeditor-options,
    .p-imageeditor-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.375rem;
    }

    .p-imageeditor-option,
    .p-imageeditor-button,
    .p-imageeditor-filter {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.375rem;
        margin: 0;
        padding: dt('imageeditor.option.padding');
        border: 1px solid dt('imageeditor.option.border.color');
        border-radius: dt('imageeditor.option.border.radius');
        background: dt('imageeditor.option.background');
        color: dt('imageeditor.option.color');
        font: inherit;
        font-size: 0.875rem;
        line-height: 1.25;
        cursor: pointer;
        transition:
            background dt('imageeditor.transition.duration'),
            border-color dt('imageeditor.transition.duration'),
            color dt('imageeditor.transition.duration');
    }

    .p-imageeditor-option:hover,
    .p-imageeditor-button:not(:disabled):hover,
    .p-imageeditor-filter:hover {
        background: dt('imageeditor.option.hover.background');
    }

    .p-imageeditor-option-checked,
    .p-imageeditor-option-checked:hover,
    .p-imageeditor-filter-checked,
    .p-imageeditor-filter-checked:hover {
        background: dt('imageeditor.option.checked.background');
        border-color: dt('imageeditor.option.checked.border.color');
        color: dt('imageeditor.option.checked.color');
    }

    .p-imageeditor-option-icon {
        width: dt('imageeditor.toolbar.button.size');
        height: dt('imageeditor.toolbar.button.size');
        padding: 0;
    }

    .p-imageeditor-button-primary,
    .p-imageeditor-button-primary:not(:disabled):hover {
        background: dt('imageeditor.primary.button.background');
        border-color: dt('imageeditor.primary.button.background');
        color: dt('imageeditor.primary.button.color');
    }

    .p-imageeditor-button-primary:not(:disabled):hover {
        background: dt('imageeditor.primary.button.hover.background');
        border-color: dt('imageeditor.primary.button.hover.background');
    }

    .p-imageeditor-button:disabled {
        opacity: dt('imageeditor.disabled.opacity');
        cursor: default;
    }

    .p-imageeditor-option:focus-visible,
    .p-imageeditor-button:focus-visible,
    .p-imageeditor-filter:focus-visible,
    .p-imageeditor-layer-button:focus-visible {
        outline: dt('imageeditor.option.focus.ring.width') dt('imageeditor.option.focus.ring.style') dt('imageeditor.option.focus.ring.color');
        outline-offset: dt('imageeditor.option.focus.ring.offset');
        box-shadow: dt('imageeditor.option.focus.ring.shadow');
    }

    .p-imageeditor-button-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.5rem;
    }

    .p-imageeditor-button-grid .p-imageeditor-button {
        justify-content: flex-start;
        text-align: start;
    }

    .p-imageeditor-field-row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.75rem;
    }

    .p-imageeditor-switch-field {
        display: flex;
        align-items: center;
        gap: 0.625rem;
    }

    .p-imageeditor-filters {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(4.75rem, 1fr));
        gap: 0.5rem;
    }

    .p-imageeditor-filter {
        flex-direction: column;
        padding: 0.375rem;
        font-size: 0.8125rem;
    }

    .p-imageeditor-filter-thumb {
        display: block;
        width: 100%;
        aspect-ratio: 1;
        object-fit: cover;
        border-radius: calc(dt('imageeditor.option.border.radius') / 2);
        background: dt('imageeditor.stage.background');
    }

    .p-imageeditor-text-input {
        width: 100%;
        resize: vertical;
        font: inherit;
    }

    .p-imageeditor-layers {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .p-imageeditor-layer {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        border-radius: dt('imageeditor.option.border.radius');
    }

    .p-imageeditor-layer-selected {
        background: dt('imageeditor.option.checked.background');
        color: dt('imageeditor.option.checked.color');
    }

    .p-imageeditor-layer .p-imageeditor-icon-button {
        width: 2rem;
        height: 2rem;
        color: inherit;
    }

    .p-imageeditor-layer-button {
        display: flex;
        flex: 1 1 auto;
        align-items: center;
        gap: 0.5rem;
        min-width: 0;
        padding: 0.375rem 0.5rem;
        border: 0;
        border-radius: dt('imageeditor.option.border.radius');
        background: transparent;
        color: inherit;
        font: inherit;
        font-size: 0.875rem;
        text-align: start;
        cursor: pointer;
    }

    .p-imageeditor-layer-button span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .p-imageeditor-message {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: dt('imageeditor.message.gap');
        padding: dt('imageeditor.message.padding');
        color: dt('imageeditor.message.color');
        font-size: dt('imageeditor.message.font.size');
        text-align: center;
    }

    .p-imageeditor-empty {
        margin: 0.75rem;
        border: 2px dashed transparent;
        border-radius: dt('imageeditor.border.radius');
    }

    .p-imageeditor-dragover .p-imageeditor-empty {
        border-color: dt('imageeditor.message.drag.border.color');
    }

    .p-imageeditor-message-icon {
        width: 1.5rem;
        height: 1.5rem;
    }

    .p-imageeditor-error .p-imageeditor-message-icon {
        color: dt('imageeditor.error.icon.color');
    }

    .p-imageeditor-empty-icon {
        width: 2.5rem;
        height: 2.5rem;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.5;
        stroke-linejoin: round;
    }

    @media (prefers-reduced-motion: reduce) {
        .p-imageeditor-toolbar-button,
        .p-imageeditor-option,
        .p-imageeditor-button,
        .p-imageeditor-filter {
            transition: none;
        }
    }
`;
