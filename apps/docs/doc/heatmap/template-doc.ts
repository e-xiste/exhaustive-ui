import { Component } from '@angular/core';
import { HeatmapModule } from '@exhaustive-ui/core/heatmap';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [HeatmapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A template named <i>tooltip</i> replaces the content of the tooltip. It receives the cell, with its labels, its value, the formatted value and its level. The tooltip is hidden from assistive technologies, which read the accessible
                name of the cell instead. <i>xAxisPosition</i> moves the labels of the columns below the grid.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-heatmap [data]="sales" [xLabels]="months" [yLabels]="regions" xAxisPosition="bottom" [valueFormatter]="currency" ariaLabel="Monthly sales by region">
                <ng-template #tooltip let-cell>
                    <div class="flex flex-col gap-1">
                        <span class="font-semibold">{{ cell.yLabel }}, {{ cell.xLabel }}</span>
                        <span>{{ cell.formattedValue }}</span>
                        <span class="text-xs">Level {{ cell.level + 1 }} of 5</span>
                    </div>
                </ng-template>
            </p-heatmap>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    regions = ['Europe', 'Americas', 'Asia', 'Africa', 'Oceania'];

    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    sales = this.regions.map((_, region) => this.months.map((_, month) => 20000 + region * 6000 + Math.round(Math.sin((month + region) / 2) * 9000) + month * 800));

    currency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}
