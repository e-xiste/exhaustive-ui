export const style = /*css*/ `
    .p-barcode {
        display: inline-block;
        max-width: 100%;
        vertical-align: middle;
        line-height: 0;
    }

    .p-barcode-svg {
        display: block;
        max-width: 100%;
        height: auto;
        border-radius: dt('barcode.border.radius');
    }

    .p-barcode-background {
        fill: dt('barcode.background');
    }

    .p-barcode-bars,
    .p-barcode-bearer,
    .p-barcode-text {
        fill: dt('barcode.foreground');
    }

    .p-barcode-text {
        font-family: dt('barcode.text.font.family');
        font-weight: dt('barcode.text.font.weight');
    }

    .p-barcode-error {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: dt('barcode.error.gap');
        min-width: dt('barcode.error.min.width');
        max-width: 100%;
        padding: dt('barcode.error.padding');
        line-height: normal;
        text-align: center;
        background: dt('barcode.error.background');
        border: 1px dashed dt('barcode.error.border.color');
        border-radius: dt('barcode.border.radius');
        color: dt('barcode.error.color');
        font-size: dt('barcode.error.font.size');
    }

    .p-barcode-error-icon {
        width: dt('barcode.error.icon.size');
        height: dt('barcode.error.icon.size');
        color: dt('barcode.error.icon.color');
    }

    .p-barcode-error-title {
        font-weight: dt('barcode.error.title.font.weight');
        color: dt('barcode.error.title.color');
    }
`;
