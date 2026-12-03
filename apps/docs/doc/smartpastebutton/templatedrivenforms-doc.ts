import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { CheckboxModule } from '@exhaustive-ui/core/checkbox';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { SmartPasteButtonModule } from '@exhaustive-ui/core/smartpastebutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'templatedrivenforms-doc',
    standalone: true,
    imports: [SmartPasteButtonModule, InputTextModule, CheckboxModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>In a template-driven form, the button fills the <i>ngModel</i> fields of the closest <i>form</i>, and the properties they are bound to.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-6">
            <blockquote class="m-0 p-4 rounded-md bg-surface-100 dark:bg-surface-800 text-sm select-all" aria-label="Sample request">{{ sample }}</blockquote>
            <form class="flex flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <label for="sp-td-city">City</label>
                    <input pInputText id="sp-td-city" name="city" [(ngModel)]="city" autocomplete="off" />
                </div>
                <div class="flex flex-col gap-2">
                    <label for="sp-td-guests">Guests</label>
                    <input pInputText id="sp-td-guests" name="guests" type="number" [(ngModel)]="guests" autocomplete="off" />
                </div>
                <div class="flex items-center gap-2">
                    <p-checkbox inputId="sp-td-parking" name="parking" [(ngModel)]="parking" [binary]="true" />
                    <label for="sp-td-parking">Parking needed</label>
                </div>
                <div><p-smart-paste-button [adapter]="adapter" /></div>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDrivenFormsDoc {
    sample = 'We are four colleagues coming to Lyon next week, and we will need a parking space for our car.';

    city = '';

    guests: number | null = null;

    parking = false;

    adapter = fakeAIAssistAdapter({
        respond: ({ text }) => ({
            city: text.match(/to ([A-Z]\w+)/)?.[1],
            guests: ({ two: 2, three: 3, four: 4, five: 5 } as Record<string, number>)[text.match(/(two|three|four|five)/)?.[1] ?? ''],
            parking: /parking/i.test(text)
        })
    });
}
