/**
 *
 * PivotGrid Design Tokens
 *
 * @module pivotgrid
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace PivotGridTokenSections {
    interface Root {
        /**
         * Background of the component
         *
         * @designToken pivotgrid.background
         */
        background?: string;
        /**
         * Text color of the component
         *
         * @designToken pivotgrid.color
         */
        color?: string;
        /**
         * Border color of the component
         *
         * @designToken pivotgrid.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the component
         *
         * @designToken pivotgrid.border.radius
         */
        borderRadius?: string;
        /**
         * Font size of the component
         *
         * @designToken pivotgrid.font.size
         */
        fontSize?: string;
        /**
         * Transition duration of the component
         *
         * @designToken pivotgrid.transition.duration
         */
        transitionDuration?: string;
        /**
         * Opacity of the disabled component
         *
         * @designToken pivotgrid.disabled.opacity
         */
        disabledOpacity?: string;
        /**
         * Focus ring of the root
         */
        focusRing?: {
            /**
             * Width of the focus ring of the component
             *
             * @designToken pivotgrid.focus.ring.width
             */
            width?: string;
            /**
             * Style of the focus ring of the component
             *
             * @designToken pivotgrid.focus.ring.style
             */
            style?: string;
            /**
             * Color of the focus ring of the component
             *
             * @designToken pivotgrid.focus.ring.color
             */
            color?: string;
            /**
             * Offset of the focus ring of the component
             *
             * @designToken pivotgrid.focus.ring.offset
             */
            offset?: string;
            /**
             * Shadow of the focus ring of the component
             *
             * @designToken pivotgrid.focus.ring.shadow
             */
            shadow?: string;
        };
        /**
         * Sm of the root
         */
        sm?: {
            /**
             * Font size of the small component
             *
             * @designToken pivotgrid.sm.font.size
             */
            fontSize?: string;
        };
        /**
         * Lg of the root
         */
        lg?: {
            /**
             * Font size of the large component
             *
             * @designToken pivotgrid.lg.font.size
             */
            fontSize?: string;
        };
    }
    interface Toolbar {
        /**
         * Padding of the toolbar
         *
         * @designToken pivotgrid.toolbar.padding
         */
        padding?: string;
        /**
         * Gap between the items of the toolbar
         *
         * @designToken pivotgrid.toolbar.gap
         */
        gap?: string;
        /**
         * Button of the toolbar
         */
        button?: {
            /**
             * Size of the buttons of the toolbar
             *
             * @designToken pivotgrid.toolbar.button.size
             */
            size?: string;
            /**
             * Padding of the buttons of the toolbar
             *
             * @designToken pivotgrid.toolbar.button.padding
             */
            padding?: string;
            /**
             * Border radius of the buttons of the toolbar
             *
             * @designToken pivotgrid.toolbar.button.border.radius
             */
            borderRadius?: string;
            /**
             * Text color of the buttons of the toolbar
             *
             * @designToken pivotgrid.toolbar.button.color
             */
            color?: string;
            /**
             * Background of the hovered buttons of the toolbar
             *
             * @designToken pivotgrid.toolbar.button.hover.background
             */
            hoverBackground?: string;
            /**
             * Background of the pressed buttons of the toolbar
             *
             * @designToken pivotgrid.toolbar.button.pressed.background
             */
            pressedBackground?: string;
            /**
             * Text color of the pressed buttons of the toolbar
             *
             * @designToken pivotgrid.toolbar.button.pressed.color
             */
            pressedColor?: string;
        };
        /**
         * Background of the toolbar
         *
         * @designToken pivotgrid.toolbar.background
         */
        background?: string;
        /**
         * Border color of the toolbar
         *
         * @designToken pivotgrid.toolbar.border.color
         */
        borderColor?: string;
    }
    interface FieldPanel {
        /**
         * Width of the field panel
         *
         * @designToken pivotgrid.field.panel.width
         */
        width?: string;
        /**
         * Padding of the field panel
         *
         * @designToken pivotgrid.field.panel.padding
         */
        padding?: string;
        /**
         * Gap between the zones of the field panel
         *
         * @designToken pivotgrid.field.panel.gap
         */
        gap?: string;
        /**
         * Background of the field panel
         *
         * @designToken pivotgrid.field.panel.background
         */
        background?: string;
        /**
         * Border color of the field panel
         *
         * @designToken pivotgrid.field.panel.border.color
         */
        borderColor?: string;
        /**
         * Text color of the titles of the zones
         *
         * @designToken pivotgrid.field.panel.title.color
         */
        titleColor?: string;
    }
    interface Zone {
        /**
         * Padding of the zones
         *
         * @designToken pivotgrid.zone.padding
         */
        padding?: string;
        /**
         * Gap between the fields of a zone
         *
         * @designToken pivotgrid.zone.gap
         */
        gap?: string;
        /**
         * Smallest height of the zones
         *
         * @designToken pivotgrid.zone.min.height
         */
        minHeight?: string;
        /**
         * Border radius of the zones
         *
         * @designToken pivotgrid.zone.border.radius
         */
        borderRadius?: string;
        /**
         * Border color of the zones
         *
         * @designToken pivotgrid.zone.border.color
         */
        borderColor?: string;
        /**
         * Background of the zone under a dragged field
         *
         * @designToken pivotgrid.zone.over.background
         */
        overBackground?: string;
        /**
         * Border color of the zone under a dragged field
         *
         * @designToken pivotgrid.zone.over.border.color
         */
        overBorderColor?: string;
        /**
         * Text color of an empty zone
         *
         * @designToken pivotgrid.zone.empty.color
         */
        emptyColor?: string;
        /**
         * Color of the place where a dragged field lands
         *
         * @designToken pivotgrid.zone.drop.color
         */
        dropColor?: string;
    }
    interface Chip {
        /**
         * Height of the fields
         *
         * @designToken pivotgrid.chip.height
         */
        height?: string;
        /**
         * Gap between the parts of a field
         *
         * @designToken pivotgrid.chip.gap
         */
        gap?: string;
        /**
         * Border radius of the fields
         *
         * @designToken pivotgrid.chip.border.radius
         */
        borderRadius?: string;
        /**
         * Button of the chip
         */
        button?: {
            /**
             * Size of the buttons of the fields
             *
             * @designToken pivotgrid.chip.button.size
             */
            size?: string;
            /**
             * Border radius of the buttons of the fields
             *
             * @designToken pivotgrid.chip.button.border.radius
             */
            borderRadius?: string;
            /**
             * Color of the buttons of the fields
             *
             * @designToken pivotgrid.chip.button.color
             */
            color?: string;
            /**
             * Background of the hovered buttons of the fields
             *
             * @designToken pivotgrid.chip.button.hover.background
             */
            hoverBackground?: string;
            /**
             * Color of the hovered buttons of the fields
             *
             * @designToken pivotgrid.chip.button.hover.color
             */
            hoverColor?: string;
            /**
             * Color of the filter button of a filtered field
             *
             * @designToken pivotgrid.chip.button.active.color
             */
            activeColor?: string;
        };
        /**
         * Background of the fields
         *
         * @designToken pivotgrid.chip.background
         */
        background?: string;
        /**
         * Border color of the fields
         *
         * @designToken pivotgrid.chip.border.color
         */
        borderColor?: string;
        /**
         * Text color of the fields
         *
         * @designToken pivotgrid.chip.color
         */
        color?: string;
    }
    interface Header {
        /**
         * Font size of the column headers
         *
         * @designToken pivotgrid.header.font.size
         */
        fontSize?: string;
        /**
         * Font weight of the column headers
         *
         * @designToken pivotgrid.header.font.weight
         */
        fontWeight?: string;
        /**
         * Background of the column headers
         *
         * @designToken pivotgrid.header.background
         */
        background?: string;
        /**
         * Text color of the column headers
         *
         * @designToken pivotgrid.header.color
         */
        color?: string;
        /**
         * Text color of the group and total headers
         *
         * @designToken pivotgrid.header.strong.color
         */
        strongColor?: string;
        /**
         * Border color of the column headers
         *
         * @designToken pivotgrid.header.border.color
         */
        borderColor?: string;
        /**
         * Background of the hovered sortable headers
         *
         * @designToken pivotgrid.header.hover.background
         */
        hoverBackground?: string;
        /**
         * Color of the sort icon
         *
         * @designToken pivotgrid.header.sorted.color
         */
        sortedColor?: string;
    }
    interface Row {
        /**
         * Border color of the cells
         *
         * @designToken pivotgrid.row.border.color
         */
        borderColor?: string;
        /**
         * Background of the hovered rows
         *
         * @designToken pivotgrid.row.hover.background
         */
        hoverBackground?: string;
    }
    interface Cell {
        /**
         * Padding of the cells
         *
         * @designToken pivotgrid.cell.padding
         */
        padding?: string;
        /**
         * Background of the selected cells
         *
         * @designToken pivotgrid.cell.selected.background
         */
        selectedBackground?: string;
        /**
         * Text color of the selected cells
         *
         * @designToken pivotgrid.cell.selected.color
         */
        selectedColor?: string;
        /**
         * Text color of the empty cells and of the empty grid
         *
         * @designToken pivotgrid.cell.empty.color
         */
        emptyColor?: string;
    }
    interface Group {
        /**
         * Font weight of the group rows and the totals
         *
         * @designToken pivotgrid.group.font.weight
         */
        fontWeight?: string;
    }
    interface Total {
        /**
         * Background of the total rows and columns
         *
         * @designToken pivotgrid.total.background
         */
        background?: string;
    }
    interface Focus {
        /**
         * Width of the outline of the focused cell
         *
         * @designToken pivotgrid.focus.width
         */
        width?: string;
        /**
         * Color of the outline of the focused cell
         *
         * @designToken pivotgrid.focus.color
         */
        color?: string;
    }
    interface Heatmap {
        /**
         * Color of the heat map, mixed into the cells by their value
         *
         * @designToken pivotgrid.heatmap.color
         */
        color?: string;
    }
    interface StatusBar {
        /**
         * Padding of the status bar
         *
         * @designToken pivotgrid.status.bar.padding
         */
        padding?: string;
        /**
         * Height of the status bar
         *
         * @designToken pivotgrid.status.bar.height
         */
        height?: string;
        /**
         * Gap between the items of the status bar
         *
         * @designToken pivotgrid.status.bar.gap
         */
        gap?: string;
        /**
         * Font size of the status bar
         *
         * @designToken pivotgrid.status.bar.font.size
         */
        fontSize?: string;
        /**
         * Background of the status bar
         *
         * @designToken pivotgrid.status.bar.background
         */
        background?: string;
        /**
         * Border color of the status bar
         *
         * @designToken pivotgrid.status.bar.border.color
         */
        borderColor?: string;
        /**
         * Text color of the status bar
         *
         * @designToken pivotgrid.status.bar.color
         */
        color?: string;
        /**
         * Text color of the values of the status bar
         *
         * @designToken pivotgrid.status.bar.value.color
         */
        valueColor?: string;
    }
    type ColorScheme = CS<PivotGridDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _PivotGrid Design Tokens_
 *
 * @group components
 * @module pivotgrid
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface PivotGridDesignTokens extends DesignTokens<PivotGridDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: PivotGridTokenSections.Root;
    /**
     * Used to pass tokens of the toolbar section
     */
    toolbar?: PivotGridTokenSections.Toolbar;
    /**
     * Used to pass tokens of the field panel section
     */
    fieldPanel?: PivotGridTokenSections.FieldPanel;
    /**
     * Used to pass tokens of the zone section
     */
    zone?: PivotGridTokenSections.Zone;
    /**
     * Used to pass tokens of the chip section
     */
    chip?: PivotGridTokenSections.Chip;
    /**
     * Used to pass tokens of the header section
     */
    header?: PivotGridTokenSections.Header;
    /**
     * Used to pass tokens of the row section
     */
    row?: PivotGridTokenSections.Row;
    /**
     * Used to pass tokens of the cell section
     */
    cell?: PivotGridTokenSections.Cell;
    /**
     * Used to pass tokens of the group section
     */
    group?: PivotGridTokenSections.Group;
    /**
     * Used to pass tokens of the total section
     */
    total?: PivotGridTokenSections.Total;
    /**
     * Used to pass tokens of the focus section
     */
    focus?: PivotGridTokenSections.Focus;
    /**
     * Used to pass tokens of the heatmap section
     */
    heatmap?: PivotGridTokenSections.Heatmap;
    /**
     * Used to pass tokens of the status bar section
     */
    statusBar?: PivotGridTokenSections.StatusBar;
}
