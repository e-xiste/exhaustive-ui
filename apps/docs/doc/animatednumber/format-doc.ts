import { Component, signal } from '@angular/core';
import { AnimatedNumberFormat, AnimatedNumberModule } from '@exhaustive-ui/core/animatednumber';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'format-doc',
    standalone: true,
    imports: [AnimatedNumberModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>format</i> takes the options of <i>Intl.NumberFormat</i>: a <i>currency</i> style, a <i>percent</i> or a <i>unit</i>, the <i>compact</i> notation for 1.2K or 3.4M, fraction digits and <i>signDisplay</i>. <i>locale</i> picks the
                separators, the symbols and even the digits, such as the Arabic-Indic digits of <i>ar-EG</i>; it defaults to the <i>LOCALE_ID</i> of the application. Symbols that change, such as K becoming M, cross-fade.
            </p>
        </app-docsectiontext>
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
        <app-code></app-code>
    `
})
export class FormatDoc {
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
