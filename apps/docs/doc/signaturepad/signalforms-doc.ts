import { Component, inject, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { MessageService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { MessageModule } from '@exhaustive-ui/core/message';
import { SignaturePadModule } from '@exhaustive-ui/core/signaturepad';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'signalforms-doc',
    standalone: true,
    imports: [FormField, SignaturePadModule, ButtonModule, ToastModule, MessageModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                SignaturePad can also be used with <a href="https://angular.dev/guide/forms/signals/overview" target="_blank" rel="noopener noreferrer" class="doc-link">Angular Signal Forms</a>. The <i>[formField]</i> directive binds the component to
                a field holding the signature, <i>null</i> while the pad is empty, so Signal Forms' <i>required</i> works as is. The invalid style waits until the user has drawn or the form is submitted.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card">
            <form novalidate (submit)="onSubmit($event)" class="flex flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <label id="lease-label" class="font-medium">Signature of the tenant</label>
                    <p-signature-pad [formField]="leaseForm.signature" valueFormat="svg" ariaLabelledBy="lease-label" />
                    @let signature = leaseForm.signature();
                    @if (signature.invalid() && signature.touched()) {
                        <p-message severity="error" size="small" variant="simple">Sign the lease to continue.</p-message>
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

    model = signal<{ signature: string | null }>({ signature: null });

    leaseForm = form(this.model, (f) => {
        required(f.signature);
    });

    onSubmit(event: Event) {
        event.preventDefault();
        submit(this.leaseForm, async () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
            this.leaseForm().reset({ signature: null });
        });
    }
}
