import { Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DateRangePickerModule } from '@exhaustive-ui/core/daterangepicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [FormsModule, DatePipe, DateRangePickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>preset</i> template replaces the content of a preset, with the preset, whether it is <i>active</i> and whether it is <i>focused</i>; the range of a built-in or custom preset is in <i>preset.range</i>. The <i>header</i> and
                <i>footer</i> templates add content above and below the panel, and <i>dropdownicon</i> replaces the icon of the button.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-3">
            <p-date-range-picker [(ngModel)]="range" dateFormat="M d" ariaLabel="Period">
                <ng-template #preset let-preset let-active="active">
                    <span class="flex items-center justify-between gap-4 w-full">
                        <span>{{ preset.label }}</span>
                        @if (preset.range) {
                            <span class="text-xs" [class.opacity-80]="!active">{{ preset.range[0] | date: 'MMM d' }}</span>
                        }
                    </span>
                </ng-template>
                <ng-template #footer>
                    <p class="m-0 text-sm text-muted-color">The range is used in all the charts of the dashboard.</p>
                </ng-template>
            </p-date-range-picker>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    range: Date[] | null = null;
}
