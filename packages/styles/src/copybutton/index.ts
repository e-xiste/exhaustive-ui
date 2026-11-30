export const style = /*css*/ `
    .p-copybutton {
        display: inline-flex;
        vertical-align: middle;
    }

    .p-copybutton-tooltip-target {
        display: inline-flex;
    }

    .p-copybutton-icon {
        flex: none;
        width: dt('copybutton.icon.size');
        height: dt('copybutton.icon.size');
    }

    .p-button-sm .p-copybutton-icon {
        width: dt('copybutton.icon.sm.size');
        height: dt('copybutton.icon.sm.size');
    }

    .p-button-lg .p-copybutton-icon {
        width: dt('copybutton.icon.lg.size');
        height: dt('copybutton.icon.lg.size');
    }

    .p-copybutton-copied .p-copybutton-icon,
    .p-copybutton-failed .p-copybutton-icon {
        animation: p-copybutton-pop dt('copybutton.transition.duration') ease-out;
    }

    .p-copybutton-copied .p-button-text .p-copybutton-icon,
    .p-copybutton-copied .p-button-outlined .p-copybutton-icon {
        color: dt('copybutton.icon.copied.color');
    }

    .p-copybutton-failed .p-button-text .p-copybutton-icon,
    .p-copybutton-failed .p-button-outlined .p-copybutton-icon {
        color: dt('copybutton.icon.failed.color');
    }

    @keyframes p-copybutton-pop {
        from {
            opacity: 0;
            transform: scale(0.6);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-copybutton-copied .p-copybutton-icon,
        .p-copybutton-failed .p-copybutton-icon {
            animation: none;
        }
    }
`;
