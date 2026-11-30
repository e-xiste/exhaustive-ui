import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [FormsModule, PhoneInputModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                PhoneInput is bound with <i>ngModel</i>. Pick a country in the searchable list, by its name or its dial code, and type the number: it is formatted as you type, without moving the caret, and the value is the number in
                <a href="https://en.wikipedia.org/wiki/E.164" target="_blank" rel="noopener noreferrer" class="doc-link">E.164</a> format, ready to store or to send to an SMS API. Typing or pasting a number that starts with <i>+</i> or
                <i>00</i> selects the country of its dial code.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-3">
            <p-phone-input [(ngModel)]="phone" defaultCountry="FR" ariaLabel="Phone number" />
            <span class="text-sm font-mono">Value: {{ phone || 'null' }}</span>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    phone: string | null = null;
}
