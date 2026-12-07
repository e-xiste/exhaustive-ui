/**
 *
 * CookieConsent Design Tokens
 *
 * @module cookieconsent
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace CookieConsentTokenSections {
    interface Root {
        /**
         * Background of the banner and the preferences
         *
         * @designToken cookieconsent.background
         */
        background?: string;
        /**
         * Border color of the banner and the preferences
         *
         * @designToken cookieconsent.border.color
         */
        borderColor?: string;
        /**
         * Text color of the banner and the preferences
         *
         * @designToken cookieconsent.color
         */
        color?: string;
        /**
         * Border radius of the box, the modal and the preferences
         *
         * @designToken cookieconsent.border.radius
         */
        borderRadius?: string;
        /**
         * Shadow of the banner and the preferences
         *
         * @designToken cookieconsent.shadow
         */
        shadow?: string;
        /**
         * Padding of the banner
         *
         * @designToken cookieconsent.padding
         */
        padding?: string;
        /**
         * Gap between the content and the actions of the banner
         *
         * @designToken cookieconsent.gap
         */
        gap?: string;
        /**
         * Transition duration of the buttons
         *
         * @designToken cookieconsent.transition.duration
         */
        transitionDuration?: string;
    }

    interface Mask {
        /**
         * Background of the backdrop
         *
         * @designToken cookieconsent.mask.background
         */
        background?: string;
    }

    interface Box {
        /**
         * Width of the box layout
         *
         * @designToken cookieconsent.box.width
         */
        width?: string;
        /**
         * Distance of the box from the edges of the viewport
         *
         * @designToken cookieconsent.box.margin
         */
        margin?: string;
    }

    interface Modal {
        /**
         * Width of the modal layout
         *
         * @designToken cookieconsent.modal.width
         */
        width?: string;
    }

    interface Title {
        /**
         * Font size of the titles
         *
         * @designToken cookieconsent.title.font.size
         */
        fontSize?: string;
        /**
         * Font weight of the titles
         *
         * @designToken cookieconsent.title.font.weight
         */
        fontWeight?: string;
    }

    interface Message {
        /**
         * Text color of the messages
         *
         * @designToken cookieconsent.message.color
         */
        color?: string;
        /**
         * Font size of the messages
         *
         * @designToken cookieconsent.message.font.size
         */
        fontSize?: string;
    }

    interface Link {
        /**
         * Color of the privacy policy link
         *
         * @designToken cookieconsent.link.color
         */
        color?: string;
        /**
         * Hover color of the privacy policy link
         *
         * @designToken cookieconsent.link.hover.color
         */
        hoverColor?: string;
    }

    interface Button {
        /**
         * Background of the buttons, the same for every choice
         *
         * @designToken cookieconsent.button.background
         */
        background?: string;
        /**
         * Hover background of the buttons
         *
         * @designToken cookieconsent.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Active background of the buttons
         *
         * @designToken cookieconsent.button.active.background
         */
        activeBackground?: string;
        /**
         * Border color of the buttons
         *
         * @designToken cookieconsent.button.border.color
         */
        borderColor?: string;
        /**
         * Text color of the buttons
         *
         * @designToken cookieconsent.button.color
         */
        color?: string;
        /**
         * Border radius of the buttons
         *
         * @designToken cookieconsent.button.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of the buttons
         *
         * @designToken cookieconsent.button.padding
         */
        padding?: string;
        /**
         * Font weight of the buttons
         *
         * @designToken cookieconsent.button.font.weight
         */
        fontWeight?: string;
        /**
         * Focus ring of the button
         */
        focusRing?: {
            /**
             * Focus ring width of a button
             *
             * @designToken cookieconsent.button.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of a button
             *
             * @designToken cookieconsent.button.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of a button
             *
             * @designToken cookieconsent.button.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of a button
             *
             * @designToken cookieconsent.button.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of a button
             *
             * @designToken cookieconsent.button.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Preferences {
        /**
         * Width of the preferences
         *
         * @designToken cookieconsent.preferences.width
         */
        width?: string;
        /**
         * Padding of the preferences
         *
         * @designToken cookieconsent.preferences.padding
         */
        padding?: string;
        /**
         * Gap between the parts of the preferences
         *
         * @designToken cookieconsent.preferences.gap
         */
        gap?: string;
    }

    interface Category {
        /**
         * Border color of a category
         *
         * @designToken cookieconsent.category.border.color
         */
        borderColor?: string;
        /**
         * Border radius of a category
         *
         * @designToken cookieconsent.category.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of a category
         *
         * @designToken cookieconsent.category.padding
         */
        padding?: string;
        /**
         * Gap between the categories
         *
         * @designToken cookieconsent.category.gap
         */
        gap?: string;
        /**
         * Text color of the button that shows the details of a category
         *
         * @designToken cookieconsent.category.toggle.color
         */
        toggleColor?: string;
        /**
         * Hover background of the button that shows the details of a category
         *
         * @designToken cookieconsent.category.toggle.hover.background
         */
        toggleHoverBackground?: string;
        /**
         * Color of the "always active" text
         *
         * @designToken cookieconsent.category.required.color
         */
        requiredColor?: string;
        /**
         * Focus ring of the category
         */
        focusRing?: {
            /**
             * Focus ring width of the details button of a category
             *
             * @designToken cookieconsent.category.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the details button of a category
             *
             * @designToken cookieconsent.category.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the details button of a category
             *
             * @designToken cookieconsent.category.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the details button of a category
             *
             * @designToken cookieconsent.category.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the details button of a category
             *
             * @designToken cookieconsent.category.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface Table {
        /**
         * Border color of the services table
         *
         * @designToken cookieconsent.table.border.color
         */
        borderColor?: string;
        /**
         * Font size of the services table
         *
         * @designToken cookieconsent.table.font.size
         */
        fontSize?: string;
        /**
         * Padding of the cells of the services table
         *
         * @designToken cookieconsent.table.cell.padding
         */
        cellPadding?: string;
        /**
         * Background of the header row of the services table
         *
         * @designToken cookieconsent.table.header.background
         */
        headerBackground?: string;
    }

    interface CloseButton {
        /**
         * Size of the close button
         *
         * @designToken cookieconsent.close.button.size
         */
        size?: string;
        /**
         * Color of the close button
         *
         * @designToken cookieconsent.close.button.color
         */
        color?: string;
        /**
         * Hover color of the close button
         *
         * @designToken cookieconsent.close.button.hover.color
         */
        hoverColor?: string;
        /**
         * Hover background of the close button
         *
         * @designToken cookieconsent.close.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Border radius of the close button
         *
         * @designToken cookieconsent.close.button.border.radius
         */
        borderRadius?: string;
        /**
         * Focus ring of the close button
         */
        focusRing?: {
            /**
             * Focus ring width of the close button
             *
             * @designToken cookieconsent.close.button.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the close button
             *
             * @designToken cookieconsent.close.button.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the close button
             *
             * @designToken cookieconsent.close.button.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the close button
             *
             * @designToken cookieconsent.close.button.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the close button
             *
             * @designToken cookieconsent.close.button.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface ReopenButton {
        /**
         * Size of the reopen button
         *
         * @designToken cookieconsent.reopen.button.size
         */
        size?: string;
        /**
         * Background of the reopen button
         *
         * @designToken cookieconsent.reopen.button.background
         */
        background?: string;
        /**
         * Hover background of the reopen button
         *
         * @designToken cookieconsent.reopen.button.hover.background
         */
        hoverBackground?: string;
        /**
         * Color of the reopen button
         *
         * @designToken cookieconsent.reopen.button.color
         */
        color?: string;
        /**
         * Shadow of the reopen button
         *
         * @designToken cookieconsent.reopen.button.shadow
         */
        shadow?: string;
        /**
         * Distance of the reopen button from the edges
         *
         * @designToken cookieconsent.reopen.button.margin
         */
        margin?: string;
        /**
         * Focus ring of the reopen button
         */
        focusRing?: {
            /**
             * Focus ring width of the reopen button
             *
             * @designToken cookieconsent.reopen.button.focus.ring.width
             */
            width?: string;
            /**
             * Focus ring style of the reopen button
             *
             * @designToken cookieconsent.reopen.button.focus.ring.style
             */
            style?: string;
            /**
             * Focus ring color of the reopen button
             *
             * @designToken cookieconsent.reopen.button.focus.ring.color
             */
            color?: string;
            /**
             * Focus ring offset of the reopen button
             *
             * @designToken cookieconsent.reopen.button.focus.ring.offset
             */
            offset?: string;
            /**
             * Focus ring shadow of the reopen button
             *
             * @designToken cookieconsent.reopen.button.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    /* Static Sections */
    type ColorScheme = CS<CookieConsentDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _CookieConsent Design Tokens_
 *
 * @group components
 * @module cookieconsent
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface CookieConsentDesignTokens extends DesignTokens<CookieConsentDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: CookieConsentTokenSections.Root;
    /**
     * Used to pass tokens of the backdrop section
     */
    mask?: CookieConsentTokenSections.Mask;
    /**
     * Used to pass tokens of the box layout section
     */
    box?: CookieConsentTokenSections.Box;
    /**
     * Used to pass tokens of the modal layout section
     */
    modal?: CookieConsentTokenSections.Modal;
    /**
     * Used to pass tokens of the title section
     */
    title?: CookieConsentTokenSections.Title;
    /**
     * Used to pass tokens of the message section
     */
    message?: CookieConsentTokenSections.Message;
    /**
     * Used to pass tokens of the link section
     */
    link?: CookieConsentTokenSections.Link;
    /**
     * Used to pass tokens of the button section
     */
    button?: CookieConsentTokenSections.Button;
    /**
     * Used to pass tokens of the preferences section
     */
    preferences?: CookieConsentTokenSections.Preferences;
    /**
     * Used to pass tokens of the category section
     */
    category?: CookieConsentTokenSections.Category;
    /**
     * Used to pass tokens of the services table section
     */
    table?: CookieConsentTokenSections.Table;
    /**
     * Used to pass tokens of the close button section
     */
    closeButton?: CookieConsentTokenSections.CloseButton;
    /**
     * Used to pass tokens of the reopen button section
     */
    reopenButton?: CookieConsentTokenSections.ReopenButton;
}
