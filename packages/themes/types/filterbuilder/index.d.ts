/**
 *
 * FilterBuilder Design Tokens
 *
 * @module filterbuilder
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace FilterBuilderTokenSections {
    interface Root {
        /**
         * Text color of root
         *
         * @designToken filterbuilder.root.color
         */
        color?: string;
    }

    interface Group {
        /**
         * Background of the root group
         *
         * @designToken filterbuilder.group.background
         */
        background?: string;
        /**
         * Background of a nested group
         *
         * @designToken filterbuilder.group.nested.background
         */
        nestedBackground?: string;
        /**
         * Border color of group
         *
         * @designToken filterbuilder.group.border.color
         */
        borderColor?: string;
        /**
         * Border radius of group
         *
         * @designToken filterbuilder.group.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of group
         *
         * @designToken filterbuilder.group.padding
         */
        padding?: string;
        /**
         * Gap between the items of group
         *
         * @designToken filterbuilder.group.gap
         */
        gap?: string;
        /**
         * Border color of the start edge of a negated group
         *
         * @designToken filterbuilder.group.negated.border.color
         */
        negatedBorderColor?: string;
    }

    interface GroupHeader {
        /**
         * Gap of group header
         *
         * @designToken filterbuilder.group.header.gap
         */
        gap?: string;
    }

    interface Connector {
        /**
         * Gap between the connector and its item
         *
         * @designToken filterbuilder.connector.gap
         */
        gap?: string;
        /**
         * Font size of connector
         *
         * @designToken filterbuilder.connector.font.size
         */
        fontSize?: string;
        /**
         * Font weight of connector
         *
         * @designToken filterbuilder.connector.font.weight
         */
        fontWeight?: string;
        /**
         * Color of connector
         *
         * @designToken filterbuilder.connector.color
         */
        color?: string;
    }

    interface Rule {
        /**
         * Background of rule
         *
         * @designToken filterbuilder.rule.background
         */
        background?: string;
        /**
         * Border color of rule
         *
         * @designToken filterbuilder.rule.border.color
         */
        borderColor?: string;
        /**
         * Border radius of rule
         *
         * @designToken filterbuilder.rule.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of rule
         *
         * @designToken filterbuilder.rule.padding
         */
        padding?: string;
        /**
         * Gap of rule
         *
         * @designToken filterbuilder.rule.gap
         */
        gap?: string;
        /**
         * Border color of an incomplete rule
         *
         * @designToken filterbuilder.rule.invalid.border.color
         */
        invalidBorderColor?: string;
    }

    interface RuleMessage {
        /**
         * Font size of rule message
         *
         * @designToken filterbuilder.rule.message.font.size
         */
        fontSize?: string;
        /**
         * Color of rule message
         *
         * @designToken filterbuilder.rule.message.color
         */
        color?: string;
    }

    interface EmptyMessage {
        /**
         * Padding of empty message
         *
         * @designToken filterbuilder.empty.message.padding
         */
        padding?: string;
        /**
         * Color of empty message
         *
         * @designToken filterbuilder.empty.message.color
         */
        color?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<FilterBuilderDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _FilterBuilder Design Tokens_
 *
 * @group components
 * @module filterbuilder
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface FilterBuilderDesignTokens extends DesignTokens<FilterBuilderDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: FilterBuilderTokenSections.Root;
    /**
     * Used to pass tokens of the group section
     */
    group?: FilterBuilderTokenSections.Group;
    /**
     * Used to pass tokens of the group header section
     */
    groupHeader?: FilterBuilderTokenSections.GroupHeader;
    /**
     * Used to pass tokens of the connector section
     */
    connector?: FilterBuilderTokenSections.Connector;
    /**
     * Used to pass tokens of the rule section
     */
    rule?: FilterBuilderTokenSections.Rule;
    /**
     * Used to pass tokens of the rule message section
     */
    ruleMessage?: FilterBuilderTokenSections.RuleMessage;
    /**
     * Used to pass tokens of the empty message section
     */
    emptyMessage?: FilterBuilderTokenSections.EmptyMessage;
}
