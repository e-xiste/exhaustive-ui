/**
 *
 * PdfViewer Design Tokens
 *
 * @module pdfviewer
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace PdfViewerTokenSections {
    interface Root {
        /**
         * Background of the component
         *
         * @designToken pdfviewer.background
         */
        background?: string;
        /**
         * Text color
         *
         * @designToken pdfviewer.color
         */
        color?: string;
        /**
         * Border color
         *
         * @designToken pdfviewer.border.color
         */
        borderColor?: string;
        /**
         * Border radius
         *
         * @designToken pdfviewer.border.radius
         */
        borderRadius?: string;
        /**
         * Height of the viewer
         *
         * @designToken pdfviewer.height
         */
        height?: string;
        /**
         * Duration of the transitions
         *
         * @designToken pdfviewer.transition.duration
         */
        transitionDuration?: string;
    }

    interface Toolbar {
        /**
         * Background of the toolbar
         *
         * @designToken pdfviewer.toolbar.background
         */
        background?: string;
        /**
         * Border color below the toolbar
         *
         * @designToken pdfviewer.toolbar.border.color
         */
        borderColor?: string;
        /**
         * Padding of the toolbar
         *
         * @designToken pdfviewer.toolbar.padding
         */
        padding?: string;
        /**
         * Space between the groups of controls
         *
         * @designToken pdfviewer.toolbar.gap
         */
        gap?: string;
        /**
         * Space between the controls of a group
         *
         * @designToken pdfviewer.toolbar.group.gap
         */
        groupGap?: string;
    }

    interface ToolbarButton {
        /**
         * Color of the toolbar buttons
         *
         * @designToken pdfviewer.toolbar.button.color
         */
        color?: string;
        /**
         * Color of the toolbar buttons on hover
         *
         * @designToken pdfviewer.toolbar.button.hover.color
         */
        hoverColor?: string;
        /**
         * Background of the toolbar buttons on hover
         *
         * @designToken pdfviewer.toolbar.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Color of a pressed toolbar button
         *
         * @designToken pdfviewer.toolbar.button.pressed.color
         */
        pressedColor?: string;
        /**
         * Background of a pressed toolbar button
         *
         * @designToken pdfviewer.toolbar.button.pressed.background
         */
        pressedBackground?: string;
        /**
         * Width and height of the toolbar buttons
         *
         * @designToken pdfviewer.toolbar.button.size
         */
        size?: string;
        /**
         * Size of the icons of the toolbar buttons
         *
         * @designToken pdfviewer.toolbar.button.icon.size
         */
        iconSize?: string;
        /**
         * Border radius of the toolbar buttons
         *
         * @designToken pdfviewer.toolbar.button.border.radius
         */
        borderRadius?: string;
        /**
         * Opacity of the disabled toolbar buttons
         *
         * @designToken pdfviewer.toolbar.button.disabled.opacity
         */
        disabledOpacity?: string;
        focusRing?: {
            /**
             * Focus ring width of the toolbar buttons
             *
             * @designToken pdfviewer.toolbar.button.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the toolbar buttons
             *
             * @designToken pdfviewer.toolbar.button.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the toolbar buttons
             *
             * @designToken pdfviewer.toolbar.button.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the toolbar buttons
             *
             * @designToken pdfviewer.toolbar.button.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the toolbar buttons
             *
             * @designToken pdfviewer.toolbar.button.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Field {
        /**
         * Background of the page input, the zoom select and the search input
         *
         * @designToken pdfviewer.field.background
         */
        background?: string;
        /**
         * Text color of the fields
         *
         * @designToken pdfviewer.field.color
         */
        color?: string;
        /**
         * Border color of the fields
         *
         * @designToken pdfviewer.field.border.color
         */
        borderColor?: string;
        /**
         * Border color of the fields on hover
         *
         * @designToken pdfviewer.field.hover.border.color
         */
        hoverBorderColor?: string;
        /**
         * Border color of the focused fields
         *
         * @designToken pdfviewer.field.focus.border.color
         */
        focusBorderColor?: string;
        /**
         * Placeholder color of the fields
         *
         * @designToken pdfviewer.field.placeholder.color
         */
        placeholderColor?: string;
        /**
         * Border radius of the fields
         *
         * @designToken pdfviewer.field.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of the fields
         *
         * @designToken pdfviewer.field.padding
         */
        padding?: string;
        /**
         * Font size of the fields
         *
         * @designToken pdfviewer.field.font.size
         */
        fontSize?: string;
        focusRing?: {
            /**
             * Focus ring width of the fields
             *
             * @designToken pdfviewer.field.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the fields
             *
             * @designToken pdfviewer.field.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the fields
             *
             * @designToken pdfviewer.field.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the fields
             *
             * @designToken pdfviewer.field.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the fields
             *
             * @designToken pdfviewer.field.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface PageCount {
        /**
         * Color of the number of pages
         *
         * @designToken pdfviewer.page.count.color
         */
        color?: string;
        /**
         * Font size of the number of pages
         *
         * @designToken pdfviewer.page.count.font.size
         */
        fontSize?: string;
    }

    interface Search {
        /**
         * Background of the search bar
         *
         * @designToken pdfviewer.search.background
         */
        background?: string;
        /**
         * Border color below the search bar
         *
         * @designToken pdfviewer.search.border.color
         */
        borderColor?: string;
        /**
         * Padding of the search bar
         *
         * @designToken pdfviewer.search.padding
         */
        padding?: string;
        /**
         * Space between the controls of the search bar
         *
         * @designToken pdfviewer.search.gap
         */
        gap?: string;
        /**
         * Width of the search input
         *
         * @designToken pdfviewer.search.input.width
         */
        inputWidth?: string;
    }

    interface MatchCount {
        /**
         * Color of the number of matches
         *
         * @designToken pdfviewer.match.count.color
         */
        color?: string;
        /**
         * Font size of the number of matches
         *
         * @designToken pdfviewer.match.count.font.size
         */
        fontSize?: string;
    }

    interface Progress {
        /**
         * Height of the progress bar
         *
         * @designToken pdfviewer.progress.height
         */
        height?: string;
        /**
         * Background of the progress bar
         *
         * @designToken pdfviewer.progress.background
         */
        background?: string;
        /**
         * Background of the loaded part of the progress bar
         *
         * @designToken pdfviewer.progress.value.background
         */
        valueBackground?: string;
    }

    interface Document {
        /**
         * Background behind the pages
         *
         * @designToken pdfviewer.document.background
         */
        background?: string;
        /**
         * Padding around the pages
         *
         * @designToken pdfviewer.document.padding
         */
        padding?: string;
        /**
         * Space between the pages
         *
         * @designToken pdfviewer.document.gap
         */
        gap?: string;
    }

    interface Page {
        /**
         * Background of the pages, white as the paper of the documents
         *
         * @designToken pdfviewer.page.background
         */
        background?: string;
        /**
         * Shadow of the pages
         *
         * @designToken pdfviewer.page.shadow
         */
        shadow?: string;
    }

    interface Placeholder {
        /**
         * Background of the placeholder of a page while it is drawn
         *
         * @designToken pdfviewer.placeholder.background
         */
        background?: string;
        /**
         * Background of the moving shine of the placeholder
         *
         * @designToken pdfviewer.placeholder.shine.background
         */
        shineBackground?: string;
    }

    interface Highlight {
        /**
         * Background of the matches of the search
         *
         * @designToken pdfviewer.highlight.background
         */
        background?: string;
        /**
         * Background of the current match
         *
         * @designToken pdfviewer.highlight.current.background
         */
        currentBackground?: string;
        /**
         * Outline color of the current match
         *
         * @designToken pdfviewer.highlight.current.outline.color
         */
        currentOutlineColor?: string;
    }

    interface Link {
        /**
         * Background of the links of the pages on hover
         *
         * @designToken pdfviewer.link.hover.background
         */
        hoverBackground?: string;
        /**
         * Border radius of the links of the pages
         *
         * @designToken pdfviewer.link.border.radius
         */
        borderRadius?: string;
        focusRing?: {
            /**
             * Focus ring width of the links of the pages
             *
             * @designToken pdfviewer.link.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the links of the pages
             *
             * @designToken pdfviewer.link.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the links of the pages
             *
             * @designToken pdfviewer.link.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the links of the pages
             *
             * @designToken pdfviewer.link.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the links of the pages
             *
             * @designToken pdfviewer.link.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Message {
        /**
         * Padding of the error, empty and password messages
         *
         * @designToken pdfviewer.message.padding
         */
        padding?: string;
        /**
         * Space between the parts of a message
         *
         * @designToken pdfviewer.message.gap
         */
        gap?: string;
        /**
         * Largest width of a message
         *
         * @designToken pdfviewer.message.max.width
         */
        maxWidth?: string;
        /**
         * Text color of the messages
         *
         * @designToken pdfviewer.message.color
         */
        color?: string;
        /**
         * Color of the secondary text of the messages
         *
         * @designToken pdfviewer.message.muted.color
         */
        mutedColor?: string;
        /**
         * Size of the icon of the messages
         *
         * @designToken pdfviewer.message.icon.size
         */
        iconSize?: string;
        /**
         * Color of the icon of the messages
         *
         * @designToken pdfviewer.message.icon.color
         */
        iconColor?: string;
        /**
         * Font weight of the title of the messages
         *
         * @designToken pdfviewer.message.title.font.weight
         */
        titleFontWeight?: string;
        /**
         * Color of the error icon and of the wrong password text
         *
         * @designToken pdfviewer.message.error.color
         */
        errorColor?: string;
    }

    interface PasswordButton {
        /**
         * Background of the button that opens a protected document
         *
         * @designToken pdfviewer.password.button.background
         */
        background?: string;
        /**
         * Text color of the button that opens a protected document
         *
         * @designToken pdfviewer.password.button.color
         */
        color?: string;
        /**
         * Background of the button on hover
         *
         * @designToken pdfviewer.password.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Border radius of the button
         *
         * @designToken pdfviewer.password.button.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of the button
         *
         * @designToken pdfviewer.password.button.padding
         */
        padding?: string;
        /**
         * Font weight of the button
         *
         * @designToken pdfviewer.password.button.font.weight
         */
        fontWeight?: string;
        focusRing?: {
            /**
             * Focus ring width of the button
             *
             * @designToken pdfviewer.password.button.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the button
             *
             * @designToken pdfviewer.password.button.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the button
             *
             * @designToken pdfviewer.password.button.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the button
             *
             * @designToken pdfviewer.password.button.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the button
             *
             * @designToken pdfviewer.password.button.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    /* Static Sections */
    type ColorScheme = CS<PdfViewerDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _PdfViewer Design Tokens_
 *
 * @group components
 * @module pdfviewer
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface PdfViewerDesignTokens extends DesignTokens<PdfViewerDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: PdfViewerTokenSections.Root;
    /**
     * Used to pass tokens of the toolbar section
     */
    toolbar?: PdfViewerTokenSections.Toolbar;
    /**
     * Used to pass tokens of the toolbar button section
     */
    toolbarButton?: PdfViewerTokenSections.ToolbarButton;
    /**
     * Used to pass tokens of the field section
     */
    field?: PdfViewerTokenSections.Field;
    /**
     * Used to pass tokens of the page count section
     */
    pageCount?: PdfViewerTokenSections.PageCount;
    /**
     * Used to pass tokens of the search section
     */
    search?: PdfViewerTokenSections.Search;
    /**
     * Used to pass tokens of the match count section
     */
    matchCount?: PdfViewerTokenSections.MatchCount;
    /**
     * Used to pass tokens of the progress section
     */
    progress?: PdfViewerTokenSections.Progress;
    /**
     * Used to pass tokens of the document section
     */
    document?: PdfViewerTokenSections.Document;
    /**
     * Used to pass tokens of the page section
     */
    page?: PdfViewerTokenSections.Page;
    /**
     * Used to pass tokens of the placeholder section
     */
    placeholder?: PdfViewerTokenSections.Placeholder;
    /**
     * Used to pass tokens of the highlight section
     */
    highlight?: PdfViewerTokenSections.Highlight;
    /**
     * Used to pass tokens of the link section
     */
    link?: PdfViewerTokenSections.Link;
    /**
     * Used to pass tokens of the message section
     */
    message?: PdfViewerTokenSections.Message;
    /**
     * Used to pass tokens of the password button section
     */
    passwordButton?: PdfViewerTokenSections.PasswordButton;
}
