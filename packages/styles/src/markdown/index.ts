export const style = /*css*/ `
    .p-markdown {
        display: flex;
        flex-direction: column;
        gap: dt('markdown.gap');
        min-width: 0;
        color: dt('markdown.color');
        line-height: dt('markdown.line.height');
        overflow-wrap: break-word;
    }

    .p-markdown :is(h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, pre, table, hr, figure) {
        margin: 0;
    }

    .p-markdown-heading {
        color: dt('markdown.heading.color');
        font-weight: dt('markdown.heading.font.weight');
        line-height: dt('markdown.heading.line.height');
        margin-block-start: dt('markdown.heading.margin.top');
        scroll-margin-block-start: 1rem;
    }

    .p-markdown > .p-markdown-block:first-child > .p-markdown-heading {
        margin-block-start: 0;
    }

    .p-markdown-h1 {
        font-size: dt('markdown.heading.h1.font.size');
    }

    .p-markdown-h2 {
        font-size: dt('markdown.heading.h2.font.size');
    }

    .p-markdown-h3 {
        font-size: dt('markdown.heading.h3.font.size');
    }

    .p-markdown-h4 {
        font-size: dt('markdown.heading.h4.font.size');
    }

    .p-markdown-h5 {
        font-size: dt('markdown.heading.h5.font.size');
    }

    .p-markdown-h6 {
        font-size: dt('markdown.heading.h6.font.size');
    }

    .p-markdown-anchor {
        margin-inline-start: dt('markdown.anchor.gap');
        color: dt('markdown.anchor.color');
        text-decoration: none;
        font-weight: normal;
        opacity: 0;
        border-radius: 2px;
        transition: opacity 0.15s;
    }

    .p-markdown-heading:hover .p-markdown-anchor,
    .p-markdown-anchor:focus-visible {
        opacity: 1;
    }

    .p-markdown-anchor:hover {
        color: dt('markdown.anchor.hover.color');
    }

    .p-markdown-anchor:focus-visible {
        box-shadow: dt('markdown.anchor.focus.ring.shadow');
        outline: dt('markdown.anchor.focus.ring.width') dt('markdown.anchor.focus.ring.style') dt('markdown.anchor.focus.ring.color');
        outline-offset: dt('markdown.anchor.focus.ring.offset');
    }

    @media (hover: none) {
        .p-markdown-anchor {
            opacity: 1;
        }
    }

    .p-markdown-link,
    .p-markdown-html a {
        color: dt('markdown.link.color');
        text-decoration: dt('markdown.link.text.decoration');
        text-underline-offset: 0.2em;
        border-radius: 2px;
    }

    .p-markdown-link:hover,
    .p-markdown-html a:hover {
        color: dt('markdown.link.hover.color');
    }

    .p-markdown-link:focus-visible,
    .p-markdown-html a:focus-visible {
        box-shadow: dt('markdown.link.focus.ring.shadow');
        outline: dt('markdown.link.focus.ring.width') dt('markdown.link.focus.ring.style') dt('markdown.link.focus.ring.color');
        outline-offset: dt('markdown.link.focus.ring.offset');
    }

    .p-markdown-image {
        max-width: 100%;
        height: auto;
        vertical-align: middle;
        border-radius: dt('markdown.image.border.radius');
    }

    .p-markdown-list {
        padding-inline-start: dt('markdown.list.indent');
        list-style-type: disc;
    }

    ol.p-markdown-list {
        list-style-type: decimal;
    }

    ul.p-markdown-list ul.p-markdown-list {
        list-style-type: circle;
    }

    ul.p-markdown-list ul.p-markdown-list ul.p-markdown-list {
        list-style-type: square;
    }

    .p-markdown-list-item + .p-markdown-list-item {
        margin-block-start: dt('markdown.list.item.gap');
    }

    .p-markdown-list-item > :is(.p-markdown-paragraph, .p-markdown-list, .p-markdown-blockquote, .p-markdown-code-block, .p-markdown-table-container, .p-markdown-separator, .p-markdown-heading, .p-markdown-html):not(:first-child),
    .p-markdown-task-content > :is(.p-markdown-paragraph, .p-markdown-list, .p-markdown-blockquote, .p-markdown-code-block, .p-markdown-table-container, .p-markdown-separator, .p-markdown-heading, .p-markdown-html):not(:first-child),
    .p-markdown-blockquote > :is(.p-markdown-paragraph, .p-markdown-list, .p-markdown-blockquote, .p-markdown-code-block, .p-markdown-table-container, .p-markdown-separator, .p-markdown-heading, .p-markdown-html):not(:first-child) {
        margin-block-start: dt('markdown.gap');
    }

    .p-markdown-list-item > .p-markdown-list:not(:first-child),
    .p-markdown-task-content > .p-markdown-list:not(:first-child) {
        margin-block-start: dt('markdown.list.item.gap');
    }

    .p-markdown-task-list {
        padding-inline-start: 0;
        list-style: none;
    }

    .p-markdown-task-item {
        list-style: none;
        display: flex;
        align-items: baseline;
        gap: dt('markdown.task.checkbox.gap');
    }

    .p-markdown-task-checkbox {
        flex: none;
        margin: 0;
        accent-color: dt('markdown.task.checkbox.accent.color');
        transform: translateY(0.125em);
    }

    .p-markdown-task-content {
        flex: 1 1 auto;
        min-width: 0;
    }

    .p-markdown-task-list .p-markdown-list:not(.p-markdown-task-list) {
        padding-inline-start: dt('markdown.list.indent');
    }

    .p-markdown-blockquote {
        color: dt('markdown.blockquote.color');
        border-inline-start: dt('markdown.blockquote.border.width') solid dt('markdown.blockquote.border.color');
        padding: dt('markdown.blockquote.padding');
    }

    .p-markdown-separator {
        border: 0 none;
        border-block-start: dt('markdown.separator.border.width') solid dt('markdown.separator.border.color');
        align-self: stretch;
    }

    .p-markdown-table-container {
        max-width: 100%;
        overflow-x: auto;
        border-radius: dt('markdown.table.border.radius');
    }

    .p-markdown-table-container:focus-visible,
    .p-markdown-pre:focus-visible {
        outline: dt('markdown.table.focus.ring.width') dt('markdown.table.focus.ring.style') dt('markdown.table.focus.ring.color');
        outline-offset: dt('markdown.table.focus.ring.offset');
        box-shadow: dt('markdown.table.focus.ring.shadow');
    }

    .p-markdown-pre:focus-visible {
        outline: dt('markdown.code.block.focus.ring.width') dt('markdown.code.block.focus.ring.style') dt('markdown.code.block.focus.ring.color');
        outline-offset: calc(-1 * dt('markdown.code.block.focus.ring.width'));
        box-shadow: dt('markdown.code.block.focus.ring.shadow');
    }

    .p-markdown-table {
        border-collapse: collapse;
        border-spacing: 0;
        min-width: 100%;
        width: max-content;
        max-width: none;
    }

    .p-markdown-table-header-cell,
    .p-markdown-table-cell {
        padding: dt('markdown.table.cell.padding');
        border: 1px solid dt('markdown.table.border.color');
        text-align: start;
        vertical-align: top;
    }

    .p-markdown-table-header-cell {
        background: dt('markdown.table.header.background');
        color: dt('markdown.table.header.color');
        font-weight: dt('markdown.table.header.font.weight');
    }

    .p-markdown-table tbody tr:nth-child(even) {
        background: dt('markdown.table.striped.background');
    }

    .p-markdown-inline-code {
        font-family: dt('markdown.code.font.family');
        font-size: dt('markdown.code.font.size');
        padding: dt('markdown.code.padding');
        border-radius: dt('markdown.code.border.radius');
        background: dt('markdown.code.background');
        color: dt('markdown.code.color');
        overflow-wrap: anywhere;
    }

    .p-markdown-code-block {
        display: flex;
        flex-direction: column;
        min-width: 0;
        background: dt('markdown.code.block.background');
        color: dt('markdown.code.block.color');
        border: 1px solid dt('markdown.code.block.border.color');
        border-radius: dt('markdown.code.block.border.radius');
        overflow: hidden;
    }

    .p-markdown-code-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: dt('markdown.code.header.gap');
        min-height: 2.25rem;
        padding: dt('markdown.code.header.padding');
        background: dt('markdown.code.header.background');
        color: dt('markdown.code.header.color');
        border-block-end: 1px solid dt('markdown.code.header.border.color');
        font-size: dt('markdown.code.header.font.size');
        line-height: 1.5;
    }

    .p-markdown-code-language {
        font-family: dt('markdown.code.font.family');
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .p-markdown-copy-button {
        display: inline-flex;
        align-items: center;
        gap: dt('markdown.copy.button.gap');
        margin-inline-start: auto;
        padding: dt('markdown.copy.button.padding');
        border: 0 none;
        border-radius: dt('markdown.copy.button.border.radius');
        background: transparent;
        color: dt('markdown.copy.button.color');
        font: inherit;
        cursor: pointer;
        transition:
            background 0.15s,
            color 0.15s;
    }

    .p-markdown-copy-button:hover {
        background: dt('markdown.copy.button.hover.background');
        color: dt('markdown.copy.button.hover.color');
    }

    .p-markdown-copy-button-copied,
    .p-markdown-copy-button-copied:hover {
        color: dt('markdown.copy.button.copied.color');
    }

    .p-markdown-copy-button:focus-visible {
        box-shadow: dt('markdown.copy.button.focus.ring.shadow');
        outline: dt('markdown.copy.button.focus.ring.width') dt('markdown.copy.button.focus.ring.style') dt('markdown.copy.button.focus.ring.color');
        outline-offset: dt('markdown.copy.button.focus.ring.offset');
    }

    .p-markdown-copy-icon {
        width: dt('markdown.copy.button.icon.size');
        height: dt('markdown.copy.button.icon.size');
        flex: none;
    }

    .p-markdown-pre {
        display: block;
        margin: 0;
        padding: dt('markdown.code.block.padding');
        overflow: auto;
        font-family: dt('markdown.code.font.family');
        font-size: dt('markdown.code.block.font.size');
        line-height: dt('markdown.code.block.line.height');
        tab-size: 4;
        white-space: pre;
    }

    .p-markdown-line-numbers .p-markdown-pre {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        column-gap: dt('markdown.line.numbers.gap');
    }

    .p-markdown-line-numbers-gutter {
        color: dt('markdown.line.numbers.color');
        text-align: end;
        user-select: none;
        font-variant-numeric: tabular-nums;
    }

    .p-markdown-code {
        font-family: inherit;
        font-size: inherit;
        background: none;
        padding: 0;
    }

    .p-markdown-code :is(.hljs-keyword, .hljs-doctag, .hljs-template-tag, .hljs-selector-tag, .hljs-meta .hljs-keyword) {
        color: dt('markdown.highlight.keyword');
    }

    .p-markdown-code :is(.hljs-string, .hljs-regexp, .hljs-char, .hljs-meta .hljs-string) {
        color: dt('markdown.highlight.string');
    }

    .p-markdown-code :is(.hljs-number, .hljs-literal, .hljs-symbol, .hljs-bullet) {
        color: dt('markdown.highlight.number');
    }

    .p-markdown-code :is(.hljs-comment, .hljs-quote) {
        color: dt('markdown.highlight.comment');
        font-style: italic;
    }

    .p-markdown-code :is(.hljs-title, .hljs-section) {
        color: dt('markdown.highlight.title');
    }

    .p-markdown-code :is(.hljs-type, .hljs-built_in, .hljs-title.class_, .hljs-title.class_.inherited__) {
        color: dt('markdown.highlight.type');
    }

    .p-markdown-code :is(.hljs-attr, .hljs-attribute, .hljs-property, .hljs-selector-attr, .hljs-selector-class, .hljs-selector-id, .hljs-selector-pseudo) {
        color: dt('markdown.highlight.attribute');
    }

    .p-markdown-code :is(.hljs-variable, .hljs-template-variable, .hljs-params, .hljs-subst) {
        color: dt('markdown.highlight.variable');
    }

    .p-markdown-code :is(.hljs-tag, .hljs-name) {
        color: dt('markdown.highlight.tag');
    }

    .p-markdown-code :is(.hljs-meta, .hljs-punctuation, .hljs-operator) {
        color: dt('markdown.highlight.meta');
    }

    .p-markdown-code .hljs-addition {
        color: dt('markdown.highlight.addition');
        background: dt('markdown.highlight.addition.background');
    }

    .p-markdown-code .hljs-deletion {
        color: dt('markdown.highlight.deletion');
        background: dt('markdown.highlight.deletion.background');
    }

    .p-markdown-code .hljs-emphasis {
        font-style: italic;
    }

    .p-markdown-code .hljs-strong {
        font-weight: bold;
    }

    .p-markdown-code .hljs-link {
        text-decoration: underline;
    }

    .p-markdown-caret {
        display: inline-block;
        width: dt('markdown.caret.width');
        height: 1.1em;
        margin-inline-start: 0.125em;
        vertical-align: text-bottom;
        background: dt('markdown.caret.color');
        border-radius: 1px;
        animation: p-markdown-caret-blink 1s steps(2, start) infinite;
    }

    .p-markdown > .p-markdown-caret {
        align-self: flex-start;
    }

    @keyframes p-markdown-caret-blink {
        to {
            visibility: hidden;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-markdown-caret {
            animation: none;
        }

        .p-markdown-anchor,
        .p-markdown-copy-button {
            transition: none;
        }
    }
`;
