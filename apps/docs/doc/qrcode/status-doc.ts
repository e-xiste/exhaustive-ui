import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { QRCodeModule, QRCodeStatus } from '@exhaustive-ui/core/qrcode';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'status-doc',
    standalone: true,
    imports: [QRCodeModule, SelectButtonModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>status</i> covers the code with an overlay: <i>loading</i> with a spinner, <i>expired</i> with a refresh button that emits <i>onRefresh</i>, and <i>scanned</i> with a check mark. <i>active</i>, the default, shows the code. A
                <i>status</i> template replaces the content of the overlay and receives the status and a <i>refresh</i> function.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <div class="flex flex-col items-center gap-2">
                <span id="qrcode-status-label" class="font-medium">Status</span>
                <p-select-button [options]="statuses" [ngModel]="state()" (ngModelChange)="state.set($event)" [allowEmpty]="false" ariaLabelledBy="qrcode-status-label" />
            </div>
            <div class="flex flex-wrap justify-center gap-6">
                <p-qr-code [value]="value()" [status]="state()" (onRefresh)="refresh()" />
                <p-qr-code [value]="value()" [status]="state()" (onRefresh)="refresh()">
                    <ng-template #status let-status let-refresh="refresh">
                        @if (status === 'expired') {
                            <button type="button" class="p-2 rounded-border border border-surface bg-transparent cursor-pointer text-color" (click)="refresh($event)">Get a new code</button>
                        } @else {
                            <span class="capitalize">{{ status }}</span>
                        }
                    </ng-template>
                </p-qr-code>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class StatusDoc {
    state = signal<QRCodeStatus>('expired');

    statuses: QRCodeStatus[] = ['active', 'loading', 'expired', 'scanned'];

    value = signal('https://exhaustive-ui.com/?session=1');

    private session = 1;

    refresh() {
        this.state.set('loading');
        setTimeout(() => {
            this.value.set(`https://exhaustive-ui.com/?session=${++this.session}`);
            this.state.set('active');
        }, 1200);
    }
}
