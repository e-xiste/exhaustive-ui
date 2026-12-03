import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { InputNumberModule } from '@exhaustive-ui/core/inputnumber';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { SelectModule } from '@exhaustive-ui/core/select';
import { SmartPasteButtonModule } from '@exhaustive-ui/core/smartpastebutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'fields-doc',
    standalone: true,
    imports: [SmartPasteButtonModule, InputTextModule, InputNumberModule, SelectModule, DatePickerModule, ReactiveFormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Each field is described to the model by its name, its label (a <i>label</i> element, <i>aria-labelledby</i> or <i>aria-label</i>), its type, taken from the input or the value of the control, its options for a <i>select</i>, and
                whether it is required. The <i>pSmartPasteField</i> directive adds a description, for example to tell a date of birth from the date of a message, and can set the <i>smartPasteLabel</i>, the <i>smartPasteType</i> and the
                <i>smartPasteOptions</i> of a component such as Select, or leave a field out with <i>smartPasteIgnore</i>. The <i>fields</i> property does the same by name, without touching the template.
            </p>
            <p>
                The answer is checked before it is applied: unknown, disabled and read-only fields are skipped, values are converted to the type of the field ("36 years" to 36, "yes" to true, a date written in words to a Date, a label to the value of
                its option), and a value that cannot be converted is dropped. Fields that hold a value are kept unless <i>overwrite</i> is set. With <i>confirm</i>, a dialog lists the values to apply first.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-6">
            <blockquote class="m-0 p-4 rounded-md bg-surface-100 dark:bg-surface-800 text-sm select-all" aria-label="Sample message">{{ sample }}</blockquote>
            <form [formGroup]="order" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="flex flex-col gap-2">
                    <label for="sp-customer">Customer</label>
                    <input pInputText id="sp-customer" formControlName="customer" autocomplete="off" />
                </div>
                <div class="flex flex-col gap-2">
                    <label for="sp-country">Delivery country</label>
                    <p-select
                        inputId="sp-country"
                        formControlName="country"
                        [options]="countries"
                        optionLabel="name"
                        optionValue="code"
                        placeholder="Choose a country"
                        pSmartPasteField
                        [smartPasteOptions]="countries"
                        smartPasteOptionLabel="name"
                        smartPasteOptionValue="code"
                    />
                </div>
                <div class="flex flex-col gap-2">
                    <label for="sp-quantity">Quantity</label>
                    <p-input-number inputId="sp-quantity" formControlName="quantity" [min]="1" pSmartPasteField smartPasteType="number" />
                </div>
                <div class="flex flex-col gap-2">
                    <label for="sp-delivery">Delivery date</label>
                    <p-date-picker inputId="sp-delivery" formControlName="delivery" dateFormat="yy-mm-dd" pSmartPasteField="The date the customer wants the order delivered, not the date of the message" smartPasteType="date" />
                </div>
                <div class="sm:col-span-2">
                    <p-smart-paste-button [adapter]="adapter" [confirm]="true" [fields]="{ customer: { description: 'The company that places the order' } }" />
                </div>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class FieldsDoc {
    sample = 'Hello, this is Bernardo from Globex Corporation, sent on 2026-11-30. Could you send us 12 units, delivered in Germany on December 15, 2026? Thanks!';

    countries = [
        { name: 'France', code: 'FR' },
        { name: 'Germany', code: 'DE' },
        { name: 'Italy', code: 'IT' },
        { name: 'Spain', code: 'ES' }
    ];

    order = new FormGroup({
        customer: new FormControl(''),
        country: new FormControl<string | null>(null),
        quantity: new FormControl<number | null>(null),
        delivery: new FormControl<Date | null>(null)
    });

    adapter = fakeAIAssistAdapter({
        respond: ({ text }) => ({
            customer: text.match(/from ([A-Z][\w ]+?)(,|\.| sent)/)?.[1],
            country: this.countries.find((country) => text.includes(country.name))?.name,
            quantity: text.match(/(\d+) units?/)?.[0],
            delivery: text.match(/on ((January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4})/)?.[1]
        })
    });
}
