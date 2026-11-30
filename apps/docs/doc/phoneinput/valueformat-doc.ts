import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'valueformat-doc',
    standalone: true,
    imports: [FormsModule, PhoneInputModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>valueFormat</i> sets the format of the value: <i>e164</i> (the default, <i>+33612345678</i>), <i>international</i> (<i>+33 6 12 34 56 78</i>) or <i>national</i> (<i>06 12 34 56 78</i>). The component reads any of them back; a
                national value is read in the selected country. The same helpers are exported for your own code: <i>phoneInputFormat</i>, <i>phoneInputParse</i> and <i>phoneInputValidate</i>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            @for (format of formats; track format) {
                <div class="flex flex-col items-center gap-2">
                    <label [for]="'phone-' + format" class="font-medium">{{ format }}</label>
                    <p-phone-input [(ngModel)]="values[format]" [valueFormat]="format" defaultCountry="FR" [inputId]="'phone-' + format" />
                    <span class="text-sm font-mono">Value: {{ values[format] || 'null' }}</span>
                </div>
            }
        </div>
        <app-code></app-code>
    `
})
export class ValueFormatDoc {
    formats = ['e164', 'international', 'national'] as const;

    values: Record<string, string | null> = { e164: '+33612345678', international: '+33612345678', national: '+33612345678' };
}
