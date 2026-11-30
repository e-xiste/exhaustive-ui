import { Injectable } from '@angular/core';
import { style as markdown_style } from '@exhaustive-ui/styles/markdown';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => ['p-markdown p-component', { 'p-markdown-streaming': instance.streaming(), 'p-markdown-line-numbers': instance.lineNumbers() }],
    heading: ({ level }) => `p-markdown-heading p-markdown-h${level}`,
    anchor: 'p-markdown-anchor',
    paragraph: 'p-markdown-paragraph',
    link: 'p-markdown-link',
    image: 'p-markdown-image',
    list: ({ block }) => ['p-markdown-list', { 'p-markdown-task-list': block.items.some((item) => item.task) }],
    listItem: ({ item }) => ['p-markdown-list-item', { 'p-markdown-task-item': item.task }],
    taskCheckbox: 'p-markdown-task-checkbox',
    taskContent: 'p-markdown-task-content',
    blockquote: 'p-markdown-blockquote',
    tableContainer: 'p-markdown-table-container',
    table: 'p-markdown-table',
    tableHeaderCell: 'p-markdown-table-header-cell',
    tableCell: 'p-markdown-table-cell',
    codeBlock: 'p-markdown-code-block',
    codeHeader: 'p-markdown-code-header',
    codeLanguage: 'p-markdown-code-language',
    copyButton: ({ copied }) => ['p-markdown-copy-button', { 'p-markdown-copy-button-copied': copied }],
    copyIcon: 'p-markdown-copy-icon',
    pre: 'p-markdown-pre',
    lineNumbers: 'p-markdown-line-numbers-gutter',
    code: ({ language }) => ['p-markdown-code', { [`language-${language}`]: !!language }],
    inlineCode: 'p-markdown-inline-code',
    separator: 'p-markdown-separator',
    html: 'p-markdown-html',
    caret: 'p-markdown-caret'
};

@Injectable()
export class MarkdownStyle extends BaseStyle {
    name = 'markdown';

    style = markdown_style;

    classes = classes;
}

/**
 *
 * Markdown renders GitHub flavoured Markdown, static or streamed token by token, with highlighted code blocks, a copy button and heading anchors.
 *
 * [Live Demo](https://exhaustive-ui.com/markdown/)
 *
 * @module markdownstyle
 *
 */
export enum MarkdownClasses {
    /**
     * Class name of the root element
     */
    root = 'p-markdown',
    /**
     * Class name of the root element while the text is streaming
     */
    streaming = 'p-markdown-streaming',
    /**
     * Class name of the heading elements
     */
    heading = 'p-markdown-heading',
    /**
     * Class name of the link to a heading
     */
    anchor = 'p-markdown-anchor',
    /**
     * Class name of the paragraph elements
     */
    paragraph = 'p-markdown-paragraph',
    /**
     * Class name of the links
     */
    link = 'p-markdown-link',
    /**
     * Class name of the images
     */
    image = 'p-markdown-image',
    /**
     * Class name of the lists
     */
    list = 'p-markdown-list',
    /**
     * Class name of the list items
     */
    listItem = 'p-markdown-list-item',
    /**
     * Class name of the checkbox of a task item
     */
    taskCheckbox = 'p-markdown-task-checkbox',
    /**
     * Class name of the blockquotes
     */
    blockquote = 'p-markdown-blockquote',
    /**
     * Class name of the scrollable region around a table
     */
    tableContainer = 'p-markdown-table-container',
    /**
     * Class name of the tables
     */
    table = 'p-markdown-table',
    /**
     * Class name of the code blocks
     */
    codeBlock = 'p-markdown-code-block',
    /**
     * Class name of the header of a code block
     */
    codeHeader = 'p-markdown-code-header',
    /**
     * Class name of the language of a code block
     */
    codeLanguage = 'p-markdown-code-language',
    /**
     * Class name of the copy button
     */
    copyButton = 'p-markdown-copy-button',
    /**
     * Class name of the pre element of a code block
     */
    pre = 'p-markdown-pre',
    /**
     * Class name of the line numbers of a code block
     */
    lineNumbers = 'p-markdown-line-numbers-gutter',
    /**
     * Class name of the inline code elements
     */
    inlineCode = 'p-markdown-inline-code',
    /**
     * Class name of the horizontal rules
     */
    separator = 'p-markdown-separator',
    /**
     * Class name of the caret shown while the text is streaming
     */
    caret = 'p-markdown-caret'
}
