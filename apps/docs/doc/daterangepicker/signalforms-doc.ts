import { Component, inject, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { DateRangePickerModule } from '@exhaustive-ui/core/daterangepicker';
import { MessageService } from '@exhaustive-ui/core/api';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { MessageModule } from '@exhaustive-ui/core/message';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'signalforms-doc',
    standalone: true,
    imports: [FormField, DateRangePickerModule, ButtonModule, ToastModule, MessageModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                DateRangePicker can also be used with <a href="https://angular.dev/guide/forms/signals/overview" target="_blank" rel="noopener noreferrer" class="doc-link">Angular Signal Forms</a>. The <i>[formField]</i> directive binds the component
                to a field holding a pair of dates or null, and sets its <i>invalid</i> and <i>touched</i> states, so it is styled as invalid once the field is touched or the form is submitted.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card flex justify-center">
            <form novalidate (submit)="onSubmit($event)" class="flex flex-col gap-4 w-full md:w-[30rem]">
                <div class="flex flex-col gap-2">
                    <label for="period-sf" class="font-medium">Period</label>
                    <p-date-range-picker [formField]="reportForm.period" inputId="period-sf" ariaDescribedBy="period-sf-error" fluid />
                    @let period = reportForm.period();
                    @if (period.invalid() && period.touched()) {
                        <p-message id="period-sf-error" severity="error" size="small" variant="simple">Period is required.</p-message>
                    }
                </div>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class SignalFormsDoc {
    messageService = inject(MessageService);

    model = signal<{ period: Date[] | null }>({ period: null });

    reportForm = form(this.model, (f) => {
        required(f.period);
    });

    onSubmit(event: Event) {
        event.preventDefault();
        submit(this.reportForm, async () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
            this.reportForm().reset({ period: null });
        });
    }
}
