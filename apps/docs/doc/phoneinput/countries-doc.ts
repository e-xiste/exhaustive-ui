import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'countries-doc',
    standalone: true,
    imports: [FormsModule, PhoneInputModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>defaultCountry</i> is selected while <i>country</i> is not set; <i>[(country)]</i> is two-way and follows the dial code of the number typed, pasted or written. <i>preferredCountries</i> are listed first, in their order, above a
                separator, and <i>onlyCountries</i> or <i>excludeCountries</i> limit the list. The names come from <i>Intl.DisplayNames</i> in the <i>locale</i> of the component, the <i>lang</i> of the document by default, with English as the
                fallback; the flags are emoji, so no image is loaded.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <div class="flex flex-col items-center gap-2">
                <label for="phone-preferred" class="font-medium">Preferred countries</label>
                <p-phone-input [(ngModel)]="phone1" [(country)]="country" defaultCountry="US" [preferredCountries]="['US', 'CA', 'GB']" inputId="phone-preferred" />
                <span class="text-sm font-mono">Country: {{ country }}</span>
            </div>
            <div class="flex flex-col items-center gap-2">
                <label for="phone-only" class="font-medium">Benelux only, in French</label>
                <p-phone-input [(ngModel)]="phone2" defaultCountry="BE" [onlyCountries]="['BE', 'NL', 'LU']" locale="fr" inputId="phone-only" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class CountriesDoc {
    phone1: string | null = null;

    phone2: string | null = null;

    country: string | undefined = undefined;
}
