import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ConfirmationService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ConfirmPopupModule } from '@exhaustive-ui/core/confirmpopup';
import { exclamationTriangle } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'confirmpopup-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, ConfirmPopupModule, ButtonModule],
    providers: [ConfirmationService],
    template: `
        <app-docptviewer [docs]="docs">
            <p-confirm-popup />
            <p-button (onClick)="confirm($event)" label="Open Popup" outlined></p-button>
        </app-docptviewer>
    `
})
export class PTViewer {
    constructor(private confirmationService: ConfirmationService) {}

    confirm(event: Event) {
        this.confirmationService.confirm({
            target: event.currentTarget as EventTarget,
            message: 'Are you sure you want to proceed?',
            icon: exclamationTriangle,
            rejectButtonProps: {
                label: 'Cancel',
                severity: 'secondary',
                outlined: true
            },

            acceptButtonProps: {
                label: 'Save'
            }
        });
    }

    docs = [
        {
            data: getPTOptions('ConfirmPopup'),
            key: 'ConfirmPopup'
        }
    ];
}
