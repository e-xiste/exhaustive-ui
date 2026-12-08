export const style = /*css*/ `
    .p-diffviewer {
        display: flex;
        flex-direction: column;
        min-width: 0;
        background: dt('diffviewer.background');
        color: dt('diffviewer.color');
        border: 1px solid dt('diffviewer.border.color');
        border-radius: dt('diffviewer.border.radius');
        overflow: hidden;
    }

    .p-diffviewer-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('diffviewer.header.gap');
        padding: dt('diffviewer.header.padding');
        background: dt('diffviewer.header.background');
        border-block-end: 1px solid dt('diffviewer.header.border.color');
        font-size: dt('diffviewer.header.font.size');
    }

    .p-diffviewer-titles {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .p-diffviewer-title {
        font-weight: dt('diffviewer.header.title.font.weight');
    }

    .p-diffviewer-stats {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-variant-numeric: tabular-nums;
    }

    .p-diffviewer-stats-added {
        color: dt('diffviewer.added.marker.color');
        font-weight: 600;
    }

    .p-diffviewer-stats-removed {
        color: dt('diffviewer.removed.marker.color');
        font-weight: 600;
    }

    .p-diffviewer-change-count {
        color: dt('diffviewer.header.muted.color');
    }

    .p-diffviewer-actions {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        margin-inline-start: auto;
    }

    .p-diffviewer-header-button,
    .p-diffviewer-gap-button,
    .p-diffviewer-hunk-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.25rem;
        margin: 0;
        font: inherit;
        cursor: pointer;
        user-select: none;
        transition:
            background dt('diffviewer.transition.duration'),
            color dt('diffviewer.transition.duration'),
            border-color dt('diffviewer.transition.duration');
    }

    .p-diffviewer-header-button {
        min-height: dt('diffviewer.button.size');
        min-width: dt('diffviewer.button.size');
        padding: dt('diffviewer.button.padding');
        color: dt('diffviewer.button.color');
        background: transparent;
        border: 1px solid dt('diffviewer.button.border.color');
        border-radius: dt('diffviewer.button.border.radius');
    }

    .p-diffviewer-icon-button {
        padding: 0;
    }

    .p-diffviewer-icon-button svg {
        width: 1rem;
        height: 1rem;
    }

    .p-diffviewer-header-button:not(:disabled):hover,
    .p-diffviewer-gap-button:hover {
        background: dt('diffviewer.button.hover.background');
        color: dt('diffviewer.button.hover.color');
    }

    .p-diffviewer-header-button:disabled {
        opacity: 0.6;
        cursor: default;
    }

    .p-diffviewer-header-button:focus-visible,
    .p-diffviewer-gap-button:focus-visible,
    .p-diffviewer-hunk-button:focus-visible,
    .p-diffviewer-viewport:focus-visible,
    .p-diffviewer-row:focus-visible,
    .p-diffviewer-hunk-header:focus-visible {
        outline: dt('diffviewer.focus.ring.width') dt('diffviewer.focus.ring.style') dt('diffviewer.focus.ring.color');
        outline-offset: dt('diffviewer.focus.ring.offset');
        box-shadow: dt('diffviewer.focus.ring.shadow');
    }

    .p-diffviewer-row:focus-visible,
    .p-diffviewer-hunk-header:focus-visible,
    .p-diffviewer-viewport:focus-visible {
        outline-offset: calc(-1 * dt('diffviewer.focus.ring.width'));
    }

    .p-diffviewer-viewport {
        overflow: auto;
        min-height: 0;
        overscroll-behavior: contain;
    }

    .p-diffviewer-empty {
        padding: dt('diffviewer.gap.padding');
        color: dt('diffviewer.header.muted.color');
        border-block-end: 1px solid dt('diffviewer.border.color');
    }

    .p-diffviewer-table {
        width: 100%;
        border-collapse: collapse;
        border-spacing: 0;
        table-layout: auto;
        font-family: dt('diffviewer.code.font.family');
        font-size: dt('diffviewer.code.font.size');
        line-height: dt('diffviewer.code.line.height');
    }

    .p-diffviewer-wrap .p-diffviewer-table {
        table-layout: fixed;
    }

    .p-diffviewer-number-column {
        width: dt('diffviewer.line.number.width');
    }

    .p-diffviewer-marker-column {
        width: dt('diffviewer.marker.width');
    }

    .p-diffviewer-split .p-diffviewer-code {
        width: 50%;
    }

    .p-diffviewer-column-header {
        position: sticky;
        inset-block-start: 0;
        z-index: 1;
        padding: dt('diffviewer.column.header.padding');
        background: dt('diffviewer.column.header.background');
        color: dt('diffviewer.column.header.color');
        font-family: var(--p-font-family, inherit);
        font-weight: dt('diffviewer.column.header.font.weight');
        text-align: start;
        border-block-end: 1px solid dt('diffviewer.border.color');
        overflow-wrap: anywhere;
    }

    .p-diffviewer-column-header + .p-diffviewer-column-header {
        border-inline-start: 1px solid dt('diffviewer.border.color');
    }

    .p-diffviewer-row > td {
        padding-block: 0;
        vertical-align: top;
    }

    .p-diffviewer-line-number {
        padding-inline: dt('diffviewer.line.number.padding');
        color: dt('diffviewer.line.number.color');
        text-align: end;
        user-select: none;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
    }

    .p-diffviewer-marker {
        padding-inline: 0;
        text-align: center;
        user-select: none;
        font-weight: 700;
    }

    .p-diffviewer-marker-added {
        color: dt('diffviewer.added.marker.color');
    }

    .p-diffviewer-marker-removed {
        color: dt('diffviewer.removed.marker.color');
    }

    .p-diffviewer-code {
        padding-inline: 0 dt('diffviewer.code.padding');
        white-space: pre;
        tab-size: 4;
    }

    .p-diffviewer-wrap .p-diffviewer-code {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
    }

    .p-diffviewer-split .p-diffviewer-row > :is(.p-diffviewer-line-number, .p-diffviewer-empty-cell):not(:first-child),
    .p-diffviewer-split.p-diffviewer-no-line-numbers .p-diffviewer-row > .p-diffviewer-marker:not(:first-child) {
        border-inline-start: 1px solid dt('diffviewer.border.color');
    }

    .p-diffviewer-code-added,
    .p-diffviewer-marker-added {
        background: dt('diffviewer.added.background');
    }

    .p-diffviewer-line-number-added {
        background: dt('diffviewer.added.line.number.background');
        color: dt('diffviewer.added.line.number.color');
    }

    .p-diffviewer-code-removed,
    .p-diffviewer-marker-removed {
        background: dt('diffviewer.removed.background');
    }

    .p-diffviewer-line-number-removed {
        background: dt('diffviewer.removed.line.number.background');
        color: dt('diffviewer.removed.line.number.color');
    }

    .p-diffviewer-inline {
        border-radius: 2px;
    }

    .p-diffviewer-inline-added {
        background: dt('diffviewer.added.inline.background');
        text-decoration: underline;
        text-decoration-color: dt('diffviewer.added.marker.color');
        text-underline-offset: 0.2em;
    }

    .p-diffviewer-inline-removed {
        background: dt('diffviewer.removed.inline.background');
        text-decoration: line-through;
        text-decoration-color: dt('diffviewer.removed.marker.color');
    }

    .p-diffviewer-empty-cell {
        padding: 0;
        background: dt('diffviewer.empty.cell.background');
    }

    .p-diffviewer-row-current > td:first-child {
        box-shadow: inset 3px 0 0 dt('diffviewer.current.border.color');
    }

    .p-diffviewer-gap > td {
        padding: 0;
        background: dt('diffviewer.gap.background');
        border-block: 1px solid dt('diffviewer.border.color');
    }

    .p-diffviewer-gap-content {
        position: sticky;
        inset-inline-start: 0;
        display: flex;
        align-items: center;
        gap: 0.25rem;
        width: max-content;
        max-width: 100%;
        padding: dt('diffviewer.gap.padding');
        font-family: var(--p-font-family, inherit);
        font-size: dt('diffviewer.gap.font.size');
    }

    .p-diffviewer-gap-button {
        min-height: dt('diffviewer.gap.button.size');
        min-width: dt('diffviewer.gap.button.size');
        padding: dt('diffviewer.gap.button.padding');
        color: dt('diffviewer.gap.color');
        background: transparent;
        border: 0;
        border-radius: dt('diffviewer.button.border.radius');
    }

    .p-diffviewer-gap-button.p-diffviewer-icon-button {
        padding: 0;
    }

    .p-diffviewer-hunk-header > td {
        padding: 0;
        background: dt('diffviewer.hunk.header.background');
        border-block: 1px solid dt('diffviewer.border.color');
    }

    .p-diffviewer-hunk-header.p-diffviewer-hunk-current > td {
        box-shadow: inset 3px 0 0 dt('diffviewer.current.border.color');
    }

    .p-diffviewer-hunk-content {
        position: sticky;
        inset-inline-start: 0;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('diffviewer.hunk.header.gap');
        width: max-content;
        max-width: 100%;
        padding: dt('diffviewer.hunk.header.padding');
        font-family: var(--p-font-family, inherit);
        font-size: dt('diffviewer.hunk.header.font.size');
        color: dt('diffviewer.hunk.header.color');
    }

    .p-diffviewer-hunk-title {
        font-weight: 600;
    }

    .p-diffviewer-hunk-range {
        font-family: dt('diffviewer.code.font.family');
        color: dt('diffviewer.header.muted.color');
    }

    .p-diffviewer-hunk-status {
        font-weight: 600;
    }

    .p-diffviewer-hunk-status-accepted {
        color: dt('diffviewer.added.marker.color');
    }

    .p-diffviewer-hunk-status-rejected {
        color: dt('diffviewer.removed.marker.color');
    }

    .p-diffviewer-hunk-status-pending {
        color: dt('diffviewer.header.muted.color');
    }

    .p-diffviewer-hunk-button {
        min-height: dt('diffviewer.button.size');
        padding: dt('diffviewer.button.padding');
        color: dt('diffviewer.button.color');
        background: dt('diffviewer.background');
        border: 1px solid dt('diffviewer.button.border.color');
        border-radius: dt('diffviewer.button.border.radius');
    }

    .p-diffviewer-hunk-button:hover {
        background: dt('diffviewer.button.hover.background');
        color: dt('diffviewer.button.hover.color');
    }

    .p-diffviewer-hunk-button-active.p-diffviewer-hunk-button-accept {
        background: dt('diffviewer.added.marker.color');
        border-color: dt('diffviewer.added.marker.color');
        color: dt('diffviewer.button.active.color');
    }

    .p-diffviewer-hunk-button-active.p-diffviewer-hunk-button-reject {
        background: dt('diffviewer.removed.marker.color');
        border-color: dt('diffviewer.removed.marker.color');
        color: dt('diffviewer.button.active.color');
    }

    .p-diffviewer-code :is(.hljs-keyword, .hljs-doctag, .hljs-template-tag, .hljs-selector-tag, .hljs-meta .hljs-keyword) {
        color: dt('diffviewer.highlight.keyword');
    }

    .p-diffviewer-code :is(.hljs-string, .hljs-regexp, .hljs-char, .hljs-meta .hljs-string) {
        color: dt('diffviewer.highlight.string');
    }

    .p-diffviewer-code :is(.hljs-number, .hljs-literal, .hljs-symbol, .hljs-bullet) {
        color: dt('diffviewer.highlight.number');
    }

    .p-diffviewer-code :is(.hljs-comment, .hljs-quote) {
        color: dt('diffviewer.highlight.comment');
        font-style: italic;
    }

    .p-diffviewer-code :is(.hljs-title, .hljs-section) {
        color: dt('diffviewer.highlight.title');
    }

    .p-diffviewer-code :is(.hljs-type, .hljs-built_in, .hljs-title.class_, .hljs-title.class_.inherited__) {
        color: dt('diffviewer.highlight.type');
    }

    .p-diffviewer-code :is(.hljs-attr, .hljs-attribute, .hljs-property, .hljs-selector-attr, .hljs-selector-class, .hljs-selector-id, .hljs-selector-pseudo) {
        color: dt('diffviewer.highlight.attribute');
    }

    .p-diffviewer-code :is(.hljs-variable, .hljs-template-variable, .hljs-params, .hljs-subst) {
        color: dt('diffviewer.highlight.variable');
    }

    .p-diffviewer-code :is(.hljs-tag, .hljs-name) {
        color: dt('diffviewer.highlight.tag');
    }

    .p-diffviewer-code :is(.hljs-meta, .hljs-punctuation, .hljs-operator) {
        color: dt('diffviewer.highlight.meta');
    }

    .p-diffviewer-code .hljs-emphasis {
        font-style: italic;
    }

    .p-diffviewer-code .hljs-strong {
        font-weight: bold;
    }

    @media (forced-colors: active) {
        .p-diffviewer-inline-added,
        .p-diffviewer-inline-removed {
            outline: 1px solid CanvasText;
        }

        .p-diffviewer-row-current > td:first-child,
        .p-diffviewer-hunk-header.p-diffviewer-hunk-current > td {
            border-inline-start: 3px solid Highlight;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-diffviewer-header-button,
        .p-diffviewer-gap-button,
        .p-diffviewer-hunk-button {
            transition: none;
        }
    }
`;
