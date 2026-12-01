import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { times } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'buttonbar-doc',
    standalone: true,
    imports: [FormsModule, DatePickerModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>When <i>showButtonBar</i> is present, today and clear buttons are displayed at the footer. The content can be fully customized with the <i>buttonbar</i> template as well.</p>
        </app-docsectiontext>
        <div class="card flex justify-center gap-4 flex-wrap">
            <p-date-picker [(ngModel)]="date" [showButtonBar]="true" placeholder="Basic" ariaLabel="Date" />
            <p-date-picker [(ngModel)]="dates" [showButtonBar]="true" placeholder="Customized" selectionMode="range" [readonlyInput]="true" ariaLabel="Date range">
                <ng-template #buttonbar let-todayCallback="todayCallback" let-clearCallback="clearCallback">
                    <div class="flex justify-between w-full">
                        <div class="flex gap-2">
                            <p-button size="small" label="Exact" severity="secondary" />
                            <p-button size="small" label="Flexible" severity="secondary" />
                        </div>
                        <div class="flex gap-2">
                            <p-button size="small" label="Today" (click)="todayCallback($event)" variant="outlined" />
                            <p-button size="small" [icon]="times" severity="danger" variant="text" (click)="clearCallback($event)" />
                        </div>
                    </div>
                </ng-template>
            </p-date-picker>
        </div>
        <app-code></app-code>
    `
})
export class ButtonBarDoc {
    times = times;

    date: Date | undefined;

    dates: Date[] | undefined;
}
