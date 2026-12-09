import { isPlatformBrowser } from '@angular/common';
import {
    afterNextRender,
    afterRenderEffect,
    AnimationCallbackEvent,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    ElementRef,
    inject,
    input,
    NgModule,
    numberAttribute,
    output,
    signal,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import type { AnimatedNumberAnimation, AnimatedNumberAnimationEvent, AnimatedNumberDirection, AnimatedNumberFormat, AnimatedNumberPart, AnimatedNumberPassThrough, AnimatedNumberTrend } from '@exhaustive-ui/core/types/animatednumber';
import { AnimatedNumberStyle } from './style/animatednumberstyle';
import { injectLocale } from '@exhaustive-ui/core/config';

const DEFAULT_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

const toOptionalNumber = (value: unknown): number | undefined => {
    if (value === null || value === undefined || value === '') return undefined;
    const n = numberAttribute(value);

    return Number.isNaN(n) ? undefined : n;
};

/** Visually hidden, still read by screen readers, and left out of copied text. Inline, so that it also holds in unstyled mode. */
const HIDDEN_STYLE = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0;user-select:none';

const digitCache = new Map<string, string[]>();

/** The ten digits of the numbering system of a formatter, such as Latin or Arabic-Indic digits. */
function digitsOf(formatter: Intl.NumberFormat): string[] {
    const { locale, numberingSystem } = formatter.resolvedOptions();
    const cacheKey = `${locale}|${numberingSystem}`;
    let digits = digitCache.get(cacheKey);

    if (!digits) {
        const plain = new Intl.NumberFormat(locale, { numberingSystem, useGrouping: false, maximumFractionDigits: 0 });

        digits = Array.from({ length: 10 }, (_, i) => plain.format(i));
        digitCache.set(cacheKey, digits);
    }

    return digits;
}

/**
 * Splits a formatted number into digit columns and symbols. Integer digits are keyed by their place from the decimal separator (ones, tens...),
 * fraction digits by their place after it, so that a digit added on the left enters as a new column while the others keep their key.
 */
export function animatedNumberParts(formatter: Intl.NumberFormat, value: number | undefined): AnimatedNumberPart[] {
    if (value === undefined || Number.isNaN(value)) return [];

    const raw = formatter.formatToParts(value);
    const digits = digitsOf(formatter);
    const integerCount = raw.reduce((count, part) => (part.type === 'integer' ? count + Array.from(part.value).length : count), 0);
    const occurrences: Record<string, number> = {};
    const parts: AnimatedNumberPart[] = [];
    let integerSeen = 0;
    let fractionSeen = 0;

    for (const part of raw) {
        if (part.type === 'integer' || part.type === 'fraction') {
            for (const char of Array.from(part.value)) {
                const key = part.type === 'integer' ? `i${integerCount - ++integerSeen}` : `f${fractionSeen++}`;
                const digit = digits.indexOf(char);

                parts.push(digit < 0 ? { key: `${key}:${char}`, kind: 'symbol', text: char, type: part.type } : { key, kind: 'digit', text: char, digit, type: part.type });
            }
        } else if (part.type === 'group') {
            parts.push({ key: `g${integerCount - integerSeen}`, kind: 'symbol', text: part.value, type: part.type });
        } else if (part.type === 'decimal') {
            parts.push({ key: 'd', kind: 'symbol', text: part.value, type: part.type });
        } else {
            const n = occurrences[part.type] ?? 0;

            occurrences[part.type] = n + 1;
            parts.push({ key: `${part.type}${n}:${part.value}`, kind: 'symbol', text: part.value, type: part.type });
        }
    }

    return parts;
}

interface Roll {
    animation: Animation;
    reel: HTMLElement;
    glyphs: number[];
    from: number;
    to: number;
}

/**
 * AnimatedNumber displays a number formatted with Intl.NumberFormat and animates its changes: each digit rolls to its new value, or the value counts up.
 * @group Components
 */
@Component({
    selector: 'p-animated-number, p-animatednumber',
    standalone: true,
    imports: [SharedModule, BindModule],
    template: `<span [class]="cx('hiddenValue')" [style]="hiddenStyle" [attr.aria-live]="announce() ? 'polite' : null" [attr.aria-atomic]="announce() ? 'true' : null" [pBind]="ptm('hiddenValue')">{{ text() }}</span>
        @if (prefix()) {
            <span [class]="cx('prefix')" aria-hidden="true" [pBind]="ptm('prefix')">{{ prefix() }}</span>
        }
        <span #number [class]="cx('number')" aria-hidden="true" [pBind]="ptm('number')">
            @for (part of parts(); track part.key) {
                <span [class]="cx(part.kind)" [attr.data-key]="part.key" [attr.data-digit]="part.kind === 'digit' ? part.digit : null" (animate.leave)="onLeave($event)" [pBind]="ptm(part.kind)"
                    ><span>{{ part.text }}</span></span
                >
            }
        </span>
        @if (suffix()) {
            <span [class]="cx('suffix')" aria-hidden="true" [pBind]="ptm('suffix')">{{ suffix() }}</span>
        }`,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [AnimatedNumberStyle, { provide: PARENT_INSTANCE, useExisting: AnimatedNumber }],
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class AnimatedNumber extends BaseComponent<AnimatedNumberPassThrough> {
    componentName = 'AnimatedNumber';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(AnimatedNumberStyle);

    /**
     * Value to display. Nothing is displayed without a value.
     * @group Props
     */
    readonly value = input<number | undefined, unknown>(undefined, { transform: toOptionalNumber });
    /**
     * BCP 47 locale of the format, such as `fr-FR`. Defaults to the `locale` of `provideExhaustive`, then the `LOCALE_ID` of the application.
     * @group Props
     */
    readonly locale = input<string | undefined>(undefined);

    /** Locale of the format: `locale`, then the `locale` of `provideExhaustive`, then the `LOCALE_ID` of the application. */
    protected readonly $locale = injectLocale(this.locale);
    /**
     * Options of `Intl.NumberFormat`: `style` (decimal, currency, percent, unit), `currency`, `unit`, `notation: 'compact'`, `minimumFractionDigits`, `maximumFractionDigits`, `signDisplay`...
     * @group Props
     */
    readonly format = input<AnimatedNumberFormat | undefined>(undefined);
    /**
     * Text displayed before the number, such as an arrow or a label.
     * @group Props
     */
    readonly prefix = input<string | undefined>(undefined);
    /**
     * Text displayed after the number, such as a unit.
     * @group Props
     */
    readonly suffix = input<string | undefined>(undefined);
    /**
     * How the number moves to a new value: each digit rolls (`roll`), the value counts (`count`), or no animation (`none`).
     * @defaultValue 'roll'
     * @group Props
     */
    readonly animation = input<AnimatedNumberAnimation>('roll');
    /**
     * Duration of the animation, in milliseconds.
     * @defaultValue 800
     * @group Props
     */
    readonly duration = input<number, unknown>(800, { transform: (value: unknown) => toOptionalNumber(value) ?? 800 });
    /**
     * CSS easing function of the animation, such as `ease-out`, `cubic-bezier(0.22, 1, 0.36, 1)` or `linear(...)`.
     * @defaultValue 'cubic-bezier(0.22, 1, 0.36, 1)'
     * @group Props
     */
    readonly easing = input<string>(DEFAULT_EASING);
    /**
     * Direction in which the digits roll: up when the value increases and down when it decreases (`auto`), always up, or always down.
     * @defaultValue 'auto'
     * @group Props
     */
    readonly trend = input<AnimatedNumberTrend>('auto');
    /**
     * Whether to wait until the number scrolls into view to animate from `from` to `value`.
     * @defaultValue false
     * @group Props
     */
    readonly animateOnVisible = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Value from which the first animation starts, when the component appears or scrolls into view with `animateOnVisible` (0 by default with it). Without it, the first value is displayed at once.
     * @group Props
     */
    readonly from = input<number | undefined, unknown>(undefined, { transform: toOptionalNumber });
    /**
     * Colors the number with the up color after an increase and the down color after a decrease, such as a stock price.
     * @defaultValue false
     * @group Props
     */
    readonly trendColors = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether screen readers announce the new value when it changes, through a polite live region. Off by default: a value that changes often would be noisy.
     * @defaultValue false
     * @group Props
     */
    readonly announce = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Callback to invoke when an animation starts.
     * @param {AnimatedNumberAnimationEvent} event - from, to and animation.
     * @group Emits
     */
    readonly onAnimationStart = output<AnimatedNumberAnimationEvent>();
    /**
     * Callback to invoke when an animation ends, when it is not interrupted by a new value.
     * @param {AnimatedNumberAnimationEvent} event - from, to and animation.
     * @group Emits
     */
    readonly onAnimationEnd = output<AnimatedNumberAnimationEvent>();

    protected readonly hiddenStyle = HIDDEN_STYLE;

    private readonly numberViewChild = viewChild<ElementRef<HTMLElement>>('number');

    /** Value currently drawn: the target value, or an intermediate value while counting. Undefined until the first change, the value is drawn. */
    private readonly shown = signal<{ value: number | undefined } | undefined>(undefined);

    /** Direction of the last change of the value. */
    readonly direction = signal<AnimatedNumberDirection | undefined>(undefined);

    readonly formatter = computed(() => {
        const locale = this.$locale();
        const options = this.format() ?? {};

        for (const [l, o] of [
            [locale, options],
            [undefined, options],
            [locale, {}]
        ] as const) {
            try {
                return new Intl.NumberFormat(l, o);
            } catch {
                // invalid locale or options: try the next fallback
            }
        }

        return new Intl.NumberFormat('en-US');
    });

    readonly displayedValue = computed(() => {
        const shown = this.shown();

        return shown ? shown.value : this.value();
    });

    readonly parts = computed(() => animatedNumberParts(this.formatter(), this.displayedValue()));

    /** Final formatted value, with the prefix and the suffix, read by screen readers. */
    readonly text = computed(() => {
        const value = this.value();

        if (value === undefined) return '';

        return `${this.prefix() ?? ''}${this.formatter().format(value)}${this.suffix() ?? ''}`;
    });

    readonly dataP = computed(() =>
        this.cn({
            up: this.direction() === 'up',
            down: this.direction() === 'down',
            colored: this.trendColors(),
            [this.animation()]: true
        })
    );

    private readonly browser = isPlatformBrowser(this.platformId);

    private initialized = false;

    /** Waiting to scroll into view, or for the first frame, before the first animation. */
    private revealPending = false;

    /** Last target value. */
    private target: number | undefined;

    /** Whether the next render rolls the digits and animates the parts that enter and leave. */
    private rollPending = false;

    private animateLayout = false;

    private rollDirection: AnimatedNumberDirection = 'up';

    /** Digits and keys of the last render. */
    private renderedDigits = new Map<string, number>();

    private renderedKeys = new Set<string>();

    private readonly rolls = new Map<Element, Roll>();

    private readonly layoutAnimations = new Set<Animation>();

    private round = 0;

    private pendingEvent: AnimatedNumberAnimationEvent | undefined;

    private frame: number | undefined;

    private timing: Animation | undefined;

    private observer: IntersectionObserver | undefined;

    private destroyed = false;

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        effect(() => {
            const value = this.value();

            untracked(() => this.onValueChange(value));
        });

        afterRenderEffect({
            write: () => {
                const parts = this.parts();

                untracked(() => this.afterPartsRender(parts));
            }
        });

        if (this.browser) {
            afterNextRender(() => this.prepareReveal());
        }
    }

    onDestroy() {
        this.destroyed = true;
        this.stopCount();
        this.observer?.disconnect();
        this.observer = undefined;
        this.rolls.forEach((roll) => roll.animation.cancel());
        this.layoutAnimations.forEach((animation) => animation.cancel());
    }

    private onValueChange(value: number | undefined) {
        const previous = this.target;

        this.target = value;

        if (!this.initialized) {
            this.initialized = true;

            return;
        }

        if (!this.browser || this.revealPending) return;

        const shown = this.shown();

        this.animateTo(value, shown ? shown.value : previous);
    }

    /** Before the first paint: shows `from` and waits for the first frame, or for the number to scroll into view, to animate to the value. */
    private prepareReveal() {
        const from = this.from();

        if (this.destroyed || (from === undefined && !this.animateOnVisible())) return;

        const start = from ?? 0;
        const view = this.document.defaultView;

        this.revealPending = true;
        this.stopCount();
        this.shown.set({ value: start });

        const reveal = () => {
            if (this.destroyed || !this.revealPending) return;
            this.revealPending = false;
            this.animateTo(this.target, start);
        };

        if (this.animateOnVisible() && view && typeof view.IntersectionObserver === 'function') {
            this.observer = new view.IntersectionObserver((entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    this.observer?.disconnect();
                    this.observer = undefined;
                    reveal();
                }
            });
            this.observer.observe(this.el.nativeElement);
        } else if (view) {
            view.requestAnimationFrame(() => reveal());
        } else {
            reveal();
        }
    }

    private reducedMotion(): boolean {
        return !!this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    }

    private animateTo(to: number | undefined, from: number | undefined) {
        this.stopCount();
        this.round++;

        if (to !== undefined && from !== undefined && to !== from) {
            this.direction.set(to > from ? 'up' : 'down');
        }

        const trend = this.trend();

        this.rollDirection = trend === 'up' || trend === 'down' ? trend : to !== undefined && from !== undefined && to < from ? 'down' : 'up';

        const animation = this.animation();
        const animated = to !== undefined && from !== undefined && to !== from && animation !== 'none' && this.duration() > 0 && !this.reducedMotion();

        if (!animated) {
            this.rollPending = false;
            this.animateLayout = false;
            this.pendingEvent = undefined;
            this.shown.set({ value: to });

            return;
        }

        const event: AnimatedNumberAnimationEvent = { from: from!, to: to!, animation: animation as 'roll' | 'count' };

        this.onAnimationStart.emit(event);

        if (animation === 'count') {
            this.rollPending = false;
            this.animateLayout = false;
            this.count(from!, to!, event);
        } else {
            this.rollPending = true;
            this.animateLayout = true;
            this.pendingEvent = event;
            this.shown.set({ value: to });
        }
    }

    /** Counts from one value to the other, frame by frame, following the easing. */
    private count(from: number, to: number, event: AnimatedNumberAnimationEvent) {
        const view = this.document.defaultView!;
        const duration = this.duration();
        const round = this.round;
        const step = this.stepOf(to);

        this.timing = this.timingAnimation(duration);
        const start = view.performance.now();
        this.holdWidth(to);

        const tick = () => {
            if (this.destroyed || round !== this.round) return;
            const progress = this.progressOf(this.timing, (view.performance.now() - start) / duration);

            if (progress >= 1) {
                this.frame = undefined;
                this.shown.set({ value: to });
                this.releaseWidth();
                this.onAnimationEnd.emit(event);

                return;
            }

            const current = from + (to - from) * progress;

            this.shown.set({ value: step ? Math.round(current / step) * step : current });
            this.frame = view.requestAnimationFrame(tick);
        };

        this.shown.set({ value: from });
        this.frame = view.requestAnimationFrame(tick);
    }

    /** An empty animation that only follows the easing, so that any CSS easing function also drives the count. */
    private timingAnimation(duration: number): Animation | undefined {
        const element = this.document.createElement('span');

        try {
            return element.animate?.([], { duration, easing: this.easing() || DEFAULT_EASING, fill: 'forwards' });
        } catch {
            return element.animate?.([], { duration, easing: DEFAULT_EASING, fill: 'forwards' });
        }
    }

    private progressOf(timing: Animation | undefined, linear: number): number {
        if (linear >= 1) return 1;
        const progress = timing?.effect?.getComputedTiming().progress;

        return typeof progress === 'number' ? progress : Math.max(0, linear);
    }

    /** Intermediate values are rounded to the precision of the final value, so that counting to 1,000 does not show 523.417. */
    private stepOf(to: number): number | undefined {
        const options = this.formatter().resolvedOptions();

        if (options.notation && options.notation !== 'standard') return undefined;
        const fractionDigits = animatedNumberParts(this.formatter(), to).filter((part) => part.type === 'fraction').length;
        const scale = options.style === 'percent' ? 100 : 1;

        return 1 / (scale * 10 ** fractionDigits);
    }

    private stopCount() {
        if (this.frame !== undefined) this.document.defaultView?.cancelAnimationFrame(this.frame);
        this.frame = undefined;
        this.timing?.cancel();
        this.timing = undefined;
    }

    /** While counting, the number keeps the width of its widest value, so that the text around it does not move. */
    private holdWidth(to: number) {
        const number = this.numberViewChild()?.nativeElement;

        if (!number) return;
        const probe = this.document.createElement('span');

        probe.textContent = this.formatter().format(to);
        probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
        number.appendChild(probe);
        const finalWidth = probe.getBoundingClientRect().width;

        probe.remove();
        const width = Math.max(number.getBoundingClientRect().width, finalWidth);

        number.style.display = 'inline-block';
        number.style.minWidth = `${width}px`;
        number.style.textAlign = 'end';
    }

    private releaseWidth() {
        const number = this.numberViewChild()?.nativeElement;

        if (!number || !number.style.minWidth) return;
        const from = number.getBoundingClientRect().width;

        number.style.minWidth = '';
        number.style.textAlign = '';
        number.style.display = '';
        const to = number.getBoundingClientRect().width;

        if (Math.abs(from - to) > 0.5) this.track(number.animate?.([{ width: `${from}px` }, { width: `${to}px` }], { duration: Math.min(this.duration(), 300), easing: 'ease-out' }), number);
    }

    private afterPartsRender(parts: AnimatedNumberPart[]) {
        const container = this.numberViewChild()?.nativeElement;
        const roll = this.rollPending && this.browser && !!container;
        const previousDigits = this.renderedDigits;
        const previousKeys = this.renderedKeys;

        this.rollPending = false;
        this.renderedDigits = new Map(parts.filter((part) => part.kind === 'digit').map((part) => [part.key, part.digit!]));
        this.renderedKeys = new Set(parts.map((part) => part.key));

        if (!roll || !container) return;

        const animations: Animation[] = [];
        const columns = Array.from(container.children).filter((child): child is HTMLElement => child instanceof HTMLElement && !!child.dataset['key'] && !child.hasAttribute('data-p-leaving'));

        for (const column of columns) {
            const key = column.dataset['key']!;
            const digit = this.renderedDigits.get(key);

            if (!previousKeys.has(key)) {
                const animation = this.enter(column);

                if (animation) animations.push(animation);
            } else if (digit !== undefined) {
                const running = this.rolls.get(column);
                const from = running ? this.currentDigit(running) : previousDigits.get(key);

                if (from !== undefined && from !== digit) {
                    const animation = this.roll(column, from, digit);

                    if (animation) animations.push(animation);
                }
            }
        }

        this.finishRound(animations);
    }

    private finishRound(animations: Animation[]) {
        const event = this.pendingEvent;
        const round = this.round;

        this.pendingEvent = undefined;

        if (!event) return;

        Promise.all(animations.map((animation) => animation.finished))
            .then(() => {
                if (!this.destroyed && round === this.round) this.onAnimationEnd.emit(event);
            })
            .catch(() => {
                // interrupted by a new value
            });
    }

    private timingOptions(): KeyframeAnimationOptions {
        return { duration: this.duration(), easing: this.easing() || DEFAULT_EASING };
    }

    private animate(element: HTMLElement, keyframes: Keyframe[], options: KeyframeAnimationOptions = this.timingOptions()): Animation | undefined {
        if (typeof element.animate !== 'function') return undefined;

        try {
            return element.animate(keyframes, options);
        } catch {
            return element.animate(keyframes, { ...options, easing: DEFAULT_EASING });
        }
    }

    private track(animation: Animation | undefined, element: HTMLElement): Animation | undefined {
        if (!animation) return undefined;
        this.layoutAnimations.add(animation);
        const done = () => this.layoutAnimations.delete(animation);

        animation.finished.then(done, done);

        return animation;
    }

    /** Rolls a digit column from one digit to another: a reel of the digits in between slides through the column. */
    private roll(column: HTMLElement, from: number, to: number): Animation | undefined {
        this.rolls.get(column)?.animation.cancel();
        this.clearRoll(column);

        const up = this.rollDirection === 'up';
        const steps = up ? (to - from + 10) % 10 : (from - to + 10) % 10;
        const glyphs = Array.from({ length: steps + 1 }, (_, i) => (up ? (from + i) % 10 : (to + i) % 10));
        const digits = digitsOf(this.formatter());
        const reel = this.document.createElement('span');
        const value = column.firstElementChild as HTMLElement | null;

        reel.className = this.$unstyled() ? '' : 'p-animatednumber-reel';
        reel.setAttribute('aria-hidden', 'true');
        reel.style.cssText = 'position:absolute;inset-inline:0;top:0;display:flex;flex-direction:column;align-items:center;';

        for (const glyph of glyphs) {
            const line = this.document.createElement('span');

            line.textContent = digits[glyph];
            reel.appendChild(line);
        }

        column.style.position = 'relative';
        column.style.display = 'inline-block';
        column.style.clipPath = 'inset(0)';
        column.classList.toggle('p-animatednumber-digit-rolling', !this.$unstyled());
        if (value) value.style.visibility = 'hidden';
        column.appendChild(reel);

        const offset = (index: number) => `translateY(${(-index * 100) / glyphs.length}%)`;
        const start = up ? 0 : steps;
        const end = up ? steps : 0;
        const animation = this.animate(reel, [{ transform: offset(start) }, { transform: offset(end) }]);

        if (!animation) {
            this.clearRoll(column);

            return undefined;
        }

        const roll: Roll = { animation, reel, glyphs, from: start, to: end };

        this.rolls.set(column, roll);
        const done = () => {
            if (this.rolls.get(column) === roll) {
                this.rolls.delete(column);
                this.clearRoll(column);
            }
        };

        animation.finished.then(done, () => undefined);

        return animation;
    }

    /** Digit shown by a reel that is still rolling, where a new roll starts. */
    private currentDigit(roll: Roll): number {
        const progress = roll.animation.effect?.getComputedTiming().progress;
        const position = roll.from + (roll.to - roll.from) * (typeof progress === 'number' ? progress : 1);
        const index = Math.min(Math.max(Math.round(position), 0), roll.glyphs.length - 1);

        return roll.glyphs[index];
    }

    private clearRoll(column: HTMLElement) {
        column.querySelectorAll(':scope > [aria-hidden="true"]').forEach((reel) => reel.remove());
        column.style.position = '';
        column.style.display = '';
        column.style.clipPath = '';
        column.classList.remove('p-animatednumber-digit-rolling');
        const value = column.firstElementChild as HTMLElement | null;

        if (value) value.style.visibility = '';
    }

    /** A new digit or symbol grows from no width and fades in, sliding from the side the digits roll from. */
    private enter(element: HTMLElement): Animation | undefined {
        const width = element.getBoundingClientRect().width;
        const shift = this.rollDirection === 'up' ? '50%' : '-50%';

        element.style.display = 'inline-block';
        element.style.clipPath = 'inset(0)';
        const animation = this.track(
            this.animate(element, [
                { width: '0px', opacity: 0, transform: `translateY(${shift})` },
                { width: `${width}px`, opacity: 1, transform: 'translateY(0)' }
            ]),
            element
        );
        const done = () => {
            element.style.display = '';
            element.style.clipPath = '';
        };

        animation ? animation.finished.then(done, done) : done();

        return animation;
    }

    /** A digit or symbol that leaves shrinks to no width and fades out, so that the number does not jump. */
    onLeave(event: AnimationCallbackEvent) {
        const element = event.target as HTMLElement;

        if (!this.animateLayout || this.destroyed || !this.browser) {
            event.animationComplete();

            return;
        }

        const width = element.getBoundingClientRect().width;
        const shift = this.rollDirection === 'up' ? '-50%' : '50%';

        element.setAttribute('data-p-leaving', 'true');
        element.style.display = 'inline-block';
        element.style.clipPath = 'inset(0)';
        this.rolls.get(element)?.animation.cancel();
        this.rolls.delete(element);
        const animation = this.track(
            this.animate(element, [
                { width: `${width}px`, opacity: 1, transform: 'translateY(0)' },
                { width: '0px', opacity: 0, transform: `translateY(${shift})` }
            ]),
            element
        );

        if (!animation) {
            event.animationComplete();

            return;
        }

        const done = () => event.animationComplete();

        animation.finished.then(done, done);
    }
}

@NgModule({
    imports: [AnimatedNumber, SharedModule],
    exports: [AnimatedNumber, SharedModule]
})
export class AnimatedNumberModule {}
