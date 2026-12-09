export const style = /*css*/ `
    .p-qrcode {
        position: relative;
        display: inline-block;
        flex: none;
        vertical-align: middle;
        line-height: 0;
        border-radius: dt('qrcode.border.radius');
        overflow: hidden;
    }

    .p-qrcode-svg,
    .p-qrcode-canvas {
        display: block;
        width: 100%;
        height: 100%;
        border-radius: inherit;
        outline: 0 none;
    }

    .p-qrcode-background {
        fill: dt('qrcode.background');
    }

    .p-qrcode-modules,
    .p-qrcode-finders {
        fill: dt('qrcode.foreground');
    }

    .p-qrcode-icon {
        position: absolute;
        top: 50%;
        left: 50%; /* rtl-physical: centred with translate(-50%) */
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        transform: translate(-50%, -50%);
        line-height: normal;
        border-radius: dt('qrcode.icon.border.radius');
        pointer-events: none;
    }

    .p-qrcode-icon > img,
    .p-qrcode-icon > svg {
        max-width: 100%;
        max-height: 100%;
    }

    .p-qrcode-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: dt('qrcode.overlay.gap');
        padding: dt('qrcode.overlay.padding');
        text-align: center;
        line-height: normal;
        background: dt('qrcode.overlay.background');
        color: dt('qrcode.overlay.color');
        font-size: dt('qrcode.overlay.font.size');
        font-weight: dt('qrcode.overlay.font.weight');
        animation: p-qrcode-fade-in dt('qrcode.transition.duration') ease-out;
    }

    .p-qrcode-status-icon {
        width: dt('qrcode.status.icon.size');
        height: dt('qrcode.status.icon.size');
        color: dt('qrcode.status.icon.color');
    }

    .p-qrcode-scanned .p-qrcode-status-icon {
        color: dt('qrcode.status.icon.scanned.color');
    }

    @keyframes p-qrcode-fade-in {
        from {
            opacity: 0;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-qrcode-overlay {
            animation: none;
        }
    }
`;
