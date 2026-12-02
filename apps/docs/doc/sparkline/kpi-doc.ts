import { Component } from '@angular/core';
import { SparklineModule } from '@exhaustive-ui/core/sparkline';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Kpi {
    title: string;
    value: string;
    trend: string;
    data: number[];
}

@Component({
    selector: 'kpi-doc',
    standalone: true,
    imports: [SparklineModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>In a KPI card, a full width area chart gives the figure its history. <i>showMarkers</i> set to <i>last</i> points at the current value and the <i>tooltip</i> shows any other one on hover.</p>
        </app-docsectiontext>
        <div class="card">
            <ul class="list-none m-0 p-0 grid gap-4" style="grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr))">
                @for (kpi of kpis; track kpi.title) {
                    <li class="flex flex-col gap-2 p-4 rounded-border border border-surface-200 dark:border-surface-700">
                        <span class="text-surface-600 dark:text-surface-300">{{ kpi.title }}</span>
                        <span class="text-2xl font-semibold">{{ kpi.value }}</span>
                        <span class="text-sm">{{ kpi.trend }}</span>
                        <p-sparkline [data]="kpi.data" type="area" curve="smooth" showMarkers="last" [tooltip]="true" width="100%" height="3rem" [ariaLabel]="kpi.title" />
                    </li>
                }
            </ul>
        </div>
        <app-code></app-code>
    `
})
export class KpiDoc {
    kpis: Kpi[] = [
        { title: 'Revenue', value: '$48,200', trend: '+12% this month', data: [31, 34, 33, 38, 36, 41, 40, 44, 43, 48] },
        { title: 'Active users', value: '12,940', trend: '+4% this month', data: [11.2, 11.8, 11.5, 12.1, 12.4, 12.2, 12.6, 12.9] },
        { title: 'Churn', value: '2.1%', trend: '-0.6 points this month', data: [3.1, 2.9, 3.0, 2.7, 2.6, 2.4, 2.3, 2.1] }
    ];
}
