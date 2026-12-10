/**
 *
 * Spreadsheet Design Tokens
 *
 * @module spreadsheet
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace SpreadsheetTokenSections {
    interface Root {
        /**
         * Width of the component
         *
         * @designToken spreadsheet.width
         */
        width?: string;
        /**
         * Background of the component
         *
         * @designToken spreadsheet.background
         */
        background?: string;
        /**
         * Text color of the component
         *
         * @designToken spreadsheet.color
         */
        color?: string;
        /**
         * Border color of the component
         *
         * @designToken spreadsheet.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the component
         *
         * @designToken spreadsheet.border.radius
         */
        borderRadius?: string;
        /**
         * Font size of the component
         *
         * @designToken spreadsheet.font.size
         */
        fontSize?: string;
        /**
         * Transition duration of the component
         *
         * @designToken spreadsheet.transition.duration
         */
        transitionDuration?: string;
        /**
         * Opacity of the disabled component
         *
         * @designToken spreadsheet.disabled.opacity
         */
        disabledOpacity?: string;
        /**
         * Border color of the invalid component
         *
         * @designToken spreadsheet.invalid.border.color
         */
        invalidBorderColor?: string;
        /**
         * Focus ring of the component
         */
        focusRing?: {
            /**
             * Width of the focus ring of the component
             *
             * @designToken spreadsheet.focus.ring.width
             */
            width?: string;
            /**
             * Style of the focus ring of the component
             *
             * @designToken spreadsheet.focus.ring.style
             */
            style?: string;
            /**
             * Color of the focus ring of the component
             *
             * @designToken spreadsheet.focus.ring.color
             */
            color?: string;
            /**
             * Offset of the focus ring of the component
             *
             * @designToken spreadsheet.focus.ring.offset
             */
            offset?: string;
            /**
             * Shadow of the focus ring of the component
             *
             * @designToken spreadsheet.focus.ring.shadow
             */
            shadow?: string;
        };
        /**
         * Small size of the component
         */
        sm?: {
            /**
             * Font size of the small size of the component
             *
             * @designToken spreadsheet.sm.font.size
             */
            fontSize?: string;
        };
        /**
         * Large size of the component
         */
        lg?: {
            /**
             * Font size of the large size of the component
             *
             * @designToken spreadsheet.lg.font.size
             */
            fontSize?: string;
        };
    }
    interface Toolbar {
        /**
         * Padding of the toolbar
         *
         * @designToken spreadsheet.toolbar.padding
         */
        padding?: string;
        /**
         * Gap between the items of the toolbar
         *
         * @designToken spreadsheet.toolbar.gap
         */
        gap?: string;
        /**
         * Color of the labels of the toolbar
         *
         * @designToken spreadsheet.toolbar.label.color
         */
        labelColor?: string;
        /**
         * Buttons of the toolbar
         */
        button?: {
            /**
             * Size of the buttons of the toolbar
             *
             * @designToken spreadsheet.toolbar.button.size
             */
            size?: string;
            /**
             * Padding of the buttons of the toolbar
             *
             * @designToken spreadsheet.toolbar.button.padding
             */
            padding?: string;
            /**
             * Border radius of the buttons of the toolbar
             *
             * @designToken spreadsheet.toolbar.button.border.radius
             */
            borderRadius?: string;
            /**
             * Color of the buttons of the toolbar
             *
             * @designToken spreadsheet.toolbar.button.color
             */
            color?: string;
            /**
             * Hover color of the buttons of the toolbar
             *
             * @designToken spreadsheet.toolbar.button.hover.color
             */
            hoverColor?: string;
            /**
             * Pressed color of the buttons of the toolbar
             *
             * @designToken spreadsheet.toolbar.button.pressed.color
             */
            pressedColor?: string;
            /**
             * Hover background of the buttons of the toolbar
             *
             * @designToken spreadsheet.toolbar.button.hover.background
             */
            hoverBackground?: string;
            /**
             * Pressed background of the buttons of the toolbar
             *
             * @designToken spreadsheet.toolbar.button.pressed.background
             */
            pressedBackground?: string;
            /**
             * Pressed border color of the buttons of the toolbar
             *
             * @designToken spreadsheet.toolbar.button.pressed.border.color
             */
            pressedBorderColor?: string;
        };
        /**
         * Background of the toolbar
         *
         * @designToken spreadsheet.toolbar.background
         */
        background?: string;
        /**
         * Border color of the toolbar
         *
         * @designToken spreadsheet.toolbar.border.color
         */
        borderColor?: string;
        /**
         * Background of the format select
         *
         * @designToken spreadsheet.toolbar.select.background
         */
        selectBackground?: string;
        /**
         * Border color of the format select
         *
         * @designToken spreadsheet.toolbar.select.border.color
         */
        selectBorderColor?: string;
    }
    interface FormulaBar {
        /**
         * Height of the formula bar
         *
         * @designToken spreadsheet.formula.bar.height
         */
        height?: string;
        /**
         * Font family of the name box and the formulas
         *
         * @designToken spreadsheet.formula.bar.font.family
         */
        fontFamily?: string;
        /**
         * Width of the name box
         *
         * @designToken spreadsheet.formula.bar.name.box.width
         */
        nameBoxWidth?: string;
        /**
         * Color of the fx label
         *
         * @designToken spreadsheet.formula.bar.label.color
         */
        labelColor?: string;
        /**
         * Background of the formula bar
         *
         * @designToken spreadsheet.formula.bar.background
         */
        background?: string;
        /**
         * Border color of the formula bar
         *
         * @designToken spreadsheet.formula.bar.border.color
         */
        borderColor?: string;
    }
    interface Header {
        /**
         * Font size of the column and row headers
         *
         * @designToken spreadsheet.header.font.size
         */
        fontSize?: string;
        /**
         * Font weight of the column captions
         *
         * @designToken spreadsheet.header.caption.font.weight
         */
        captionFontWeight?: string;
        /**
         * Background of the column and row headers
         *
         * @designToken spreadsheet.header.background
         */
        background?: string;
        /**
         * Text color of the column and row headers
         *
         * @designToken spreadsheet.header.color
         */
        color?: string;
        /**
         * Border color of the column and row headers
         *
         * @designToken spreadsheet.header.border.color
         */
        borderColor?: string;
        /**
         * Color of the column captions
         *
         * @designToken spreadsheet.header.caption.color
         */
        captionColor?: string;
        /**
         * Background of the headers of the selection
         *
         * @designToken spreadsheet.header.selected.background
         */
        selectedBackground?: string;
        /**
         * Text color of the headers of the selection
         *
         * @designToken spreadsheet.header.selected.color
         */
        selectedColor?: string;
    }
    interface Cell {
        /**
         * Background of the cells
         *
         * @designToken spreadsheet.cell.background
         */
        background?: string;
        /**
         * Padding of the cells
         *
         * @designToken spreadsheet.cell.padding
         */
        padding?: string;
        /**
         * Text color of the cells with an error
         *
         * @designToken spreadsheet.cell.error.color
         */
        errorColor?: string;
        /**
         * Text color of the invalid cells
         *
         * @designToken spreadsheet.cell.invalid.color
         */
        invalidColor?: string;
        /**
         * Text color of the read-only cells
         *
         * @designToken spreadsheet.cell.readonly.color
         */
        readonlyColor?: string;
    }
    interface Gridline {
        /**
         * Color of the lines between the cells
         *
         * @designToken spreadsheet.gridline.color
         */
        color?: string;
    }
    interface Frozen {
        /**
         * Width of the line after the frozen rows and columns
         *
         * @designToken spreadsheet.frozen.divider.width
         */
        dividerWidth?: string;
        /**
         * Color of the line after the frozen rows and columns
         *
         * @designToken spreadsheet.frozen.divider.color
         */
        dividerColor?: string;
    }
    interface ActiveCell {
        /**
         * Outline color of the active cell
         *
         * @designToken spreadsheet.active.cell.outline.color
         */
        outlineColor?: string;
        /**
         * Outline width of the active cell
         *
         * @designToken spreadsheet.active.cell.outline.width
         */
        outlineWidth?: string;
    }
    interface Selection {
        /**
         * Background of the selected cells
         *
         * @designToken spreadsheet.selection.background
         */
        background?: string;
    }
    interface FillHandle {
        /**
         * Size of the fill handle
         *
         * @designToken spreadsheet.fill.handle.size
         */
        size?: string;
        /**
         * Background of the fill handle
         *
         * @designToken spreadsheet.fill.handle.background
         */
        background?: string;
        /**
         * Border color of the fill handle
         *
         * @designToken spreadsheet.fill.handle.border.color
         */
        borderColor?: string;
    }
    interface Editor {
        /**
         * Background of the cell editor
         *
         * @designToken spreadsheet.editor.background
         */
        background?: string;
        /**
         * Text color of the cell editor
         *
         * @designToken spreadsheet.editor.color
         */
        color?: string;
        /**
         * Shadow of the cell editor
         *
         * @designToken spreadsheet.editor.shadow
         */
        shadow?: string;
    }
    interface Reference {
        /**
         * First color of the references of a formula
         *
         * @designToken spreadsheet.reference.color1
         */
        color1?: string;
        /**
         * Second color of the references of a formula
         *
         * @designToken spreadsheet.reference.color2
         */
        color2?: string;
        /**
         * Third color of the references of a formula
         *
         * @designToken spreadsheet.reference.color3
         */
        color3?: string;
        /**
         * Fourth color of the references of a formula
         *
         * @designToken spreadsheet.reference.color4
         */
        color4?: string;
        /**
         * Fifth color of the references of a formula
         *
         * @designToken spreadsheet.reference.color5
         */
        color5?: string;
    }
    interface Suggestions {
        /**
         * Background of the function suggestions and the signature hint
         *
         * @designToken spreadsheet.suggestions.background
         */
        background?: string;
        /**
         * Border color of the function suggestions
         *
         * @designToken spreadsheet.suggestions.border.color
         */
        borderColor?: string;
        /**
         * Text color of the function suggestions
         *
         * @designToken spreadsheet.suggestions.color
         */
        color?: string;
        /**
         * Border radius of the function suggestions
         *
         * @designToken spreadsheet.suggestions.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of the function suggestions
         *
         * @designToken spreadsheet.suggestions.shadow
         */
        shadow?: string;
        /**
         * Padding of the function suggestions
         *
         * @designToken spreadsheet.suggestions.padding
         */
        padding?: string;
        /**
         * Color of the descriptions of the functions
         *
         * @designToken spreadsheet.suggestions.description.color
         */
        descriptionColor?: string;
        /**
         * Options of the function suggestions
         */
        option?: {
            /**
             * Padding of the options of the function suggestions
             *
             * @designToken spreadsheet.suggestions.option.padding
             */
            padding?: string;
            /**
             * Border radius of the options of the function suggestions
             *
             * @designToken spreadsheet.suggestions.option.border.radius
             */
            borderRadius?: string;
            /**
             * Active background of the options of the function suggestions
             *
             * @designToken spreadsheet.suggestions.option.active.background
             */
            activeBackground?: string;
            /**
             * Active color of the options of the function suggestions
             *
             * @designToken spreadsheet.suggestions.option.active.color
             */
            activeColor?: string;
        };
    }
    interface StatusBar {
        /**
         * Padding of the status bar
         *
         * @designToken spreadsheet.status.bar.padding
         */
        padding?: string;
        /**
         * Gap between the items of the status bar
         *
         * @designToken spreadsheet.status.bar.gap
         */
        gap?: string;
        /**
         * Font size of the status bar
         *
         * @designToken spreadsheet.status.bar.font.size
         */
        fontSize?: string;
        /**
         * Text color of the status bar
         *
         * @designToken spreadsheet.status.bar.color
         */
        color?: string;
        /**
         * Color of the values of the status bar
         *
         * @designToken spreadsheet.status.bar.value.color
         */
        valueColor?: string;
        /**
         * Background of the status bar
         *
         * @designToken spreadsheet.status.bar.background
         */
        background?: string;
        /**
         * Border color of the status bar
         *
         * @designToken spreadsheet.status.bar.border.color
         */
        borderColor?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<SpreadsheetDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _Spreadsheet Design Tokens_
 *
 * @group components
 * @module spreadsheet
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface SpreadsheetDesignTokens extends DesignTokens<SpreadsheetDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: SpreadsheetTokenSections.Root;
    /**
     * Used to pass tokens of the toolbar section
     */
    toolbar?: SpreadsheetTokenSections.Toolbar;
    /**
     * Used to pass tokens of the formula bar section
     */
    formulaBar?: SpreadsheetTokenSections.FormulaBar;
    /**
     * Used to pass tokens of the header section
     */
    header?: SpreadsheetTokenSections.Header;
    /**
     * Used to pass tokens of the cell section
     */
    cell?: SpreadsheetTokenSections.Cell;
    /**
     * Used to pass tokens of the gridline section
     */
    gridline?: SpreadsheetTokenSections.Gridline;
    /**
     * Used to pass tokens of the frozen section
     */
    frozen?: SpreadsheetTokenSections.Frozen;
    /**
     * Used to pass tokens of the active cell section
     */
    activeCell?: SpreadsheetTokenSections.ActiveCell;
    /**
     * Used to pass tokens of the selection section
     */
    selection?: SpreadsheetTokenSections.Selection;
    /**
     * Used to pass tokens of the fill handle section
     */
    fillHandle?: SpreadsheetTokenSections.FillHandle;
    /**
     * Used to pass tokens of the editor section
     */
    editor?: SpreadsheetTokenSections.Editor;
    /**
     * Used to pass tokens of the reference section
     */
    reference?: SpreadsheetTokenSections.Reference;
    /**
     * Used to pass tokens of the suggestions section
     */
    suggestions?: SpreadsheetTokenSections.Suggestions;
    /**
     * Used to pass tokens of the status bar section
     */
    statusBar?: SpreadsheetTokenSections.StatusBar;
}
