/**
 *
 * FormRenderer Design Tokens
 *
 * @module formrenderer
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace FormRendererTokenSections {
    interface Root {
        /**
         * Text color of root
         *
         * @designToken formrenderer.root.color
         */
        color?: string;
        /**
         * Gap between the parts of the form
         *
         * @designToken formrenderer.root.gap
         */
        gap?: string;
    }

    interface Title {
        /**
         * Font size of the title
         *
         * @designToken formrenderer.title.font.size
         */
        fontSize?: string;
        /**
         * Font weight of the title
         *
         * @designToken formrenderer.title.font.weight
         */
        fontWeight?: string;
    }

    interface Description {
        /**
         * Color of the description
         *
         * @designToken formrenderer.description.color
         */
        color?: string;
    }

    interface Section {
        /**
         * Background of a section
         *
         * @designToken formrenderer.section.background
         */
        background?: string;
        /**
         * Border color of a section
         *
         * @designToken formrenderer.section.border.color
         */
        borderColor?: string;
        /**
         * Border radius of a section
         *
         * @designToken formrenderer.section.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of a section
         *
         * @designToken formrenderer.section.padding
         */
        padding?: string;
    }

    interface Legend {
        /**
         * Padding of a legend
         *
         * @designToken formrenderer.legend.padding
         */
        padding?: string;
        /**
         * Font size of a legend
         *
         * @designToken formrenderer.legend.font.size
         */
        fontSize?: string;
        /**
         * Font weight of a legend
         *
         * @designToken formrenderer.legend.font.weight
         */
        fontWeight?: string;
        /**
         * Color of a legend
         *
         * @designToken formrenderer.legend.color
         */
        color?: string;
    }

    interface Grid {
        /**
         * Gap between the columns of the grid
         *
         * @designToken formrenderer.grid.column.gap
         */
        columnGap?: string;
        /**
         * Gap between the rows of the grid
         *
         * @designToken formrenderer.grid.row.gap
         */
        rowGap?: string;
    }

    interface ArrayItem {
        /**
         * Background of an item of a repeatable group
         *
         * @designToken formrenderer.array.item.background
         */
        background?: string;
        /**
         * Border color of an item of a repeatable group
         *
         * @designToken formrenderer.array.item.border.color
         */
        borderColor?: string;
        /**
         * Border radius of an item of a repeatable group
         *
         * @designToken formrenderer.array.item.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of an item of a repeatable group
         *
         * @designToken formrenderer.array.item.padding
         */
        padding?: string;
    }

    interface Option {
        /**
         * Gap between the options of a radio field and beside a checkbox
         *
         * @designToken formrenderer.option.gap
         */
        gap?: string;
    }

    interface Error {
        /**
         * Color of the errors of a repeatable group and of the required marker
         *
         * @designToken formrenderer.error.color
         */
        color?: string;
        /**
         * Font size of the errors of a repeatable group
         *
         * @designToken formrenderer.error.font.size
         */
        fontSize?: string;
    }

    interface ErrorSummary {
        /**
         * Background of the error summary
         *
         * @designToken formrenderer.error.summary.background
         */
        background?: string;
        /**
         * Border color of the error summary
         *
         * @designToken formrenderer.error.summary.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the error summary
         *
         * @designToken formrenderer.error.summary.border.radius
         */
        borderRadius?: string;
        /**
         * Text color of the error summary
         *
         * @designToken formrenderer.error.summary.color
         */
        color?: string;
        /**
         * Padding of the error summary
         *
         * @designToken formrenderer.error.summary.padding
         */
        padding?: string;
    }

    interface Actions {
        /**
         * Gap between the buttons of the form
         *
         * @designToken formrenderer.actions.gap
         */
        gap?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<FormRendererDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _FormRenderer Design Tokens_
 *
 * @group components
 * @module formrenderer
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface FormRendererDesignTokens extends DesignTokens<FormRendererDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: FormRendererTokenSections.Root;
    /**
     * Used to pass tokens of the title section
     */
    title?: FormRendererTokenSections.Title;
    /**
     * Used to pass tokens of the description section
     */
    description?: FormRendererTokenSections.Description;
    /**
     * Used to pass tokens of the section section
     */
    section?: FormRendererTokenSections.Section;
    /**
     * Used to pass tokens of the legend section
     */
    legend?: FormRendererTokenSections.Legend;
    /**
     * Used to pass tokens of the grid section
     */
    grid?: FormRendererTokenSections.Grid;
    /**
     * Used to pass tokens of the array item section
     */
    arrayItem?: FormRendererTokenSections.ArrayItem;
    /**
     * Used to pass tokens of the option section
     */
    option?: FormRendererTokenSections.Option;
    /**
     * Used to pass tokens of the error section
     */
    error?: FormRendererTokenSections.Error;
    /**
     * Used to pass tokens of the error summary section
     */
    errorSummary?: FormRendererTokenSections.ErrorSummary;
    /**
     * Used to pass tokens of the actions section
     */
    actions?: FormRendererTokenSections.Actions;
}
