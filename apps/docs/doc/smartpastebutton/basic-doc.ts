import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { SmartPasteButtonModule } from '@exhaustive-ui/core/smartpastebutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [SmartPasteButtonModule, InputTextModule, ReactiveFormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Put the button in a form. It reads the clipboard, sends the text with a description of the fields of the form to the adapter, and fills the fields with the values of the answer. Copy the signature below, then press
                <b>Smart paste</b>. When the browser does not give access to the clipboard, a dialog asks to paste the text.
            </p>
            <p>The demos of this page answer offline with <i>fakeAIAssistAdapter</i>, which reads the text with a few regular expressions; the <a href="#adapter">Adapter</a> section plugs a real model.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-6">
            <blockquote class="m-0 p-4 rounded-md bg-surface-100 dark:bg-surface-800 text-sm whitespace-pre-line select-all" aria-label="Sample signature">{{ sample }}</blockquote>
            <form [formGroup]="contact" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="flex flex-col gap-2">
                    <label for="sp-name">Full name</label>
                    <input pInputText id="sp-name" formControlName="name" autocomplete="off" />
                </div>
                <div class="flex flex-col gap-2">
                    <label for="sp-company">Company</label>
                    <input pInputText id="sp-company" formControlName="company" autocomplete="off" />
                </div>
                <div class="flex flex-col gap-2">
                    <label for="sp-email">Email</label>
                    <input pInputText id="sp-email" type="email" formControlName="email" autocomplete="off" />
                </div>
                <div class="flex flex-col gap-2">
                    <label for="sp-phone">Phone</label>
                    <input pInputText id="sp-phone" type="tel" formControlName="phone" autocomplete="off" />
                </div>
                <div class="sm:col-span-2">
                    <p-smart-paste-button [adapter]="adapter" />
                </div>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    sample = `Amy Elsner
Head of Design, Northwind Traders
amy.elsner@northwind.example · +1 555 0134`;

    contact = new FormGroup({
        name: new FormControl(''),
        company: new FormControl(''),
        email: new FormControl(''),
        phone: new FormControl('')
    });

    adapter = fakeAIAssistAdapter({
        respond: ({ text }) => {
            const lines = text.split('\n').map((line) => line.trim());
            return {
                name: lines[0],
                company: lines[1]?.split(',')[1]?.trim(),
                email: text.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/)?.[0],
                phone: text.match(/\+?\d[\d\s().-]{6,}\d/)?.[0]
            };
        }
    });
}
