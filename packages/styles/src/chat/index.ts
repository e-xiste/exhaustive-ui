export const style = /*css*/ `
    .p-chat {
        display: flex;
        flex-direction: column;
        min-height: 0;
        min-width: 0;
        background: dt('chat.background');
        color: dt('chat.color');
        border: 1px solid dt('chat.border.color');
        border-radius: dt('chat.border.radius');
        overflow: hidden;
    }

    .p-chat-header {
        flex: none;
        padding: dt('chat.header.padding');
        border-block-end: 1px solid dt('chat.header.border.color');
    }

    .p-chat-body {
        position: relative;
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-height: 0;
    }

    .p-chat-messages {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
    }

    .p-chat-messages:focus-visible {
        box-shadow: dt('chat.messages.focus.ring.shadow');
        outline: dt('chat.messages.focus.ring.width') dt('chat.messages.focus.ring.style') dt('chat.messages.focus.ring.color');
        outline-offset: dt('chat.messages.focus.ring.offset');
    }

    .p-chat-list {
        display: flex;
        flex-direction: column;
        gap: dt('chat.list.gap');
        padding: dt('chat.list.padding');
        margin-block-start: auto;
    }

    .p-chat-history-loader {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        color: dt('chat.meta.color');
        font-size: dt('chat.meta.font.size');
    }

    .p-chat-spinner {
        width: dt('chat.spinner.size');
        height: dt('chat.spinner.size');
        border: 2px solid currentColor;
        border-block-start-color: dt('chat.spinner.color');
        border-radius: 50%;
        opacity: 0.8;
        animation: p-chat-spin 0.8s linear infinite;
    }

    @keyframes p-chat-spin {
        to {
            transform: rotate(360deg);
        }
    }

    .p-chat-message {
        display: flex;
        align-items: flex-start;
        gap: dt('chat.message.gap');
        min-width: 0;
        outline: none;
    }

    .p-chat-message-user {
        align-self: flex-end;
        flex-direction: row-reverse;
        max-width: dt('chat.message.user.max.width');
    }

    .p-chat-message-system {
        align-self: center;
        text-align: center;
        color: dt('chat.system.color');
        font-size: dt('chat.system.font.size');
    }

    .p-chat-message:focus-visible .p-chat-bubble {
        box-shadow: dt('chat.action.focus.ring.shadow');
        outline: dt('chat.action.focus.ring.width') dt('chat.action.focus.ring.style') dt('chat.action.focus.ring.color');
        outline-offset: dt('chat.action.focus.ring.offset');
    }

    .p-chat-avatar {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: dt('chat.avatar.size');
        height: dt('chat.avatar.size');
        border-radius: dt('chat.avatar.border.radius');
        background: dt('chat.avatar.background');
        color: dt('chat.avatar.color');
        font-size: dt('chat.avatar.font.size');
        font-weight: 600;
        overflow: hidden;
    }

    .p-chat-avatar .p-chat-icon {
        width: dt('chat.avatar.icon.size');
        height: dt('chat.avatar.icon.size');
    }

    .p-chat-avatar-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .p-chat-message-main {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        flex: 1 1 auto;
        min-width: 0;
    }

    .p-chat-message-user .p-chat-message-main {
        align-items: flex-end;
    }

    .p-chat-message-system .p-chat-message-main {
        align-items: center;
    }

    .p-chat-bubble {
        display: flex;
        flex-direction: column;
        gap: dt('chat.bubble.gap');
        min-width: 0;
        max-width: 100%;
        border-radius: dt('chat.bubble.border.radius');
    }

    .p-chat-message-user .p-chat-bubble {
        padding: dt('chat.bubble.padding');
        background: dt('chat.bubble.user.background');
        color: dt('chat.bubble.user.color');
        border-end-end-radius: calc(dt('chat.bubble.border.radius') / 4);
    }

    .p-chat-message-user .p-chat-meta {
        justify-content: flex-end;
    }

    .p-chat-message-user .p-chat-actions {
        margin-inline-start: 0;
    }

    .p-chat-meta {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;
        gap: dt('chat.meta.gap');
        color: dt('chat.meta.color');
        font-size: dt('chat.meta.font.size');
    }

    .p-chat-message-user .p-chat-meta {
        color: inherit;
        opacity: 0.85;
    }

    .p-chat-author {
        color: dt('chat.meta.author.color');
        font-weight: dt('chat.meta.author.font.weight');
    }

    .p-chat-content {
        min-width: 0;
        overflow-wrap: break-word;
    }

    .p-chat-text {
        white-space: pre-wrap;
    }

    .p-chat-message-attachments,
    .p-chat-attachment-list,
    .p-chat-suggestions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.375rem;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .p-chat-message-attachment,
    .p-chat-attachment {
        display: inline-flex;
        align-items: center;
        gap: dt('chat.attachment.gap');
        max-width: 100%;
        padding: dt('chat.attachment.padding');
        background: dt('chat.attachment.background');
        color: dt('chat.attachment.color');
        border-radius: dt('chat.attachment.border.radius');
        font-size: dt('chat.attachment.font.size');
    }

    .p-chat-message-attachment {
        padding-inline-end: 0.625rem;
    }

    .p-chat-message-user .p-chat-message-attachment {
        background: dt('chat.background');
    }

    .p-chat-attachment-name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: inherit;
    }

    .p-chat-attachment-size {
        flex: none;
        color: dt('chat.attachment.size.color');
    }

    .p-chat-error {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: dt('chat.error.gap');
        padding: dt('chat.error.padding');
        background: dt('chat.error.background');
        color: dt('chat.error.color');
        border: 1px solid dt('chat.error.border.color');
        border-radius: dt('chat.error.border.radius');
        font-size: dt('chat.error.font.size');
    }

    .p-chat-error-text {
        flex: 1 1 auto;
    }

    .p-chat-icon {
        width: 1em;
        height: 1em;
        flex: none;
    }

    .p-chat-actions {
        display: flex;
        align-items: center;
        gap: 0.125rem;
        margin-inline-start: calc(-1 * dt('chat.action.size') / 4);
    }

    .p-chat-action,
    .p-chat-attach-button,
    .p-chat-attachment-remove-button,
    .p-chat-retry-button,
    .p-chat-jump-button,
    .p-chat-suggestion,
    .p-chat-send-button,
    .p-chat-edit-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin: 0;
        font: inherit;
        cursor: pointer;
        user-select: none;
        transition:
            background dt('chat.transition.duration'),
            color dt('chat.transition.duration'),
            border-color dt('chat.transition.duration'),
            box-shadow dt('chat.transition.duration');
    }

    .p-chat-action,
    .p-chat-attach-button,
    .p-chat-attachment-remove-button {
        width: dt('chat.action.size');
        height: dt('chat.action.size');
        padding: 0;
        background: transparent;
        border: 0 none;
        border-radius: dt('chat.action.border.radius');
        color: dt('chat.action.color');
    }

    .p-chat-attachment-remove-button {
        width: calc(dt('chat.action.size') * 0.75);
        height: calc(dt('chat.action.size') * 0.75);
    }

    .p-chat-action .p-chat-icon,
    .p-chat-attach-button .p-chat-icon,
    .p-chat-attachment-remove-button .p-chat-icon {
        width: dt('chat.action.icon.size');
        height: dt('chat.action.icon.size');
    }

    .p-chat-action:not(:disabled):hover,
    .p-chat-attach-button:not(:disabled):hover,
    .p-chat-attachment-remove-button:not(:disabled):hover {
        background: dt('chat.action.hover.background');
        color: dt('chat.action.hover.color');
    }

    .p-chat-action-pressed,
    .p-chat-action-copied {
        color: dt('chat.action.pressed.color');
    }

    .p-chat-action:disabled,
    .p-chat-attach-button:disabled,
    .p-chat-attachment-remove-button:disabled,
    .p-chat-suggestion:disabled {
        cursor: default;
        opacity: 0.6;
    }

    .p-chat-action:focus-visible,
    .p-chat-attach-button:focus-visible,
    .p-chat-attachment-remove-button:focus-visible,
    .p-chat-retry-button:focus-visible,
    .p-chat-edit-button:focus-visible {
        box-shadow: dt('chat.action.focus.ring.shadow');
        outline: dt('chat.action.focus.ring.width') dt('chat.action.focus.ring.style') dt('chat.action.focus.ring.color');
        outline-offset: dt('chat.action.focus.ring.offset');
    }

    .p-chat-retry-button {
        gap: 0.375rem;
        padding: 0.25rem 0.625rem;
        background: transparent;
        color: inherit;
        border: 1px solid currentColor;
        border-radius: dt('chat.action.border.radius');
        font-size: inherit;
    }

    .p-chat-retry-button:hover {
        background: color-mix(in srgb, currentColor, transparent 90%);
    }

    .p-chat-editor {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .p-chat-message-editing {
        align-self: stretch;
        max-width: none;
    }

    .p-chat-message-editing .p-chat-message-main,
    .p-chat-message-editing .p-chat-bubble {
        align-self: stretch;
        align-items: stretch;
    }

    .p-chat-edit-input {
        width: 100%;
        resize: vertical;
        padding: dt('chat.input.padding');
        background: dt('chat.composer.box.background');
        color: dt('chat.input.color');
        border: 1px solid dt('chat.composer.box.border.color');
        border-radius: dt('chat.action.border.radius');
        font: inherit;
        line-height: dt('chat.input.line.height');
        max-height: dt('chat.input.max.height');
    }

    .p-chat-edit-input:focus-visible {
        border-color: dt('chat.composer.box.focus.border.color');
        box-shadow: dt('chat.composer.box.focus.ring.shadow');
        outline: dt('chat.composer.box.focus.ring.width') dt('chat.composer.box.focus.ring.style') dt('chat.composer.box.focus.ring.color');
        outline-offset: dt('chat.composer.box.focus.ring.offset');
    }

    .p-chat-editor-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
    }

    .p-chat-edit-button {
        padding: dt('chat.edit.button.padding');
        border-radius: dt('chat.edit.button.border.radius');
        font-size: dt('chat.edit.button.font.size');
        background: transparent;
        color: dt('chat.edit.button.secondary.color');
        border: 1px solid dt('chat.edit.button.secondary.border.color');
    }

    .p-chat-edit-button:hover {
        background: dt('chat.edit.button.secondary.hover.background');
    }

    .p-chat-edit-button-primary {
        background: dt('chat.edit.button.background');
        color: dt('chat.edit.button.color');
        border-color: dt('chat.edit.button.background');
    }

    .p-chat-edit-button-primary:hover {
        background: dt('chat.edit.button.hover.background');
        border-color: dt('chat.edit.button.hover.background');
    }

    .p-chat-edit-button-primary[aria-disabled='true'] {
        cursor: default;
        opacity: 0.6;
    }

    .p-chat-jump-button {
        position: absolute;
        inset-block-end: 0.75rem;
        inset-inline-start: 50%;
        transform: translateX(-50%);
        gap: dt('chat.jump.button.gap');
        padding: dt('chat.jump.button.padding');
        background: dt('chat.jump.button.background');
        color: dt('chat.jump.button.color');
        border: 1px solid dt('chat.jump.button.border.color');
        border-radius: dt('chat.jump.button.border.radius');
        box-shadow: dt('chat.jump.button.shadow');
        font-size: dt('chat.jump.button.font.size');
        z-index: 1;
    }

    .p-chat:dir(rtl) .p-chat-jump-button {
        transform: translateX(50%);
    }

    .p-chat-jump-button:hover {
        background: dt('chat.jump.button.hover.background');
    }

    .p-chat-jump-button:focus-visible {
        box-shadow: dt('chat.jump.button.focus.ring.shadow');
        outline: dt('chat.jump.button.focus.ring.width') dt('chat.jump.button.focus.ring.style') dt('chat.jump.button.focus.ring.color');
        outline-offset: dt('chat.jump.button.focus.ring.offset');
    }

    .p-chat-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        flex: 1 1 auto;
        padding: dt('chat.empty.padding');
        text-align: center;
    }

    .p-chat-empty-title {
        margin: 0;
        color: dt('chat.empty.color');
        font-size: dt('chat.empty.font.size');
        font-weight: dt('chat.empty.font.weight');
    }

    .p-chat-empty + .p-chat-list {
        margin-block-start: 0;
        padding-block: 0;
    }

    .p-chat-composer {
        display: flex;
        flex-direction: column;
        gap: dt('chat.composer.gap');
        flex: none;
        padding: dt('chat.composer.padding');
    }

    .p-chat-suggestions {
        gap: dt('chat.suggestion.gap');
    }

    .p-chat-suggestion {
        padding: dt('chat.suggestion.padding');
        background: dt('chat.suggestion.background');
        color: dt('chat.suggestion.color');
        border: 1px solid dt('chat.suggestion.border.color');
        border-radius: dt('chat.suggestion.border.radius');
        font-size: dt('chat.suggestion.font.size');
        text-align: start;
    }

    .p-chat-suggestion:not(:disabled):hover {
        background: dt('chat.suggestion.hover.background');
    }

    .p-chat-suggestion:focus-visible {
        box-shadow: dt('chat.suggestion.focus.ring.shadow');
        outline: dt('chat.suggestion.focus.ring.width') dt('chat.suggestion.focus.ring.style') dt('chat.suggestion.focus.ring.color');
        outline-offset: dt('chat.suggestion.focus.ring.offset');
    }

    .p-chat-composer-box {
        display: flex;
        flex-direction: column;
        gap: dt('chat.composer.box.gap');
        padding: dt('chat.composer.box.padding');
        background: dt('chat.composer.box.background');
        border: 1px solid dt('chat.composer.box.border.color');
        border-radius: dt('chat.composer.box.border.radius');
        box-shadow: dt('chat.composer.box.shadow');
        transition:
            border-color dt('chat.transition.duration'),
            box-shadow dt('chat.transition.duration');
    }

    .p-chat-composer-box:hover {
        border-color: dt('chat.composer.box.hover.border.color');
    }

    .p-chat-composer-box:has(.p-chat-input:focus-visible) {
        border-color: dt('chat.composer.box.focus.border.color');
        box-shadow: dt('chat.composer.box.focus.ring.shadow');
        outline: dt('chat.composer.box.focus.ring.width') dt('chat.composer.box.focus.ring.style') dt('chat.composer.box.focus.ring.color');
        outline-offset: dt('chat.composer.box.focus.ring.offset');
    }

    .p-chat-disabled .p-chat-composer-box {
        background: dt('chat.composer.box.disabled.background');
    }

    .p-chat-attachment-list {
        padding: 0.25rem 0.25rem 0;
    }

    .p-chat-input {
        display: block;
        width: 100%;
        min-height: calc(dt('chat.input.line.height') * 1em);
        max-height: dt('chat.input.max.height');
        margin: 0;
        padding: dt('chat.input.padding');
        background: transparent;
        color: dt('chat.input.color');
        border: 0 none;
        outline: 0 none;
        resize: none;
        font: inherit;
        line-height: dt('chat.input.line.height');
        overflow-y: auto;
    }

    .p-chat-input::placeholder {
        color: dt('chat.input.placeholder.color');
    }

    .p-chat-input:disabled {
        color: dt('chat.input.disabled.color');
        cursor: default;
    }

    .p-chat-toolbar {
        display: flex;
        align-items: center;
        gap: 0.25rem;
    }

    .p-chat-spacer {
        flex: 1 1 auto;
    }

    .p-chat-counter {
        color: dt('chat.counter.color');
        font-size: dt('chat.counter.font.size');
        font-variant-numeric: tabular-nums;
        direction: ltr;
        unicode-bidi: isolate;
        margin-inline-end: 0.25rem;
    }

    .p-chat-send-button {
        flex: none;
        width: dt('chat.send.button.size');
        height: dt('chat.send.button.size');
        padding: 0;
        background: dt('chat.send.button.background');
        color: dt('chat.send.button.color');
        border: 0 none;
        border-radius: dt('chat.send.button.border.radius');
    }

    .p-chat-send-button .p-chat-icon {
        width: dt('chat.send.button.icon.size');
        height: dt('chat.send.button.icon.size');
    }

    .p-chat-stop-button .p-chat-icon {
        width: calc(dt('chat.send.button.icon.size') * 0.85);
        height: calc(dt('chat.send.button.icon.size') * 0.85);
    }

    .p-chat-send-button:not(:disabled):not([aria-disabled='true']):hover {
        background: dt('chat.send.button.hover.background');
    }

    .p-chat-send-button:disabled,
    .p-chat-send-button[aria-disabled='true'] {
        background: dt('chat.send.button.disabled.background');
        color: dt('chat.send.button.disabled.color');
        cursor: default;
    }

    .p-chat-send-button:focus-visible {
        box-shadow: dt('chat.send.button.focus.ring.shadow');
        outline: dt('chat.send.button.focus.ring.width') dt('chat.send.button.focus.ring.style') dt('chat.send.button.focus.ring.color');
        outline-offset: dt('chat.send.button.focus.ring.offset');
    }

    .p-chat-footer {
        flex: none;
        padding: dt('chat.footer.padding');
        color: dt('chat.footer.color');
        font-size: dt('chat.footer.font.size');
        text-align: center;
    }

    @media (prefers-reduced-motion: reduce) {
        .p-chat-spinner {
            animation-duration: 2.4s;
        }

        .p-chat-action,
        .p-chat-attach-button,
        .p-chat-attachment-remove-button,
        .p-chat-retry-button,
        .p-chat-jump-button,
        .p-chat-suggestion,
        .p-chat-send-button,
        .p-chat-edit-button,
        .p-chat-composer-box {
            transition: none;
        }
    }
`;
