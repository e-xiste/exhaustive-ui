/**
 *
 * InlineAIAssist Design Tokens
 *
 * @module inlineaiassist
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace InlineAIAssistTokenSections {
    interface Root {
        /**
         * Transition duration of root
         *
         * @designToken inlineaiassist.transition.duration
         */
        transitionDuration?: string;
    }

    interface Icon {
        /**
         * Size of the icons
         *
         * @designToken inlineaiassist.icon.size
         */
        size?: string;
    }

    interface SelectionButton {
        /**
         * Gap of the small button shown next to a selection
         *
         * @designToken inlineaiassist.selection.button.gap
         */
        gap?: string;
        /**
         * Padding of the small button shown next to a selection
         *
         * @designToken inlineaiassist.selection.button.padding
         */
        padding?: string;
        /**
         * Border radius of the small button shown next to a selection
         *
         * @designToken inlineaiassist.selection.button.border.radius
         */
        borderRadius?: string;
        /**
         * Background of the small button shown next to a selection
         *
         * @designToken inlineaiassist.selection.button.background
         */
        background?: string;
        /**
         * Hover background of the small button shown next to a selection
         *
         * @designToken inlineaiassist.selection.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Border color of the small button shown next to a selection
         *
         * @designToken inlineaiassist.selection.button.border.color
         */
        borderColor?: string;
        /**
         * Color of the small button shown next to a selection
         *
         * @designToken inlineaiassist.selection.button.color
         */
        color?: string;
        /**
         * Shadow of the small button shown next to a selection
         *
         * @designToken inlineaiassist.selection.button.shadow
         */
        shadow?: string;
        /**
         * Font size of the small button shown next to a selection
         *
         * @designToken inlineaiassist.selection.button.font.size
         */
        fontSize?: string;
    }

    interface Panel {
        /**
         * Width of the panel of the assistant
         *
         * @designToken inlineaiassist.panel.width
         */
        width?: string;
        /**
         * Background of the panel of the assistant
         *
         * @designToken inlineaiassist.panel.background
         */
        background?: string;
        /**
         * Border color of the panel of the assistant
         *
         * @designToken inlineaiassist.panel.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the panel of the assistant
         *
         * @designToken inlineaiassist.panel.border.radius
         */
        borderRadius?: string;
        /**
         * Color of the panel of the assistant
         *
         * @designToken inlineaiassist.panel.color
         */
        color?: string;
        /**
         * Shadow of the panel of the assistant
         *
         * @designToken inlineaiassist.panel.shadow
         */
        shadow?: string;
    }

    interface Prompt {
        /**
         * Gap of the prompt input
         *
         * @designToken inlineaiassist.prompt.gap
         */
        gap?: string;
        /**
         * Padding of the prompt input
         *
         * @designToken inlineaiassist.prompt.padding
         */
        padding?: string;
        /**
         * Icon color of the prompt input
         *
         * @designToken inlineaiassist.prompt.icon.color
         */
        iconColor?: string;
        /**
         * Placeholder color of the prompt input
         *
         * @designToken inlineaiassist.prompt.placeholder.color
         */
        placeholderColor?: string;
        /**
         * Focus border color of the prompt input
         *
         * @designToken inlineaiassist.prompt.focus.border.color
         */
        focusBorderColor?: string;
    }

    interface List {
        /**
         * Padding of the list of actions
         *
         * @designToken inlineaiassist.list.padding
         */
        padding?: string;
        /**
         * Gap of the list of actions
         *
         * @designToken inlineaiassist.list.gap
         */
        gap?: string;
        /**
         * Max height of the list of actions
         *
         * @designToken inlineaiassist.list.max.height
         */
        maxHeight?: string;
    }

    interface Option {
        /**
         * Padding of an action
         *
         * @designToken inlineaiassist.option.padding
         */
        padding?: string;
        /**
         * Border radius of an action
         *
         * @designToken inlineaiassist.option.border.radius
         */
        borderRadius?: string;
        /**
         * Color of an action
         *
         * @designToken inlineaiassist.option.color
         */
        color?: string;
        /**
         * Focus background of an action
         *
         * @designToken inlineaiassist.option.focus.background
         */
        focusBackground?: string;
        /**
         * Focus color of an action
         *
         * @designToken inlineaiassist.option.focus.color
         */
        focusColor?: string;
    }

    interface Result {
        /**
         * Gap of the result area
         *
         * @designToken inlineaiassist.result.gap
         */
        gap?: string;
        /**
         * Padding of the result area
         *
         * @designToken inlineaiassist.result.padding
         */
        padding?: string;
        /**
         * Title color of the result area
         *
         * @designToken inlineaiassist.result.title.color
         */
        titleColor?: string;
        /**
         * Title font size of the result area
         *
         * @designToken inlineaiassist.result.title.font.size
         */
        titleFontSize?: string;
        /**
         * Title font weight of the result area
         *
         * @designToken inlineaiassist.result.title.font.weight
         */
        titleFontWeight?: string;
    }

    interface Preview {
        /**
         * Max height of the preview of the new text
         *
         * @designToken inlineaiassist.preview.max.height
         */
        maxHeight?: string;
        /**
         * Padding of the preview of the new text
         *
         * @designToken inlineaiassist.preview.padding
         */
        padding?: string;
        /**
         * Border radius of the preview of the new text
         *
         * @designToken inlineaiassist.preview.border.radius
         */
        borderRadius?: string;
        /**
         * Background of the preview of the new text
         *
         * @designToken inlineaiassist.preview.background
         */
        background?: string;
        /**
         * Color of the preview of the new text
         *
         * @designToken inlineaiassist.preview.color
         */
        color?: string;
        /**
         * Focus ring of the preview of the new text
         */
        focusRing?: {
            /**
             * Focus ring width of the preview of the new text
             *
             * @designToken inlineaiassist.preview.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the preview of the new text
             *
             * @designToken inlineaiassist.preview.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the preview of the new text
             *
             * @designToken inlineaiassist.preview.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the preview of the new text
             *
             * @designToken inlineaiassist.preview.focus.ring.offset
             */
            offset?: string;
        };
    }

    interface Error {
        /**
         * Color of the error message
         *
         * @designToken inlineaiassist.error.color
         */
        color?: string;
    }

    interface Footer {
        /**
         * Gap of the buttons under the result
         *
         * @designToken inlineaiassist.footer.gap
         */
        gap?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<InlineAIAssistDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _InlineAIAssist Design Tokens_
 *
 * @group components
 * @module inlineaiassist
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface InlineAIAssistDesignTokens extends DesignTokens<InlineAIAssistDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: InlineAIAssistTokenSections.Root;
    /**
     * Used to pass tokens of the icon section
     */
    icon?: InlineAIAssistTokenSections.Icon;
    /**
     * Used to pass tokens of the selection button section
     */
    selectionButton?: InlineAIAssistTokenSections.SelectionButton;
    /**
     * Used to pass tokens of the panel section
     */
    panel?: InlineAIAssistTokenSections.Panel;
    /**
     * Used to pass tokens of the prompt section
     */
    prompt?: InlineAIAssistTokenSections.Prompt;
    /**
     * Used to pass tokens of the list section
     */
    list?: InlineAIAssistTokenSections.List;
    /**
     * Used to pass tokens of the option section
     */
    option?: InlineAIAssistTokenSections.Option;
    /**
     * Used to pass tokens of the result section
     */
    result?: InlineAIAssistTokenSections.Result;
    /**
     * Used to pass tokens of the preview section
     */
    preview?: InlineAIAssistTokenSections.Preview;
    /**
     * Used to pass tokens of the error section
     */
    error?: InlineAIAssistTokenSections.Error;
    /**
     * Used to pass tokens of the footer section
     */
    footer?: InlineAIAssistTokenSections.Footer;
}
