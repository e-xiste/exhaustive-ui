import { Component, signal } from '@angular/core';
import { AnimatedNumberFormat, AnimatedNumberModule } from '@exhaustive-ui/core/animatednumber';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { eye, shoppingCart, users, wallet } from '@exhaustive-ui/icons/round';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Kpi {
    title: string;
    value: number;
    format: AnimatedNumberFormat;
    icon: typeof users;
    suffix?: string;
}

@Component({
    selector: 'kpi-doc',
    standalone: true,
    imports: [AnimatedNumberModule, ButtonModule, SvgIcon, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>animateOnVisible</i>, the number waits until it scrolls into view, then animates from <i>from</i>, 0 by default, to its value: the figures of a dashboard come alive when the reader reaches them. Later changes animate as usual.
                <i>from</i> alone animates the first value as soon as the component appears.
            </p>
        </app-docsectiontext>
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
        <app-code></app-code>
    `
})
export class KpiDoc {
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
