export const style = /*css*/ `
    .p-stamp {
        display: inline-block;
        vertical-align: middle;
        width: dt('stampdesigner.stamp.width');
        max-width: 100%;
        line-height: 0;
    }

    .p-stamp-svg {
        display: block;
        width: 100%;
        height: auto;
        overflow: visible;
    }

    .p-stampdesigner {
        display: block;
        width: 100%;
        min-width: 0;
        container-type: inline-size;
        color: dt('stampdesigner.color');
    }

    .p-stampdesigner-content {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: dt('stampdesigner.gap');
    }

    .p-stampdesigner-form {
        display: flex;
        flex-direction: column;
        gap: dt('stampdesigner.form.gap');
        min-width: 0;
    }

    .p-stampdesigner-aside {
        order: -1;
        display: flex;
        flex-direction: column;
        gap: dt('stampdesigner.aside.gap');
        min-width: 0;
    }

    @container (min-width: 44rem) {
        .p-stampdesigner-content {
            grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
        }

        .p-stampdesigner-aside {
            order: 0;
            position: sticky;
            top: dt('stampdesigner.aside.top');
            align-self: start;
        }
    }

    .p-stampdesigner-section {
        display: flex;
        flex-direction: column;
        gap: dt('stampdesigner.section.gap');
        min-width: 0;
        margin: 0;
        padding: 0;
        border: 0;
    }

    .p-stampdesigner-legend {
        padding: 0;
        margin-block-end: dt('stampdesigner.section.gap');
        color: dt('stampdesigner.legend.color');
        font-size: dt('stampdesigner.legend.font.size');
        font-weight: dt('stampdesigner.legend.font.weight');
    }

    .p-stampdesigner-field {
        display: flex;
        flex-direction: column;
        gap: dt('stampdesigner.field.gap');
        min-width: 0;
    }

    .p-stampdesigner-row {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
        gap: dt('stampdesigner.section.gap');
    }

    .p-stampdesigner-switch-field {
        display: flex;
        align-items: center;
        gap: dt('stampdesigner.field.inline.gap');
    }

    .p-stampdesigner-slider-field {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: dt('stampdesigner.field.gap');
    }

    .p-stampdesigner-slider-field > :last-child {
        grid-column: 1 / -1;
        margin-block: 0.5rem;
        margin-inline: 0.5rem;
    }

    .p-stampdesigner-label {
        color: dt('stampdesigner.label.color');
        font-size: dt('stampdesigner.label.font.size');
        font-weight: dt('stampdesigner.label.font.weight');
    }

    .p-stampdesigner-slider-value,
    .p-stampdesigner-hint,
    .p-stampdesigner-line-label {
        color: dt('stampdesigner.hint.color');
        font-size: dt('stampdesigner.hint.font.size');
    }

    .p-stampdesigner-slider-value {
        font-variant-numeric: tabular-nums;
    }

    .p-stampdesigner-templates,
    .p-stampdesigner-exports {
        display: flex;
        flex-wrap: wrap;
        gap: dt('stampdesigner.field.inline.gap');
    }

    .p-stampdesigner-exports {
        justify-content: center;
    }

    .p-stampdesigner-line-list {
        display: flex;
        flex-direction: column;
        gap: dt('stampdesigner.field.gap');
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .p-stampdesigner-line-list:empty {
        display: none;
    }

    .p-stampdesigner-line-item {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto auto auto;
        align-items: center;
        gap: dt('stampdesigner.line.gap');
    }

    .p-stampdesigner-line-label {
        min-width: dt('stampdesigner.line.label.width');
    }

    .p-stampdesigner-line-input {
        width: 100%;
        min-width: 0;
    }

    .p-stampdesigner-add-button {
        align-self: flex-start;
    }

    .p-stampdesigner-line-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: dt('stampdesigner.line.button.size');
        height: dt('stampdesigner.line.button.size');
        padding: 0;
        margin: 0;
        border: 0;
        border-radius: dt('stampdesigner.line.button.border.radius');
        background: transparent;
        color: dt('stampdesigner.line.button.color');
        cursor: pointer;
        outline-color: transparent;
        transition:
            background dt('stampdesigner.transition.duration'),
            color dt('stampdesigner.transition.duration'),
            outline-color dt('stampdesigner.transition.duration');
    }

    .p-stampdesigner-line-button:not(:disabled):hover {
        background: dt('stampdesigner.line.button.hover.background');
        color: dt('stampdesigner.line.button.hover.color');
    }

    .p-stampdesigner-line-button:focus-visible {
        box-shadow: dt('stampdesigner.line.button.focus.ring.shadow');
        outline: dt('stampdesigner.line.button.focus.ring.width') dt('stampdesigner.line.button.focus.ring.style') dt('stampdesigner.line.button.focus.ring.color');
        outline-offset: dt('stampdesigner.line.button.focus.ring.offset');
    }

    .p-stampdesigner-line-button:disabled {
        cursor: default;
        opacity: dt('stampdesigner.disabled.opacity');
    }

    .p-stampdesigner-line-button-icon {
        width: dt('stampdesigner.line.button.icon.size');
        height: dt('stampdesigner.line.button.icon.size');
    }

    .p-stampdesigner-swatches {
        display: flex;
        flex-wrap: wrap;
        gap: dt('stampdesigner.swatch.gap');
        padding: 0.25rem;
    }

    .p-stampdesigner-swatch {
        width: dt('stampdesigner.swatch.size');
        height: dt('stampdesigner.swatch.size');
        padding: 0;
        margin: 0;
        border: 2px solid dt('stampdesigner.swatch.border.color');
        border-radius: 50%;
        cursor: pointer;
        outline-color: transparent;
        transition:
            box-shadow dt('stampdesigner.transition.duration'),
            outline-color dt('stampdesigner.transition.duration');
    }

    .p-stampdesigner-swatch[aria-checked='true'] {
        box-shadow:
            0 0 0 2px dt('stampdesigner.swatch.checked.gap.color'),
            0 0 0 4px dt('stampdesigner.swatch.checked.ring.color');
    }

    .p-stampdesigner-swatch:focus-visible {
        outline: dt('stampdesigner.swatch.focus.ring.width') dt('stampdesigner.swatch.focus.ring.style') dt('stampdesigner.swatch.focus.ring.color');
        outline-offset: dt('stampdesigner.swatch.focus.ring.offset');
    }

    .p-stampdesigner-swatch:disabled {
        cursor: default;
        opacity: dt('stampdesigner.disabled.opacity');
    }

    .p-stampdesigner-preview {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: dt('stampdesigner.preview.min.height');
        padding: dt('stampdesigner.preview.padding');
        background-color: dt('stampdesigner.preview.background');
        background-image: radial-gradient(dt('stampdesigner.preview.grain.color') 1px, transparent 1.2px);
        background-size: 7px 7px;
        border: 1px solid dt('stampdesigner.preview.border.color');
        border-radius: dt('stampdesigner.preview.border.radius');
        box-shadow: dt('stampdesigner.preview.shadow');
    }

    .p-stampdesigner-preview .p-stamp {
        width: 100%;
        max-width: dt('stampdesigner.preview.stamp.max.width');
    }

    .p-stampdesigner-disabled .p-stampdesigner-preview {
        opacity: dt('stampdesigner.disabled.opacity');
    }

    .p-stampdesigner-invalid .p-stampdesigner-preview {
        border-color: dt('stampdesigner.preview.invalid.border.color');
    }

    @media (prefers-reduced-motion: reduce) {
        .p-stampdesigner-line-button,
        .p-stampdesigner-swatch {
            transition: none;
        }
    }
`;
