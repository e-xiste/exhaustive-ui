export const style = /*css*/ `
    .p-filterbuilder {
        display: block;
        color: dt('filterbuilder.color');
    }

    .p-filterbuilder-group {
        display: flex;
        flex-direction: column;
        gap: dt('filterbuilder.group.gap');
        padding: dt('filterbuilder.group.padding');
        background: dt('filterbuilder.group.nested.background');
        border: 1px solid dt('filterbuilder.group.border.color');
        border-radius: dt('filterbuilder.group.border.radius');
        min-width: 0;
    }

    .p-filterbuilder-group-root {
        background: dt('filterbuilder.group.background');
    }

    .p-filterbuilder-group-negated {
        border-inline-start: 3px solid dt('filterbuilder.group.negated.border.color');
    }

    .p-filterbuilder-group-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('filterbuilder.group.header.gap');
    }

    .p-filterbuilder-group-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('filterbuilder.group.header.gap');
        margin-inline-start: auto;
    }

    .p-filterbuilder-group-content {
        display: flex;
        flex-direction: column;
        gap: dt('filterbuilder.group.gap');
        list-style: none;
        margin: 0;
        padding: 0;
    }

    .p-filterbuilder-item {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: dt('filterbuilder.connector.gap');
        min-width: 0;
    }

    .p-filterbuilder-item > .p-filterbuilder-group,
    .p-filterbuilder-item > .p-filterbuilder-rule {
        align-self: stretch;
    }

    .p-filterbuilder-connector {
        font-size: dt('filterbuilder.connector.font.size');
        font-weight: dt('filterbuilder.connector.font.weight');
        letter-spacing: 0.04em;
        color: dt('filterbuilder.connector.color');
        padding-inline-start: dt('filterbuilder.rule.padding');
    }

    .p-filterbuilder-rule {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        gap: dt('filterbuilder.rule.gap');
        padding: dt('filterbuilder.rule.padding');
        background: dt('filterbuilder.rule.background');
        border: 1px solid dt('filterbuilder.rule.border.color');
        border-radius: dt('filterbuilder.rule.border.radius');
        min-width: 0;
    }

    .p-filterbuilder-rule-invalid {
        border-color: dt('filterbuilder.rule.invalid.border.color');
    }

    .p-filterbuilder-rule > .p-filterbuilder-field {
        flex: 1 1 10rem;
        min-width: 0;
    }

    .p-filterbuilder-rule > .p-filterbuilder-operator {
        flex: 1 1 9rem;
        min-width: 0;
    }

    .p-filterbuilder-value {
        display: flex;
        flex: 2 1 14rem;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('filterbuilder.rule.gap');
        min-width: 0;
    }

    .p-filterbuilder-value > .p-filterbuilder-editor,
    .p-filterbuilder-value > * {
        flex: 1 1 8rem;
        min-width: 0;
    }

    .p-filterbuilder-value > .p-filterbuilder-range-separator,
    .p-filterbuilder-value > .p-filterbuilder-switch {
        flex: 0 0 auto;
    }

    .p-filterbuilder-editor.p-inputnumber,
    .p-filterbuilder-editor.p-datepicker {
        display: flex;
    }

    .p-filterbuilder-editor.p-inputnumber .p-inputnumber-input,
    .p-filterbuilder-editor.p-datepicker .p-datepicker-input {
        width: 100%;
        min-width: 0;
    }

    .p-filterbuilder-range-separator {
        color: dt('filterbuilder.connector.color');
    }

    .p-filterbuilder-switch {
        display: inline-flex;
        align-items: center;
        gap: dt('filterbuilder.rule.gap');
    }

    .p-filterbuilder-rule-actions {
        display: flex;
        flex: 0 0 auto;
        align-items: center;
        gap: 0.125rem;
        margin-inline-start: auto;
    }

    .p-filterbuilder-rule-message {
        flex: 1 1 100%;
        font-size: dt('filterbuilder.rule.message.font.size');
        color: dt('filterbuilder.rule.message.color');
    }

    .p-filterbuilder-empty-message {
        padding: dt('filterbuilder.empty.message.padding');
        color: dt('filterbuilder.empty.message.color');
        text-align: center;
    }

    .p-filterbuilder.p-invalid > .p-filterbuilder-group-root {
        border-color: dt('filterbuilder.rule.invalid.border.color');
    }

    .p-filterbuilder-sm .p-filterbuilder-group {
        padding: calc(dt('filterbuilder.group.padding') * 0.75);
    }
`;
