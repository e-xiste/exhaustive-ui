import { Component, inject, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { MessageService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { MessageModule } from '@exhaustive-ui/core/message';
import { StampConfig, StampDesignerModule } from '@exhaustive-ui/core/stampdesigner';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'signalforms-doc',
    standalone: true,
    imports: [FormField, StampDesignerModule, ButtonModule, ToastModule, MessageModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                StampDesigner can also be used with <a href="https://angular.dev/guide/forms/signals/overview" target="_blank" rel="noopener noreferrer" class="doc-link">Angular Signal Forms</a>. The <i>[formField]</i> directive binds the designer to
                a field holding the <i>StampConfig</i>; a <i>p-stamp</i> elsewhere in the page can show the same field.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card">
            <form novalidate (submit)="onSubmit($event)" class="flex flex-col gap-4">
                <span id="approval-stamp-label" class="font-medium">Approval stamp</span>
                <p-stamp-designer [formField]="stampForm.stamp" ariaLabelledBy="approval-stamp-label" [showExport]="false" />
                @let stamp = stampForm.stamp();
                @if (stamp.invalid() && stamp.touched()) {
                    <p-message severity="error" size="small" variant="simple">Design the approval stamp.</p-message>
                }
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class SignalFormsDoc {
    messageService = inject(MessageService);

    model = signal<{ stamp: StampConfig | null }>({ stamp: { topText: 'ACME SAS', bottomText: 'QUALITY CONTROL', lines: ['APPROVED'], color: 'green' } });

    stampForm = form(this.model, (f) => {
        required(f.stamp);
    });

    onSubmit(event: Event) {
        event.preventDefault();
        submit(this.stampForm, async () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
        });
    }
}
