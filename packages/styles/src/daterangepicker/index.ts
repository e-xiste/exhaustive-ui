export const style = /*css*/ `
    .p-daterangepicker {
        display: inline-flex;
        position: relative;
        max-width: 100%;
        vertical-align: top;
    }

    .p-daterangepicker-fluid {
        display: flex;
        width: 100%;
    }

    .p-daterangepicker-inline {
        display: inline-block;
    }

    .p-daterangepicker .p-daterangepicker-input {
        flex: 1 1 auto;
        min-width: 0;
        font-variant-numeric: tabular-nums;
    }

    .p-daterangepicker-fluid .p-daterangepicker-input {
        width: 1%;
    }

    .p-daterangepicker:has(.p-daterangepicker-dropdown) .p-daterangepicker-input {
        border-start-end-radius: 0;
        border-end-end-radius: 0;
    }

    .p-daterangepicker:has(.p-daterangepicker-clear-button) .p-daterangepicker-input {
        padding-inline-end: calc((dt('form.field.padding.x') * 2) + dt('icon.size'));
    }

    .p-daterangepicker-clear-button {
        position: absolute;
        top: 50%;
        inset-inline-end: calc(dt('form.field.padding.x') / 2);
        transform: translateY(-50%);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: calc(dt('form.field.padding.x') / 2);
        margin: 0;
        border: 0 none;
        background: transparent;
        color: dt('daterangepicker.clear.button.color');
        border-radius: dt('daterangepicker.clear.button.border.radius');
        cursor: pointer;
        z-index: 1;
        outline-color: transparent;
    }

    .p-daterangepicker:has(.p-daterangepicker-dropdown) .p-daterangepicker-clear-button {
        inset-inline-end: calc(dt('daterangepicker.dropdown.width') + dt('form.field.padding.x') / 2);
    }

    .p-daterangepicker-clear-button:hover {
        color: dt('daterangepicker.clear.button.hover.color');
    }

    .p-daterangepicker-clear-button:focus-visible,
    .p-daterangepicker-dropdown:focus-visible {
        box-shadow: dt('daterangepicker.dropdown.focus.ring.shadow');
        outline: dt('daterangepicker.dropdown.focus.ring.width') dt('daterangepicker.dropdown.focus.ring.style') dt('daterangepicker.dropdown.focus.ring.color');
        outline-offset: dt('daterangepicker.dropdown.focus.ring.offset');
    }

    .p-daterangepicker-clear-button svg {
        width: dt('icon.size');
        height: dt('icon.size');
    }

    .p-daterangepicker-dropdown {
        cursor: pointer;
        display: inline-flex;
        flex: 0 0 auto;
        user-select: none;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        position: relative;
        width: dt('daterangepicker.dropdown.width');
        margin: 0;
        padding: 0;
        border-start-end-radius: dt('daterangepicker.dropdown.border.radius');
        border-end-end-radius: dt('daterangepicker.dropdown.border.radius');
        background: dt('daterangepicker.dropdown.background');
        border: 1px solid dt('daterangepicker.dropdown.border.color');
        border-inline-start: 0 none;
        color: dt('daterangepicker.dropdown.color');
        transition:
            background dt('daterangepicker.transition.duration'),
            color dt('daterangepicker.transition.duration'),
            border-color dt('daterangepicker.transition.duration'),
            outline-color dt('daterangepicker.transition.duration');
        outline-color: transparent;
    }

    .p-daterangepicker-dropdown:not(:disabled):hover {
        background: dt('daterangepicker.dropdown.hover.background');
        border-color: dt('daterangepicker.dropdown.hover.border.color');
        color: dt('daterangepicker.dropdown.hover.color');
    }

    .p-daterangepicker-dropdown:not(:disabled):active {
        background: dt('daterangepicker.dropdown.active.background');
        border-color: dt('daterangepicker.dropdown.active.border.color');
        color: dt('daterangepicker.dropdown.active.color');
    }

    .p-daterangepicker-dropdown:disabled {
        cursor: default;
        opacity: 0.6;
    }

    .p-daterangepicker-sm .p-daterangepicker-dropdown {
        width: dt('daterangepicker.dropdown.sm.width');
    }

    .p-daterangepicker-lg .p-daterangepicker-dropdown {
        width: dt('daterangepicker.dropdown.lg.width');
    }

    .p-daterangepicker-panel {
        background: dt('daterangepicker.panel.background');
        color: dt('daterangepicker.panel.color');
        border: 1px solid dt('daterangepicker.panel.border.color');
        border-radius: dt('daterangepicker.panel.border.radius');
        box-shadow: dt('daterangepicker.panel.shadow');
        padding: dt('daterangepicker.panel.padding');
        max-width: calc(100vw - 2rem);
        overflow-x: auto;
    }

    .p-daterangepicker-panel-inline {
        display: inline-block;
        box-shadow: none;
        max-width: 100%;
    }

    .p-daterangepicker-header {
        padding-block-end: dt('daterangepicker.panel.gap');
    }

    .p-daterangepicker-footer {
        padding-block-start: dt('daterangepicker.panel.gap');
    }

    .p-daterangepicker-content {
        display: flex;
        align-items: stretch;
        gap: dt('daterangepicker.panel.gap');
    }

    .p-daterangepicker-presets {
        flex: 0 0 auto;
        min-width: dt('daterangepicker.presets.min.width');
        padding-inline-end: dt('daterangepicker.panel.gap');
        border-inline-end: 1px solid dt('daterangepicker.presets.border.color');
    }

    .p-daterangepicker-preset-list {
        list-style-type: none;
        margin: 0;
        padding: dt('daterangepicker.presets.padding');
        display: flex;
        flex-direction: column;
        gap: dt('daterangepicker.presets.gap');
        outline: 0 none;
    }

    .p-daterangepicker-preset {
        cursor: pointer;
        white-space: nowrap;
        padding: dt('daterangepicker.preset.padding');
        border-radius: dt('daterangepicker.preset.border.radius');
        color: dt('daterangepicker.preset.color');
        background: transparent;
        transition:
            background dt('daterangepicker.transition.duration'),
            color dt('daterangepicker.transition.duration'),
            outline-color dt('daterangepicker.transition.duration');
        outline-color: transparent;
    }

    .p-daterangepicker-preset:not(.p-daterangepicker-preset-active):not(.p-disabled):hover,
    .p-daterangepicker-preset-focused {
        background: dt('daterangepicker.preset.focus.background');
        color: dt('daterangepicker.preset.focus.color');
    }

    .p-daterangepicker-preset-active {
        background: dt('daterangepicker.preset.selected.background');
        color: dt('daterangepicker.preset.selected.color');
    }

    .p-daterangepicker-preset-active.p-daterangepicker-preset-focused {
        background: dt('daterangepicker.preset.selected.focus.background');
        color: dt('daterangepicker.preset.selected.focus.color');
    }

    .p-daterangepicker-preset-list:focus-visible .p-daterangepicker-preset-focused {
        box-shadow: dt('daterangepicker.preset.focus.ring.shadow');
        outline: dt('daterangepicker.preset.focus.ring.width') dt('daterangepicker.preset.focus.ring.style') dt('daterangepicker.preset.focus.ring.color');
        outline-offset: calc(-1 * dt('daterangepicker.preset.focus.ring.width'));
    }

    .p-daterangepicker-preset.p-disabled {
        cursor: default;
        opacity: dt('disabled.opacity');
    }

    .p-daterangepicker-calendars {
        flex: 1 1 auto;
        min-width: 0;
    }

    .p-daterangepicker-calendars .p-datepicker {
        display: block;
    }

    .p-daterangepicker-calendars .p-datepicker-panel {
        display: block;
        padding: 0;
        border: 0 none;
        border-radius: 0;
        box-shadow: none;
        background: transparent;
    }

    @media (max-width: 767px) {
        .p-daterangepicker-content {
            flex-direction: column;
        }

        .p-daterangepicker-presets {
            order: 1;
            min-width: 0;
            padding-inline-end: 0;
            padding-block-start: dt('daterangepicker.panel.gap');
            border-inline-end: 0 none;
            border-block-start: 1px solid dt('daterangepicker.presets.border.color');
        }

        .p-daterangepicker-preset-list {
            flex-direction: row;
            flex-wrap: wrap;
        }

        .p-daterangepicker-calendars .p-datepicker-calendar:not(:first-child) {
            display: none;
        }

        .p-daterangepicker-calendars .p-datepicker-calendar:first-child .p-datepicker-next-button {
            visibility: visible !important;
        }
    }
`;
