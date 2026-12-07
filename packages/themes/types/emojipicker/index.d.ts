/**
 *
 * EmojiPicker Design Tokens
 *
 * @module emojipicker
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace EmojiPickerTokenSections {
    interface Root {
        /**
         * Background of root
         *
         * @designToken emojipicker.background
         */
        background?: string;
        /**
         * Border color of root
         *
         * @designToken emojipicker.border.color
         */
        borderColor?: string;
        /**
         * Border radius of root
         *
         * @designToken emojipicker.border.radius
         */
        borderRadius?: string;
        /**
         * Color of root
         *
         * @designToken emojipicker.color
         */
        color?: string;
        /**
         * Transition duration of root
         *
         * @designToken emojipicker.transition.duration
         */
        transitionDuration?: string;
    }

    interface FocusRing {
        /**
         * Focus ring width of the buttons and tabs
         *
         * @designToken emojipicker.focus.ring.width
         */
        width?: string;
        /**
         * Focus ring style of the buttons and tabs
         *
         * @designToken emojipicker.focus.ring.style
         */
        style?: string;
        /**
         * Focus ring color of the buttons and tabs
         *
         * @designToken emojipicker.focus.ring.color
         */
        color?: string;
        /**
         * Focus ring offset of the buttons and tabs
         *
         * @designToken emojipicker.focus.ring.offset
         */
        offset?: string;
        /**
         * Focus ring shadow of the buttons and tabs
         *
         * @designToken emojipicker.focus.ring.shadow
         */
        shadow?: string;
    }

    interface Header {
        /**
         * Padding of header
         *
         * @designToken emojipicker.header.padding
         */
        padding?: string;
        /**
         * Gap of header
         *
         * @designToken emojipicker.header.gap
         */
        gap?: string;
        /**
         * Color of the search and clear icons
         *
         * @designToken emojipicker.header.icon.color
         */
        iconColor?: string;
    }

    interface TabList {
        /**
         * Padding of tab list
         *
         * @designToken emojipicker.tab.list.padding
         */
        padding?: string;
        /**
         * Gap of tab list
         *
         * @designToken emojipicker.tab.list.gap
         */
        gap?: string;
        /**
         * Border color of tab list
         *
         * @designToken emojipicker.tab.list.border.color
         */
        borderColor?: string;
    }

    interface Tab {
        /**
         * Size of tab
         *
         * @designToken emojipicker.tab.size
         */
        size?: string;
        /**
         * Icon size of tab
         *
         * @designToken emojipicker.tab.icon.size
         */
        iconSize?: string;
        /**
         * Border radius of tab
         *
         * @designToken emojipicker.tab.border.radius
         */
        borderRadius?: string;
        /**
         * Color of tab
         *
         * @designToken emojipicker.tab.color
         */
        color?: string;
        /**
         * Hover color of tab
         *
         * @designToken emojipicker.tab.hover.color
         */
        hoverColor?: string;
        /**
         * Hover background of tab
         *
         * @designToken emojipicker.tab.hover.background
         */
        hoverBackground?: string;
        /**
         * Selected color of tab
         *
         * @designToken emojipicker.tab.selected.color
         */
        selectedColor?: string;
        /**
         * Selected border color of tab
         *
         * @designToken emojipicker.tab.selected.border.color
         */
        selectedBorderColor?: string;
    }

    interface Viewport {
        /**
         * Inline padding of viewport
         *
         * @designToken emojipicker.viewport.padding
         */
        padding?: string;
    }

    interface Heading {
        /**
         * Height of heading
         *
         * @designToken emojipicker.heading.height
         */
        height?: string;
        /**
         * Padding of heading
         *
         * @designToken emojipicker.heading.padding
         */
        padding?: string;
        /**
         * Font size of heading
         *
         * @designToken emojipicker.heading.font.size
         */
        fontSize?: string;
        /**
         * Font weight of heading
         *
         * @designToken emojipicker.heading.font.weight
         */
        fontWeight?: string;
        /**
         * Color of heading
         *
         * @designToken emojipicker.heading.color
         */
        color?: string;
    }

    interface Cell {
        /**
         * Size of cell
         *
         * @designToken emojipicker.cell.size
         */
        size?: string;
        /**
         * Border radius of cell
         *
         * @designToken emojipicker.cell.border.radius
         */
        borderRadius?: string;
        /**
         * Hover background of cell
         *
         * @designToken emojipicker.cell.hover.background
         */
        hoverBackground?: string;
        /**
         * Focus background of cell
         *
         * @designToken emojipicker.cell.focus.background
         */
        focusBackground?: string;
        /**
         * Focus ring of cell
         */
        focusRing?: {
            /**
             * Focus ring width of cell
             *
             * @designToken emojipicker.cell.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of cell
             *
             * @designToken emojipicker.cell.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of cell
             *
             * @designToken emojipicker.cell.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of cell
             *
             * @designToken emojipicker.cell.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of cell
             *
             * @designToken emojipicker.cell.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Emoji {
        /**
         * Font size of emoji
         *
         * @designToken emojipicker.emoji.size
         */
        size?: string;
        /**
         * Font family of emoji
         *
         * @designToken emojipicker.emoji.font.family
         */
        fontFamily?: string;
    }

    interface SkinTones {
        /**
         * Gap of skin tones
         *
         * @designToken emojipicker.skin.tones.gap
         */
        gap?: string;
    }

    interface SkinTone {
        /**
         * Size of skin tone
         *
         * @designToken emojipicker.skin.tone.size
         */
        size?: string;
        /**
         * Border radius of skin tone
         *
         * @designToken emojipicker.skin.tone.border.radius
         */
        borderRadius?: string;
        /**
         * Emoji size of skin tone
         *
         * @designToken emojipicker.skin.tone.emoji.size
         */
        emojiSize?: string;
        /**
         * Hover background of skin tone
         *
         * @designToken emojipicker.skin.tone.hover.background
         */
        hoverBackground?: string;
        /**
         * Checked background of skin tone
         *
         * @designToken emojipicker.skin.tone.checked.background
         */
        checkedBackground?: string;
        /**
         * Checked border color of skin tone
         *
         * @designToken emojipicker.skin.tone.checked.border.color
         */
        checkedBorderColor?: string;
    }

    interface EmptyMessage {
        /**
         * Padding of empty message
         *
         * @designToken emojipicker.empty.message.padding
         */
        padding?: string;
        /**
         * Gap of empty message
         *
         * @designToken emojipicker.empty.message.gap
         */
        gap?: string;
        /**
         * Color of empty message
         *
         * @designToken emojipicker.empty.message.color
         */
        color?: string;
    }

    interface Preview {
        /**
         * Min height of preview
         *
         * @designToken emojipicker.preview.height
         */
        height?: string;
        /**
         * Padding of preview
         *
         * @designToken emojipicker.preview.padding
         */
        padding?: string;
        /**
         * Gap of preview
         *
         * @designToken emojipicker.preview.gap
         */
        gap?: string;
        /**
         * Border color of preview
         *
         * @designToken emojipicker.preview.border.color
         */
        borderColor?: string;
        /**
         * Emoji size of preview
         *
         * @designToken emojipicker.preview.emoji.size
         */
        emojiSize?: string;
        /**
         * Label color of preview
         *
         * @designToken emojipicker.preview.label.color
         */
        labelColor?: string;
        /**
         * Label font size of preview
         *
         * @designToken emojipicker.preview.label.font.size
         */
        labelFontSize?: string;
        /**
         * Label font weight of preview
         *
         * @designToken emojipicker.preview.label.font.weight
         */
        labelFontWeight?: string;
        /**
         * Shortcode color of preview
         *
         * @designToken emojipicker.preview.shortcode.color
         */
        shortcodeColor?: string;
        /**
         * Shortcode font size of preview
         *
         * @designToken emojipicker.preview.shortcode.font.size
         */
        shortcodeFontSize?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<EmojiPickerDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _EmojiPicker Design Tokens_
 *
 * @group components
 * @module emojipicker
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface EmojiPickerDesignTokens extends DesignTokens<EmojiPickerDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: EmojiPickerTokenSections.Root;
    /**
     * Used to pass tokens of the focusRing section
     */
    focusRing?: EmojiPickerTokenSections.FocusRing;
    /**
     * Used to pass tokens of the header section
     */
    header?: EmojiPickerTokenSections.Header;
    /**
     * Used to pass tokens of the tabList section
     */
    tabList?: EmojiPickerTokenSections.TabList;
    /**
     * Used to pass tokens of the tab section
     */
    tab?: EmojiPickerTokenSections.Tab;
    /**
     * Used to pass tokens of the viewport section
     */
    viewport?: EmojiPickerTokenSections.Viewport;
    /**
     * Used to pass tokens of the heading section
     */
    heading?: EmojiPickerTokenSections.Heading;
    /**
     * Used to pass tokens of the cell section
     */
    cell?: EmojiPickerTokenSections.Cell;
    /**
     * Used to pass tokens of the emoji section
     */
    emoji?: EmojiPickerTokenSections.Emoji;
    /**
     * Used to pass tokens of the skinTones section
     */
    skinTones?: EmojiPickerTokenSections.SkinTones;
    /**
     * Used to pass tokens of the skinTone section
     */
    skinTone?: EmojiPickerTokenSections.SkinTone;
    /**
     * Used to pass tokens of the emptyMessage section
     */
    emptyMessage?: EmojiPickerTokenSections.EmptyMessage;
    /**
     * Used to pass tokens of the preview section
     */
    preview?: EmojiPickerTokenSections.Preview;
}
