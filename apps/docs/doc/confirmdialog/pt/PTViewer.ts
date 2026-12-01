import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService } from '@exhaustive-ui/core/api';
import { ConfirmDialogModule } from '@exhaustive-ui/core/confirmdialog';
import { exclamationTriangle } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'confirmdialog-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, ConfirmDialogModule],
    providers: [ConfirmationService],
    template: `
        <app-docptviewer [docs]="docs">
            <span style="visiblity: hidden;" #anchorElement></span>
            <p-confirm-dialog [style]="{ width: '25rem' }" maskStyleClass="relative! rounded-4xl!" styleClass="relative!" [draggable]="false" [appendTo]="anchorElement" [autoZIndex]="false" [baseZIndex]="2" [modal]="false"></p-confirm-dialog>
        </app-docptviewer>
    `
})
export class PTViewer implements OnInit {
    docs = [
        {
            data: getPTOptions('ConfirmDialog'),
            key: 'ConfirmDialog'
        }
    ];

    constructor(private confirmationService: ConfirmationService) {}

    ngOnInit() {
        this.confirmationService.confirm({
            message: 'Are you sure you want to proceed?',
            header: 'Confirmation',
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
}
