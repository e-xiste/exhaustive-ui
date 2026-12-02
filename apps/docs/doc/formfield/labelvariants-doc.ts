import { Component } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { FormFieldModule, FormFieldVariant } from '@exhaustive-ui/core/formfield';
import { InputNumberModule } from '@exhaustive-ui/core/inputnumber';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { SelectModule } from '@exhaustive-ui/core/select';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { TextareaModule } from '@exhaustive-ui/core/textarea';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'label-variants-doc',
    standalone: true,
    imports: [FormsModule, ReactiveFormsModule, FormFieldModule, InputTextModule, SelectModule, SelectButtonModule, DatePickerModule, InputNumberModule, TextareaModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>variant</i> sets where the label goes. With <i>top</i>, the default, it is above the control. With <i>over</i>, <i>in</i> and <i>on</i>, it sits in the empty field and moves up when the control is focused, filled or has a
                placeholder, with the look of FloatLabel: over the field, inside it or on its border. With <i>ifta</i>, it stays inside the field, above the value, with the look of IftaLabel. The hint, the errors and the counter stay under the
                control, and the label keeps its id and its <i>for</i>, so screen readers read the field the same way. <i>provideFormFieldVariant('over')</i> sets the variant of every field below an injector.
            </p>
            <p>
                The label goes inside text fields and the controls that look like one: InputText, Textarea, Password, InputMask, InputNumber, DatePicker, Select, MultiSelect, AutoComplete, CascadeSelect, TreeSelect, InputChips and Mention. It stays
                above the controls that have no room for it inside, whatever the variant: Checkbox, RadioButton, ToggleSwitch, Listbox, Slider, Knob, ColorPicker, InputOtp, PhoneInput, an InputGroup, an editor, and groups of checkboxes or radio
                buttons. The in-field variants ignore <i>layout</i>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-6">
            <p-select-button [options]="variants" [(ngModel)]="variant" [ngModelOptions]="{ standalone: true }" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="label-variant-title" />
            <span id="label-variant-title" class="sr-only">Label variant</span>
            <form [formGroup]="bookingForm" class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 w-full md:w-[40rem]">
                <p-form-field label="Full name" hint="As on your passport." [variant]="variant">
                    <input pInputText formControlName="name" autocomplete="name" class="w-full" />
                </p-form-field>
                <p-form-field label="Email" showErrors="always" [variant]="variant">
                    <input pInputText formControlName="email" type="email" autocomplete="email" class="w-full" />
                </p-form-field>
                <p-form-field label="Room" [variant]="variant">
                    <p-select formControlName="room" [options]="rooms" [showClear]="true" class="w-full" />
                </p-form-field>
                <p-form-field label="Arrival" [variant]="variant">
                    <p-date-picker formControlName="arrival" [showIcon]="true" fluid />
                </p-form-field>
                <p-form-field label="Guests" [variant]="variant">
                    <p-input-number formControlName="guests" [min]="1" [max]="6" fluid />
                </p-form-field>
                <p-form-field label="Country" [variant]="variant">
                    <p-select formControlName="country" [options]="countries" placeholder="Select a country" class="w-full" />
                </p-form-field>
                <p-form-field label="Requests" [variant]="variant" class="md:col-span-2">
                    <textarea pTextarea formControlName="requests" rows="3" class="w-full"></textarea>
                </p-form-field>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class LabelVariantsDoc {
    variant: FormFieldVariant = 'over';

    variants: { label: string; value: FormFieldVariant }[] = [
        { label: 'Top', value: 'top' },
        { label: 'Over', value: 'over' },
        { label: 'In', value: 'in' },
        { label: 'On', value: 'on' },
        { label: 'Ifta', value: 'ifta' }
    ];

    rooms = ['Single', 'Double', 'Suite'];

    countries = ['Canada', 'France', 'Germany', 'Japan', 'United States'];

    bookingForm = new FormGroup({
        name: new FormControl('', Validators.required),
        email: new FormControl('ada@', [Validators.required, Validators.email]),
        room: new FormControl<string | null>('Double'),
        arrival: new FormControl<Date | null>(null),
        guests: new FormControl<number | null>(2),
        country: new FormControl<string | null>(null),
        requests: new FormControl('')
    });
}
