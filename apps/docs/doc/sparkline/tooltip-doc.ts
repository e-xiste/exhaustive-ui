import { Component, signal } from '@angular/core';
import { SparklineDatum, SparklineModule, SparklinePointChangeEvent } from '@exhaustive-ui/core/sparkline';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'tooltip-doc',
    standalone: true,
    imports: [SparklineModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>tooltip</i>, hovering or touching the chart shows the value of the nearest point, with its label when <i>data</i> holds <i>{{ '{' }} value, label {{ '}' }}</i> objects. <i>valueFormatter</i> formats the values, here as
                currency, and a template named <i>tooltip</i> replaces the content.
            </p>
            <p>
                With <i>focusable</i>, the chart is in the tab order: it shows the last point when it gets the focus, and the left and right arrow keys, <i>Home</i> and <i>End</i> move between the points, announced to screen readers.
                <i>onPointChange</i> emits the active point, here to show it in the heading.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <span id="sparkline-tooltip-title" class="font-medium">Monthly revenue: {{ active() ?? 'move over the chart' }}</span>
            <p-sparkline [data]="months" type="bar" [tooltip]="true" [focusable]="true" [valueFormatter]="currency" width="16rem" height="4rem" ariaLabel="Monthly revenue" (onPointChange)="onPointChange($event)" />
            <p-sparkline [data]="months" [tooltip]="true" [focusable]="true" [valueFormatter]="currency" width="16rem" height="3rem" ariaLabel="Monthly revenue, custom tooltip">
                <ng-template #tooltip let-point>
                    <strong>{{ point.label }}</strong> {{ point.formattedValue }}
                </ng-template>
            </p-sparkline>
        </div>
        <app-code></app-code>
    `
})
export class TooltipDoc {
    months: SparklineDatum[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((label, i) => ({ label, value: 18000 + Math.round(Math.sin(i / 2) * 4000) + i * 900 }));

    active = signal<string | null>(null);

    currency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);

    onPointChange(event: SparklinePointChangeEvent) {
        this.active.set(event.point ? `${event.point.label} ${event.point.formattedValue}` : null);
    }
}
