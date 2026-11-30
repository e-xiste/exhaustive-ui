/**
 *
 * CommandPalette Design Tokens
 *
 * @module commandpalette
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace CommandPaletteTokenSections {
    interface Root {
        /**
         * Background of the inline palette
         *
         * @designToken commandpalette.background
         */
        background?: string;
        /**
         * Border color of the inline palette
         *
         * @designToken commandpalette.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the inline palette
         *
         * @designToken commandpalette.border.radius
         */
        borderRadius?: string;
        /**
         * Text color of the inline palette
         *
         * @designToken commandpalette.color
         */
        color?: string;
        /**
         * Border color of the inline palette when its search input has the focus
         *
         * @designToken commandpalette.focus.border.color
         */
        focusBorderColor?: string;
        /**
         * Transition duration of the options
         *
         * @designToken commandpalette.transition.duration
         */
        transitionDuration?: string;
    }

    interface Dialog {
        /**
         * Width of the dialog
         *
         * @designToken commandpalette.dialog.width
         */
        width?: string;
        /**
         * Distance between the top of the viewport and the dialog
         *
         * @designToken commandpalette.dialog.offset
         */
        offset?: string;
    }

    interface Breadcrumb {
        /**
         * Padding of the breadcrumb
         *
         * @designToken commandpalette.breadcrumb.padding
         */
        padding?: string;
        /**
         * Gap between the items of the breadcrumb
         *
         * @designToken commandpalette.breadcrumb.gap
         */
        gap?: string;
        /**
         * Font size of the breadcrumb
         *
         * @designToken commandpalette.breadcrumb.font.size
         */
        fontSize?: string;
        /**
         * Color of the breadcrumb items that lead back
         *
         * @designToken commandpalette.breadcrumb.color
         */
        color?: string;
        /**
         * Color of the current page
         *
         * @designToken commandpalette.breadcrumb.current.color
         */
        currentColor?: string;
        /**
         * Font weight of the current page
         *
         * @designToken commandpalette.breadcrumb.current.font.weight
         */
        currentFontWeight?: string;
        /**
         * Padding of a breadcrumb item
         *
         * @designToken commandpalette.breadcrumb.item.padding
         */
        itemPadding?: string;
        /**
         * Border radius of a breadcrumb item
         *
         * @designToken commandpalette.breadcrumb.item.border.radius
         */
        itemBorderRadius?: string;
        /**
         * Background of a breadcrumb item on hover
         *
         * @designToken commandpalette.breadcrumb.item.hover.background
         */
        itemHoverBackground?: string;
    }

    interface Search {
        /**
         * Padding of the search row
         *
         * @designToken commandpalette.search.padding
         */
        padding?: string;
        /**
         * Gap between the icon and the input
         *
         * @designToken commandpalette.search.gap
         */
        gap?: string;
        /**
         * Border color under the search row
         *
         * @designToken commandpalette.search.border.color
         */
        borderColor?: string;
        /**
         * Text color of the search input
         *
         * @designToken commandpalette.search.color
         */
        color?: string;
        /**
         * Font size of the search input
         *
         * @designToken commandpalette.search.font.size
         */
        fontSize?: string;
        /**
         * Color of the search and loading icons
         *
         * @designToken commandpalette.search.icon.color
         */
        iconColor?: string;
        /**
         * Placeholder color of the search input
         *
         * @designToken commandpalette.search.placeholder.color
         */
        placeholderColor?: string;
    }

    interface List {
        /**
         * Padding of the list
         *
         * @designToken commandpalette.list.padding
         */
        padding?: string;
        /**
         * Gap between the options
         *
         * @designToken commandpalette.list.gap
         */
        gap?: string;
    }

    interface GroupHeading {
        /**
         * Padding of a group heading
         *
         * @designToken commandpalette.group.heading.padding
         */
        padding?: string;
        /**
         * Color of a group heading
         *
         * @designToken commandpalette.group.heading.color
         */
        color?: string;
        /**
         * Font size of a group heading
         *
         * @designToken commandpalette.group.heading.font.size
         */
        fontSize?: string;
        /**
         * Font weight of a group heading
         *
         * @designToken commandpalette.group.heading.font.weight
         */
        fontWeight?: string;
    }

    interface Option {
        /**
         * Background of the active option
         *
         * @designToken commandpalette.option.focus.background
         */
        focusBackground?: string;
        /**
         * Color of an option
         *
         * @designToken commandpalette.option.color
         */
        color?: string;
        /**
         * Color of the active option
         *
         * @designToken commandpalette.option.focus.color
         */
        focusColor?: string;
        /**
         * Padding of an option
         *
         * @designToken commandpalette.option.padding
         */
        padding?: string;
        /**
         * Border radius of an option
         *
         * @designToken commandpalette.option.border.radius
         */
        borderRadius?: string;
        /**
         * Gap between the parts of an option
         *
         * @designToken commandpalette.option.gap
         */
        gap?: string;
        /**
         * Color of the icon and the arrow of an option
         *
         * @designToken commandpalette.option.icon.color
         */
        iconColor?: string;
        /**
         * Color of the icon of the active option
         *
         * @designToken commandpalette.option.icon.focus.color
         */
        iconFocusColor?: string;
        /**
         * Color of the description of an option
         *
         * @designToken commandpalette.option.description.color
         */
        descriptionColor?: string;
        /**
         * Font size of the description of an option
         *
         * @designToken commandpalette.option.description.font.size
         */
        descriptionFontSize?: string;
    }

    interface Highlight {
        /**
         * Color of the characters matched by the query
         *
         * @designToken commandpalette.highlight.color
         */
        color?: string;
        /**
         * Font weight of the characters matched by the query
         *
         * @designToken commandpalette.highlight.font.weight
         */
        fontWeight?: string;
    }

    interface Kbd {
        /**
         * Background of a key of a shortcut hint
         *
         * @designToken commandpalette.kbd.background
         */
        background?: string;
        /**
         * Border color of a key
         *
         * @designToken commandpalette.kbd.border.color
         */
        borderColor?: string;
        /**
         * Color of a key
         *
         * @designToken commandpalette.kbd.color
         */
        color?: string;
        /**
         * Border radius of a key
         *
         * @designToken commandpalette.kbd.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of a key
         *
         * @designToken commandpalette.kbd.padding
         */
        padding?: string;
        /**
         * Font size of a key
         *
         * @designToken commandpalette.kbd.font.size
         */
        fontSize?: string;
        /**
         * Gap between the keys of a shortcut
         *
         * @designToken commandpalette.kbd.gap
         */
        gap?: string;
    }

    interface EmptyMessage {
        /**
         * Padding of the empty and loading messages
         *
         * @designToken commandpalette.empty.message.padding
         */
        padding?: string;
        /**
         * Color of the empty and loading messages
         *
         * @designToken commandpalette.empty.message.color
         */
        color?: string;
    }

    interface Footer {
        /**
         * Padding of the footer
         *
         * @designToken commandpalette.footer.padding
         */
        padding?: string;
        /**
         * Gap between the key hints of the footer
         *
         * @designToken commandpalette.footer.gap
         */
        gap?: string;
        /**
         * Border color above the footer
         *
         * @designToken commandpalette.footer.border.color
         */
        borderColor?: string;
        /**
         * Color of the footer
         *
         * @designToken commandpalette.footer.color
         */
        color?: string;
        /**
         * Font size of the footer
         *
         * @designToken commandpalette.footer.font.size
         */
        fontSize?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<CommandPaletteDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _CommandPalette Design Tokens_
 *
 * @group components
 * @module commandpalette
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface CommandPaletteDesignTokens extends DesignTokens<CommandPaletteDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: CommandPaletteTokenSections.Root;
    /**
     * Used to pass tokens of the dialog section
     */
    dialog?: CommandPaletteTokenSections.Dialog;
    /**
     * Used to pass tokens of the breadcrumb section
     */
    breadcrumb?: CommandPaletteTokenSections.Breadcrumb;
    /**
     * Used to pass tokens of the search section
     */
    search?: CommandPaletteTokenSections.Search;
    /**
     * Used to pass tokens of the list section
     */
    list?: CommandPaletteTokenSections.List;
    /**
     * Used to pass tokens of the group heading section
     */
    groupHeading?: CommandPaletteTokenSections.GroupHeading;
    /**
     * Used to pass tokens of the option section
     */
    option?: CommandPaletteTokenSections.Option;
    /**
     * Used to pass tokens of the highlight section
     */
    highlight?: CommandPaletteTokenSections.Highlight;
    /**
     * Used to pass tokens of the kbd section
     */
    kbd?: CommandPaletteTokenSections.Kbd;
    /**
     * Used to pass tokens of the empty message section
     */
    emptyMessage?: CommandPaletteTokenSections.EmptyMessage;
    /**
     * Used to pass tokens of the footer section
     */
    footer?: CommandPaletteTokenSections.Footer;
}
