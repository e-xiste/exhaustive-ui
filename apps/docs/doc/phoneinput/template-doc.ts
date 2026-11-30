import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [FormsModule, PhoneInputModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>country</i> template replaces the content of a country in the list, and <i>selectedcountry</i> the content of the selected country. Their context gives the country (<i>code</i>, localized <i>name</i>, <i>dialCode</i>,
                <i>flag</i> and <i>preferred</i>) and whether it is <i>selected</i>. Keep the text of the selected country in the accessible name of the Select, which is the country label followed by the name and the dial code: show the name or the
                dial code, not another text.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-phone-input [(ngModel)]="value" defaultCountry="JP" [preferredCountries]="['JP', 'KR', 'CN']" ariaLabel="Phone number">
                <ng-template #selectedcountry let-country>
                    <span class="inline-flex items-center gap-2">
                        <span>{{ country.name }}</span>
                        <span class="font-semibold" dir="ltr">{{ country.dialCode }}</span>
                    </span>
                </ng-template>
                <ng-template #country let-country let-selected="selected">
                    <span class="flex items-center gap-3 w-full">
                        <span class="text-xl" aria-hidden="true">{{ country.flag }}</span>
                        <span class="flex flex-col">
                            <span [class.font-semibold]="selected">{{ country.name }}</span>
                            <span class="text-sm" dir="ltr">{{ country.code }} · {{ country.dialCode }}</span>
                        </span>
                    </span>
                </ng-template>
            </p-phone-input>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    value: string | null = null;
}
