import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { SpeedDialModule } from '@exhaustive-ui/core/speeddial';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { pencil, refresh, trash } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'speeddial-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, SpeedDialModule, ToastModule],
    template: `
        <app-docptviewer [docs]="docs">
            <div style="height: 500px; position: relative;">
                <p-toast />
                <p-speed-dial [model]="items" direction="up" [style]="{ position: 'absolute', left: 'calc(50% - 2rem)', bottom: 0 }" />
            </div>
        </app-docptviewer>
    `,
    providers: [MessageService]
})
export class PTViewer implements OnInit {
    items: MenuItem[] | undefined;

    constructor(private messageService: MessageService) {}

    ngOnInit() {
        this.items = [
            {
                icon: pencil,
                command: () => {
                    this.messageService.add({ severity: 'info', summary: 'Add', detail: 'Data Added' });
                }
            },
            {
                icon: refresh,
                command: () => {
                    this.messageService.add({ severity: 'success', summary: 'Update', detail: 'Data Updated' });
                }
            },
            {
                icon: trash,
                command: () => {
                    this.messageService.add({ severity: 'error', summary: 'Delete', detail: 'Data Deleted' });
                }
            }
        ];
    }

    docs = [
        {
            data: getPTOptions('SpeedDial'),
            key: 'SpeedDial'
        }
    ];
}
