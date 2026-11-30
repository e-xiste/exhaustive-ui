export const style = /*css*/ `
    .p-phoneinput {
        display: inline-flex;
        position: relative;
        align-items: stretch;
        vertical-align: top;
    }

    .p-phoneinput-fluid {
        display: flex;
        width: 100%;
    }

    .p-phoneinput .p-phoneinput-country-select {
        flex: 0 0 auto;
        border-start-end-radius: 0;
        border-end-end-radius: 0;
    }

    .p-phoneinput .p-phoneinput-input {
        flex: 1 1 auto;
        min-width: 0;
        margin-inline-start: -1px;
        border-start-start-radius: 0;
        border-end-start-radius: 0;
    }

    .p-phoneinput-fluid .p-phoneinput-input {
        width: 1%;
    }

    .p-phoneinput .p-phoneinput-country-select:hover,
    .p-phoneinput .p-phoneinput-country-select.p-focus,
    .p-phoneinput .p-phoneinput-input:hover {
        position: relative;
        z-index: 1;
    }

    .p-phoneinput .p-phoneinput-input:focus {
        position: relative;
        z-index: 2;
    }

    .p-phoneinput-selected-country {
        display: inline-flex;
        align-items: center;
        gap: dt('phoneinput.selected.country.gap');
        white-space: nowrap;
    }

    .p-phoneinput-flag {
        display: inline-block;
        font-size: dt('phoneinput.flag.font.size');
        line-height: 1;
        font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', 'Twemoji Mozilla', sans-serif;
    }

    .p-select-overlay.p-phoneinput-overlay {
        min-width: dt('phoneinput.overlay.min.width');
    }

    .p-phoneinput-country {
        display: flex;
        align-items: center;
        gap: dt('phoneinput.option.gap');
        width: 100%;
        min-width: 0;
    }

    .p-phoneinput-country-name {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .p-phoneinput-country .p-phoneinput-dial-code {
        color: dt('phoneinput.option.dial.code.color');
        font-variant-numeric: tabular-nums;
    }

    .p-select-option-selected .p-phoneinput-country .p-phoneinput-dial-code,
    .p-select-option.p-focus .p-phoneinput-country .p-phoneinput-dial-code {
        color: inherit;
    }

    .p-select-option:has(.p-phoneinput-country-last-preferred) {
        border-block-end: 1px solid dt('phoneinput.separator.color');
    }
`;
