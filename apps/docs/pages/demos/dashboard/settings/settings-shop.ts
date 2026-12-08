import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { FormRendererModule, FormRendererInvalidSubmitEvent, FormRendererSubmitEvent, FormRendererValue } from '@exhaustive-ui/core/formrenderer';
import { InputMask } from '@exhaustive-ui/core/inputmask';
import { SHOP_SCHEMA, SHOP_VALUE } from './settings.data';

@Component({
    selector: 'dashboard-settings-shop',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [ReactiveFormsModule, FormRendererModule, InputMask],
    styles: `
        .st-shop-saved {
            margin: 10px 0 0;
            font-size: 12.5px;
        }
    `,
    template: `
        <div class="dash-card-head">
            <div>
                <h2 class="dash-card-title" id="st-shop-title">Shop profile</h2>
                <p class="dash-card-subtitle">Printed on invoices and shown on the contact page of the web shop.</p>
            </div>
        </div>
        <p-form-renderer [schema]="schema" [(value)]="value" [headingLevel]="3" ariaLabel="Shop profile" (onSubmit)="save($event)" (onInvalidSubmit)="invalid($event)">
            <ng-template pFormRendererField="vat" let-control="control" let-id="id" let-invalid="invalid">
                <p-input-mask [formControl]="control" [inputId]="id" mask="FR99 999 999 999" slotChar="_" [invalid]="invalid" [fluid]="true" autocomplete="off" />
            </ng-template>
        </p-form-renderer>
        @if (savedAt()) {
            <p class="dash-muted st-shop-saved" role="status">Last saved at {{ savedAt() }}.</p>
        }
    `
})
export class SettingsShop {
    private readonly messages = inject(MessageService);

    readonly schema = SHOP_SCHEMA;
    readonly value = signal<FormRendererValue>({ ...SHOP_VALUE });
    readonly savedAt = signal<string | null>(null);

    save(event: FormRendererSubmitEvent) {
        const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(new Date());
        this.savedAt.set(time);
        this.messages.add({ severity: 'success', summary: 'Shop profile saved', detail: `${event.value['shopName']} is up to date on the web shop.`, life: 3000 });
    }

    invalid(event: FormRendererInvalidSubmitEvent) {
        const count = event.errors.length;
        this.messages.add({ severity: 'warn', summary: 'Not saved', detail: `${count} ${count > 1 ? 'fields need' : 'field needs'} a fix.`, life: 3000 });
    }
}
