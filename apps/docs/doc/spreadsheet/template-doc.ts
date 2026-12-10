import { Component } from '@angular/core';
import { SpreadsheetColumn, SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ProgressBarModule } from '@exhaustive-ui/core/progressbar';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SpreadsheetModule, ButtonModule, ProgressBarModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>#toolbarStart</i> and <i>#toolbarEnd</i> add content to the toolbar. <i>#cell</i> renders the cells of the columns with <i>template: true</i>: its context holds the computed value as <i>$implicit</i>, the raw value, the row, the
                column and the reference. Those cells are read-only; screen readers still read their value as text.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-spreadsheet [data]="data" [columns]="columns" [rowCount]="6" [colCount]="4" ariaLabel="Project progress">
                <ng-template #toolbarStart>
                    <span class="font-semibold px-2">Projects</span>
                </ng-template>
                <ng-template #toolbarEnd>
                    <p-button icon="pi pi-share-alt" ariaLabel="Share" [text]="true" size="small" />
                </ng-template>
                <ng-template #cell let-value>
                    <p-progress-bar [value]="value" [showValue]="false" class="w-full" [style]="{ height: '0.5rem' }" ariaLabel="Progress" />
                </ng-template>
            </p-spreadsheet>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    columns: SpreadsheetColumn[] = [{ header: 'Project', width: 160 }, { header: 'Done' }, { header: 'Total' }, { header: 'Progress', width: 160, template: true }];

    data: SpreadsheetData = [
        ['Website', 18, 24, '=ROUND(B1/C1*100,0)'],
        ['Mobile app', 7, 30, '=ROUND(B2/C2*100,0)'],
        ['Data export', 12, 12, '=ROUND(B3/C3*100,0)']
    ];
}
