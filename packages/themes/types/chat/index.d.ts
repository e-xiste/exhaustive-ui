/**
 *
 * Chat Design Tokens
 *
 * @module chat
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace ChatTokenSections {
    interface Root {
        /**
         * Background of the component
         *
         * @designToken chat.background
         */
        background?: string;
        /**
         * Border color of the component
         *
         * @designToken chat.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the component
         *
         * @designToken chat.border.radius
         */
        borderRadius?: string;
        /**
         * Color of the component
         *
         * @designToken chat.color
         */
        color?: string;
        /**
         * Transition duration of the component
         *
         * @designToken chat.transition.duration
         */
        transitionDuration?: string;
    }

    interface Header {
        /**
         * Padding of the header
         *
         * @designToken chat.header.padding
         */
        padding?: string;
        /**
         * Border color of the header
         *
         * @designToken chat.header.border.color
         */
        borderColor?: string;
    }

    interface Messages {
        /**
         * Focus ring of the scrollable conversation
         */
        focusRing?: {
            /**
             * Focus ring width of the scrollable conversation
             *
             * @designToken chat.messages.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the scrollable conversation
             *
             * @designToken chat.messages.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the scrollable conversation
             *
             * @designToken chat.messages.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the scrollable conversation
             *
             * @designToken chat.messages.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the scrollable conversation
             *
             * @designToken chat.messages.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface List {
        /**
         * Padding of the list of messages
         *
         * @designToken chat.list.padding
         */
        padding?: string;
        /**
         * Gap of the list of messages
         *
         * @designToken chat.list.gap
         */
        gap?: string;
    }

    interface Message {
        /**
         * Gap of a message
         *
         * @designToken chat.message.gap
         */
        gap?: string;
        /**
         * Maximum width of the user messages
         *
         * @designToken chat.message.user.max.width
         */
        userMaxWidth?: string;
    }

    interface Avatar {
        /**
         * Size of the avatar
         *
         * @designToken chat.avatar.size
         */
        size?: string;
        /**
         * Border radius of the avatar
         *
         * @designToken chat.avatar.border.radius
         */
        borderRadius?: string;
        /**
         * Font size of the avatar
         *
         * @designToken chat.avatar.font.size
         */
        fontSize?: string;
        /**
         * Size of the icon of the avatar
         *
         * @designToken chat.avatar.icon.size
         */
        iconSize?: string;
        /**
         * Background of the avatar
         *
         * @designToken chat.avatar.background
         */
        background?: string;
        /**
         * Color of the avatar
         *
         * @designToken chat.avatar.color
         */
        color?: string;
    }

    interface Bubble {
        /**
         * Padding of the bubble of a message
         *
         * @designToken chat.bubble.padding
         */
        padding?: string;
        /**
         * Border radius of the bubble of a message
         *
         * @designToken chat.bubble.border.radius
         */
        borderRadius?: string;
        /**
         * Gap of the bubble of a message
         *
         * @designToken chat.bubble.gap
         */
        gap?: string;
        /**
         * Background of the user messages
         *
         * @designToken chat.bubble.user.background
         */
        userBackground?: string;
        /**
         * Text color of the user messages
         *
         * @designToken chat.bubble.user.color
         */
        userColor?: string;
    }

    interface Meta {
        /**
         * Color of the author and time of a message
         *
         * @designToken chat.meta.color
         */
        color?: string;
        /**
         * Color of the author name
         *
         * @designToken chat.meta.author.color
         */
        authorColor?: string;
        /**
         * Font weight of the author name
         *
         * @designToken chat.meta.author.font.weight
         */
        authorFontWeight?: string;
        /**
         * Font size of the author and time of a message
         *
         * @designToken chat.meta.font.size
         */
        fontSize?: string;
        /**
         * Gap of the author and time of a message
         *
         * @designToken chat.meta.gap
         */
        gap?: string;
    }

    interface System {
        /**
         * Color of a system message
         *
         * @designToken chat.system.color
         */
        color?: string;
        /**
         * Font size of a system message
         *
         * @designToken chat.system.font.size
         */
        fontSize?: string;
    }

    interface Error {
        /**
         * Border radius of the error of a message
         *
         * @designToken chat.error.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of the error of a message
         *
         * @designToken chat.error.padding
         */
        padding?: string;
        /**
         * Gap of the error of a message
         *
         * @designToken chat.error.gap
         */
        gap?: string;
        /**
         * Font size of the error of a message
         *
         * @designToken chat.error.font.size
         */
        fontSize?: string;
        /**
         * Background of the error of a message
         *
         * @designToken chat.error.background
         */
        background?: string;
        /**
         * Border color of the error of a message
         *
         * @designToken chat.error.border.color
         */
        borderColor?: string;
        /**
         * Color of the error of a message
         *
         * @designToken chat.error.color
         */
        color?: string;
    }

    interface Action {
        /**
         * Size of the action buttons of a message
         *
         * @designToken chat.action.size
         */
        size?: string;
        /**
         * Size of the icon of the action buttons of a message
         *
         * @designToken chat.action.icon.size
         */
        iconSize?: string;
        /**
         * Border radius of the action buttons of a message
         *
         * @designToken chat.action.border.radius
         */
        borderRadius?: string;
        /**
         * Color of the action buttons of a message
         *
         * @designToken chat.action.color
         */
        color?: string;
        /**
         * Hover color of the action buttons of a message
         *
         * @designToken chat.action.hover.color
         */
        hoverColor?: string;
        /**
         * Color of a pressed button of the action buttons of a message
         *
         * @designToken chat.action.pressed.color
         */
        pressedColor?: string;
        /**
         * Focus ring of the action buttons of a message
         */
        focusRing?: {
            /**
             * Focus ring width of the action buttons of a message
             *
             * @designToken chat.action.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the action buttons of a message
             *
             * @designToken chat.action.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the action buttons of a message
             *
             * @designToken chat.action.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the action buttons of a message
             *
             * @designToken chat.action.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the action buttons of a message
             *
             * @designToken chat.action.focus.ring.shadow
             */
            shadow?: string;
        };
        /**
         * Hover background of the action buttons of a message
         *
         * @designToken chat.action.hover.background
         */
        hoverBackground?: string;
    }

    interface JumpButton {
        /**
         * Background of the jump to latest button
         *
         * @designToken chat.jump.button.background
         */
        background?: string;
        /**
         * Hover background of the jump to latest button
         *
         * @designToken chat.jump.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Border color of the jump to latest button
         *
         * @designToken chat.jump.button.border.color
         */
        borderColor?: string;
        /**
         * Color of the jump to latest button
         *
         * @designToken chat.jump.button.color
         */
        color?: string;
        /**
         * Border radius of the jump to latest button
         *
         * @designToken chat.jump.button.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of the jump to latest button
         *
         * @designToken chat.jump.button.padding
         */
        padding?: string;
        /**
         * Gap of the jump to latest button
         *
         * @designToken chat.jump.button.gap
         */
        gap?: string;
        /**
         * Font size of the jump to latest button
         *
         * @designToken chat.jump.button.font.size
         */
        fontSize?: string;
        /**
         * Shadow of the jump to latest button
         *
         * @designToken chat.jump.button.shadow
         */
        shadow?: string;
        /**
         * Focus ring of the jump to latest button
         */
        focusRing?: {
            /**
             * Focus ring width of the jump to latest button
             *
             * @designToken chat.jump.button.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the jump to latest button
             *
             * @designToken chat.jump.button.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the jump to latest button
             *
             * @designToken chat.jump.button.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the jump to latest button
             *
             * @designToken chat.jump.button.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the jump to latest button
             *
             * @designToken chat.jump.button.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Empty {
        /**
         * Padding of the title of the empty state
         *
         * @designToken chat.empty.padding
         */
        padding?: string;
        /**
         * Color of the title of the empty state
         *
         * @designToken chat.empty.color
         */
        color?: string;
        /**
         * Font size of the title of the empty state
         *
         * @designToken chat.empty.font.size
         */
        fontSize?: string;
        /**
         * Font weight of the title of the empty state
         *
         * @designToken chat.empty.font.weight
         */
        fontWeight?: string;
    }

    interface Suggestion {
        /**
         * Background of a suggestion
         *
         * @designToken chat.suggestion.background
         */
        background?: string;
        /**
         * Hover background of a suggestion
         *
         * @designToken chat.suggestion.hover.background
         */
        hoverBackground?: string;
        /**
         * Border color of a suggestion
         *
         * @designToken chat.suggestion.border.color
         */
        borderColor?: string;
        /**
         * Color of a suggestion
         *
         * @designToken chat.suggestion.color
         */
        color?: string;
        /**
         * Border radius of a suggestion
         *
         * @designToken chat.suggestion.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of a suggestion
         *
         * @designToken chat.suggestion.padding
         */
        padding?: string;
        /**
         * Font size of a suggestion
         *
         * @designToken chat.suggestion.font.size
         */
        fontSize?: string;
        /**
         * Gap of a suggestion
         *
         * @designToken chat.suggestion.gap
         */
        gap?: string;
        /**
         * Focus ring of a suggestion
         */
        focusRing?: {
            /**
             * Focus ring width of a suggestion
             *
             * @designToken chat.suggestion.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of a suggestion
             *
             * @designToken chat.suggestion.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of a suggestion
             *
             * @designToken chat.suggestion.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of a suggestion
             *
             * @designToken chat.suggestion.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of a suggestion
             *
             * @designToken chat.suggestion.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Composer {
        /**
         * Padding of the composer
         *
         * @designToken chat.composer.padding
         */
        padding?: string;
        /**
         * Gap of the composer
         *
         * @designToken chat.composer.gap
         */
        gap?: string;
    }

    interface ComposerBox {
        /**
         * Background of the frame of the composer
         *
         * @designToken chat.composer.box.background
         */
        background?: string;
        /**
         * Background when disabled of the frame of the composer
         *
         * @designToken chat.composer.box.disabled.background
         */
        disabledBackground?: string;
        /**
         * Border color of the frame of the composer
         *
         * @designToken chat.composer.box.border.color
         */
        borderColor?: string;
        /**
         * Hover border color of the frame of the composer
         *
         * @designToken chat.composer.box.hover.border.color
         */
        hoverBorderColor?: string;
        /**
         * Focus border color of the frame of the composer
         *
         * @designToken chat.composer.box.focus.border.color
         */
        focusBorderColor?: string;
        /**
         * Border radius of the frame of the composer
         *
         * @designToken chat.composer.box.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of the frame of the composer
         *
         * @designToken chat.composer.box.padding
         */
        padding?: string;
        /**
         * Gap of the frame of the composer
         *
         * @designToken chat.composer.box.gap
         */
        gap?: string;
        /**
         * Shadow of the frame of the composer
         *
         * @designToken chat.composer.box.shadow
         */
        shadow?: string;
        /**
         * Focus ring of the frame of the composer
         */
        focusRing?: {
            /**
             * Focus ring width of the frame of the composer
             *
             * @designToken chat.composer.box.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the frame of the composer
             *
             * @designToken chat.composer.box.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the frame of the composer
             *
             * @designToken chat.composer.box.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the frame of the composer
             *
             * @designToken chat.composer.box.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the frame of the composer
             *
             * @designToken chat.composer.box.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Input {
        /**
         * Color of the textarea of the composer
         *
         * @designToken chat.input.color
         */
        color?: string;
        /**
         * Color when disabled of the textarea of the composer
         *
         * @designToken chat.input.disabled.color
         */
        disabledColor?: string;
        /**
         * Placeholder color of the textarea of the composer
         *
         * @designToken chat.input.placeholder.color
         */
        placeholderColor?: string;
        /**
         * Padding of the textarea of the composer
         *
         * @designToken chat.input.padding
         */
        padding?: string;
        /**
         * Line height of the textarea of the composer
         *
         * @designToken chat.input.line.height
         */
        lineHeight?: string;
        /**
         * Maximum height before the textarea scrolls
         *
         * @designToken chat.input.max.height
         */
        maxHeight?: string;
    }

    interface Attachment {
        /**
         * Color of an attachment
         *
         * @designToken chat.attachment.color
         */
        color?: string;
        /**
         * Color of the file size of an attachment
         *
         * @designToken chat.attachment.size.color
         */
        sizeColor?: string;
        /**
         * Border radius of an attachment
         *
         * @designToken chat.attachment.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of an attachment
         *
         * @designToken chat.attachment.padding
         */
        padding?: string;
        /**
         * Gap of an attachment
         *
         * @designToken chat.attachment.gap
         */
        gap?: string;
        /**
         * Font size of an attachment
         *
         * @designToken chat.attachment.font.size
         */
        fontSize?: string;
        /**
         * Background of an attachment
         *
         * @designToken chat.attachment.background
         */
        background?: string;
    }

    interface SendButton {
        /**
         * Size of the send button
         *
         * @designToken chat.send.button.size
         */
        size?: string;
        /**
         * Size of the icon of the send button
         *
         * @designToken chat.send.button.icon.size
         */
        iconSize?: string;
        /**
         * Border radius of the send button
         *
         * @designToken chat.send.button.border.radius
         */
        borderRadius?: string;
        /**
         * Background of the send button
         *
         * @designToken chat.send.button.background
         */
        background?: string;
        /**
         * Hover background of the send button
         *
         * @designToken chat.send.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Color of the send button
         *
         * @designToken chat.send.button.color
         */
        color?: string;
        /**
         * Focus ring of the send button
         */
        focusRing?: {
            /**
             * Focus ring width of the send button
             *
             * @designToken chat.send.button.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the send button
             *
             * @designToken chat.send.button.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the send button
             *
             * @designToken chat.send.button.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the send button
             *
             * @designToken chat.send.button.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the send button
             *
             * @designToken chat.send.button.focus.ring.shadow
             */
            shadow?: string;
        };
        /**
         * Background when disabled of the send button
         *
         * @designToken chat.send.button.disabled.background
         */
        disabledBackground?: string;
        /**
         * Color when disabled of the send button
         *
         * @designToken chat.send.button.disabled.color
         */
        disabledColor?: string;
    }

    interface EditButton {
        /**
         * Padding of the buttons of the edit form
         *
         * @designToken chat.edit.button.padding
         */
        padding?: string;
        /**
         * Border radius of the buttons of the edit form
         *
         * @designToken chat.edit.button.border.radius
         */
        borderRadius?: string;
        /**
         * Font size of the buttons of the edit form
         *
         * @designToken chat.edit.button.font.size
         */
        fontSize?: string;
        /**
         * Background of the buttons of the edit form
         *
         * @designToken chat.edit.button.background
         */
        background?: string;
        /**
         * Hover background of the buttons of the edit form
         *
         * @designToken chat.edit.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Color of the buttons of the edit form
         *
         * @designToken chat.edit.button.color
         */
        color?: string;
        /**
         * Text color of the cancel button
         *
         * @designToken chat.edit.button.secondary.color
         */
        secondaryColor?: string;
        /**
         * Border color of the cancel button
         *
         * @designToken chat.edit.button.secondary.border.color
         */
        secondaryBorderColor?: string;
        /**
         * Hover background of the cancel button
         *
         * @designToken chat.edit.button.secondary.hover.background
         */
        secondaryHoverBackground?: string;
    }

    interface Counter {
        /**
         * Color of the character counter
         *
         * @designToken chat.counter.color
         */
        color?: string;
        /**
         * Font size of the character counter
         *
         * @designToken chat.counter.font.size
         */
        fontSize?: string;
    }

    interface Spinner {
        /**
         * Size of the indicator shown while older messages load
         *
         * @designToken chat.spinner.size
         */
        size?: string;
        /**
         * Color of the indicator shown while older messages load
         *
         * @designToken chat.spinner.color
         */
        color?: string;
    }

    interface Footer {
        /**
         * Padding of the footer
         *
         * @designToken chat.footer.padding
         */
        padding?: string;
        /**
         * Color of the footer
         *
         * @designToken chat.footer.color
         */
        color?: string;
        /**
         * Font size of the footer
         *
         * @designToken chat.footer.font.size
         */
        fontSize?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<ChatDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _Chat Design Tokens_
 *
 * @group components
 * @module chat
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface ChatDesignTokens extends DesignTokens<ChatDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: ChatTokenSections.Root;
    /**
     * Used to pass tokens of the header section
     */
    header?: ChatTokenSections.Header;
    /**
     * Used to pass tokens of the messages section
     */
    messages?: ChatTokenSections.Messages;
    /**
     * Used to pass tokens of the list section
     */
    list?: ChatTokenSections.List;
    /**
     * Used to pass tokens of the message section
     */
    message?: ChatTokenSections.Message;
    /**
     * Used to pass tokens of the avatar section
     */
    avatar?: ChatTokenSections.Avatar;
    /**
     * Used to pass tokens of the bubble section
     */
    bubble?: ChatTokenSections.Bubble;
    /**
     * Used to pass tokens of the meta section
     */
    meta?: ChatTokenSections.Meta;
    /**
     * Used to pass tokens of the system section
     */
    system?: ChatTokenSections.System;
    /**
     * Used to pass tokens of the error section
     */
    error?: ChatTokenSections.Error;
    /**
     * Used to pass tokens of the action section
     */
    action?: ChatTokenSections.Action;
    /**
     * Used to pass tokens of the jump button section
     */
    jumpButton?: ChatTokenSections.JumpButton;
    /**
     * Used to pass tokens of the empty section
     */
    empty?: ChatTokenSections.Empty;
    /**
     * Used to pass tokens of the suggestion section
     */
    suggestion?: ChatTokenSections.Suggestion;
    /**
     * Used to pass tokens of the composer section
     */
    composer?: ChatTokenSections.Composer;
    /**
     * Used to pass tokens of the composer box section
     */
    composerBox?: ChatTokenSections.ComposerBox;
    /**
     * Used to pass tokens of the input section
     */
    input?: ChatTokenSections.Input;
    /**
     * Used to pass tokens of the attachment section
     */
    attachment?: ChatTokenSections.Attachment;
    /**
     * Used to pass tokens of the send button section
     */
    sendButton?: ChatTokenSections.SendButton;
    /**
     * Used to pass tokens of the edit button section
     */
    editButton?: ChatTokenSections.EditButton;
    /**
     * Used to pass tokens of the counter section
     */
    counter?: ChatTokenSections.Counter;
    /**
     * Used to pass tokens of the spinner section
     */
    spinner?: ChatTokenSections.Spinner;
    /**
     * Used to pass tokens of the footer section
     */
    footer?: ChatTokenSections.Footer;
}
