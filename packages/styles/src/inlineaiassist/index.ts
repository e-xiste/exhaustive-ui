export const style = /*css*/ `
    .p-inlineaiassist {
        display: inline-flex;
        vertical-align: middle;
    }

    .p-inlineaiassist-icon,
    .p-inlineaiassist-prompt-icon {
        flex: none;
        width: dt('inlineaiassist.icon.size');
        height: dt('inlineaiassist.icon.size');
    }

    .p-inlineaiassist-selection-button {
        position: fixed;
        z-index: 1100;
        display: inline-flex;
        align-items: center;
        gap: dt('inlineaiassist.selection.button.gap');
        padding: dt('inlineaiassist.selection.button.padding');
        border: 1px solid dt('inlineaiassist.selection.button.border.color');
        border-radius: dt('inlineaiassist.selection.button.border.radius');
        background: dt('inlineaiassist.selection.button.background');
        color: dt('inlineaiassist.selection.button.color');
        box-shadow: dt('inlineaiassist.selection.button.shadow');
        font-family: inherit;
        font-size: dt('inlineaiassist.selection.button.font.size');
        line-height: 1.25;
        cursor: pointer;
        transition: background dt('inlineaiassist.transition.duration');
    }

    .p-inlineaiassist-selection-button:hover {
        background: dt('inlineaiassist.selection.button.hover.background');
    }

    .p-inlineaiassist-panel {
        position: fixed;
        z-index: 1100;
        display: flex;
        flex-direction: column;
        width: dt('inlineaiassist.panel.width');
        max-width: calc(100vw - 1rem);
        background: dt('inlineaiassist.panel.background');
        color: dt('inlineaiassist.panel.color');
        border: 1px solid dt('inlineaiassist.panel.border.color');
        border-radius: dt('inlineaiassist.panel.border.radius');
        box-shadow: dt('inlineaiassist.panel.shadow');
        overflow: hidden;
    }

    .p-inlineaiassist-prompt-box {
        display: flex;
        align-items: center;
        gap: dt('inlineaiassist.prompt.gap');
        padding: dt('inlineaiassist.prompt.padding');
        border-block-end: 1px solid dt('inlineaiassist.panel.border.color');
        color: dt('inlineaiassist.prompt.icon.color');
    }

    .p-inlineaiassist-prompt {
        flex: 1 1 auto;
        min-width: 0;
        border: 0 none;
        outline: 0 none;
        background: transparent;
        color: dt('inlineaiassist.panel.color');
        font-family: inherit;
        font-size: 1rem;
        padding: 0;
    }

    .p-inlineaiassist-prompt::placeholder {
        color: dt('inlineaiassist.prompt.placeholder.color');
    }

    .p-inlineaiassist-prompt-box:focus-within {
        box-shadow: inset 0 -2px 0 0 dt('inlineaiassist.prompt.focus.border.color');
    }

    .p-inlineaiassist-list {
        list-style: none;
        margin: 0;
        padding: dt('inlineaiassist.list.padding');
        display: flex;
        flex-direction: column;
        gap: dt('inlineaiassist.list.gap');
        max-height: dt('inlineaiassist.list.max.height');
        overflow-y: auto;
    }

    .p-inlineaiassist-list:empty {
        display: none;
    }

    .p-inlineaiassist-option {
        padding: dt('inlineaiassist.option.padding');
        border-radius: dt('inlineaiassist.option.border.radius');
        color: dt('inlineaiassist.option.color');
        cursor: pointer;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .p-inlineaiassist-option.p-focus {
        background: dt('inlineaiassist.option.focus.background');
        color: dt('inlineaiassist.option.focus.color');
    }

    .p-inlineaiassist-option-custom {
        font-style: italic;
    }

    .p-inlineaiassist-result {
        display: flex;
        flex-direction: column;
        gap: dt('inlineaiassist.result.gap');
        padding: dt('inlineaiassist.result.padding');
    }

    .p-inlineaiassist-result-title {
        display: flex;
        align-items: center;
        gap: dt('inlineaiassist.prompt.gap');
        color: dt('inlineaiassist.result.title.color');
        font-size: dt('inlineaiassist.result.title.font.size');
        font-weight: dt('inlineaiassist.result.title.font.weight');
    }

    .p-inlineaiassist-preview {
        min-height: 1.5rem;
        max-height: dt('inlineaiassist.preview.max.height');
        overflow-y: auto;
        padding: dt('inlineaiassist.preview.padding');
        border-radius: dt('inlineaiassist.preview.border.radius');
        background: dt('inlineaiassist.preview.background');
        color: dt('inlineaiassist.preview.color');
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        line-height: 1.5;
    }

    .p-inlineaiassist-preview:focus-visible {
        outline: dt('inlineaiassist.preview.focus.ring.width') dt('inlineaiassist.preview.focus.ring.style') dt('inlineaiassist.preview.focus.ring.color');
        outline-offset: dt('inlineaiassist.preview.focus.ring.offset');
    }

    .p-inlineaiassist-preview-streaming::after {
        content: '';
        display: inline-block;
        width: 0.5em;
        height: 1em;
        margin-inline-start: 0.125em;
        vertical-align: text-bottom;
        background: currentColor;
        animation: p-inlineaiassist-caret 1s steps(2, start) infinite;
    }

    .p-inlineaiassist-error {
        display: flex;
        align-items: center;
        gap: dt('inlineaiassist.prompt.gap');
        color: dt('inlineaiassist.error.color');
    }

    .p-inlineaiassist-footer {
        display: flex;
        flex-wrap: wrap;
        gap: dt('inlineaiassist.footer.gap');
    }

    @keyframes p-inlineaiassist-caret {
        to {
            visibility: hidden;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-inlineaiassist-preview-streaming::after {
            animation: none;
        }
    }
`;
