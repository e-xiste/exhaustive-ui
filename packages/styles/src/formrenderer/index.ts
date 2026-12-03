export const style = /*css*/ `
    .p-formrenderer {
        display: block;
        color: dt('formrenderer.color');
        container-type: inline-size;
    }

    .p-formrenderer-form {
        display: flex;
        flex-direction: column;
        gap: dt('formrenderer.gap');
        min-width: 0;
    }

    .p-formrenderer-title {
        font-size: dt('formrenderer.title.font.size');
        font-weight: dt('formrenderer.title.font.weight');
        line-height: 1.3;
    }

    .p-formrenderer-step-title {
        font-size: dt('formrenderer.legend.font.size');
        font-weight: dt('formrenderer.title.font.weight');
        margin-block-end: dt('formrenderer.grid.row.gap');
    }

    .p-formrenderer-step-title:focus {
        outline: none;
    }

    .p-formrenderer-step-title:focus-visible {
        outline: dt('focus.ring.width') dt('focus.ring.style') dt('focus.ring.color');
        outline-offset: dt('focus.ring.offset');
    }

    .p-formrenderer-description,
    .p-formrenderer-section-description {
        margin: 0;
        color: dt('formrenderer.description.color');
    }

    .p-formrenderer-section,
    .p-formrenderer-group {
        display: flex;
        flex-direction: column;
        gap: dt('formrenderer.grid.row.gap');
        margin: 0;
        padding: dt('formrenderer.section.padding');
        border: 1px solid dt('formrenderer.section.border.color');
        border-radius: dt('formrenderer.section.border.radius');
        background: dt('formrenderer.section.background');
        min-width: 0;
    }

    .p-formrenderer-section-plain {
        display: flex;
        flex-direction: column;
        gap: dt('formrenderer.grid.row.gap');
        min-width: 0;
    }

    .p-formrenderer-legend {
        padding: dt('formrenderer.legend.padding');
        font-size: dt('formrenderer.legend.font.size');
        font-weight: dt('formrenderer.legend.font.weight');
        color: dt('formrenderer.legend.color');
    }

    .p-formrenderer-grid {
        display: grid;
        grid-template-columns: repeat(var(--p-formrenderer-columns, 1), minmax(0, 1fr));
        column-gap: dt('formrenderer.grid.column.gap');
        row-gap: dt('formrenderer.grid.row.gap');
        min-width: 0;
    }

    .p-formrenderer-field {
        grid-column: span var(--p-formrenderer-span, 1);
        min-width: 0;
    }

    @container (max-width: 36rem) {
        .p-formrenderer-grid {
            grid-template-columns: minmax(0, 1fr);
        }

        .p-formrenderer-field {
            grid-column: 1 / -1;
        }
    }

    .p-formrenderer-array-item {
        display: flex;
        flex-direction: column;
        gap: dt('formrenderer.grid.row.gap');
        position: relative;
        margin: 0;
        padding: dt('formrenderer.array.item.padding');
        border: 1px solid dt('formrenderer.array.item.border.color');
        border-radius: dt('formrenderer.array.item.border.radius');
        background: dt('formrenderer.array.item.background');
        min-width: 0;
    }

    .p-formrenderer-array-item-legend {
        padding: dt('formrenderer.legend.padding');
        font-weight: dt('formrenderer.legend.font.weight');
        color: dt('formrenderer.legend.color');
    }

    .p-formrenderer-remove-button {
        align-self: flex-end;
    }

    .p-formrenderer-group > .p-button,
    .p-formrenderer-group > p-button {
        align-self: flex-start;
    }

    .p-formrenderer-group-error {
        color: dt('formrenderer.error.color');
        font-size: dt('formrenderer.error.font.size');
    }

    .p-formrenderer-options {
        display: flex;
        flex-direction: column;
        gap: dt('formrenderer.option.gap');
    }

    .p-formrenderer-options-inline {
        flex-direction: row;
        flex-wrap: wrap;
        column-gap: calc(dt('formrenderer.option.gap') * 3);
    }

    .p-formrenderer-option,
    .p-formrenderer-inline-control {
        display: flex;
        align-items: center;
        gap: dt('formrenderer.option.gap');
    }

    .p-formrenderer-option label,
    .p-formrenderer-inline-label {
        cursor: pointer;
    }

    .p-formrenderer-required {
        color: dt('formrenderer.error.color');
        margin-inline-start: 0.125rem;
    }

    .p-formrenderer-slider-control {
        display: flex;
        align-items: center;
        gap: 1rem;
        min-height: 2.5rem;
        padding-inline: 0.5rem;
    }

    .p-formrenderer-slider-control > .p-slider {
        flex: 1 1 auto;
    }

    .p-formrenderer-slider-value {
        min-width: 2.5rem;
        text-align: end;
        font-variant-numeric: tabular-nums;
    }

    .p-formrenderer-error-summary {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        padding: dt('formrenderer.error.summary.padding');
        border: 1px solid dt('formrenderer.error.summary.border.color');
        border-inline-start-width: 4px;
        border-radius: dt('formrenderer.error.summary.border.radius');
        background: dt('formrenderer.error.summary.background');
        color: dt('formrenderer.error.summary.color');
    }

    .p-formrenderer-error-summary:focus {
        outline: none;
    }

    .p-formrenderer-error-summary:focus-visible {
        outline: dt('focus.ring.width') dt('focus.ring.style') dt('focus.ring.color');
        outline-offset: dt('focus.ring.offset');
    }

    .p-formrenderer-error-summary-title {
        font-weight: dt('formrenderer.title.font.weight');
    }

    .p-formrenderer-error-summary-list {
        margin: 0;
        padding-inline-start: 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
    }

    .p-formrenderer-error-summary-link {
        color: inherit;
        text-decoration: underline;
    }

    .p-formrenderer-error-summary-link:focus-visible {
        outline: dt('focus.ring.width') dt('focus.ring.style') dt('focus.ring.color');
        outline-offset: dt('focus.ring.offset');
        border-radius: 2px;
    }

    .p-formrenderer-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('formrenderer.actions.gap');
    }

    .p-formrenderer-actions-spacer {
        flex: 1 1 auto;
    }

    .p-formrenderer .p-stepper .p-steppanel-content {
        display: flex;
        flex-direction: column;
        gap: dt('formrenderer.grid.row.gap');
    }

    .p-formrenderer .p-steplist {
        flex-wrap: wrap;
        row-gap: 0.5rem;
    }
`;
