/**
 *
 * Markdown Design Tokens
 *
 * @module markdown
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace MarkdownTokenSections {
    interface Root {
        /**
         * Text color
         *
         * @designToken markdown.color
         */
        color?: string;
        /**
         * Line height of the text
         *
         * @designToken markdown.line.height
         */
        lineHeight?: string;
        /**
         * Space between blocks
         *
         * @designToken markdown.gap
         */
        gap?: string;
    }

    interface Heading {
        /**
         * Color of the headings
         *
         * @designToken markdown.heading.color
         */
        color?: string;
        /**
         * Font weight of the headings
         *
         * @designToken markdown.heading.font.weight
         */
        fontWeight?: string;
        /**
         * Line height of the headings
         *
         * @designToken markdown.heading.line.height
         */
        lineHeight?: string;
        /**
         * Additional space above the headings
         *
         * @designToken markdown.heading.margin.top
         */
        marginTop?: string;
        h1?: {
            /**
             * Font size of a heading 1
             *
             * @designToken markdown.heading.h1.font.size
             */
            fontSize?: string;
        };
        h2?: {
            /**
             * Font size of a heading 2
             *
             * @designToken markdown.heading.h2.font.size
             */
            fontSize?: string;
        };
        h3?: {
            /**
             * Font size of a heading 3
             *
             * @designToken markdown.heading.h3.font.size
             */
            fontSize?: string;
        };
        h4?: {
            /**
             * Font size of a heading 4
             *
             * @designToken markdown.heading.h4.font.size
             */
            fontSize?: string;
        };
        h5?: {
            /**
             * Font size of a heading 5
             *
             * @designToken markdown.heading.h5.font.size
             */
            fontSize?: string;
        };
        h6?: {
            /**
             * Font size of a heading 6
             *
             * @designToken markdown.heading.h6.font.size
             */
            fontSize?: string;
        };
    }

    interface Anchor {
        /**
         * Color of the link next to a heading
         *
         * @designToken markdown.anchor.color
         */
        color?: string;
        /**
         * Color of the hovered link next to a heading
         *
         * @designToken markdown.anchor.hover.color
         */
        hoverColor?: string;
        /**
         * Space between a heading and its link
         *
         * @designToken markdown.anchor.gap
         */
        gap?: string;
        focusRing?: {
            /**
             * Focus ring width of the link next to a heading
             *
             * @designToken markdown.anchor.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the link next to a heading
             *
             * @designToken markdown.anchor.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the link next to a heading
             *
             * @designToken markdown.anchor.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the link next to a heading
             *
             * @designToken markdown.anchor.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the link next to a heading
             *
             * @designToken markdown.anchor.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Link {
        /**
         * Color of the links
         *
         * @designToken markdown.link.color
         */
        color?: string;
        /**
         * Color of the hovered links
         *
         * @designToken markdown.link.hover.color
         */
        hoverColor?: string;
        /**
         * Text decoration of the links
         *
         * @designToken markdown.link.text.decoration
         */
        textDecoration?: string;
        focusRing?: {
            /**
             * Focus ring width of a link
             *
             * @designToken markdown.link.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of a link
             *
             * @designToken markdown.link.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of a link
             *
             * @designToken markdown.link.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of a link
             *
             * @designToken markdown.link.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of a link
             *
             * @designToken markdown.link.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface List {
        /**
         * Indentation of the lists
         *
         * @designToken markdown.list.indent
         */
        indent?: string;
        /**
         * Space between list items
         *
         * @designToken markdown.list.item.gap
         */
        itemGap?: string;
    }

    interface TaskCheckbox {
        /**
         * Accent color of the checkbox of a task item
         *
         * @designToken markdown.task.checkbox.accent.color
         */
        accentColor?: string;
        /**
         * Space between the checkbox of a task item and its text
         *
         * @designToken markdown.task.checkbox.gap
         */
        gap?: string;
    }

    interface Blockquote {
        /**
         * Text color of the blockquotes
         *
         * @designToken markdown.blockquote.color
         */
        color?: string;
        /**
         * Border width of the blockquotes
         *
         * @designToken markdown.blockquote.border.width
         */
        borderWidth?: string;
        /**
         * Border color of the blockquotes
         *
         * @designToken markdown.blockquote.border.color
         */
        borderColor?: string;
        /**
         * Padding of the blockquotes
         *
         * @designToken markdown.blockquote.padding
         */
        padding?: string;
    }

    interface Table {
        /**
         * Border color of the tables
         *
         * @designToken markdown.table.border.color
         */
        borderColor?: string;
        /**
         * Padding of the table cells
         *
         * @designToken markdown.table.cell.padding
         */
        cellPadding?: string;
        /**
         * Text color of the header cells
         *
         * @designToken markdown.table.header.color
         */
        headerColor?: string;
        /**
         * Font weight of the header cells
         *
         * @designToken markdown.table.header.font.weight
         */
        headerFontWeight?: string;
        /**
         * Background of the header cells
         *
         * @designToken markdown.table.header.background
         */
        headerBackground?: string;
        /**
         * Background of the even rows
         *
         * @designToken markdown.table.striped.background
         */
        stripedBackground?: string;
        /**
         * Border radius of the scrollable region around a table
         *
         * @designToken markdown.table.border.radius
         */
        borderRadius?: string;
        focusRing?: {
            /**
             * Focus ring width of the scrollable region around a table
             *
             * @designToken markdown.table.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the scrollable region around a table
             *
             * @designToken markdown.table.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the scrollable region around a table
             *
             * @designToken markdown.table.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the scrollable region around a table
             *
             * @designToken markdown.table.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the scrollable region around a table
             *
             * @designToken markdown.table.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Code {
        /**
         * Font family of the code
         *
         * @designToken markdown.code.font.family
         */
        fontFamily?: string;
        /**
         * Font size of the inline code
         *
         * @designToken markdown.code.font.size
         */
        fontSize?: string;
        /**
         * Padding of the inline code
         *
         * @designToken markdown.code.padding
         */
        padding?: string;
        /**
         * Border radius of the inline code
         *
         * @designToken markdown.code.border.radius
         */
        borderRadius?: string;
        /**
         * Background of the inline code
         *
         * @designToken markdown.code.background
         */
        background?: string;
        /**
         * Text color of the inline code
         *
         * @designToken markdown.code.color
         */
        color?: string;
    }

    interface CodeBlock {
        /**
         * Background of the code blocks
         *
         * @designToken markdown.code.block.background
         */
        background?: string;
        /**
         * Text color of the code blocks
         *
         * @designToken markdown.code.block.color
         */
        color?: string;
        /**
         * Border color of the code blocks
         *
         * @designToken markdown.code.block.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the code blocks
         *
         * @designToken markdown.code.block.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of the code of a code block
         *
         * @designToken markdown.code.block.padding
         */
        padding?: string;
        /**
         * Font size of the code blocks
         *
         * @designToken markdown.code.block.font.size
         */
        fontSize?: string;
        /**
         * Line height of the code blocks
         *
         * @designToken markdown.code.block.line.height
         */
        lineHeight?: string;
        focusRing?: {
            /**
             * Focus ring width of the code of a code block
             *
             * @designToken markdown.code.block.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the code of a code block
             *
             * @designToken markdown.code.block.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the code of a code block
             *
             * @designToken markdown.code.block.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the code of a code block
             *
             * @designToken markdown.code.block.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the code of a code block
             *
             * @designToken markdown.code.block.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface CodeHeader {
        /**
         * Background of the header of a code block
         *
         * @designToken markdown.code.header.background
         */
        background?: string;
        /**
         * Text color of the header of a code block
         *
         * @designToken markdown.code.header.color
         */
        color?: string;
        /**
         * Border color between the header and the code
         *
         * @designToken markdown.code.header.border.color
         */
        borderColor?: string;
        /**
         * Padding of the header of a code block
         *
         * @designToken markdown.code.header.padding
         */
        padding?: string;
        /**
         * Font size of the header of a code block
         *
         * @designToken markdown.code.header.font.size
         */
        fontSize?: string;
        /**
         * Space between the language and the copy button
         *
         * @designToken markdown.code.header.gap
         */
        gap?: string;
    }

    interface CopyButton {
        /**
         * Color of the copy button
         *
         * @designToken markdown.copy.button.color
         */
        color?: string;
        /**
         * Color of the hovered copy button
         *
         * @designToken markdown.copy.button.hover.color
         */
        hoverColor?: string;
        /**
         * Background of the hovered copy button
         *
         * @designToken markdown.copy.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Color of the copy button once the code is copied
         *
         * @designToken markdown.copy.button.copied.color
         */
        copiedColor?: string;
        /**
         * Padding of the copy button
         *
         * @designToken markdown.copy.button.padding
         */
        padding?: string;
        /**
         * Border radius of the copy button
         *
         * @designToken markdown.copy.button.border.radius
         */
        borderRadius?: string;
        /**
         * Space between the icon and the text of the copy button
         *
         * @designToken markdown.copy.button.gap
         */
        gap?: string;
        /**
         * Size of the icon of the copy button
         *
         * @designToken markdown.copy.button.icon.size
         */
        iconSize?: string;
        focusRing?: {
            /**
             * Focus ring width of the copy button
             *
             * @designToken markdown.copy.button.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the copy button
             *
             * @designToken markdown.copy.button.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the copy button
             *
             * @designToken markdown.copy.button.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the copy button
             *
             * @designToken markdown.copy.button.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the copy button
             *
             * @designToken markdown.copy.button.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface LineNumbers {
        /**
         * Color of the line numbers
         *
         * @designToken markdown.line.numbers.color
         */
        color?: string;
        /**
         * Space between the line numbers and the code
         *
         * @designToken markdown.line.numbers.gap
         */
        gap?: string;
    }

    interface Highlight {
        /**
         * Color of the keywords in highlighted code
         *
         * @designToken markdown.highlight.keyword
         */
        keyword?: string;
        /**
         * Color of the strings and regular expressions in highlighted code
         *
         * @designToken markdown.highlight.string
         */
        string?: string;
        /**
         * Color of the numbers and literals in highlighted code
         *
         * @designToken markdown.highlight.number
         */
        number?: string;
        /**
         * Color of the comments in highlighted code
         *
         * @designToken markdown.highlight.comment
         */
        comment?: string;
        /**
         * Color of the function names and titles in highlighted code
         *
         * @designToken markdown.highlight.title
         */
        title?: string;
        /**
         * Color of the types, classes and built-ins in highlighted code
         *
         * @designToken markdown.highlight.type
         */
        type?: string;
        /**
         * Color of the attributes and properties in highlighted code
         *
         * @designToken markdown.highlight.attribute
         */
        attribute?: string;
        /**
         * Color of the variables and parameters in highlighted code
         *
         * @designToken markdown.highlight.variable
         */
        variable?: string;
        /**
         * Color of the tags and selectors in highlighted code
         *
         * @designToken markdown.highlight.tag
         */
        tag?: string;
        /**
         * Color of the punctuation and meta information in highlighted code
         *
         * @designToken markdown.highlight.meta
         */
        meta?: string;
        /**
         * Color of the added lines in highlighted code
         *
         * @designToken markdown.highlight.addition
         */
        addition?: string;
        /**
         * Background of the added lines in highlighted code
         *
         * @designToken markdown.highlight.addition.background
         */
        additionBackground?: string;
        /**
         * Color of the removed lines in highlighted code
         *
         * @designToken markdown.highlight.deletion
         */
        deletion?: string;
        /**
         * Background of the removed lines in highlighted code
         *
         * @designToken markdown.highlight.deletion.background
         */
        deletionBackground?: string;
    }

    interface Separator {
        /**
         * Color of the horizontal rules
         *
         * @designToken markdown.separator.border.color
         */
        borderColor?: string;
        /**
         * Width of the horizontal rules
         *
         * @designToken markdown.separator.border.width
         */
        borderWidth?: string;
    }

    interface Image {
        /**
         * Border radius of the images
         *
         * @designToken markdown.image.border.radius
         */
        borderRadius?: string;
    }

    interface Caret {
        /**
         * Color of the caret shown while the text is streaming
         *
         * @designToken markdown.caret.color
         */
        color?: string;
        /**
         * Width of the caret shown while the text is streaming
         *
         * @designToken markdown.caret.width
         */
        width?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<MarkdownDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _Markdown Design Tokens_
 *
 * @group components
 * @module markdown
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface MarkdownDesignTokens extends DesignTokens<MarkdownDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: MarkdownTokenSections.Root;
    /**
     * Used to pass tokens of the heading section
     */
    heading?: MarkdownTokenSections.Heading;
    /**
     * Used to pass tokens of the anchor section
     */
    anchor?: MarkdownTokenSections.Anchor;
    /**
     * Used to pass tokens of the link section
     */
    link?: MarkdownTokenSections.Link;
    /**
     * Used to pass tokens of the list section
     */
    list?: MarkdownTokenSections.List;
    /**
     * Used to pass tokens of the task checkbox section
     */
    taskCheckbox?: MarkdownTokenSections.TaskCheckbox;
    /**
     * Used to pass tokens of the blockquote section
     */
    blockquote?: MarkdownTokenSections.Blockquote;
    /**
     * Used to pass tokens of the table section
     */
    table?: MarkdownTokenSections.Table;
    /**
     * Used to pass tokens of the code section
     */
    code?: MarkdownTokenSections.Code;
    /**
     * Used to pass tokens of the code block section
     */
    codeBlock?: MarkdownTokenSections.CodeBlock;
    /**
     * Used to pass tokens of the code header section
     */
    codeHeader?: MarkdownTokenSections.CodeHeader;
    /**
     * Used to pass tokens of the copy button section
     */
    copyButton?: MarkdownTokenSections.CopyButton;
    /**
     * Used to pass tokens of the line numbers section
     */
    lineNumbers?: MarkdownTokenSections.LineNumbers;
    /**
     * Used to pass tokens of the highlight section
     */
    highlight?: MarkdownTokenSections.Highlight;
    /**
     * Used to pass tokens of the separator section
     */
    separator?: MarkdownTokenSections.Separator;
    /**
     * Used to pass tokens of the image section
     */
    image?: MarkdownTokenSections.Image;
    /**
     * Used to pass tokens of the caret section
     */
    caret?: MarkdownTokenSections.Caret;
}
