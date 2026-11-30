import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { libphonenumberValidator, PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { MessageModule } from '@exhaustive-ui/core/message';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';

@Component({
    selector: 'validation-doc',
    standalone: true,
    imports: [FormsModule, PhoneInputModule, MessageModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The built-in validation is <b>light</b>: it checks the dial code, the length of the national number for its country and, for about fifty countries, its leading digits. It needs no dependency and works during server-side rendering, but
                it cannot tell whether a number is allocated, nor whether it is a mobile. <i>valid()</i> and <i>validation()</i> give the result, and the component adds a <i>phoneNumber</i> error, with its <i>reason</i>, to its form control; an empty
                value is left to <i>required</i>. Set <i>validateNumber</i> to false to keep the field valid whatever the number.
            </p>
            <p>
                For a full validation, install <a href="https://gitlab.com/catamphetamine/libphonenumber-js" target="_blank" rel="noopener noreferrer" class="doc-link">libphonenumber-js</a> (MIT), an optional peer dependency, and pass a
                <i>validator</i>. It is loaded with a dynamic import, in the browser only, when the component is displayed; the built-in check is used until then. The <i>max</i> metadata also knows the type of the numbers, so <i>types</i> can accept
                mobiles only, for SMS.
            </p>
        </app-docsectiontext>
        <app-code [code]="install" [hideToggleCode]="true"></app-code>
        <div class="card flex flex-col items-center gap-6">
            <div class="flex flex-col gap-2">
                <label for="phone-light" class="font-medium">Built-in validation</label>
                <p-phone-input #light [(ngModel)]="phone1" defaultCountry="FR" inputId="phone-light" ariaDescribedBy="phone-light-state" />
                <p-message id="phone-light-state" [severity]="phone1 ? (light.valid() ? 'success' : 'error') : 'secondary'" size="small" variant="simple">{{
                    phone1 ? (light.valid() ? 'Valid length' : 'Not valid: ' + light.validation().reason) : 'Type a number'
                }}</p-message>
            </div>
            <div class="flex flex-col gap-2">
                <label for="phone-full" class="font-medium">Mobile numbers, with libphonenumber-js</label>
                <p-phone-input #full [(ngModel)]="phone2" defaultCountry="FR" [validator]="mobileValidator" inputId="phone-full" ariaDescribedBy="phone-full-state" />
                <p-message id="phone-full-state" [severity]="phone2 ? (full.valid() ? 'success' : 'error') : 'secondary'" size="small" variant="simple">{{
                    phone2 ? (full.valid() ? 'Valid ' + full.validation().type : 'Not a valid mobile number') : 'Try 06 12 34 56 78 and 01 23 45 67 89'
                }}</p-message>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class ValidationDoc {
    phone1: string | null = '+3361234';

    phone2: string | null = null;

    // libphonenumber-js is loaded in the browser, the first time a PhoneInput with this validator is displayed
    mobileValidator = libphonenumberValidator(() => import('libphonenumber-js/max'), { types: ['MOBILE', 'FIXED_LINE_OR_MOBILE'] });

    install: Code = {
        command: `npm install libphonenumber-js`
    };
}
