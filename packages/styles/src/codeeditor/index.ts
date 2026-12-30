export const style = /*css*/ `
    .p-codeeditor {
        display: flex;
        flex-direction: column;
        min-width: 0;
        color: dt('codeeditor.color');
        background: dt('codeeditor.background');
        border: 1px solid dt('codeeditor.border.color');
        border-radius: dt('codeeditor.border.radius');
        box-shadow: dt('codeeditor.shadow');
        outline-color: transparent;
        transition:
            background dt('codeeditor.transition.duration'),
            border-color dt('codeeditor.transition.duration'),
            outline-color dt('codeeditor.transition.duration'),
            box-shadow dt('codeeditor.transition.duration');
    }

    .p-codeeditor > :first-child {
        border-start-start-radius: calc(dt('codeeditor.border.radius') - 1px);
        border-start-end-radius: calc(dt('codeeditor.border.radius') - 1px);
    }

    .p-codeeditor > .p-codeeditor-status-bar,
    .p-codeeditor > .p-codeeditor-problems:nth-last-child(3) {
        border-end-start-radius: calc(dt('codeeditor.border.radius') - 1px);
        border-end-end-radius: calc(dt('codeeditor.border.radius') - 1px);
    }

    .p-codeeditor:not(.p-disabled):not(.p-codeeditor-focus):hover {
        border-color: dt('codeeditor.hover.border.color');
    }

    .p-codeeditor-focus {
        border-color: dt('codeeditor.focus.border.color');
        box-shadow: dt('codeeditor.focus.ring.shadow');
        outline: dt('codeeditor.focus.ring.width') dt('codeeditor.focus.ring.style') dt('codeeditor.focus.ring.color');
        outline-offset: dt('codeeditor.focus.ring.offset');
    }

    .p-codeeditor.p-invalid {
        border-color: dt('codeeditor.invalid.border.color');
    }

    .p-codeeditor-filled {
        background: dt('codeeditor.filled.background');
    }

    .p-codeeditor.p-disabled {
        opacity: 1;
        background: dt('codeeditor.disabled.background');
    }

    .p-codeeditor-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('codeeditor.toolbar.gap');
        padding: dt('codeeditor.toolbar.padding');
        background: dt('codeeditor.toolbar.background');
        border-block-end: 1px solid dt('codeeditor.border.color');
        font-size: dt('codeeditor.button.font.size');
    }

    .p-codeeditor-spacer {
        flex: 1 1 0;
    }

    .p-codeeditor-separator {
        width: 1px;
        height: 1.25rem;
        margin: 0 0.25rem;
        background: dt('codeeditor.border.color');
    }

    .p-codeeditor-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.375rem;
        min-width: dt('codeeditor.button.height');
        height: dt('codeeditor.button.height');
        margin: 0;
        padding: 0 dt('codeeditor.button.padding.x');
        color: dt('codeeditor.button.color');
        background: transparent;
        border: 1px solid transparent;
        border-radius: dt('codeeditor.button.border.radius');
        font-family: inherit;
        font-size: dt('codeeditor.button.font.size');
        font-weight: 400;
        line-height: 1;
        white-space: nowrap;
        cursor: pointer;
        user-select: none;
        outline-color: transparent;
        transition:
            background dt('codeeditor.transition.duration'),
            color dt('codeeditor.transition.duration');
    }

    .p-codeeditor-button:not(:disabled):hover {
        background: dt('codeeditor.button.hover.background');
    }

    .p-codeeditor-button.p-codeeditor-button-active,
    .p-codeeditor-button.p-codeeditor-button-active:not(:disabled):hover {
        background: dt('codeeditor.button.active.background');
        color: dt('codeeditor.button.active.color');
        font-weight: 500;
    }

    .p-codeeditor-button:disabled {
        color: dt('codeeditor.button.disabled.color');
        cursor: default;
    }

    .p-codeeditor-button:focus-visible,
    .p-codeeditor-select:focus-visible,
    .p-codeeditor-problem:focus-visible {
        outline: dt('codeeditor.button.focus.ring.width') dt('codeeditor.button.focus.ring.style') dt('codeeditor.button.focus.ring.color');
        outline-offset: dt('codeeditor.button.focus.ring.offset');
        box-shadow: dt('codeeditor.button.focus.ring.shadow');
    }

    .p-codeeditor-button-icon-only {
        padding: 0;
    }

    .p-codeeditor-button-small {
        height: 1.75rem;
        font-size: dt('codeeditor.status.bar.font.size');
    }

    .p-codeeditor-button-outlined {
        border-color: dt('codeeditor.border.color');
        background: dt('codeeditor.background');
    }

    .p-codeeditor-button-primary {
        color: dt('codeeditor.button.primary.color');
        background: dt('codeeditor.button.primary.background');
        font-weight: 500;
    }

    .p-codeeditor-button-primary:not(:disabled):hover {
        background: dt('codeeditor.button.primary.hover.background');
    }

    .p-codeeditor-button-primary:disabled {
        color: dt('codeeditor.button.disabled.color');
        background: dt('codeeditor.button.hover.background');
    }

    .p-codeeditor-button-icon {
        width: dt('codeeditor.button.icon.size');
        height: dt('codeeditor.button.icon.size');
        flex: none;
    }

    .p-codeeditor-select,
    .p-codeeditor-input {
        height: dt('codeeditor.button.height');
        min-width: 0;
        box-sizing: border-box;
        margin: 0;
        padding: 0 dt('codeeditor.button.padding.x');
        color: dt('codeeditor.input.color');
        background: dt('codeeditor.input.background');
        border: 1px solid dt('codeeditor.input.border.color');
        border-radius: dt('codeeditor.button.border.radius');
        font-family: inherit;
        font-size: dt('codeeditor.button.font.size');
        outline-color: transparent;
    }

    .p-codeeditor-select:disabled {
        color: dt('codeeditor.button.disabled.color');
        opacity: 1;
    }

    .p-codeeditor-input {
        flex: 0 1 17.5rem;
    }

    .p-codeeditor-input-grow {
        flex: 1 1 12rem;
    }

    .p-codeeditor-input::placeholder {
        color: dt('codeeditor.input.placeholder.color');
        opacity: 1;
    }

    .p-codeeditor-input:focus {
        border-color: dt('codeeditor.focus.border.color');
        outline: 1px solid dt('codeeditor.focus.border.color');
        outline-offset: -1px;
    }

    .p-codeeditor-input[aria-invalid='true'] {
        border-color: dt('codeeditor.invalid.border.color');
    }

    .p-codeeditor-bar {
        display: flex;
        flex-direction: column;
        gap: dt('codeeditor.toolbar.gap');
        margin: 0;
        padding: dt('codeeditor.toolbar.padding');
        background: dt('codeeditor.panel.background');
        border-block-end: 1px solid dt('codeeditor.border.color');
        font-size: dt('codeeditor.button.font.size');
    }

    .p-codeeditor-bar-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('codeeditor.toolbar.gap');
        min-height: dt('codeeditor.button.height');
    }

    .p-codeeditor-bar-row-fixed {
        flex-wrap: nowrap;
        align-items: flex-start;
    }

    .p-codeeditor-bar-group {
        display: flex;
        flex: 1 1 0;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('codeeditor.toolbar.gap');
        min-width: 0;
    }

    .p-codeeditor-bar-group > .p-codeeditor-input {
        flex: 1 1 8rem;
        max-width: 17.5rem;
    }

    .p-codeeditor-bar-row-fixed > .p-codeeditor-button {
        flex: none;
    }

    .p-codeeditor-match-count,
    .p-codeeditor-ai-prompt {
        color: dt('codeeditor.panel.muted.color');
        padding-inline: 0.25rem;
    }

    .p-codeeditor-ai-prompt {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .p-codeeditor-ai-title {
        font-weight: 500;
        padding-inline-start: 0.25rem;
    }

    .p-codeeditor-ai-error {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding-inline-start: 0.25rem;
    }

    .p-codeeditor-ai-preview {
        margin: 0;
        padding: 0.5rem 0.75rem;
        max-height: 10rem;
        overflow: hidden;
        color: dt('codeeditor.panel.muted.color');
        background: dt('codeeditor.background');
        border: 1px solid dt('codeeditor.border.color');
        border-radius: dt('codeeditor.button.border.radius');
        font-family: dt('codeeditor.code.font.family');
        font-size: dt('codeeditor.code.font.size');
        line-height: dt('codeeditor.code.line.height');
        text-align: start;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
    }

    .p-codeeditor-editor {
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        min-height: dt('codeeditor.code.min.height');
        overflow: hidden;
        font-size: dt('codeeditor.code.font.size');
        text-align: start;
    }

    .p-codeeditor-sm .p-codeeditor-editor {
        font-size: dt('codeeditor.code.sm.font.size');
    }

    .p-codeeditor-lg .p-codeeditor-editor {
        font-size: dt('codeeditor.code.lg.font.size');
    }

    .p-codeeditor-plain,
    .p-codeeditor-textarea {
        flex: 1 1 auto;
        min-height: 0;
        margin: 0;
        overflow: auto;
        font-family: dt('codeeditor.code.font.family');
        font-size: inherit;
        line-height: dt('codeeditor.code.line.height');
        font-variant-ligatures: none;
        tab-size: 2;
    }

    .p-codeeditor-plain {
        display: flex;
        align-items: flex-start;
        padding: dt('codeeditor.code.padding.y') 0;
        outline: 0 none;
        cursor: text;
    }

    .p-codeeditor-plain-gutter {
        flex: none;
        box-sizing: content-box;
        padding-inline-start: 1.5rem;
        color: dt('codeeditor.gutter.color');
        font-size: 0.923em;
        line-height: calc(dt('codeeditor.code.line.height') / 0.923);
        text-align: end;
        white-space: pre;
        user-select: none;
    }

    .p-codeeditor-plain-gutter-numbers {
        min-width: 3ch;
    }

    .p-codeeditor-plain-gutter-fold {
        padding-inline-end: 1.25rem;
    }

    .p-codeeditor-plain-code {
        flex: 1 0 auto;
        padding-inline-end: dt('codeeditor.code.padding.x');
        font: inherit;
        white-space: pre;
    }

    .p-codeeditor-plain-wrap {
        flex: 1 1 0;
        min-width: 0;
        white-space: break-spaces;
        overflow-wrap: anywhere;
    }

    .p-codeeditor-plain-placeholder {
        color: dt('codeeditor.code.placeholder.color');
    }

    .p-codeeditor-textarea {
        width: 100%;
        min-height: inherit;
        box-sizing: border-box;
        padding: dt('codeeditor.code.padding.y') dt('codeeditor.code.padding.x');
        color: inherit;
        background: transparent;
        border: 0 none;
        outline: 0 none;
        resize: vertical;
        white-space: pre;
    }

    .p-codeeditor-load-error {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        padding: 0.5rem 0.75rem;
        background: dt('codeeditor.panel.background');
        border-block-start: 1px solid dt('codeeditor.border.color');
        font-size: dt('codeeditor.button.font.size');
    }

    .p-codeeditor-load-error code {
        font-family: dt('codeeditor.code.font.family');
        overflow-wrap: anywhere;
        user-select: all;
    }

    .p-codeeditor-problems {
        flex: none;
        max-height: dt('codeeditor.problem.panel.max.height');
        overflow: auto;
        padding: 0.375rem;
        background: dt('codeeditor.panel.background');
        border-block-start: 1px solid dt('codeeditor.border.color');
    }

    .p-codeeditor-problem {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        width: 100%;
        min-height: 2rem;
        margin: 0;
        padding: 0.25rem 0.5rem;
        color: dt('codeeditor.color');
        background: transparent;
        border: 0 none;
        border-radius: dt('codeeditor.button.border.radius');
        font-family: inherit;
        font-size: dt('codeeditor.button.font.size');
        text-align: start;
        cursor: pointer;
        outline-color: transparent;
    }

    .p-codeeditor-problem:hover {
        background: dt('codeeditor.button.hover.background');
    }

    .p-codeeditor-problem-icon {
        flex: none;
        width: 0.875rem;
        height: 0.875rem;
    }

    .p-codeeditor-problem-error {
        color: dt('codeeditor.problem.error.color');
    }

    .p-codeeditor-problem-warning {
        color: dt('codeeditor.problem.warning.color');
    }

    .p-codeeditor-problem-info {
        color: dt('codeeditor.problem.info.color');
    }

    .p-codeeditor-problem-message {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .p-codeeditor-problem-line {
        flex: none;
        color: dt('codeeditor.panel.muted.color');
    }

    .p-codeeditor-status-bar {
        display: flex;
        flex: none;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('codeeditor.status.bar.gap');
        min-height: 2.25rem;
        padding: dt('codeeditor.status.bar.padding');
        color: dt('codeeditor.status.bar.color');
        border-block-start: 1px solid dt('codeeditor.border.color');
        font-size: dt('codeeditor.status.bar.font.size');
    }

    .p-codeeditor-position {
        font-variant-numeric: tabular-nums;
    }

    .p-codeeditor-problem-count {
        padding-inline: calc(dt('codeeditor.button.padding.x') + 1px);
    }

    .p-codeeditor.p-disabled .p-codeeditor-editor {
        cursor: default;
    }

    @media (prefers-reduced-motion: reduce) {
        .p-codeeditor,
        .p-codeeditor-button {
            transition: none;
        }
    }

    @media (forced-colors: active) {
        .p-codeeditor-focus {
            outline: 2px solid Highlight;
        }

        .p-codeeditor-button-active {
            border-color: Highlight;
        }
    }
`;
