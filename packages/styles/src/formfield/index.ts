export const style = /*css*/ `
    .p-formfield {
        display: flex;
        flex-direction: column;
        gap: dt('formfield.gap');
        min-width: 0;
    }

    .p-formfield-horizontal {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: flex-start;
        column-gap: dt('formfield.horizontal.gap');
    }

    .p-formfield-horizontal > .p-formfield-label-container {
        flex: 0 0 dt('formfield.horizontal.label.width');
        max-width: 100%;
        padding-block-start: calc(dt('formfield.horizontal.label.padding.top') + 1px);
    }

    .p-formfield-horizontal > .p-formfield-content {
        flex: 1 1 16rem;
    }

    .p-formfield-content {
        display: flex;
        flex-direction: column;
        min-width: 0;
    }

    :where(.p-formfield-label-container) > .p-formfield-label {
        color: dt('formfield.label.color');
        font-weight: dt('formfield.label.font.weight');
        font-size: dt('formfield.label.font.size');
    }

    .p-formfield-required {
        color: dt('formfield.required.color');
    }

    .p-formfield-optional {
        color: dt('formfield.optional.color');
        font-weight: dt('formfield.optional.font.weight');
    }

    .p-formfield-control {
        min-width: 0;
    }

    .p-formfield-control[role] {
        display: flex;
        flex-wrap: wrap;
        gap: dt('formfield.group.gap');
    }

    .p-formfield-footer {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
    }

    .p-formfield-messages {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-width: 0;
    }

    .p-formfield-hint,
    .p-formfield-messages > [pFormFieldHint] {
        color: dt('formfield.hint.color');
        font-size: dt('formfield.hint.font.size');
        margin-block-start: dt('formfield.message.gap');
    }

    .p-formfield-error {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        color: dt('formfield.error.color');
        font-size: dt('formfield.error.font.size');
    }

    .p-formfield-error:not(:empty) {
        margin-block-start: dt('formfield.message.gap');
    }

    .p-formfield-error-message {
        display: flex;
        align-items: flex-start;
        gap: 0.375rem;
    }

    .p-formfield-error-icon {
        flex: none;
        width: dt('formfield.error.icon.size');
        height: dt('formfield.error.icon.size');
        margin-block-start: 0.125em;
    }

    .p-formfield-counter {
        flex: none;
        margin-inline-start: auto;
        margin-block-start: dt('formfield.message.gap');
        color: dt('formfield.counter.color');
        font-size: dt('formfield.counter.font.size');
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
    }

    .p-formfield-counter-over {
        color: dt('formfield.error.color');
    }

    .p-formfield-sm :where(.p-formfield-label-container) > .p-formfield-label {
        font-size: dt('formfield.label.sm.font.size');
    }

    .p-formfield-sm :is(.p-formfield-hint, .p-formfield-error, .p-formfield-counter) {
        font-size: dt('formfield.message.sm.font.size');
    }

    .p-formfield-lg :where(.p-formfield-label-container) > .p-formfield-label {
        font-size: dt('formfield.label.lg.font.size');
    }

    .p-formfield-lg :is(.p-formfield-hint, .p-formfield-error, .p-formfield-counter) {
        font-size: dt('formfield.message.lg.font.size');
    }

    .p-formfield-disabled .p-formfield-label,
    .p-formfield-disabled .p-formfield-hint {
        color: dt('formfield.label.disabled.color');
    }

    /* In-field labels: the look of FloatLabel and IftaLabel, which style the label; the label takes the invalid color while an error is shown, the focus color while the control is focused */
    .p-formfield-label-over {
        /* room for the label once it floats over the control */
        padding-block-start: calc(-1 * dt('floatlabel.over.active.top'));
    }

    .p-formfield-invalid .p-formfield-control.p-floatlabel:not(:focus-within) > .p-formfield-label {
        color: dt('floatlabel.invalid.color');
    }

    .p-formfield-invalid .p-formfield-control.p-iftalabel:not(:focus-within) > .p-formfield-label {
        color: dt('iftalabel.invalid.color');
    }

    .p-formfield-invalid
        :is(
            .p-inputtext,
            .p-textarea,
            .p-select,
            .p-multiselect,
            .p-cascadeselect,
            .p-treeselect,
            .p-listbox,
            .p-autocomplete-input-multiple,
            .p-inputchips-input,
            .p-checkbox-box,
            .p-radiobutton-box
        ) {
        border-color: dt('formfield.invalid.border.color');
    }
`;
