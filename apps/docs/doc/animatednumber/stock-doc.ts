import { afterNextRender, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { AnimatedNumberFormat, AnimatedNumberModule } from '@exhaustive-ui/core/animatednumber';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { arrowDown, arrowUp } from '@exhaustive-ui/icons/round';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Quote {
    symbol: string;
    name: string;
    open: number;
    price: number;
}

@Component({
    selector: 'stock-doc',
    standalone: true,
    imports: [AnimatedNumberModule, ButtonModule, SvgIcon, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>trendColors</i> colors the number after each change: the up color after an increase, the down color after a decrease, from the <i>animatednumber.up.color</i> and <i>animatednumber.down.color</i> design tokens. Since a color alone
                does not tell the direction, pair it with an arrow and a signed change, as in this price list. The prices are made up and change every two seconds.
            </p>
        </app-docsectiontext>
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
        <app-code></app-code>
    `,
    styles: `
        .stock-up {
            color: var(--p-animatednumber-up-color);
        }

        .stock-down {
            color: var(--p-animatednumber-down-color);
        }
    `
})
export class StockDoc {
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
