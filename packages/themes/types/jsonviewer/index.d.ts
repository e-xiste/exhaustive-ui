/**
 *
 * JsonViewer Design Tokens
 *
 * @module jsonviewer
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace JsonViewerTokenSections {
    interface Root {
        /**
         * Background of the component
         *
         * @designToken jsonviewer.background
         */
        background?: string;
        /**
         * Text color
         *
         * @designToken jsonviewer.color
         */
        color?: string;
        /**
         * Border color
         *
         * @designToken jsonviewer.border.color
         */
        borderColor?: string;
        /**
         * Border radius
         *
         * @designToken jsonviewer.border.radius
         */
        borderRadius?: string;
        /**
         * Font family of the tree, monospace by default
         *
         * @designToken jsonviewer.font.family
         */
        fontFamily?: string;
        /**
         * Font size of the tree
         *
         * @designToken jsonviewer.font.size
         */
        fontSize?: string;
        /**
         * Line height of the tree
         *
         * @designToken jsonviewer.line.height
         */
        lineHeight?: string;
    }

    interface Toolbar {
        /**
         * Padding of the toolbar
         *
         * @designToken jsonviewer.toolbar.padding
         */
        padding?: string;
        /**
         * Space between the controls of the toolbar
         *
         * @designToken jsonviewer.toolbar.gap
         */
        gap?: string;
        /**
         * Border color below the toolbar
         *
         * @designToken jsonviewer.toolbar.border.color
         */
        borderColor?: string;
    }

    interface FilterInput {
        /**
         * Background of the search input
         *
         * @designToken jsonviewer.filter.input.background
         */
        background?: string;
        /**
         * Text color of the search input
         *
         * @designToken jsonviewer.filter.input.color
         */
        color?: string;
        /**
         * Border color of the search input
         *
         * @designToken jsonviewer.filter.input.border.color
         */
        borderColor?: string;
        /**
         * Border color of the search input on hover
         *
         * @designToken jsonviewer.filter.input.hover.border.color
         */
        hoverBorderColor?: string;
        /**
         * Border color of the focused search input
         *
         * @designToken jsonviewer.filter.input.focus.border.color
         */
        focusBorderColor?: string;
        /**
         * Placeholder color of the search input
         *
         * @designToken jsonviewer.filter.input.placeholder.color
         */
        placeholderColor?: string;
        /**
         * Color of the search icon
         *
         * @designToken jsonviewer.filter.input.icon.color
         */
        iconColor?: string;
        /**
         * Border radius of the search input
         *
         * @designToken jsonviewer.filter.input.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of the search input
         *
         * @designToken jsonviewer.filter.input.padding
         */
        padding?: string;
        /**
         * Width of the search input
         *
         * @designToken jsonviewer.filter.input.width
         */
        width?: string;
        focusRing?: {
            /**
             * Focus ring width of the search input
             *
             * @designToken jsonviewer.filter.input.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the search input
             *
             * @designToken jsonviewer.filter.input.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the search input
             *
             * @designToken jsonviewer.filter.input.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the search input
             *
             * @designToken jsonviewer.filter.input.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the search input
             *
             * @designToken jsonviewer.filter.input.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface MatchCount {
        /**
         * Color of the number of matches
         *
         * @designToken jsonviewer.match.count.color
         */
        color?: string;
    }

    interface ToolbarButton {
        /**
         * Color of the toolbar buttons
         *
         * @designToken jsonviewer.toolbar.button.color
         */
        color?: string;
        /**
         * Color of the toolbar buttons on hover
         *
         * @designToken jsonviewer.toolbar.button.hover.color
         */
        hoverColor?: string;
        /**
         * Background of the toolbar buttons on hover
         *
         * @designToken jsonviewer.toolbar.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Padding of the toolbar buttons
         *
         * @designToken jsonviewer.toolbar.button.padding
         */
        padding?: string;
        /**
         * Border radius of the toolbar buttons
         *
         * @designToken jsonviewer.toolbar.button.border.radius
         */
        borderRadius?: string;
        /**
         * Size of the icons of the toolbar buttons
         *
         * @designToken jsonviewer.toolbar.button.icon.size
         */
        iconSize?: string;
        focusRing?: {
            /**
             * Focus ring width of a toolbar button
             *
             * @designToken jsonviewer.toolbar.button.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of a toolbar button
             *
             * @designToken jsonviewer.toolbar.button.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of a toolbar button
             *
             * @designToken jsonviewer.toolbar.button.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of a toolbar button
             *
             * @designToken jsonviewer.toolbar.button.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of a toolbar button
             *
             * @designToken jsonviewer.toolbar.button.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Tree {
        /**
         * Padding of the tree
         *
         * @designToken jsonviewer.tree.padding
         */
        padding?: string;
    }

    interface Node {
        /**
         * Padding of a node
         *
         * @designToken jsonviewer.node.padding
         */
        padding?: string;
        /**
         * Space between the parts of a node
         *
         * @designToken jsonviewer.node.gap
         */
        gap?: string;
        /**
         * Indentation of each level
         *
         * @designToken jsonviewer.node.indent
         */
        indent?: string;
        /**
         * Border radius of a node
         *
         * @designToken jsonviewer.node.border.radius
         */
        borderRadius?: string;
        /**
         * Background of a node on hover
         *
         * @designToken jsonviewer.node.hover.background
         */
        hoverBackground?: string;
        /**
         * Background of the current match
         *
         * @designToken jsonviewer.node.current.match.background
         */
        currentMatchBackground?: string;
        focusRing?: {
            /**
             * Focus ring width of a node
             *
             * @designToken jsonviewer.node.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of a node
             *
             * @designToken jsonviewer.node.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of a node
             *
             * @designToken jsonviewer.node.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of a node
             *
             * @designToken jsonviewer.node.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of a node
             *
             * @designToken jsonviewer.node.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Toggler {
        /**
         * Color of the expand and collapse icon
         *
         * @designToken jsonviewer.toggler.color
         */
        color?: string;
        /**
         * Size of the expand and collapse icon
         *
         * @designToken jsonviewer.toggler.size
         */
        size?: string;
    }

    interface Key {
        /**
         * Color of the keys
         *
         * @designToken jsonviewer.key.color
         */
        color?: string;
        /**
         * Font weight of the keys
         *
         * @designToken jsonviewer.key.font.weight
         */
        fontWeight?: string;
    }

    interface Value {
        /**
         * Color of the strings
         *
         * @designToken jsonviewer.value.string.color
         */
        stringColor?: string;
        /**
         * Color of the numbers
         *
         * @designToken jsonviewer.value.number.color
         */
        numberColor?: string;
        /**
         * Color of the booleans
         *
         * @designToken jsonviewer.value.boolean.color
         */
        booleanColor?: string;
        /**
         * Color of null
         *
         * @designToken jsonviewer.value.null.color
         */
        nullColor?: string;
        /**
         * Color of the dates, big integers, functions and undefined values
         *
         * @designToken jsonviewer.value.other.color
         */
        otherColor?: string;
    }

    interface Summary {
        /**
         * Color of the summaries of objects and arrays and of the group labels
         *
         * @designToken jsonviewer.summary.color
         */
        color?: string;
    }

    interface Highlight {
        /**
         * Background of the matching text
         *
         * @designToken jsonviewer.highlight.background
         */
        background?: string;
        /**
         * Color of the matching text
         *
         * @designToken jsonviewer.highlight.color
         */
        color?: string;
        /**
         * Background of the matching text of the current match
         *
         * @designToken jsonviewer.highlight.current.background
         */
        currentBackground?: string;
        /**
         * Color of the matching text of the current match
         *
         * @designToken jsonviewer.highlight.current.color
         */
        currentColor?: string;
        /**
         * Border radius of the matching text
         *
         * @designToken jsonviewer.highlight.border.radius
         */
        borderRadius?: string;
    }

    interface MoreButton {
        /**
         * Color of the show more button
         *
         * @designToken jsonviewer.more.button.color
         */
        color?: string;
        /**
         * Color of the show more button on hover
         *
         * @designToken jsonviewer.more.button.hover.color
         */
        hoverColor?: string;
        /**
         * Border radius of the show more button
         *
         * @designToken jsonviewer.more.button.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of the show more button
         *
         * @designToken jsonviewer.more.button.padding
         */
        padding?: string;
    }

    interface CopyButton {
        /**
         * Color of the copy buttons
         *
         * @designToken jsonviewer.copy.button.color
         */
        color?: string;
        /**
         * Color of the copy buttons on hover
         *
         * @designToken jsonviewer.copy.button.hover.color
         */
        hoverColor?: string;
        /**
         * Background of the copy buttons on hover
         *
         * @designToken jsonviewer.copy.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Color of a copy button once copied
         *
         * @designToken jsonviewer.copy.button.copied.color
         */
        copiedColor?: string;
        /**
         * Size of the copy buttons
         *
         * @designToken jsonviewer.copy.button.size
         */
        size?: string;
        /**
         * Size of the icons of the copy buttons
         *
         * @designToken jsonviewer.copy.button.icon.size
         */
        iconSize?: string;
        /**
         * Border radius of the copy buttons
         *
         * @designToken jsonviewer.copy.button.border.radius
         */
        borderRadius?: string;
    }

    interface Error {
        /**
         * Background of the parse error
         *
         * @designToken jsonviewer.error.background
         */
        background?: string;
        /**
         * Border color of the parse error
         *
         * @designToken jsonviewer.error.border.color
         */
        borderColor?: string;
        /**
         * Text color of the parse error
         *
         * @designToken jsonviewer.error.color
         */
        color?: string;
        /**
         * Background of the character where the parse error was found
         *
         * @designToken jsonviewer.error.mark.background
         */
        markBackground?: string;
        /**
         * Padding of the parse error
         *
         * @designToken jsonviewer.error.padding
         */
        padding?: string;
        /**
         * Space between the lines of the parse error
         *
         * @designToken jsonviewer.error.gap
         */
        gap?: string;
        /**
         * Border radius of the parse error
         *
         * @designToken jsonviewer.error.border.radius
         */
        borderRadius?: string;
    }

    interface EmptyMessage {
        /**
         * Color of the message shown without value
         *
         * @designToken jsonviewer.empty.message.color
         */
        color?: string;
        /**
         * Padding of the message shown without value
         *
         * @designToken jsonviewer.empty.message.padding
         */
        padding?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<JsonViewerDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _JsonViewer Design Tokens_
 *
 * @group components
 * @module jsonviewer
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface JsonViewerDesignTokens extends DesignTokens<JsonViewerDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: JsonViewerTokenSections.Root;
    /**
     * Used to pass tokens of the toolbar section
     */
    toolbar?: JsonViewerTokenSections.Toolbar;
    /**
     * Used to pass tokens of the filter input section
     */
    filterInput?: JsonViewerTokenSections.FilterInput;
    /**
     * Used to pass tokens of the match count section
     */
    matchCount?: JsonViewerTokenSections.MatchCount;
    /**
     * Used to pass tokens of the toolbar button section
     */
    toolbarButton?: JsonViewerTokenSections.ToolbarButton;
    /**
     * Used to pass tokens of the tree section
     */
    tree?: JsonViewerTokenSections.Tree;
    /**
     * Used to pass tokens of the node section
     */
    node?: JsonViewerTokenSections.Node;
    /**
     * Used to pass tokens of the toggler section
     */
    toggler?: JsonViewerTokenSections.Toggler;
    /**
     * Used to pass tokens of the key section
     */
    key?: JsonViewerTokenSections.Key;
    /**
     * Used to pass tokens of the value section
     */
    value?: JsonViewerTokenSections.Value;
    /**
     * Used to pass tokens of the summary section
     */
    summary?: JsonViewerTokenSections.Summary;
    /**
     * Used to pass tokens of the highlight section
     */
    highlight?: JsonViewerTokenSections.Highlight;
    /**
     * Used to pass tokens of the more button section
     */
    moreButton?: JsonViewerTokenSections.MoreButton;
    /**
     * Used to pass tokens of the copy button section
     */
    copyButton?: JsonViewerTokenSections.CopyButton;
    /**
     * Used to pass tokens of the error section
     */
    error?: JsonViewerTokenSections.Error;
    /**
     * Used to pass tokens of the empty message section
     */
    emptyMessage?: JsonViewerTokenSections.EmptyMessage;
}
