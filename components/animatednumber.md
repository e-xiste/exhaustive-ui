# Angular AnimatedNumber Component

AnimatedNumber displays a number formatted with Intl.NumberFormat and animates its changes: each digit rolls to its new value, or the value counts up. Currencies, percents, compact numbers and any locale, for KPI cards, prices and live counters, with a screen reader text that always holds the final value.

## Basic

AnimatedNumber displays value formatted for the locale of the application, and animates every change: each digit column rolls to its new digit, digits that appear or disappear slide in and out, and the width of the number follows smoothly. The server renders the final value, and the animation uses CSS transforms only, with no dependency.

```typescript
import { Component, signal } from '@angular/core';
import { AnimatedNumberModule } from '@exhaustive-ui/core/animatednumber';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <div class="card flex flex-col items-center gap-6">
            <p-animated-number [value]="value()" class="text-5xl font-semibold" />
            <div class="flex flex-wrap justify-center gap-2">
                <p-button label="Add 7" severity="secondary" [outlined]="true" (onClick)="value.set(value() + 7)" />
                <p-button label="Add 1,250" severity="secondary" [outlined]="true" (onClick)="value.set(value() + 1250)" />
                <p-button label="Subtract 90" severity="secondary" [outlined]="true" (onClick)="value.set(value() - 90)" />
                <p-button label="Random" (onClick)="random()" />
            </div>
        </div>
    `,
    standalone: true,
    imports: [AnimatedNumberModule, ButtonModule]
})
export class AnimatednumberBasicDemo {
    value = signal(1024);

    random() {
        this.value.set(Math.round(Math.random() * 100000));
    }
}
```

## Currency and Compact

format takes the options of Intl.NumberFormat : a currency style, a percent or a unit , the compact notation for 1.2K or 3.4M, fraction digits and signDisplay . locale picks the separators, the symbols and even the digits, such as the Arabic-Indic digits of ar-EG ; it defaults to the LOCALE_ID of the application. Symbols that change, such as K becoming M, cross-fade.

```typescript
import { Component, signal } from '@angular/core';
import { AnimatedNumberFormat, AnimatedNumberModule } from '@exhaustive-ui/core/animatednumber';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <div class="card flex flex-col items-center gap-8">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-6 w-full max-w-2xl">
                <div class="flex flex-col gap-1">
                    <span class="text-sm text-muted-color">US dollars, en-US</span>
                    <p-animated-number [value]="amount()" locale="en-US" [format]="usd" class="text-3xl font-semibold" />
                </div>
                <div class="flex flex-col gap-1">
                    <span class="text-sm text-muted-color">Euros, fr-FR</span>
                    <p-animated-number [value]="amount()" locale="fr-FR" [format]="eur" class="text-3xl font-semibold" />
                </div>
                <div class="flex flex-col gap-1">
                    <span class="text-sm text-muted-color">Compact, en-US</span>
                    <p-animated-number [value]="amount() * 1000" locale="en-US" [format]="compact" class="text-3xl font-semibold" />
                </div>
                <div class="flex flex-col gap-1">
                    <span class="text-sm text-muted-color">Compact yen, ja-JP</span>
                    <p-animated-number [value]="amount() * 150" locale="ja-JP" [format]="yen" class="text-3xl font-semibold" />
                </div>
                <div class="flex flex-col gap-1">
                    <span class="text-sm text-muted-color">Percent, with sign</span>
                    <p-animated-number [value]="rate()" locale="en-US" [format]="percent" class="text-3xl font-semibold" />
                </div>
                <div class="flex flex-col gap-1">
                    <span class="text-sm text-muted-color">Arabic-Indic digits, ar-EG</span>
                    <p-animated-number [value]="amount()" locale="ar-EG" [format]="integer" class="text-3xl font-semibold" />
                </div>
            </div>
            <p-button label="New values" (onClick)="shuffle()" />
        </div>
    `,
    standalone: true,
    imports: [AnimatedNumberModule, ButtonModule]
})
export class AnimatednumberFormatDemo {
    amount = signal(1849.5);

    rate = signal(0.124);

    usd: AnimatedNumberFormat = { style: 'currency', currency: 'USD' };

    eur: AnimatedNumberFormat = { style: 'currency', currency: 'EUR' };

    compact: AnimatedNumberFormat = { notation: 'compact', maximumFractionDigits: 1 };

    yen: AnimatedNumberFormat = { style: 'currency', currency: 'JPY', notation: 'compact', maximumFractionDigits: 1 };

    percent: AnimatedNumberFormat = { style: 'percent', maximumFractionDigits: 1, signDisplay: 'always' };

    integer: AnimatedNumberFormat = { maximumFractionDigits: 0 };

    shuffle() {
        const magnitude = 10 ** Math.floor(Math.random() * 4 + 1);

        this.amount.set(Math.round(Math.random() * magnitude * 100) / 10);
        this.rate.set(Math.round((Math.random() - 0.4) * 600) / 1000);
    }
}
```

## Animation

animation chooses how the number moves: roll , the default, slides each digit column to its new digit; count counts through the values in between, rounded to the precision of the final value, while the number keeps the width of its widest value; none shows the new value at once. duration is in milliseconds and easing takes any CSS easing function. trend sets the direction of the roll: auto rolls up when the value increases and down when it decreases, up always rolls up like an odometer, and down always rolls down like a countdown. The onAnimationStart and onAnimationEnd events tell when an animation runs.

```typescript
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AnimatedNumberAnimation, AnimatedNumberModule, AnimatedNumberTrend } from '@exhaustive-ui/core/animatednumber';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';

@Component({
    template: `
        <div class="card flex flex-col items-center gap-6">
            <div class="flex flex-wrap justify-center gap-6">
                <div class="flex flex-col items-center gap-2">
                    <span id="animatednumber-animation-label" class="text-sm text-muted-color">Animation</span>
                    <p-select-button [options]="animations" [ngModel]="animation()" (ngModelChange)="animation.set($event)" [allowEmpty]="false" ariaLabelledBy="animatednumber-animation-label" />
                </div>
                <div class="flex flex-col items-center gap-2">
                    <span id="animatednumber-trend-label" class="text-sm text-muted-color">Trend</span>
                    <p-select-button [options]="trends" [ngModel]="trend()" (ngModelChange)="trend.set($event)" [allowEmpty]="false" ariaLabelledBy="animatednumber-trend-label" />
                </div>
            </div>
            <p-animated-number
                [value]="value()"
                [animation]="animation()"
                [trend]="trend()"
                [duration]="1200"
                locale="en-US"
                [format]="{ maximumFractionDigits: 2 }"
                class="text-5xl font-semibold"
                (onAnimationStart)="running.set(true)"
                (onAnimationEnd)="running.set(false)"
            />
            <span class="text-sm text-muted-color">{{ running() ? 'Animating' : 'Idle' }}</span>
            <div class="flex flex-wrap justify-center gap-2">
                <p-button label="Increase" severity="secondary" [outlined]="true" (onClick)="value.set(round(value() + 13.37))" />
                <p-button label="Decrease" severity="secondary" [outlined]="true" (onClick)="value.set(round(value() - 13.37))" />
                <p-button label="Random" (onClick)="value.set(round(Math.random() * 10000))" />
            </div>
        </div>
    `,
    standalone: true,
    imports: [AnimatedNumberModule, ButtonModule, SelectButtonModule, FormsModule]
})
export class AnimatednumberAnimationDemo {
    Math = Math;

    value = signal(4096.5);

    animation = signal<AnimatedNumberAnimation>('roll');

    trend = signal<AnimatedNumberTrend>('auto');

    running = signal(false);

    animations: AnimatedNumberAnimation[] = ['roll', 'count', 'none'];

    trends: AnimatedNumberTrend[] = ['auto', 'up', 'down'];

    round(value: number) {
        return Math.round(value * 100) / 100;
    }
}
```

## KPI Cards

With animateOnVisible , the number waits until it scrolls into view, then animates from from , 0 by default, to its value: the figures of a dashboard come alive when the reader reaches them. Later changes animate as usual. from alone animates the first value as soon as the component appears.

```typescript
import { Component, signal } from '@angular/core';
import { AnimatedNumberFormat, AnimatedNumberModule } from '@exhaustive-ui/core/animatednumber';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { eye, shoppingCart, users, wallet } from '@exhaustive-ui/icons/round';

interface Kpi {
    title: string;
    value: number;
    format: AnimatedNumberFormat;
    icon: typeof users;
    suffix?: string;
}

@Component({
    template: `
        <div class="card flex flex-col gap-6">
            <ul class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 m-0 p-0 list-none">
                @for (kpi of kpis(); track kpi.title) {
                    <li class="flex flex-col gap-3 p-4 rounded-border border border-surface-200 dark:border-surface-700">
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-surface-600 dark:text-surface-300">{{ kpi.title }}</span>
                            <span class="flex items-center justify-center w-8 h-8 rounded-border bg-primary-50 text-primary-700 dark:bg-primary-400/10 dark:text-primary-300">
                                <svg pIcon [icon]="kpi.icon" style="width: 1rem; height: 1rem" aria-hidden="true"></svg>
                            </span>
                        </div>
                        <p-animated-number [value]="kpi.value" [format]="kpi.format" [suffix]="kpi.suffix" locale="en-US" [animateOnVisible]="true" [duration]="1400" class="text-3xl font-semibold" />
                    </li>
                }
            </ul>
            <div class="flex justify-center">
                <p-button label="Refresh figures" severity="secondary" [outlined]="true" (onClick)="refresh()" />
            </div>
        </div>
    `,
    standalone: true,
    imports: [AnimatedNumberModule, ButtonModule, SvgIcon]
})
export class AnimatednumberKpiDemo {
    kpis = signal<Kpi[]>([
        { title: 'Revenue', value: 128430.5, format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }, icon: wallet },
        { title: 'Active users', value: 24810, format: { notation: 'compact', maximumFractionDigits: 1 }, icon: users },
        { title: 'Orders', value: 1893, format: {}, icon: shoppingCart },
        { title: 'Conversion', value: 0.0342, format: { style: 'percent', minimumFractionDigits: 2 }, icon: eye }
    ]);

    refresh() {
        this.kpis.update((kpis) => kpis.map((kpi) => ({ ...kpi, value: kpi.value * (0.85 + Math.random() * 0.3) })));
    }
}
```

## Live Counter

A live counter that ticks every second, such as downloads or visitors. trend set to up rolls every digit forward like an odometer, even when a 9 wraps to 0. Content that moves for more than five seconds needs a way to stop it: the button pauses the counter.

```typescript
import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { AnimatedNumberModule } from '@exhaustive-ui/core/animatednumber';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <div class="card flex flex-col items-center gap-6">
            <div class="flex flex-col items-center gap-1">
                <span class="text-surface-600 dark:text-surface-300">Downloads this year</span>
                <p-animated-number [value]="downloads()" trend="up" locale="en-US" [duration]="700" class="text-5xl font-semibold text-primary-700 dark:text-primary-300" />
            </div>
            <p-button [label]="running() ? 'Pause' : 'Resume'" severity="secondary" [outlined]="true" (onClick)="toggle()" />
        </div>
    `,
    standalone: true,
    imports: [AnimatedNumberModule, ButtonModule]
})
export class AnimatednumberCounterDemo {
    downloads = signal(1287934);

    running = signal(true);

    private timer: ReturnType<typeof setInterval> | undefined;

    constructor() {
        afterNextRender(() => this.start());
        inject(DestroyRef).onDestroy(() => this.stop());
    }

    toggle() {
        if (this.running()) {
            this.stop();
            this.running.set(false);
        } else {
            this.start();
        }
    }

    private start() {
        this.stop();
        this.running.set(true);
        this.timer = setInterval(() => this.downloads.update((value) => value + Math.ceil(Math.random() * 18)), 1000);
    }

    private stop() {
        clearInterval(this.timer);
        this.timer = undefined;
    }
}
```

## Stock Prices

trendColors colors the number after each change: the up color after an increase, the down color after a decrease, from the animatednumber.up.color and animatednumber.down.color design tokens. Since a color alone does not tell the direction, pair it with an arrow and a signed change, as in this price list. The prices are made up and change every two seconds.

```typescript
import { afterNextRender, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { AnimatedNumberFormat, AnimatedNumberModule } from '@exhaustive-ui/core/animatednumber';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { arrowDown, arrowUp } from '@exhaustive-ui/icons/round';

interface Quote {
    symbol: string;
    name: string;
    open: number;
    price: number;
}

@Component({
    template: `
        <div class="card flex flex-col items-center gap-6">
            <ul class="flex flex-col w-full max-w-xl m-0 p-0 list-none divide-y divide-surface-200 dark:divide-surface-700">
                @for (quote of quotes(); track quote.symbol) {
                    <li class="flex items-center gap-4 py-3">
                        <div class="flex flex-col flex-1 min-w-0">
                            <span class="font-semibold">{{ quote.symbol }}</span>
                            <span class="text-sm text-muted-color truncate">{{ quote.name }}</span>
                        </div>
                        <p-animated-number [value]="quote.price" locale="en-US" [format]="price" [trendColors]="true" [duration]="600" class="text-xl font-semibold" />
                        <span class="flex items-center gap-1 w-32 justify-end" [class]="quote.price >= quote.open ? 'stock-up' : 'stock-down'">
                            <svg pIcon [icon]="quote.price >= quote.open ? arrowUp : arrowDown" style="width: 0.875rem; height: 0.875rem" aria-hidden="true"></svg>
                            <p-animated-number [value]="(quote.price - quote.open) / quote.open" locale="en-US" [format]="change" [duration]="600" />
                        </span>
                    </li>
                }
            </ul>
            <p-button [label]="running() ? 'Pause' : 'Resume'" severity="secondary" [outlined]="true" (onClick)="toggle()" />
            <span class="text-sm text-muted-color">{{ summary() }}</span>
        </div>
    `,
    standalone: true,
    imports: [AnimatedNumberModule, ButtonModule, SvgIcon]
})
export class AnimatednumberStockDemo {
    arrowUp = arrowUp;

    arrowDown = arrowDown;

    price: AnimatedNumberFormat = { style: 'currency', currency: 'USD' };

    change: AnimatedNumberFormat = { style: 'percent', minimumFractionDigits: 2, signDisplay: 'exceptZero' };

    running = signal(true);

    quotes = signal<Quote[]>([
        { symbol: 'NOVA', name: 'Nova Robotics', open: 182.4, price: 182.4 },
        { symbol: 'LUMN', name: 'Lumen Grid Energy', open: 47.12, price: 47.12 },
        { symbol: 'ORBT', name: 'Orbit Logistics', open: 1024.9, price: 1024.9 },
        { symbol: 'KELP', name: 'Kelp Foods', open: 9.87, price: 9.87 }
    ]);

    summary = computed(() => {
        const up = this.quotes().filter((quote) => quote.price > quote.open).length;

        return `${up} of ${this.quotes().length} up since the open`;
    });

    private timer: ReturnType<typeof setInterval> | undefined;

    constructor() {
        afterNextRender(() => this.start());
        inject(DestroyRef).onDestroy(() => this.stop());
    }

    toggle() {
        if (this.running()) {
            this.stop();
            this.running.set(false);
        } else {
            this.start();
        }
    }

    private start() {
        this.stop();
        this.running.set(true);
        this.timer = setInterval(() => this.tick(), 2000);
    }

    private stop() {
        clearInterval(this.timer);
        this.timer = undefined;
    }

    private tick() {
        this.quotes.update((quotes) =>
            quotes.map((quote) => {
                if (Math.random() < 0.3) return quote;
                const price = Math.max(0.01, quote.price * (1 + (Math.random() - 0.5) * 0.02));

                return { ...quote, price: Math.round(price * 100) / 100 };
            })
        );
    }
}
```

## Accessibility

Screen Reader The animated digits, the prefix and the suffix are hidden from assistive technologies with aria-hidden . A visually hidden text next to them always holds the final formatted value, with the prefix and the suffix, so a screen reader never reads an intermediate digit or a rolling reel. This text is left out when the page text is copied. A change of the value is not announced by default: a number that changes often, such as a live counter, would interrupt the user all the time. announce turns the hidden text into a polite live region that announces the new value; use it for a value the user waits for, such as a total after a change in a cart. Give the number its context with a visible label next to it, or a prefix and a suffix . The animation is skipped when the user prefers reduced motion: the new value is shown at once. A number that changes on its own for more than five seconds, such as a live counter or a price list, needs a control to pause it. The up and down colors of trendColors keep a 4.5:1 contrast in light and dark mode; do not rely on the color alone, pair it with an arrow or a sign.

## Animated Number

AnimatedNumber displays a number formatted with Intl.NumberFormat and animates its changes: each digit rolls to its new value, or the value counts up.

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| value | number | - | Value to display. Nothing is displayed without a value. |
| locale | string | - | BCP 47 locale of the format, such as  `fr-FR` . Defaults to the  `locale`  of  `provideExhaustive` , then the  `LOCALE_ID`  of the application. |
| format | NumberFormatOptions | - | Options of  `Intl.NumberFormat` :  `style`  (decimal, currency, percent, unit),  `currency` ,  `unit` ,  `notation: 'compact'` ,  `minimumFractionDigits` ,  `maximumFractionDigits` ,  `signDisplay` ... |
| prefix | string | - | Text displayed before the number, such as an arrow or a label. |
| suffix | string | - | Text displayed after the number, such as a unit. |
| animation | AnimatedNumberAnimation | 'roll' | How the number moves to a new value: each digit rolls ( `roll` ), the value counts ( `count` ), or no animation ( `none` ). |
| duration | number | 800 | Duration of the animation, in milliseconds. |
| easing | string | DEFAULT_EASING | CSS easing function of the animation, such as  `ease-out` ,  `cubic-bezier(0.22, 1, 0.36, 1)`  or  `linear(...)` . |
| trend | AnimatedNumberTrend | 'auto' | Direction in which the digits roll: up when the value increases and down when it decreases ( `auto` ), always up, or always down. |
| animateOnVisible | boolean | false | Whether to wait until the number scrolls into view to animate from  `from`  to  `value` . |
| from | number | - | Value from which the first animation starts, when the component appears or scrolls into view with  `animateOnVisible`  (0 by default with it). Without it, the first value is displayed at once. |
| trendColors | boolean | false | Colors the number with the up color after an increase and the down color after a decrease, such as a stock price. |
| announce | boolean | false | Whether screen readers announce the new value when it changes, through a polite live region. Off by default: a value that changes often would be noisy. |
| dt | object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | AnimatedNumberPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |

### Emits

| Name | Parameters | Description |
|------|------------|-------------|
| onAnimationStart | event: AnimatedNumberAnimationEvent | Callback to invoke when an animation starts. |
| onAnimationEnd | event: AnimatedNumberAnimationEvent | Callback to invoke when an animation ends, when it is not interrupted by a new value. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host's DOM element. |
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element, the host. |
| hiddenValue | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the visually hidden text that holds the final formatted value for assistive technologies. |
| prefix | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the prefix. |
| number | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the element that holds the animated digits and symbols, hidden from assistive technologies. |
| digit | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to each digit column. |
| symbol | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to each symbol: sign, group and decimal separators, currency, percent sign, compact suffix or unit. |
| suffix | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the suffix. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-animatednumber | Class name of the root element |
| p-animatednumber-hidden-value | Class name of the visually hidden text read by screen readers |
| p-animatednumber-prefix | Class name of the prefix |
| p-animatednumber-number | Class name of the element that holds the animated digits and symbols |
| p-animatednumber-digit | Class name of a digit column |
| p-animatednumber-symbol | Class name of a symbol |
| p-animatednumber-suffix | Class name of the suffix |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| animatednumber.transition.duration | --p-animatednumber-transition-duration | Transition duration of root |
| animatednumber.digit.mask.size | --p-animatednumber-digit-mask-size | Mask size of digit |
| animatednumber.up.color | --p-animatednumber-up-color | Color of up |
| animatednumber.down.color | --p-animatednumber-down-color | Color of down |

