/**
 *
 * SmartTextarea Design Tokens
 *
 * @module smarttextarea
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace SmartTextareaTokenSections {
    interface Suggestion {
        /**
         * Color of the suggestion, the ghost text
         *
         * @designToken smarttextarea.suggestion.color
         */
        color?: string;
        /**
         * Font style of the suggestion, the ghost text
         *
         * @designToken smarttextarea.suggestion.font.style
         */
        fontStyle?: string;
        /**
         * Opacity of the suggestion, the ghost text
         *
         * @designToken smarttextarea.suggestion.opacity
         */
        opacity?: string;
    }

    interface Key {
        /**
         * Gap of the accept key shown after the suggestion
         *
         * @designToken smarttextarea.key.gap
         */
        gap?: string;
        /**
         * Padding of the accept key shown after the suggestion
         *
         * @designToken smarttextarea.key.padding
         */
        padding?: string;
        /**
         * Border radius of the accept key shown after the suggestion
         *
         * @designToken smarttextarea.key.border.radius
         */
        borderRadius?: string;
        /**
         * Border color of the accept key shown after the suggestion
         *
         * @designToken smarttextarea.key.border.color
         */
        borderColor?: string;
        /**
         * Background of the accept key shown after the suggestion
         *
         * @designToken smarttextarea.key.background
         */
        background?: string;
        /**
         * Color of the accept key shown after the suggestion
         *
         * @designToken smarttextarea.key.color
         */
        color?: string;
        /**
         * Font size of the accept key shown after the suggestion
         *
         * @designToken smarttextarea.key.font.size
         */
        fontSize?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<SmartTextareaDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _SmartTextarea Design Tokens_
 *
 * @group components
 * @module smarttextarea
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface SmartTextareaDesignTokens extends DesignTokens<SmartTextareaDesignTokens> {
    /**
     * Used to pass tokens of the suggestion section
     */
    suggestion?: SmartTextareaTokenSections.Suggestion;
    /**
     * Used to pass tokens of the key section
     */
    key?: SmartTextareaTokenSections.Key;
}
