export const style = /*css*/ `
    .p-signaturepad {
        display: flex;
        flex-direction: column;
        gap: dt('signaturepad.gap');
        width: dt('signaturepad.width');
        max-width: 100%;
        min-width: 0;
    }

    .p-signaturepad-fluid {
        width: 100%;
    }

    .p-signaturepad-tablist {
        display: flex;
        gap: dt('signaturepad.tab.list.gap');
        border-bottom: 1px solid dt('signaturepad.tab.list.border.color');
    }

    .p-signaturepad-tab {
        position: relative;
        margin: 0 0 -1px 0;
        padding: dt('signaturepad.tab.padding');
        border: 0;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: dt('signaturepad.tab.color');
        font-family: inherit;
        font-size: dt('signaturepad.tab.font.size');
        font-weight: dt('signaturepad.tab.font.weight');
        cursor: pointer;
        border-radius: dt('signaturepad.tab.border.radius');
        outline-color: transparent;
        transition:
            color dt('signaturepad.transition.duration'),
            border-color dt('signaturepad.transition.duration'),
            outline-color dt('signaturepad.transition.duration');
    }

    .p-signaturepad-tab:not(:disabled):hover {
        color: dt('signaturepad.tab.hover.color');
    }

    .p-signaturepad-tab-active,
    .p-signaturepad-tab-active:not(:disabled):hover {
        color: dt('signaturepad.tab.active.color');
        border-bottom-color: dt('signaturepad.tab.active.border.color');
    }

    .p-signaturepad-tab:focus-visible {
        box-shadow: dt('signaturepad.tab.focus.ring.shadow');
        outline: dt('signaturepad.tab.focus.ring.width') dt('signaturepad.tab.focus.ring.style') dt('signaturepad.tab.focus.ring.color');
        outline-offset: dt('signaturepad.tab.focus.ring.offset');
    }

    .p-signaturepad-tab:disabled {
        cursor: default;
        opacity: dt('signaturepad.disabled.opacity');
    }

    .p-signaturepad-panel {
        display: flex;
        flex-direction: column;
        gap: dt('signaturepad.gap');
    }

    .p-signaturepad-pad {
        position: relative;
        display: block;
        height: dt('signaturepad.pad.height');
        overflow: hidden;
        background: dt('signaturepad.pad.background');
        border: 1px solid dt('signaturepad.pad.border.color');
        border-radius: dt('signaturepad.pad.border.radius');
        box-shadow: dt('signaturepad.pad.shadow');
        cursor: crosshair;
        /* the pointer draws instead of scrolling the page */
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-tap-highlight-color: transparent;
        outline-color: transparent;
        transition:
            background dt('signaturepad.transition.duration'),
            border-color dt('signaturepad.transition.duration'),
            outline-color dt('signaturepad.transition.duration'),
            box-shadow dt('signaturepad.transition.duration');
    }

    .p-signaturepad-sm .p-signaturepad-pad {
        height: dt('signaturepad.pad.sm.height');
    }

    .p-signaturepad-lg .p-signaturepad-pad {
        height: dt('signaturepad.pad.lg.height');
    }

    .p-signaturepad-filled .p-signaturepad-pad {
        background: dt('signaturepad.pad.filled.background');
    }

    .p-signaturepad:not(.p-signaturepad-disabled):not(.p-signaturepad-readonly) .p-signaturepad-pad:hover {
        border-color: dt('signaturepad.pad.hover.border.color');
    }

    .p-signaturepad-pad-drawing,
    .p-signaturepad-pad:focus-visible {
        border-color: dt('signaturepad.pad.focus.border.color');
    }

    .p-signaturepad-pad:focus-visible:not(.p-signaturepad-pad-pointer-focus) {
        box-shadow: dt('signaturepad.pad.focus.ring.shadow');
        outline: dt('signaturepad.pad.focus.ring.width') dt('signaturepad.pad.focus.ring.style') dt('signaturepad.pad.focus.ring.color');
        outline-offset: dt('signaturepad.pad.focus.ring.offset');
    }

    .p-signaturepad-invalid .p-signaturepad-pad,
    .p-signaturepad-invalid:not(.p-signaturepad-disabled) .p-signaturepad-pad:hover {
        border-color: dt('signaturepad.pad.invalid.border.color');
    }

    .p-signaturepad-typing .p-signaturepad-pad,
    .p-signaturepad-readonly .p-signaturepad-pad {
        cursor: default;
    }

    .p-signaturepad-disabled .p-signaturepad-pad {
        cursor: default;
        background: dt('signaturepad.pad.disabled.background');
    }

    .p-signaturepad-disabled .p-signaturepad-canvas {
        opacity: dt('signaturepad.disabled.opacity');
    }

    .p-signaturepad-canvas {
        position: absolute;
        inset: 0;
        display: block;
        width: 100%;
        height: 100%;
        color: dt('signaturepad.pen.color');
    }

    .p-signaturepad-baseline {
        position: absolute;
        top: 68%;
        inset-inline: dt('signaturepad.baseline.inset');
        border-top: dt('signaturepad.baseline.width') dt('signaturepad.baseline.style') dt('signaturepad.baseline.color');
        pointer-events: none;
    }

    .p-signaturepad-placeholder {
        position: absolute;
        top: calc(68% + 0.375rem);
        inset-inline-start: dt('signaturepad.baseline.inset');
        color: dt('signaturepad.placeholder.color');
        font-size: dt('signaturepad.placeholder.font.size');
        pointer-events: none;
    }

    .p-signaturepad-typed-field {
        display: flex;
        flex-direction: column;
        gap: dt('signaturepad.typed.label.gap');
    }

    .p-signaturepad-typed-label {
        color: dt('signaturepad.typed.label.color');
        font-size: dt('signaturepad.typed.label.font.size');
        font-weight: dt('signaturepad.typed.label.font.weight');
    }

    .p-signaturepad-typed-input {
        width: 100%;
        margin: 0;
        font-size: dt('signaturepad.typed.input.font.size');
        color: dt('form.field.color');
        background: dt('form.field.background');
        padding-block: dt('form.field.padding.y');
        padding-inline: dt('form.field.padding.x');
        border: 1px solid dt('form.field.border.color');
        border-radius: dt('form.field.border.radius');
        box-shadow: dt('form.field.shadow');
        appearance: none;
        outline-color: transparent;
        transition:
            background dt('signaturepad.transition.duration'),
            border-color dt('signaturepad.transition.duration'),
            outline-color dt('signaturepad.transition.duration'),
            box-shadow dt('signaturepad.transition.duration');
    }

    .p-signaturepad-filled .p-signaturepad-typed-input {
        background: dt('form.field.filled.background');
    }

    .p-signaturepad-typed-input:enabled:hover {
        border-color: dt('form.field.hover.border.color');
    }

    .p-signaturepad-typed-input:enabled:focus {
        border-color: dt('form.field.focus.border.color');
        box-shadow: dt('form.field.focus.ring.shadow');
        outline: dt('form.field.focus.ring.width') dt('form.field.focus.ring.style') dt('form.field.focus.ring.color');
        outline-offset: dt('form.field.focus.ring.offset');
    }

    .p-signaturepad-invalid .p-signaturepad-typed-input {
        border-color: dt('form.field.invalid.border.color');
    }

    .p-signaturepad-typed-input:disabled {
        color: dt('form.field.disabled.color');
        background: dt('form.field.disabled.background');
        opacity: 1;
    }

    .p-signaturepad-toolbar {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: dt('signaturepad.toolbar.gap');
    }

    .p-signaturepad-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: dt('signaturepad.button.gap');
        min-width: dt('signaturepad.button.size');
        height: dt('signaturepad.button.size');
        padding-block: 0;
        padding-inline: dt('signaturepad.button.padding');
        margin: 0;
        border: 0;
        border-radius: dt('signaturepad.button.border.radius');
        background: transparent;
        color: dt('signaturepad.button.color');
        font-family: inherit;
        font-size: dt('signaturepad.button.font.size');
        font-weight: dt('signaturepad.button.font.weight');
        cursor: pointer;
        outline-color: transparent;
        transition:
            background dt('signaturepad.transition.duration'),
            color dt('signaturepad.transition.duration'),
            outline-color dt('signaturepad.transition.duration');
    }

    .p-signaturepad-button:not(:disabled):not([aria-disabled='true']):hover {
        background: dt('signaturepad.button.hover.background');
        color: dt('signaturepad.button.hover.color');
    }

    .p-signaturepad-button:focus-visible {
        box-shadow: dt('signaturepad.button.focus.ring.shadow');
        outline: dt('signaturepad.button.focus.ring.width') dt('signaturepad.button.focus.ring.style') dt('signaturepad.button.focus.ring.color');
        outline-offset: dt('signaturepad.button.focus.ring.offset');
    }

    .p-signaturepad-button:disabled,
    .p-signaturepad-button[aria-disabled='true'] {
        cursor: default;
        opacity: dt('signaturepad.disabled.opacity');
    }

    .p-signaturepad-button-icon {
        width: dt('signaturepad.button.icon.size');
        height: dt('signaturepad.button.icon.size');
        flex-shrink: 0;
    }

    .p-signaturepad-button-icon-flip:dir(rtl) {
        transform: scaleX(-1);
    }

    @media (prefers-reduced-motion: reduce) {
        .p-signaturepad-tab,
        .p-signaturepad-pad,
        .p-signaturepad-typed-input,
        .p-signaturepad-button {
            transition: none;
        }
    }
`;
