/**
 *
 * DiffViewer Design Tokens
 *
 * @module diffviewer
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace DiffViewerTokenSections {
    interface Root {
        /**
         * Background of the component
         *
         * @designToken diffviewer.background
         */
        background?: string;
        /**
         * Text color of the component
         *
         * @designToken diffviewer.color
         */
        color?: string;
        /**
         * Border color of the component
         *
         * @designToken diffviewer.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the component
         *
         * @designToken diffviewer.border.radius
         */
        borderRadius?: string;
        /**
         * Duration of the color transitions
         *
         * @designToken diffviewer.transition.duration
         */
        transitionDuration?: string;
        focusRing?: {
            /**
             * Focus ring width
             *
             * @designToken diffviewer.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style
             *
             * @designToken diffviewer.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color
             *
             * @designToken diffviewer.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset
             *
             * @designToken diffviewer.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow
             *
             * @designToken diffviewer.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Header {
        /**
         * Background of the header
         *
         * @designToken diffviewer.header.background
         */
        background?: string;
        /**
         * Border color below the header
         *
         * @designToken diffviewer.header.border.color
         */
        borderColor?: string;
        /**
         * Padding of the header
         *
         * @designToken diffviewer.header.padding
         */
        padding?: string;
        /**
         * Space between the parts of the header
         *
         * @designToken diffviewer.header.gap
         */
        gap?: string;
        /**
         * Font size of the header
         *
         * @designToken diffviewer.header.font.size
         */
        fontSize?: string;
        /**
         * Color of the secondary texts: number of changes, hunk ranges, pending status
         *
         * @designToken diffviewer.header.muted.color
         */
        mutedColor?: string;
        title?: {
            /**
             * Font weight of the titles
             *
             * @designToken diffviewer.header.title.font.weight
             */
            fontWeight?: string;
        };
    }

    interface Button {
        /**
         * Minimum size of the buttons
         *
         * @designToken diffviewer.button.size
         */
        size?: string;
        /**
         * Padding of the buttons
         *
         * @designToken diffviewer.button.padding
         */
        padding?: string;
        /**
         * Text color of the buttons
         *
         * @designToken diffviewer.button.color
         */
        color?: string;
        /**
         * Text color of the buttons on hover
         *
         * @designToken diffviewer.button.hover.color
         */
        hoverColor?: string;
        /**
         * Background of the buttons on hover
         *
         * @designToken diffviewer.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Text color of a pressed accept or reject button
         *
         * @designToken diffviewer.button.active.color
         */
        activeColor?: string;
        /**
         * Border color of the buttons
         *
         * @designToken diffviewer.button.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the buttons
         *
         * @designToken diffviewer.button.border.radius
         */
        borderRadius?: string;
    }

    interface Code {
        /**
         * Font family of the lines
         *
         * @designToken diffviewer.code.font.family
         */
        fontFamily?: string;
        /**
         * Font size of the lines
         *
         * @designToken diffviewer.code.font.size
         */
        fontSize?: string;
        /**
         * Line height of the lines
         *
         * @designToken diffviewer.code.line.height
         */
        lineHeight?: string;
        /**
         * Padding at the end of the code cells
         *
         * @designToken diffviewer.code.padding
         */
        padding?: string;
    }

    interface LineNumber {
        /**
         * Width of a line number column
         *
         * @designToken diffviewer.line.number.width
         */
        width?: string;
        /**
         * Horizontal padding of the line numbers
         *
         * @designToken diffviewer.line.number.padding
         */
        padding?: string;
        /**
         * Color of the line numbers
         *
         * @designToken diffviewer.line.number.color
         */
        color?: string;
    }

    interface Marker {
        /**
         * Width of the + and - marker column
         *
         * @designToken diffviewer.marker.width
         */
        width?: string;
    }

    interface ColumnHeader {
        /**
         * Background of the column headers of the split view
         *
         * @designToken diffviewer.column.header.background
         */
        background?: string;
        /**
         * Text color of the column headers
         *
         * @designToken diffviewer.column.header.color
         */
        color?: string;
        /**
         * Font weight of the column headers
         *
         * @designToken diffviewer.column.header.font.weight
         */
        fontWeight?: string;
        /**
         * Padding of the column headers
         *
         * @designToken diffviewer.column.header.padding
         */
        padding?: string;
    }

    interface Gap {
        /**
         * Background of a row of collapsed lines
         *
         * @designToken diffviewer.gap.background
         */
        background?: string;
        /**
         * Text color of the buttons that show collapsed lines
         *
         * @designToken diffviewer.gap.color
         */
        color?: string;
        /**
         * Padding of a row of collapsed lines
         *
         * @designToken diffviewer.gap.padding
         */
        padding?: string;
        /**
         * Font size of a row of collapsed lines
         *
         * @designToken diffviewer.gap.font.size
         */
        fontSize?: string;
        button?: {
            /**
             * Minimum size of the buttons that show collapsed lines
             *
             * @designToken diffviewer.gap.button.size
             */
            size?: string;
            /**
             * Padding of the buttons that show collapsed lines
             *
             * @designToken diffviewer.gap.button.padding
             */
            padding?: string;
        };
    }

    interface HunkHeader {
        /**
         * Background of the header row of a change in review mode
         *
         * @designToken diffviewer.hunk.header.background
         */
        background?: string;
        /**
         * Text color of the header row of a change
         *
         * @designToken diffviewer.hunk.header.color
         */
        color?: string;
        /**
         * Padding of the header row of a change
         *
         * @designToken diffviewer.hunk.header.padding
         */
        padding?: string;
        /**
         * Space between the parts of the header row of a change
         *
         * @designToken diffviewer.hunk.header.gap
         */
        gap?: string;
        /**
         * Font size of the header row of a change
         *
         * @designToken diffviewer.hunk.header.font.size
         */
        fontSize?: string;
    }

    interface EmptyCell {
        /**
         * Background of the empty side of a split row
         *
         * @designToken diffviewer.empty.cell.background
         */
        background?: string;
    }

    interface Added {
        /**
         * Background of the added lines
         *
         * @designToken diffviewer.added.background
         */
        background?: string;
        /**
         * Background of the line numbers of the added lines
         *
         * @designToken diffviewer.added.line.number.background
         */
        lineNumberBackground?: string;
        /**
         * Color of the line numbers of the added lines
         *
         * @designToken diffviewer.added.line.number.color
         */
        lineNumberColor?: string;
        /**
         * Background of the added words
         *
         * @designToken diffviewer.added.inline.background
         */
        inlineBackground?: string;
        /**
         * Color of the + marker, the added count and the accepted status
         *
         * @designToken diffviewer.added.marker.color
         */
        markerColor?: string;
    }

    interface Removed {
        /**
         * Background of the removed lines
         *
         * @designToken diffviewer.removed.background
         */
        background?: string;
        /**
         * Background of the line numbers of the removed lines
         *
         * @designToken diffviewer.removed.line.number.background
         */
        lineNumberBackground?: string;
        /**
         * Color of the line numbers of the removed lines
         *
         * @designToken diffviewer.removed.line.number.color
         */
        lineNumberColor?: string;
        /**
         * Background of the removed words
         *
         * @designToken diffviewer.removed.inline.background
         */
        inlineBackground?: string;
        /**
         * Color of the - marker, the removed count and the rejected status
         *
         * @designToken diffviewer.removed.marker.color
         */
        markerColor?: string;
    }

    interface Current {
        /**
         * Color of the bar next to the current change
         *
         * @designToken diffviewer.current.border.color
         */
        borderColor?: string;
    }

    interface Highlight {
        /**
         * Color of the keywords in highlighted code
         *
         * @designToken diffviewer.highlight.keyword
         */
        keyword?: string;
        /**
         * Color of the strings and regular expressions in highlighted code
         *
         * @designToken diffviewer.highlight.string
         */
        string?: string;
        /**
         * Color of the numbers and literals in highlighted code
         *
         * @designToken diffviewer.highlight.number
         */
        number?: string;
        /**
         * Color of the comments in highlighted code
         *
         * @designToken diffviewer.highlight.comment
         */
        comment?: string;
        /**
         * Color of the function names and titles in highlighted code
         *
         * @designToken diffviewer.highlight.title
         */
        title?: string;
        /**
         * Color of the types and built-ins in highlighted code
         *
         * @designToken diffviewer.highlight.type
         */
        type?: string;
        /**
         * Color of the attributes and properties in highlighted code
         *
         * @designToken diffviewer.highlight.attribute
         */
        attribute?: string;
        /**
         * Color of the variables and parameters in highlighted code
         *
         * @designToken diffviewer.highlight.variable
         */
        variable?: string;
        /**
         * Color of the tags in highlighted code
         *
         * @designToken diffviewer.highlight.tag
         */
        tag?: string;
        /**
         * Color of the meta information, punctuation and operators in highlighted code
         *
         * @designToken diffviewer.highlight.meta
         */
        meta?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<DiffViewerDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _DiffViewer Design Tokens_
 *
 * @group components
 * @module diffviewer
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface DiffViewerDesignTokens extends DesignTokens<DiffViewerDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: DiffViewerTokenSections.Root;
    /**
     * Used to pass tokens of the header section
     */
    header?: DiffViewerTokenSections.Header;
    /**
     * Used to pass tokens of the button section
     */
    button?: DiffViewerTokenSections.Button;
    /**
     * Used to pass tokens of the code section
     */
    code?: DiffViewerTokenSections.Code;
    /**
     * Used to pass tokens of the line number section
     */
    lineNumber?: DiffViewerTokenSections.LineNumber;
    /**
     * Used to pass tokens of the marker section
     */
    marker?: DiffViewerTokenSections.Marker;
    /**
     * Used to pass tokens of the column header section
     */
    columnHeader?: DiffViewerTokenSections.ColumnHeader;
    /**
     * Used to pass tokens of the gap section
     */
    gap?: DiffViewerTokenSections.Gap;
    /**
     * Used to pass tokens of the hunk header section
     */
    hunkHeader?: DiffViewerTokenSections.HunkHeader;
    /**
     * Used to pass tokens of the empty cell section
     */
    emptyCell?: DiffViewerTokenSections.EmptyCell;
    /**
     * Used to pass tokens of the added section
     */
    added?: DiffViewerTokenSections.Added;
    /**
     * Used to pass tokens of the removed section
     */
    removed?: DiffViewerTokenSections.Removed;
    /**
     * Used to pass tokens of the current section
     */
    current?: DiffViewerTokenSections.Current;
    /**
     * Used to pass tokens of the highlight section
     */
    highlight?: DiffViewerTokenSections.Highlight;
}
