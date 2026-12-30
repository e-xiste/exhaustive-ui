/**
 *
 * CodeEditor Design Tokens
 *
 * @module codeeditor
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace CodeEditorTokenSections {
    interface Root {
        /**
         * Background
         *
         * @designToken codeeditor.background
         */
        background?: string;
        /**
         * Background in disabled state
         *
         * @designToken codeeditor.disabled.background
         */
        disabledBackground?: string;
        /**
         * Background of the filled variant
         *
         * @designToken codeeditor.filled.background
         */
        filledBackground?: string;
        /**
         * Text color of the code without a syntax color, and of the interface
         *
         * @designToken codeeditor.color
         */
        color?: string;
        /**
         * Border color
         *
         * @designToken codeeditor.border.color
         */
        borderColor?: string;
        /**
         * Hover border color
         *
         * @designToken codeeditor.hover.border.color
         */
        hoverBorderColor?: string;
        /**
         * Border color while the code or a text field has the focus
         *
         * @designToken codeeditor.focus.border.color
         */
        focusBorderColor?: string;
        /**
         * Border color in invalid state
         *
         * @designToken codeeditor.invalid.border.color
         */
        invalidBorderColor?: string;
        /**
         * Border radius
         *
         * @designToken codeeditor.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow
         *
         * @designToken codeeditor.shadow
         */
        shadow?: string;
        /**
         * Transition duration
         *
         * @designToken codeeditor.transition.duration
         */
        transitionDuration?: string;
        /**
         * Focus ring
         */
        focusRing?: {
            /**
             * Focus ring of the component while the code has the focus, width
             *
             * @designToken codeeditor.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring of the component while the code has the focus, style
             *
             * @designToken codeeditor.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring of the component while the code has the focus, color
             *
             * @designToken codeeditor.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring of the component while the code has the focus, offset
             *
             * @designToken codeeditor.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring of the component while the code has the focus, shadow
             *
             * @designToken codeeditor.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Toolbar {
        /**
         * Background of the toolbar
         *
         * @designToken codeeditor.toolbar.background
         */
        background?: string;
        /**
         * Padding of the toolbar and of the bars under it
         *
         * @designToken codeeditor.toolbar.padding
         */
        padding?: string;
        /**
         * Gap between the controls of the bars
         *
         * @designToken codeeditor.toolbar.gap
         */
        gap?: string;
    }

    interface Panel {
        /**
         * Background of the search bar, the AI bar and the problems panel
         *
         * @designToken codeeditor.panel.background
         */
        background?: string;
        /**
         * Color of the secondary texts of the bars and of the problems panel
         *
         * @designToken codeeditor.panel.muted.color
         */
        mutedColor?: string;
    }

    interface Button {
        /**
         * Height of the buttons and of the text fields
         *
         * @designToken codeeditor.button.height
         */
        height?: string;
        /**
         * Horizontal padding of the buttons and of the text fields
         *
         * @designToken codeeditor.button.padding.x
         */
        paddingX?: string;
        /**
         * Border radius of the buttons and of the text fields
         *
         * @designToken codeeditor.button.border.radius
         */
        borderRadius?: string;
        /**
         * Text color of a button
         *
         * @designToken codeeditor.button.color
         */
        color?: string;
        /**
         * Hover background of a button
         *
         * @designToken codeeditor.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Background of a pressed button
         *
         * @designToken codeeditor.button.active.background
         */
        activeBackground?: string;
        /**
         * Text color of a pressed button
         *
         * @designToken codeeditor.button.active.color
         */
        activeColor?: string;
        /**
         * Text color of a disabled button
         *
         * @designToken codeeditor.button.disabled.color
         */
        disabledColor?: string;
        /**
         * Font size of the buttons and of the bars
         *
         * @designToken codeeditor.button.font.size
         */
        fontSize?: string;
        /**
         * Icon size of a button
         *
         * @designToken codeeditor.button.icon.size
         */
        iconSize?: string;
        /**
         * Background of the main button of the AI bar
         *
         * @designToken codeeditor.button.primary.background
         */
        primaryBackground?: string;
        /**
         * Hover background of the main button of the AI bar
         *
         * @designToken codeeditor.button.primary.hover.background
         */
        primaryHoverBackground?: string;
        /**
         * Text color of the main button of the AI bar
         *
         * @designToken codeeditor.button.primary.color
         */
        primaryColor?: string;
        /**
         * Focus ring
         */
        focusRing?: {
            /**
             * Focus ring of a button, width
             *
             * @designToken codeeditor.button.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring of a button, style
             *
             * @designToken codeeditor.button.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring of a button, color
             *
             * @designToken codeeditor.button.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring of a button, offset
             *
             * @designToken codeeditor.button.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring of a button, shadow
             *
             * @designToken codeeditor.button.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Input {
        /**
         * Background of the text fields of the bars
         *
         * @designToken codeeditor.input.background
         */
        background?: string;
        /**
         * Text color of the text fields of the bars
         *
         * @designToken codeeditor.input.color
         */
        color?: string;
        /**
         * Border color of the text fields of the bars
         *
         * @designToken codeeditor.input.border.color
         */
        borderColor?: string;
        /**
         * Placeholder color of the text fields of the bars
         *
         * @designToken codeeditor.input.placeholder.color
         */
        placeholderColor?: string;
    }

    interface Code {
        /**
         * Font family of the code
         *
         * @designToken codeeditor.code.font.family
         */
        fontFamily?: string;
        /**
         * Font size of the code
         *
         * @designToken codeeditor.code.font.size
         */
        fontSize?: string;
        /**
         * Line height of the code, without a unit
         *
         * @designToken codeeditor.code.line.height
         */
        lineHeight?: string;
        /**
         * Padding at the end of a line
         *
         * @designToken codeeditor.code.padding.x
         */
        paddingX?: string;
        /**
         * Padding above and below the code
         *
         * @designToken codeeditor.code.padding.y
         */
        paddingY?: string;
        /**
         * Minimum height of the code area
         *
         * @designToken codeeditor.code.min.height
         */
        minHeight?: string;
        /**
         * Color of the caret
         *
         * @designToken codeeditor.code.cursor.color
         */
        cursorColor?: string;
        /**
         * Placeholder color of the code
         *
         * @designToken codeeditor.code.placeholder.color
         */
        placeholderColor?: string;
        /**
         * Small size
         */
        sm?: {
            /**
             * Font size of the code in small size
             *
             * @designToken codeeditor.code.sm.font.size
             */
            fontSize?: string;
        };
        /**
         * Large size
         */
        lg?: {
            /**
             * Font size of the code in large size
             *
             * @designToken codeeditor.code.lg.font.size
             */
            fontSize?: string;
        };
    }

    interface Gutter {
        /**
         * Color of the line numbers
         *
         * @designToken codeeditor.gutter.color
         */
        color?: string;
        /**
         * Color of the number of the active line
         *
         * @designToken codeeditor.gutter.active.color
         */
        activeColor?: string;
    }

    interface ActiveLine {
        /**
         * Background of the active line
         *
         * @designToken codeeditor.active.line.background
         */
        background?: string;
    }

    interface Selection {
        /**
         * Background of the selection
         *
         * @designToken codeeditor.selection.background
         */
        background?: string;
        /**
         * Background of the texts equal to the selection
         *
         * @designToken codeeditor.selection.match.background
         */
        matchBackground?: string;
    }

    interface Bracket {
        /**
         * Background of the pair of the bracket next to the caret
         *
         * @designToken codeeditor.bracket.background
         */
        background?: string;
        /**
         * Border color of the pair of the bracket next to the caret
         *
         * @designToken codeeditor.bracket.border.color
         */
        borderColor?: string;
    }

    interface Search {
        /**
         * Background of a match of the search
         *
         * @designToken codeeditor.search.match.background
         */
        matchBackground?: string;
        /**
         * Text color of a match of the search
         *
         * @designToken codeeditor.search.match.color
         */
        matchColor?: string;
    }

    interface Added {
        /**
         * Background of a line added by a proposal
         *
         * @designToken codeeditor.added.background
         */
        background?: string;
        /**
         * Color of the sign of a line added by a proposal
         *
         * @designToken codeeditor.added.color
         */
        color?: string;
    }

    interface Removed {
        /**
         * Background of a line removed by a proposal
         *
         * @designToken codeeditor.removed.background
         */
        background?: string;
        /**
         * Color of the sign of a line removed by a proposal
         *
         * @designToken codeeditor.removed.color
         */
        color?: string;
    }

    interface Overlay {
        /**
         * Background of the completion list and of the tooltips
         *
         * @designToken codeeditor.overlay.background
         */
        background?: string;
        /**
         * Text color of the completion list and of the tooltips
         *
         * @designToken codeeditor.overlay.color
         */
        color?: string;
        /**
         * Border color of the completion list and of the tooltips
         *
         * @designToken codeeditor.overlay.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the completion list and of the tooltips
         *
         * @designToken codeeditor.overlay.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of the completion list and of the tooltips
         *
         * @designToken codeeditor.overlay.shadow
         */
        shadow?: string;
        /**
         * Background of the selected entry of the completion list
         *
         * @designToken codeeditor.overlay.selected.background
         */
        selectedBackground?: string;
        /**
         * Text color of the selected entry of the completion list
         *
         * @designToken codeeditor.overlay.selected.color
         */
        selectedColor?: string;
        /**
         * Color of the detail of an entry of the completion list
         *
         * @designToken codeeditor.overlay.detail.color
         */
        detailColor?: string;
    }

    interface Problem {
        /**
         * Color of an error
         *
         * @designToken codeeditor.problem.error.color
         */
        errorColor?: string;
        /**
         * Color of a warning
         *
         * @designToken codeeditor.problem.warning.color
         */
        warningColor?: string;
        /**
         * Color of an information
         *
         * @designToken codeeditor.problem.info.color
         */
        infoColor?: string;
        /**
         * Maximum height of the problems panel
         *
         * @designToken codeeditor.problem.panel.max.height
         */
        panelMaxHeight?: string;
    }

    interface StatusBar {
        /**
         * Gap between the texts of the status bar
         *
         * @designToken codeeditor.status.bar.gap
         */
        gap?: string;
        /**
         * Padding of the status bar
         *
         * @designToken codeeditor.status.bar.padding
         */
        padding?: string;
        /**
         * Text color of the status bar
         *
         * @designToken codeeditor.status.bar.color
         */
        color?: string;
        /**
         * Font size of the status bar
         *
         * @designToken codeeditor.status.bar.font.size
         */
        fontSize?: string;
    }

    interface Syntax {
        /**
         * Color of keywords, tags and constants
         *
         * @designToken codeeditor.syntax.keyword.color
         */
        keywordColor?: string;
        /**
         * Color of texts
         *
         * @designToken codeeditor.syntax.string.color
         */
        stringColor?: string;
        /**
         * Color of numbers
         *
         * @designToken codeeditor.syntax.number.color
         */
        numberColor?: string;
        /**
         * Color of comments
         *
         * @designToken codeeditor.syntax.comment.color
         */
        commentColor?: string;
        /**
         * Color of properties and attributes
         *
         * @designToken codeeditor.syntax.property.color
         */
        propertyColor?: string;
        /**
         * Color of functions and links
         *
         * @designToken codeeditor.syntax.function.color
         */
        functionColor?: string;
        /**
         * Color of types
         *
         * @designToken codeeditor.syntax.type.color
         */
        typeColor?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<CodeEditorDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _CodeEditor Design Tokens_
 *
 * @group components
 * @module codeeditor
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface CodeEditorDesignTokens extends DesignTokens<CodeEditorDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: CodeEditorTokenSections.Root;
    /**
     * Used to pass tokens of the toolbar section
     */
    toolbar?: CodeEditorTokenSections.Toolbar;
    /**
     * Used to pass tokens of the panel section
     */
    panel?: CodeEditorTokenSections.Panel;
    /**
     * Used to pass tokens of the button section
     */
    button?: CodeEditorTokenSections.Button;
    /**
     * Used to pass tokens of the input section
     */
    input?: CodeEditorTokenSections.Input;
    /**
     * Used to pass tokens of the code section
     */
    code?: CodeEditorTokenSections.Code;
    /**
     * Used to pass tokens of the gutter section
     */
    gutter?: CodeEditorTokenSections.Gutter;
    /**
     * Used to pass tokens of the active line section
     */
    activeLine?: CodeEditorTokenSections.ActiveLine;
    /**
     * Used to pass tokens of the selection section
     */
    selection?: CodeEditorTokenSections.Selection;
    /**
     * Used to pass tokens of the bracket section
     */
    bracket?: CodeEditorTokenSections.Bracket;
    /**
     * Used to pass tokens of the search section
     */
    search?: CodeEditorTokenSections.Search;
    /**
     * Used to pass tokens of the added section
     */
    added?: CodeEditorTokenSections.Added;
    /**
     * Used to pass tokens of the removed section
     */
    removed?: CodeEditorTokenSections.Removed;
    /**
     * Used to pass tokens of the overlay section
     */
    overlay?: CodeEditorTokenSections.Overlay;
    /**
     * Used to pass tokens of the problem section
     */
    problem?: CodeEditorTokenSections.Problem;
    /**
     * Used to pass tokens of the status bar section
     */
    statusBar?: CodeEditorTokenSections.StatusBar;
    /**
     * Used to pass tokens of the syntax section
     */
    syntax?: CodeEditorTokenSections.Syntax;
}
