export const style = /*css*/ `
    .p-jsonviewer {
        display: flex;
        flex-direction: column;
        min-width: 0;
        background: dt('jsonviewer.background');
        color: dt('jsonviewer.color');
        border: 1px solid dt('jsonviewer.border.color');
        border-radius: dt('jsonviewer.border.radius');
    }

    .p-jsonviewer-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('jsonviewer.toolbar.gap');
        padding: dt('jsonviewer.toolbar.padding');
        border-block-end: 1px solid dt('jsonviewer.toolbar.border.color');
    }

    .p-jsonviewer-toolbar-end {
        display: inline-flex;
        flex-wrap: wrap;
        gap: dt('jsonviewer.toolbar.gap');
        margin-inline-start: auto;
    }

    .p-jsonviewer-filter {
        position: relative;
        display: inline-flex;
        align-items: center;
        flex: 0 1 dt('jsonviewer.filter.input.width');
        min-width: 8rem;
    }

    .p-jsonviewer-filter-icon {
        position: absolute;
        inset-inline-start: 0.625rem;
        width: 1rem;
        height: 1rem;
        color: dt('jsonviewer.filter.input.icon.color');
        pointer-events: none;
    }

    .p-jsonviewer-filter-input {
        width: 100%;
        font: inherit;
        font-size: 0.875rem;
        background: dt('jsonviewer.filter.input.background');
        color: dt('jsonviewer.filter.input.color');
        border: 1px solid dt('jsonviewer.filter.input.border.color');
        border-radius: dt('jsonviewer.filter.input.border.radius');
        padding: dt('jsonviewer.filter.input.padding');
        padding-inline-start: 2rem;
        outline-color: transparent;
        transition:
            border-color 0.2s,
            box-shadow 0.2s;
    }

    .p-jsonviewer-filter-input::placeholder {
        color: dt('jsonviewer.filter.input.placeholder.color');
    }

    .p-jsonviewer-filter-input:hover {
        border-color: dt('jsonviewer.filter.input.hover.border.color');
    }

    .p-jsonviewer-filter-input:focus-visible {
        border-color: dt('jsonviewer.filter.input.focus.border.color');
        box-shadow: dt('jsonviewer.filter.input.focus.ring.shadow');
        outline: dt('jsonviewer.filter.input.focus.ring.width') dt('jsonviewer.filter.input.focus.ring.style') dt('jsonviewer.filter.input.focus.ring.color');
        outline-offset: dt('jsonviewer.filter.input.focus.ring.offset');
    }

    .p-jsonviewer-match-count {
        color: dt('jsonviewer.match.count.color');
        font-size: 0.875rem;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
    }

    .p-jsonviewer-toolbar-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.375rem;
        font: inherit;
        font-size: 0.875rem;
        background: transparent;
        color: dt('jsonviewer.toolbar.button.color');
        border: 0 none;
        border-radius: dt('jsonviewer.toolbar.button.border.radius');
        padding: dt('jsonviewer.toolbar.button.padding');
        cursor: pointer;
        transition:
            background 0.15s,
            color 0.15s;
    }

    .p-jsonviewer-toolbar-button-icon-only {
        padding: 0.375rem;
    }

    .p-jsonviewer-toolbar-button:not(:disabled):hover {
        background: dt('jsonviewer.toolbar.button.hover.background');
        color: dt('jsonviewer.toolbar.button.hover.color');
    }

    .p-jsonviewer-toolbar-button:disabled {
        opacity: 0.6;
        cursor: default;
    }

    .p-jsonviewer-toolbar-button:focus-visible {
        box-shadow: dt('jsonviewer.toolbar.button.focus.ring.shadow');
        outline: dt('jsonviewer.toolbar.button.focus.ring.width') dt('jsonviewer.toolbar.button.focus.ring.style') dt('jsonviewer.toolbar.button.focus.ring.color');
        outline-offset: dt('jsonviewer.toolbar.button.focus.ring.offset');
    }

    .p-jsonviewer-toolbar-icon {
        width: dt('jsonviewer.toolbar.button.icon.size');
        height: dt('jsonviewer.toolbar.button.icon.size');
    }

    .p-jsonviewer-tree {
        display: flex;
        flex-direction: column;
        padding: dt('jsonviewer.tree.padding');
        font-family: dt('jsonviewer.font.family');
        font-size: dt('jsonviewer.font.size');
        line-height: dt('jsonviewer.line.height');
        overflow: auto;
    }

    .p-jsonviewer-node {
        display: flex;
        align-items: flex-start;
        gap: dt('jsonviewer.node.gap');
        padding: dt('jsonviewer.node.padding');
        padding-inline-start: calc(var(--p-jsonviewer-node-level, 0) * dt('jsonviewer.node.indent') + 0.25rem);
        border-radius: dt('jsonviewer.node.border.radius');
        cursor: default;
        outline-color: transparent;
    }

    .p-jsonviewer-node:not(.p-jsonviewer-node-leaf) {
        cursor: pointer;
    }

    .p-jsonviewer-node:hover {
        background: dt('jsonviewer.node.hover.background');
    }

    .p-jsonviewer-node-current-match,
    .p-jsonviewer-node-current-match:hover {
        background: dt('jsonviewer.node.current.match.background');
    }

    .p-jsonviewer-node:focus-visible {
        box-shadow: dt('jsonviewer.node.focus.ring.shadow');
        outline: dt('jsonviewer.node.focus.ring.width') dt('jsonviewer.node.focus.ring.style') dt('jsonviewer.node.focus.ring.color');
        outline-offset: dt('jsonviewer.node.focus.ring.offset');
    }

    .p-jsonviewer-toggler {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: dt('jsonviewer.toggler.size');
        height: calc(dt('jsonviewer.line.height') * 1em);
        color: dt('jsonviewer.toggler.color');
    }

    .p-jsonviewer-toggler-icon {
        width: dt('jsonviewer.toggler.size');
        height: dt('jsonviewer.toggler.size');
        transition: transform 0.15s;
    }

    .p-jsonviewer-toggler-icon:dir(rtl) {
        transform: scaleX(-1);
    }

    .p-jsonviewer-toggler-expanded .p-jsonviewer-toggler-icon {
        transform: rotate(90deg);
    }

    .p-jsonviewer-node-content {
        flex: 0 1 auto;
        min-width: 0;
        overflow-wrap: anywhere;
        white-space: pre-wrap;
    }

    .p-jsonviewer-key {
        color: dt('jsonviewer.key.color');
        font-weight: dt('jsonviewer.key.font.weight');
    }

    .p-jsonviewer-value-string {
        color: dt('jsonviewer.value.string.color');
    }

    .p-jsonviewer-value-number {
        color: dt('jsonviewer.value.number.color');
    }

    .p-jsonviewer-value-boolean {
        color: dt('jsonviewer.value.boolean.color');
    }

    .p-jsonviewer-value-null,
    .p-jsonviewer-value-undefined {
        color: dt('jsonviewer.value.null.color');
        font-style: italic;
    }

    .p-jsonviewer-value-bigint,
    .p-jsonviewer-value-date,
    .p-jsonviewer-value-function {
        color: dt('jsonviewer.value.other.color');
    }

    .p-jsonviewer-value-circular,
    .p-jsonviewer-summary,
    .p-jsonviewer-range {
        color: dt('jsonviewer.summary.color');
    }

    .p-jsonviewer-highlight {
        background: dt('jsonviewer.highlight.background');
        color: dt('jsonviewer.highlight.color');
        border-radius: dt('jsonviewer.highlight.border.radius');
    }

    .p-jsonviewer-node-current-match .p-jsonviewer-highlight {
        background: dt('jsonviewer.highlight.current.background');
        color: dt('jsonviewer.highlight.current.color');
    }

    .p-jsonviewer-more-button {
        flex-shrink: 0;
        font: inherit;
        font-size: 0.8em;
        background: transparent;
        color: dt('jsonviewer.more.button.color');
        border: 0 none;
        border-radius: dt('jsonviewer.more.button.border.radius');
        padding: dt('jsonviewer.more.button.padding');
        text-decoration: underline;
        cursor: pointer;
    }

    .p-jsonviewer-more-button:hover {
        color: dt('jsonviewer.more.button.hover.color');
    }

    .p-jsonviewer-actions {
        display: inline-flex;
        flex-shrink: 0;
        gap: 0.125rem;
        margin-inline-start: auto;
        margin-block: calc((dt('jsonviewer.copy.button.size') - dt('jsonviewer.line.height') * 1em) / -2);
        opacity: 0;
        transition: opacity 0.15s;
    }

    .p-jsonviewer-node:hover > .p-jsonviewer-actions,
    .p-jsonviewer-node:focus > .p-jsonviewer-actions,
    .p-jsonviewer-node:focus-within > .p-jsonviewer-actions,
    .p-jsonviewer-actions:has(.p-jsonviewer-copy-button-copied) {
        opacity: 1;
    }

    @media (hover: none) {
        .p-jsonviewer-actions {
            opacity: 1;
        }
    }

    .p-jsonviewer-copy-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: dt('jsonviewer.copy.button.size');
        height: dt('jsonviewer.copy.button.size');
        padding: 0;
        background: transparent;
        color: dt('jsonviewer.copy.button.color');
        border: 0 none;
        border-radius: dt('jsonviewer.copy.button.border.radius');
        cursor: pointer;
    }

    .p-jsonviewer-copy-button:hover {
        background: dt('jsonviewer.copy.button.hover.background');
        color: dt('jsonviewer.copy.button.hover.color');
    }

    .p-jsonviewer-copy-button-copied,
    .p-jsonviewer-copy-button-copied:hover {
        color: dt('jsonviewer.copy.button.copied.color');
    }

    .p-jsonviewer-copy-icon {
        width: dt('jsonviewer.copy.button.icon.size');
        height: dt('jsonviewer.copy.button.icon.size');
    }

    .p-jsonviewer-error {
        display: flex;
        flex-direction: column;
        gap: dt('jsonviewer.error.gap');
        margin: dt('jsonviewer.tree.padding');
        padding: dt('jsonviewer.error.padding');
        background: dt('jsonviewer.error.background');
        color: dt('jsonviewer.error.color');
        border: 1px solid dt('jsonviewer.error.border.color');
        border-radius: dt('jsonviewer.error.border.radius');
        font-size: 0.875rem;
    }

    .p-jsonviewer-error-title {
        font-weight: 600;
    }

    .p-jsonviewer-error-excerpt {
        margin: 0;
        font-family: dt('jsonviewer.font.family');
        white-space: pre;
        overflow-x: auto;
    }

    .p-jsonviewer-error-excerpt:focus-visible {
        outline: dt('jsonviewer.node.focus.ring.width') dt('jsonviewer.node.focus.ring.style') dt('jsonviewer.node.focus.ring.color');
        outline-offset: 2px;
    }

    .p-jsonviewer-error-mark {
        background: dt('jsonviewer.error.mark.background');
        color: inherit;
        border-radius: 2px;
        text-decoration: underline wavy;
    }

    .p-jsonviewer-empty-message {
        padding: dt('jsonviewer.empty.message.padding');
        color: dt('jsonviewer.empty.message.color');
    }

    @media (prefers-reduced-motion: reduce) {
        .p-jsonviewer-toggler-icon,
        .p-jsonviewer-actions,
        .p-jsonviewer-toolbar-button,
        .p-jsonviewer-filter-input {
            transition: none;
        }
    }
`;
