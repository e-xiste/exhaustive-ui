/**
 *
 * Gauge Design Tokens
 *
 * @module gauge
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace GaugeTokenSections {
    interface Root {
        /**
         * Width of an arc or radial gauge, of root
         *
         * @designToken gauge.size
         */
        size?: string;
        /**
         * Height of a vertical linear gauge, of root
         *
         * @designToken gauge.vertical.size
         */
        verticalSize?: string;
        /**
         * Gap between the gauge and its caption, of root
         *
         * @designToken gauge.gap
         */
        gap?: string;
        /**
         * Color of root
         *
         * @designToken gauge.color
         */
        color?: string;
        /**
         * Transition duration of the value, the needle and the pointer, of root
         *
         * @designToken gauge.transition.duration
         */
        transitionDuration?: string;
    }

    interface Label {
        /**
         * Color of label
         *
         * @designToken gauge.label.color
         */
        color?: string;
        /**
         * Font size of label
         *
         * @designToken gauge.label.font.size
         */
        fontSize?: string;
        /**
         * Font weight of label
         *
         * @designToken gauge.label.font.weight
         */
        fontWeight?: string;
    }

    interface Track {
        /**
         * Background of track
         *
         * @designToken gauge.track.background
         */
        background?: string;
    }

    interface Value {
        /**
         * Background of value
         *
         * @designToken gauge.value.background
         */
        background?: string;
    }

    interface ValueText {
        /**
         * Color of value text
         *
         * @designToken gauge.value.text.color
         */
        color?: string;
        /**
         * Font weight of value text
         *
         * @designToken gauge.value.text.font.weight
         */
        fontWeight?: string;
        /**
         * Font size of the value text of an arc gauge, of value text
         *
         * @designToken gauge.value.text.arc.font.size
         */
        arcFontSize?: string;
        /**
         * Font size of the value text of a radial gauge, of value text
         *
         * @designToken gauge.value.text.radial.font.size
         */
        radialFontSize?: string;
        /**
         * Font size of the value text of a linear gauge, of value text
         *
         * @designToken gauge.value.text.linear.font.size
         */
        linearFontSize?: string;
    }

    interface Range {
        /**
         * Success background of range
         *
         * @designToken gauge.range.success.background
         */
        successBackground?: string;
        /**
         * Info background of range
         *
         * @designToken gauge.range.info.background
         */
        infoBackground?: string;
        /**
         * Warn background of range
         *
         * @designToken gauge.range.warn.background
         */
        warnBackground?: string;
        /**
         * Danger background of range
         *
         * @designToken gauge.range.danger.background
         */
        dangerBackground?: string;
        /**
         * Secondary background of range
         *
         * @designToken gauge.range.secondary.background
         */
        secondaryBackground?: string;
    }

    interface RangeLabel {
        /**
         * Color of range label
         *
         * @designToken gauge.range.label.color
         */
        color?: string;
        /**
         * Font weight of range label
         *
         * @designToken gauge.range.label.font.weight
         */
        fontWeight?: string;
        /**
         * Font size of range label
         *
         * @designToken gauge.range.label.font.size
         */
        fontSize?: string;
        /**
         * Font size of the range label of radial and linear gauges, of range label
         *
         * @designToken gauge.range.label.small.font.size
         */
        smallFontSize?: string;
    }

    interface Tick {
        /**
         * Color of tick
         *
         * @designToken gauge.tick.color
         */
        color?: string;
    }

    interface TickLabel {
        /**
         * Color of tick label
         *
         * @designToken gauge.tick.label.color
         */
        color?: string;
        /**
         * Font size of tick label
         *
         * @designToken gauge.tick.label.font.size
         */
        fontSize?: string;
    }

    interface Needle {
        /**
         * Background of needle
         *
         * @designToken gauge.needle.background
         */
        background?: string;
    }

    interface Pointer {
        /**
         * Background of pointer
         *
         * @designToken gauge.pointer.background
         */
        background?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<GaugeDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _Gauge Design Tokens_
 *
 * @group components
 * @module gauge
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface GaugeDesignTokens extends DesignTokens<GaugeDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: GaugeTokenSections.Root;
    /**
     * Used to pass tokens of the label section
     */
    label?: GaugeTokenSections.Label;
    /**
     * Used to pass tokens of the track section
     */
    track?: GaugeTokenSections.Track;
    /**
     * Used to pass tokens of the value section
     */
    value?: GaugeTokenSections.Value;
    /**
     * Used to pass tokens of the value text section
     */
    valueText?: GaugeTokenSections.ValueText;
    /**
     * Used to pass tokens of the range section
     */
    range?: GaugeTokenSections.Range;
    /**
     * Used to pass tokens of the range label section
     */
    rangeLabel?: GaugeTokenSections.RangeLabel;
    /**
     * Used to pass tokens of the tick section
     */
    tick?: GaugeTokenSections.Tick;
    /**
     * Used to pass tokens of the tick label section
     */
    tickLabel?: GaugeTokenSections.TickLabel;
    /**
     * Used to pass tokens of the needle section
     */
    needle?: GaugeTokenSections.Needle;
    /**
     * Used to pass tokens of the pointer section
     */
    pointer?: GaugeTokenSections.Pointer;
}
