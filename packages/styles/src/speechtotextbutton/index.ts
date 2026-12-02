export const style = /*css*/ `
    .p-speechtotextbutton {
        display: inline-flex;
        vertical-align: middle;
    }

    .p-speechtotextbutton-tooltip-target {
        display: inline-flex;
    }

    .p-speechtotextbutton-icon {
        flex: none;
        width: dt('speechtotextbutton.icon.size');
        height: dt('speechtotextbutton.icon.size');
    }

    .p-button-sm .p-speechtotextbutton-icon {
        width: dt('speechtotextbutton.icon.sm.size');
        height: dt('speechtotextbutton.icon.sm.size');
    }

    .p-button-lg .p-speechtotextbutton-icon {
        width: dt('speechtotextbutton.icon.lg.size');
        height: dt('speechtotextbutton.icon.lg.size');
    }

    .p-speechtotextbutton-listening .p-speechtotextbutton-button {
        animation: p-speechtotextbutton-pulse dt('speechtotextbutton.pulse.duration') ease-out infinite;
    }

    .p-speechtotextbutton-error .p-button-text .p-speechtotextbutton-icon,
    .p-speechtotextbutton-error .p-button-outlined .p-speechtotextbutton-icon {
        color: dt('speechtotextbutton.icon.error.color');
    }

    @keyframes p-speechtotextbutton-pulse {
        from {
            box-shadow: 0 0 0 0 dt('speechtotextbutton.pulse.color');
        }
        to {
            box-shadow: 0 0 0 dt('speechtotextbutton.pulse.size') transparent;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-speechtotextbutton-listening .p-speechtotextbutton-button {
            animation: none;
            box-shadow: 0 0 0 calc(dt('speechtotextbutton.pulse.size') / 2) dt('speechtotextbutton.pulse.color');
        }
    }
`;
