export const style = /*css*/ `
    .p-smartpastebutton {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('smartpastebutton.gap');
        vertical-align: middle;
    }

    .p-smartpastebutton-icon {
        flex: none;
        width: dt('smartpastebutton.icon.size');
        height: dt('smartpastebutton.icon.size');
    }

    .p-smartpastebutton-error-message {
        display: inline-flex;
        align-items: center;
        gap: dt('smartpastebutton.gap');
        color: dt('smartpastebutton.error.color');
    }

    .p-smartpastebutton-dialog {
        width: min(dt('smartpastebutton.dialog.width'), calc(100vw - 2rem));
        max-height: calc(100vh - 2rem);
        /* centered, also under CSS resets that remove the margin of every element */
        margin: auto;
        padding: dt('smartpastebutton.dialog.padding');
        border: 1px solid dt('smartpastebutton.dialog.border.color');
        border-radius: dt('smartpastebutton.dialog.border.radius');
        background: dt('smartpastebutton.dialog.background');
        color: dt('smartpastebutton.dialog.color');
        box-shadow: dt('smartpastebutton.dialog.shadow');
    }

    .p-smartpastebutton-dialog[open] {
        display: flex;
        flex-direction: column;
        gap: dt('smartpastebutton.dialog.gap');
    }

    .p-smartpastebutton-dialog::backdrop {
        background: dt('smartpastebutton.dialog.backdrop');
    }

    .p-smartpastebutton-dialog-title {
        margin: 0;
        font-size: dt('smartpastebutton.dialog.title.font.size');
        font-weight: dt('smartpastebutton.dialog.title.font.weight');
    }

    .p-smartpastebutton-dialog-description {
        margin: 0;
        color: dt('smartpastebutton.dialog.description.color');
    }

    .p-smartpastebutton-paste-input {
        width: 100%;
        min-height: 8rem;
        resize: vertical;
        font-family: inherit;
        font-size: 1rem;
        padding: dt('smartpastebutton.paste.input.padding');
        border: 1px solid dt('smartpastebutton.paste.input.border.color');
        border-radius: dt('smartpastebutton.paste.input.border.radius');
        background: dt('smartpastebutton.paste.input.background');
        color: dt('smartpastebutton.paste.input.color');
        box-sizing: border-box;
    }

    .p-smartpastebutton-paste-input:focus-visible {
        outline: dt('smartpastebutton.paste.input.focus.ring.width') dt('smartpastebutton.paste.input.focus.ring.style') dt('smartpastebutton.paste.input.focus.ring.color');
        outline-offset: -1px;
        border-color: dt('smartpastebutton.paste.input.focus.border.color');
    }

    .p-smartpastebutton-preview-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: dt('smartpastebutton.preview.gap');
        overflow-y: auto;
    }

    .p-smartpastebutton-preview-item {
        display: flex;
        align-items: flex-start;
        gap: dt('smartpastebutton.preview.gap');
    }

    .p-smartpastebutton-preview-item input {
        margin-block-start: 0.2rem;
        accent-color: dt('smartpastebutton.preview.check.color');
    }

    .p-smartpastebutton-preview-item label {
        display: flex;
        flex-direction: column;
        cursor: pointer;
        min-width: 0;
    }

    .p-smartpastebutton-preview-label {
        font-weight: dt('smartpastebutton.preview.label.font.weight');
    }

    .p-smartpastebutton-preview-value {
        color: dt('smartpastebutton.preview.value.color');
        overflow-wrap: anywhere;
    }

    .p-smartpastebutton-dialog-footer {
        display: flex;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: dt('smartpastebutton.gap');
    }

    [data-p-smart-pasted] {
        box-shadow: 0 0 0 dt('smartpastebutton.filled.ring.width') dt('smartpastebutton.filled.ring.color');
        transition: box-shadow dt('smartpastebutton.transition.duration');
    }

    @media (forced-colors: active) {
        [data-p-smart-pasted] {
            outline: 2px dashed Highlight;
        }
    }
`;
