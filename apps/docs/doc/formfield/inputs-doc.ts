import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CheckboxModule } from '@exhaustive-ui/core/checkbox';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { InputNumberModule } from '@exhaustive-ui/core/inputnumber';
import { MultiSelectModule } from '@exhaustive-ui/core/multiselect';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { RadioButtonModule } from '@exhaustive-ui/core/radiobutton';
import { SelectModule } from '@exhaustive-ui/core/select';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'inputs-doc',
    standalone: true,
    imports: [ReactiveFormsModule, FormFieldModule, SelectModule, MultiSelectModule, DatePickerModule, InputNumberModule, PhoneInputModule, CheckboxModule, RadioButtonModule, ButtonModule, ToastModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                FormField works with every control of the library. A native field, such as the input of a DatePicker or an InputNumber, is labelled with <i>for</i>; a composite one, such as the combobox of a Select, with <i>aria-labelledby</i>, and
                clicking the label focuses it. Several checkboxes or radio buttons become a <i>group</i> or a <i>radiogroup</i> named by the label, each option keeping its own label. When the control is not the first field of the content, mark it
                with <i>pFormFieldControl</i>.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card flex justify-center">
            <form [formGroup]="tripForm" (ngSubmit)="onSubmit(formDirective)" #formDirective="ngForm" class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 w-full md:w-[44rem]">
                <p-form-field label="Destination">
                    <p-select formControlName="destination" [options]="cities" placeholder="Select a city" class="w-full" />
                </p-form-field>
                <p-form-field label="Departure" hint="Within the next 12 months.">
                    <p-date-picker formControlName="departure" [minDate]="today" [showIcon]="true" fluid />
                </p-form-field>
                <p-form-field label="Activities">
                    <p-multi-select formControlName="activities" [options]="activities" placeholder="Select activities" display="chip" class="w-full" />
                </p-form-field>
                <p-form-field label="Travellers">
                    <p-input-number formControlName="travellers" [min]="1" [max]="9" [showButtons]="true" fluid />
                </p-form-field>
                <p-form-field label="Phone" [errorMessages]="{ phoneNumber: 'Enter a valid phone number.' }">
                    <p-phone-input formControlName="phone" defaultCountry="FR" fluid />
                </p-form-field>
                <p-form-field label="Class">
                    @for (option of classes; track option) {
                        <div class="flex items-center gap-2">
                            <p-radio-button formControlName="travelClass" [value]="option" [inputId]="'class-' + option" />
                            <label [for]="'class-' + option">{{ option }}</label>
                        </div>
                    }
                </p-form-field>
                <p-form-field label="Extras" hint="Pick at least one." class="md:col-span-2">
                    @for (extra of extras; track extra) {
                        <div class="flex items-center gap-2">
                            <p-checkbox formControlName="extras" [value]="extra" [inputId]="'extra-' + extra" />
                            <label [for]="'extra-' + extra">{{ extra }}</label>
                        </div>
                    }
                </p-form-field>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Book</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class InputsDoc {
    messageService = inject(MessageService);

    today = new Date();

    cities = ['Kyoto', 'Lisbon', 'Montreal', 'Reykjavik'];

    activities = ['Hiking', 'Museums', 'Food tours', 'Cycling'];

    classes = ['Economy', 'Business'];

    extras = ['Luggage', 'Insurance', 'Meals'];

    tripForm = new FormGroup({
        destination: new FormControl<string | null>(null, Validators.required),
        departure: new FormControl<Date | null>(null, Validators.required),
        activities: new FormControl<string[]>([], Validators.required),
        travellers: new FormControl<number | null>(1, [Validators.required, Validators.min(1), Validators.max(9)]),
        phone: new FormControl<string | null>(null),
        travelClass: new FormControl<string | null>(null, Validators.required),
        extras: new FormControl<string[]>([], Validators.required)
    });

    onSubmit(formDirective: FormGroupDirective) {
        if (this.tripForm.valid) {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Trip is booked', life: 3000 });
            formDirective.resetForm({ travellers: 1, activities: [], extras: [] });
        }
    }
}
