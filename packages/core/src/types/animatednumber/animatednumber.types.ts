import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom pass-through(pt) options.
 * @template I Type of instance.
 *
 * @see {@link AnimatedNumber.pt}
 * @group Interface
 */
export interface AnimatedNumberPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the visually hidden text that holds the final formatted value for assistive technologies.
     */
    hiddenValue?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the prefix.
     */
    prefix?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the element that holds the animated digits and symbols, hidden from assistive technologies.
     */
    number?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to each digit column.
     */
    digit?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to each symbol: sign, group and decimal separators, currency, percent sign, compact suffix or unit.
     */
    symbol?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the suffix.
     */
    suffix?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in AnimatedNumber.
 * @see {@link AnimatedNumberPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type AnimatedNumberPassThrough<I = unknown> = PassThrough<I, AnimatedNumberPassThroughOptions<I>>;

/**
 * How the number moves to a new value.
 * - `roll`: each digit column slides to its new digit, like an odometer.
 * - `count`: the value counts up or down to the new value.
 * - `none`: the new value is shown at once.
 * @group Types
 */
export type AnimatedNumberAnimation = 'roll' | 'count' | 'none';

/**
 * Direction in which the digits roll.
 * - `auto`: up when the value increases, down when it decreases.
 * - `up`: always up, like an odometer.
 * - `down`: always down, like a countdown.
 * @group Types
 */
export type AnimatedNumberTrend = 'auto' | 'up' | 'down';

/**
 * Formatting options, the options of `Intl.NumberFormat`: `style` (decimal, currency, percent, unit), `currency`, `unit`, `notation` (standard, compact), `compactDisplay`, `minimumFractionDigits`, `maximumFractionDigits`, `signDisplay`, `useGrouping`...
 * @group Types
 */
export type AnimatedNumberFormat = Intl.NumberFormatOptions;

/**
 * Direction of the last change of the value.
 * @group Types
 */
export type AnimatedNumberDirection = 'up' | 'down';

/**
 * Event of the start and the end of an animation.
 * @group Events
 */
export interface AnimatedNumberAnimationEvent {
    /**
     * Value at the start of the animation.
     */
    from: number;
    /**
     * Value at the end of the animation.
     */
    to: number;
    /**
     * Animation that runs, `roll` or `count`.
     */
    animation: Exclude<AnimatedNumberAnimation, 'none'>;
}

/**
 * One character of the formatted value: a digit column or a symbol.
 * @group Interface
 */
export interface AnimatedNumberPart {
    /**
     * Stable key of the part: digits are keyed by their place around the decimal separator, so that a new digit enters on the left.
     */
    key: string;
    /**
     * Whether the part is a digit that rolls or a symbol.
     */
    kind: 'digit' | 'symbol';
    /**
     * Text of the part, in the numbering system of the locale.
     */
    text: string;
    /**
     * Value of the digit, from 0 to 9, for a digit.
     */
    digit?: number;
    /**
     * Type of the part given by `Intl.NumberFormat.formatToParts`, such as `integer`, `group`, `decimal`, `currency` or `compact`.
     */
    type: string;
}
