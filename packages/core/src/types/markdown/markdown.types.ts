import type { TemplateRef } from '@angular/core';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Markdown.pt}
 * @group Interface
 */
export interface MarkdownPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the heading elements, h1 to h6.
     */
    heading?: PassThroughOption<HTMLHeadingElement, I>;
    /**
     * Used to pass attributes to the link that points to a heading.
     */
    anchor?: PassThroughOption<HTMLAnchorElement, I>;
    /**
     * Used to pass attributes to the paragraph elements.
     */
    paragraph?: PassThroughOption<HTMLParagraphElement, I>;
    /**
     * Used to pass attributes to the links.
     */
    link?: PassThroughOption<HTMLAnchorElement, I>;
    /**
     * Used to pass attributes to the images.
     */
    image?: PassThroughOption<HTMLImageElement, I>;
    /**
     * Used to pass attributes to the bulleted and numbered lists.
     */
    list?: PassThroughOption<HTMLUListElement | HTMLOListElement, I>;
    /**
     * Used to pass attributes to the list items.
     */
    listItem?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the checkbox of a task list item.
     */
    taskCheckbox?: PassThroughOption<HTMLInputElement, I>;
    /**
     * Used to pass attributes to the blockquotes.
     */
    blockquote?: PassThroughOption<HTMLQuoteElement, I>;
    /**
     * Used to pass attributes to the scrollable region around a table.
     */
    tableContainer?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the tables.
     */
    table?: PassThroughOption<HTMLTableElement, I>;
    /**
     * Used to pass attributes to the header cells of the tables.
     */
    tableHeaderCell?: PassThroughOption<HTMLTableCellElement, I>;
    /**
     * Used to pass attributes to the body cells of the tables.
     */
    tableCell?: PassThroughOption<HTMLTableCellElement, I>;
    /**
     * Used to pass attributes to the container of a code block.
     */
    codeBlock?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the header of a code block, with the language and the copy button.
     */
    codeHeader?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the language label of a code block.
     */
    codeLanguage?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the copy button of a code block.
     */
    copyButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the line numbers of a code block.
     */
    lineNumbers?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the pre element of a code block.
     */
    pre?: PassThroughOption<HTMLPreElement, I>;
    /**
     * Used to pass attributes to the inline code elements.
     */
    inlineCode?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the horizontal rules.
     */
    separator?: PassThroughOption<HTMLHRElement, I>;
    /**
     * Used to pass attributes to the caret shown while the text is streaming.
     */
    caret?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in Markdown component.
 * @see {@link MarkdownPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type MarkdownPassThrough<I = unknown> = PassThrough<I, MarkdownPassThroughOptions<I>>;

/**
 * Texts of the component. `{0}` is replaced by a value.
 * @group Interface
 */
export interface MarkdownLabels {
    /**
     * Visible text of the copy button.
     */
    copy: string;
    /**
     * Accessible name of the copy button of a code block with a language. {0} language.
     */
    copyLanguage: string;
    /**
     * Accessible name of the copy button of a code block without a language.
     */
    copyCode: string;
    /**
     * Visible text of the copy button once the code is copied.
     */
    copied: string;
    /**
     * Announced to screen readers once the code is copied.
     */
    copiedAnnouncement: string;
    /**
     * Announced when the code could not be copied.
     */
    copyFailed: string;
    /**
     * Accessible name of the link next to a heading. {0} heading.
     */
    anchor: string;
    /**
     * Accessible name of the scrollable region around a table.
     */
    table: string;
}

/**
 * Alignment of a table column.
 * @group Types
 */
export type MarkdownAlign = 'left' | 'center' | 'right' | null;

/**
 * A piece of inline content: text, emphasis, code, link, image or line break.
 * @group Types
 */
export type MarkdownInline =
    | { type: 'text'; text: string }
    | { type: 'strong' | 'em' | 'del'; children: MarkdownInline[] }
    | { type: 'code'; text: string }
    | { type: 'link'; href: string | null; title: string | null; external: boolean; children: MarkdownInline[] }
    | { type: 'image'; src: string | null; alt: string; title: string | null }
    | { type: 'br' }
    | { type: 'html'; html: string };

/**
 * A heading block.
 * @group Interface
 */
export interface MarkdownHeadingBlock {
    type: 'heading';
    /**
     * Level, from 1 to 6.
     */
    level: number;
    children: MarkdownInline[];
    /**
     * Plain text of the heading.
     */
    text: string;
    /**
     * Identifier of the heading, set on the top level headings.
     */
    id: string | null;
    /**
     * HTML of the content, when it contains raw HTML and allowHtml is enabled.
     */
    html?: string;
}

/**
 * A fenced or indented code block.
 * @group Interface
 */
export interface MarkdownCodeBlock {
    type: 'code';
    /**
     * Language, the first word of the info string of the fence.
     */
    language: string;
    /**
     * Source code, without the fences.
     */
    code: string;
    /**
     * Whether the closing fence was found. A code block still being written has no closing fence.
     */
    closed: boolean;
}

/**
 * An item of a list.
 * @group Interface
 */
export interface MarkdownListItem {
    /**
     * Unique identifier, used to label the checkbox of a task item.
     */
    id: string;
    /**
     * Whether the item is a task, `- [ ]` or `- [x]`.
     */
    task: boolean;
    /**
     * Whether the task is done.
     */
    checked: boolean;
    children: MarkdownBlock[];
}

/**
 * A block of a Markdown document.
 * @group Types
 */
export type MarkdownBlock =
    | MarkdownHeadingBlock
    | { type: 'paragraph'; children: MarkdownInline[]; html?: string }
    | MarkdownCodeBlock
    | { type: 'blockquote'; children: MarkdownBlock[] }
    | { type: 'list'; ordered: boolean; start: number; loose: boolean; items: MarkdownListItem[] }
    | { type: 'table'; align: MarkdownAlign[]; header: MarkdownInline[][]; rows: MarkdownInline[][][] }
    | { type: 'hr' }
    | { type: 'html'; html: string };

/**
 * A heading of the document, to build a table of contents.
 * @group Interface
 */
export interface MarkdownHeading {
    /**
     * Identifier of the heading element.
     */
    id: string;
    /**
     * Plain text of the heading.
     */
    text: string;
    /**
     * Level, from 1 to 6.
     */
    level: number;
}

/**
 * Result of the Markdown parser.
 * @group Interface
 */
export interface MarkdownDocument {
    /**
     * Top level blocks.
     */
    blocks: MarkdownBlock[];
    /**
     * Top level headings, in document order.
     */
    headings: MarkdownHeading[];
}

/**
 * Options of the Markdown parser.
 * @group Interface
 */
export interface MarkdownParseOptions {
    /**
     * Whether raw HTML is kept. When false, it is shown as text.
     */
    allowHtml?: boolean;
    /**
     * Whether a single line break in a paragraph is rendered as a line break.
     */
    breaks?: boolean;
    /**
     * Whether the text is still being written: unclosed emphasis, links and tables at the end are closed provisionally.
     */
    streaming?: boolean;
    /**
     * Prefix of the heading identifiers.
     */
    headingIdPrefix?: string;
    /**
     * Rewrites or removes the URL of a link or an image.
     */
    urlTransform?: MarkdownUrlTransform | null;
}

/**
 * Rewrites the URL of a link or an image, after the built-in check of the protocol. Return `null` to remove it.
 * @group Types
 */
export type MarkdownUrlTransform = (url: string, kind: 'link' | 'image') => string | null;

/**
 * Highlights a code block, returns HTML or `null` to keep the code as text. It can return a Promise, it is called in the browser only.
 * @group Types
 */
export type MarkdownHighlighter = (code: string, language: string) => string | null | undefined | Promise<string | null | undefined>;

/**
 * The part of the highlight.js API used by the highlightJs function.
 * @group Interface
 */
export interface HighlightJsLike {
    highlight(code: string, options: { language: string; ignoreIllegals?: boolean }): { value: string };
    getLanguage(name: string): unknown;
}

/**
 * Custom code block template context.
 * @group Interface
 */
export interface MarkdownCodeTemplateContext {
    /**
     * Source code.
     */
    $implicit: string;
    /**
     * Source code.
     */
    code: string;
    /**
     * Language of the code block, empty when there is none.
     */
    language: string;
    /**
     * Whether the closing fence was found. False while the code block is still being written.
     */
    closed: boolean;
    /**
     * Highlighted HTML, or null while it is loading or without highlighter.
     */
    highlighted: string | null;
    /**
     * Copies the code to the clipboard and announces it.
     */
    copy: () => void;
}

/**
 * Custom link template context.
 * @group Interface
 */
export interface MarkdownLinkTemplateContext {
    /**
     * URL of the link, null when it was removed because it is unsafe.
     */
    $implicit: string | null;
    /**
     * URL of the link, null when it was removed because it is unsafe.
     */
    href: string | null;
    /**
     * Title of the link.
     */
    title: string | null;
    /**
     * Plain text of the link.
     */
    text: string;
    /**
     * Whether the link points to another site.
     */
    external: boolean;
}

/**
 * Custom image template context.
 * @group Interface
 */
export interface MarkdownImageTemplateContext {
    /**
     * URL of the image, null when it was removed because it is unsafe.
     */
    $implicit: string | null;
    /**
     * URL of the image, null when it was removed because it is unsafe.
     */
    src: string | null;
    /**
     * Alternative text.
     */
    alt: string;
    /**
     * Title of the image.
     */
    title: string | null;
}

/**
 * Custom copy event.
 * @see {@link Markdown.onCopy}
 * @group Events
 */
export interface MarkdownCopyEvent {
    /**
     * Copied code.
     */
    code: string;
    /**
     * Language of the code block.
     */
    language: string;
    /**
     * Whether the code was copied.
     */
    success: boolean;
}

/**
 * Defines valid templates in Markdown.
 * @group Templates
 */
export interface MarkdownTemplates {
    /**
     * Custom code block template, for the languages of codeTemplateLanguages, or all code blocks.
     * @param {Object} context - code block data.
     */
    code(context: MarkdownCodeTemplateContext): TemplateRef<MarkdownCodeTemplateContext>;
    /**
     * Custom link template.
     * @param {Object} context - link data.
     */
    link(context: MarkdownLinkTemplateContext): TemplateRef<MarkdownLinkTemplateContext>;
    /**
     * Custom image template.
     * @param {Object} context - image data.
     */
    image(context: MarkdownImageTemplateContext): TemplateRef<MarkdownImageTemplateContext>;
}
