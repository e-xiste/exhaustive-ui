export const style = /*css*/ `
    .p-pdfviewer {
        display: flex;
        flex-direction: column;
        position: relative;
        min-width: 0;
        height: dt('pdfviewer.height');
        overflow: hidden;
        background: dt('pdfviewer.background');
        color: dt('pdfviewer.color');
        border: 1px solid dt('pdfviewer.border.color');
        border-radius: dt('pdfviewer.border.radius');
    }

    .p-pdfviewer:fullscreen {
        height: 100%;
        border: 0 none;
        border-radius: 0;
    }

    .p-pdfviewer-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('pdfviewer.toolbar.gap');
        padding: dt('pdfviewer.toolbar.padding');
        background: dt('pdfviewer.toolbar.background');
        border-block-end: 1px solid dt('pdfviewer.toolbar.border.color');
    }

    .p-pdfviewer-toolbar-group {
        display: inline-flex;
        align-items: center;
        gap: dt('pdfviewer.toolbar.group.gap');
    }

    .p-pdfviewer-toolbar-group-end {
        margin-inline-start: auto;
    }

    .p-pdfviewer-toolbar-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: dt('pdfviewer.toolbar.button.size');
        height: dt('pdfviewer.toolbar.button.size');
        padding: 0;
        margin: 0;
        border: 0 none;
        border-radius: dt('pdfviewer.toolbar.button.border.radius');
        background: transparent;
        color: dt('pdfviewer.toolbar.button.color');
        font: inherit;
        cursor: pointer;
        outline-color: transparent;
        transition:
            background dt('pdfviewer.transition.duration'),
            color dt('pdfviewer.transition.duration'),
            outline-color dt('pdfviewer.transition.duration');
    }

    .p-pdfviewer-toolbar-button:not([aria-disabled='true']):hover {
        background: dt('pdfviewer.toolbar.button.hover.background');
        color: dt('pdfviewer.toolbar.button.hover.color');
    }

    .p-pdfviewer-toolbar-button[aria-pressed='true'],
    .p-pdfviewer-toolbar-button[aria-expanded='true'] {
        background: dt('pdfviewer.toolbar.button.pressed.background');
        color: dt('pdfviewer.toolbar.button.pressed.color');
    }

    .p-pdfviewer-toolbar-button[aria-disabled='true'] {
        opacity: dt('pdfviewer.toolbar.button.disabled.opacity');
        cursor: default;
    }

    .p-pdfviewer-toolbar-button:focus-visible {
        outline: dt('pdfviewer.toolbar.button.focus.ring.width') dt('pdfviewer.toolbar.button.focus.ring.style') dt('pdfviewer.toolbar.button.focus.ring.color');
        outline-offset: dt('pdfviewer.toolbar.button.focus.ring.offset');
        box-shadow: dt('pdfviewer.toolbar.button.focus.ring.shadow');
    }

    .p-pdfviewer-toolbar-icon {
        width: dt('pdfviewer.toolbar.button.icon.size');
        height: dt('pdfviewer.toolbar.button.icon.size');
        flex-shrink: 0;
    }

    [dir='rtl'] .p-pdfviewer-icon-flip {
        transform: scaleX(-1);
    }

    .p-pdfviewer-page-input,
    .p-pdfviewer-zoom-select,
    .p-pdfviewer-search-input,
    .p-pdfviewer-password-input {
        font: inherit;
        font-size: dt('pdfviewer.field.font.size');
        background: dt('pdfviewer.field.background');
        color: dt('pdfviewer.field.color');
        border: 1px solid dt('pdfviewer.field.border.color');
        border-radius: dt('pdfviewer.field.border.radius');
        padding: dt('pdfviewer.field.padding');
        outline-color: transparent;
        transition:
            border-color dt('pdfviewer.transition.duration'),
            box-shadow dt('pdfviewer.transition.duration'),
            outline-color dt('pdfviewer.transition.duration');
    }

    .p-pdfviewer-page-input::placeholder,
    .p-pdfviewer-search-input::placeholder,
    .p-pdfviewer-password-input::placeholder {
        color: dt('pdfviewer.field.placeholder.color');
    }

    .p-pdfviewer-page-input:enabled:hover,
    .p-pdfviewer-zoom-select:enabled:hover,
    .p-pdfviewer-search-input:hover,
    .p-pdfviewer-password-input:hover {
        border-color: dt('pdfviewer.field.hover.border.color');
    }

    .p-pdfviewer-page-input:focus-visible,
    .p-pdfviewer-zoom-select:focus-visible,
    .p-pdfviewer-search-input:focus-visible,
    .p-pdfviewer-password-input:focus-visible {
        border-color: dt('pdfviewer.field.focus.border.color');
        outline: dt('pdfviewer.field.focus.ring.width') dt('pdfviewer.field.focus.ring.style') dt('pdfviewer.field.focus.ring.color');
        outline-offset: dt('pdfviewer.field.focus.ring.offset');
        box-shadow: dt('pdfviewer.field.focus.ring.shadow');
    }

    .p-pdfviewer-page-input:disabled,
    .p-pdfviewer-zoom-select:disabled {
        opacity: dt('pdfviewer.toolbar.button.disabled.opacity');
    }

    .p-pdfviewer-page-input {
        width: auto;
        min-width: 2.5rem;
        text-align: center;
        font-variant-numeric: tabular-nums;
    }

    .p-pdfviewer-zoom-select {
        cursor: pointer;
        max-width: 9rem;
    }

    .p-pdfviewer-page-count,
    .p-pdfviewer-match-count {
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
    }

    .p-pdfviewer-page-count {
        color: dt('pdfviewer.page.count.color');
        font-size: dt('pdfviewer.page.count.font.size');
        padding-inline: 0.25rem;
    }

    .p-pdfviewer-match-count {
        color: dt('pdfviewer.match.count.color');
        font-size: dt('pdfviewer.match.count.font.size');
        padding-inline: 0.25rem;
    }

    .p-pdfviewer-search {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('pdfviewer.search.gap');
        padding: dt('pdfviewer.search.padding');
        background: dt('pdfviewer.search.background');
        border-block-end: 1px solid dt('pdfviewer.search.border.color');
    }

    .p-pdfviewer-search-input {
        flex: 0 1 dt('pdfviewer.search.input.width');
        min-width: 8rem;
    }

    .p-pdfviewer-progress {
        position: relative;
        height: dt('pdfviewer.progress.height');
        margin-block-end: calc(-1 * dt('pdfviewer.progress.height'));
        background: dt('pdfviewer.progress.background');
        overflow: hidden;
        z-index: 1;
    }

    .p-pdfviewer-progress-value {
        height: 100%;
        width: var(--p-pdfviewer-progress, 0%);
        background: dt('pdfviewer.progress.value.background');
        transition: width dt('pdfviewer.transition.duration');
    }

    .p-pdfviewer-progress-indeterminate {
        width: 30%;
        animation: p-pdfviewer-progress 1.4s ease-in-out infinite;
    }

    @keyframes p-pdfviewer-progress {
        from {
            transform: translateX(-100%);
        }
        to {
            transform: translateX(340%);
        }
    }

    .p-pdfviewer-document {
        position: relative;
        flex: 1 1 auto;
        min-height: 0;
        overflow: auto;
        display: flex;
        flex-direction: column;
        align-items: safe center;
        gap: dt('pdfviewer.document.gap');
        padding: dt('pdfviewer.document.padding');
        background: dt('pdfviewer.document.background');
        outline-color: transparent;
        overscroll-behavior: contain;
    }

    .p-pdfviewer-document:focus-visible {
        outline: dt('pdfviewer.toolbar.button.focus.ring.width') dt('pdfviewer.toolbar.button.focus.ring.style') dt('pdfviewer.toolbar.button.focus.ring.color');
        outline-offset: -2px;
    }

    .p-pdfviewer-page {
        flex-shrink: 0;
        position: relative;
        background: dt('pdfviewer.page.background');
        box-shadow: dt('pdfviewer.page.shadow');
        overflow: hidden;
    }

    .p-pdfviewer-page-skeleton {
        width: min(100%, 36rem);
        aspect-ratio: 210 / 297;
    }

    .p-pdfviewer-placeholder {
        position: absolute;
        inset: 0;
        background:
            linear-gradient(90deg, transparent, dt('pdfviewer.placeholder.shine.background'), transparent) 0 0 / 50% 100% no-repeat,
            repeating-linear-gradient(to bottom, transparent 0 1.5rem, dt('pdfviewer.placeholder.background') 1.5rem 2.25rem) 12% 4rem / 76% calc(100% - 8rem) no-repeat;
        animation: p-pdfviewer-shine 1.6s ease-in-out infinite;
    }

    @keyframes p-pdfviewer-shine {
        from {
            background-position:
                -100% 0,
                12% 4rem;
        }
        to {
            background-position:
                200% 0,
                12% 4rem;
        }
    }

    .p-pdfviewer-text-layer .p-pdfviewer-highlight {
        background: dt('pdfviewer.highlight.background');
    }

    .p-pdfviewer-text-layer .p-pdfviewer-highlight-current {
        background: dt('pdfviewer.highlight.current.background');
        outline: 2px solid dt('pdfviewer.highlight.current.outline.color');
    }

    .p-pdfviewer-link {
        border-radius: dt('pdfviewer.link.border.radius');
        outline-color: transparent;
    }

    .p-pdfviewer-link:hover {
        background: dt('pdfviewer.link.hover.background');
    }

    .p-pdfviewer-link:focus-visible {
        outline: dt('pdfviewer.link.focus.ring.width') dt('pdfviewer.link.focus.ring.style') dt('pdfviewer.link.focus.ring.color');
        outline-offset: dt('pdfviewer.link.focus.ring.offset');
        box-shadow: dt('pdfviewer.link.focus.ring.shadow');
    }

    .p-pdfviewer-message {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: dt('pdfviewer.message.gap');
        margin: auto;
        padding: dt('pdfviewer.message.padding');
        max-width: dt('pdfviewer.message.max.width');
        color: dt('pdfviewer.message.color');
        text-align: center;
    }

    .p-pdfviewer-message-icon {
        width: dt('pdfviewer.message.icon.size');
        height: dt('pdfviewer.message.icon.size');
        color: dt('pdfviewer.message.icon.color');
    }

    .p-pdfviewer-message-error .p-pdfviewer-message-icon {
        color: dt('pdfviewer.message.error.color');
    }

    .p-pdfviewer-message-title {
        font-weight: dt('pdfviewer.message.title.font.weight');
    }

    .p-pdfviewer-message-text {
        margin: 0;
        color: dt('pdfviewer.message.muted.color');
    }

    .p-pdfviewer-message-text-error {
        color: dt('pdfviewer.message.error.color');
    }

    .p-pdfviewer-password-field {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
    }

    .p-pdfviewer-password-label {
        flex-basis: 100%;
        font-size: dt('pdfviewer.field.font.size');
        font-weight: dt('pdfviewer.message.title.font.weight');
    }

    .p-pdfviewer-password-input {
        flex: 1 1 10rem;
        min-width: 0;
    }

    .p-pdfviewer-password-button {
        font: inherit;
        font-size: dt('pdfviewer.field.font.size');
        font-weight: dt('pdfviewer.password.button.font.weight');
        padding: dt('pdfviewer.password.button.padding');
        border: 1px solid dt('pdfviewer.password.button.background');
        border-radius: dt('pdfviewer.password.button.border.radius');
        background: dt('pdfviewer.password.button.background');
        color: dt('pdfviewer.password.button.color');
        cursor: pointer;
        outline-color: transparent;
        transition:
            background dt('pdfviewer.transition.duration'),
            border-color dt('pdfviewer.transition.duration');
    }

    .p-pdfviewer-password-button:hover {
        background: dt('pdfviewer.password.button.hover.background');
        border-color: dt('pdfviewer.password.button.hover.background');
    }

    .p-pdfviewer-password-button:focus-visible {
        outline: dt('pdfviewer.password.button.focus.ring.width') dt('pdfviewer.password.button.focus.ring.style') dt('pdfviewer.password.button.focus.ring.color');
        outline-offset: dt('pdfviewer.password.button.focus.ring.offset');
        box-shadow: dt('pdfviewer.password.button.focus.ring.shadow');
    }

    @media (prefers-reduced-motion: reduce) {
        .p-pdfviewer-placeholder,
        .p-pdfviewer-progress-indeterminate {
            animation: none;
        }
        .p-pdfviewer-toolbar-button,
        .p-pdfviewer-progress-value,
        .p-pdfviewer-page-input,
        .p-pdfviewer-zoom-select,
        .p-pdfviewer-search-input,
        .p-pdfviewer-password-input,
        .p-pdfviewer-password-button {
            transition: none;
        }
    }
`;
