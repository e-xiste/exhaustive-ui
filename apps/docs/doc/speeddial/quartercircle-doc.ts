import { Component, OnInit } from '@angular/core';
import { MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';
import { SpeedDialModule } from '@exhaustive-ui/core/speeddial';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { RouterModule } from '@angular/router';
import { externalLink, pencil, refresh, trash, upload } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'quartercircle-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, SpeedDialModule, ToastModule, RouterModule],
    template: `
        <app-docsectiontext>
            <p>When <i>type</i> is defined as <i>quarter-circle</i>, items are displayed in a half-circle around the button.</p>
        </app-docsectiontext>
        <div class="card">
            <div style="position: relative; height: 500px">
                <p-toast />
                <p-speed-dial [model]="items" ariaLabel="Actions" [radius]="120" type="quarter-circle" direction="up-left" [style]="{ position: 'absolute', right: 0, bottom: 0 }" />
                <p-speed-dial [model]="items" ariaLabel="Actions" [radius]="120" type="quarter-circle" direction="up-right" [style]="{ position: 'absolute', left: 0, bottom: 0 }" />
                <p-speed-dial [model]="items" ariaLabel="Actions" [radius]="120" type="quarter-circle" direction="down-left" [style]="{ position: 'absolute', right: 0, top: 0 }" />
                <p-speed-dial [model]="items" ariaLabel="Actions" [radius]="120" type="quarter-circle" direction="down-right" [style]="{ position: 'absolute', left: 0, top: 0 }" />
            </div>
        </div>
        <app-code></app-code>
    `,
    providers: [MessageService]
})
export class QuarterCircleDoc implements OnInit {
    items: MenuItem[] | undefined;

    constructor(private messageService: MessageService) {}

    ngOnInit() {
        this.items = [
            {
                label: 'Add',
                icon: pencil,
                command: () => {
                    this.messageService.add({ severity: 'info', summary: 'Add', detail: 'Data Added' });
                }
            },
            {
                label: 'Update',
                icon: refresh,
                command: () => {
                    this.messageService.add({ severity: 'success', summary: 'Update', detail: 'Data Updated' });
                }
            },
            {
                label: 'Delete',
                icon: trash,
                command: () => {
                    this.messageService.add({ severity: 'error', summary: 'Delete', detail: 'Data Deleted' });
                }
            },
            {
                label: 'Upload',
                icon: upload,
                routerLink: ['/fileupload']
            },
            {
                label: 'Angular.dev',
                icon: externalLink,
                target: '_blank',
                url: 'https://angular.dev'
            }
        ];
    }
}
