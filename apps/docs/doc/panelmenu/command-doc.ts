import { Component, OnInit } from '@angular/core';
import { MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { PanelMenu } from '@exhaustive-ui/core/panelmenu';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { cloud as cloudIcon, cloudDownload, cloudUpload, file, plus, print, search, signOut } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'command-doc',
    standalone: true,
    imports: [PanelMenu, ToastModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>The <i>command</i> property defines the callback to run when an item is activated by click or a key event.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-toast />
            <p-panel-menu [model]="items" class="w-full md:w-80" />
        </div>
        <app-code></app-code>
    `,
    providers: [MessageService]
})
export class CommandDoc implements OnInit {
    items: MenuItem[];

    constructor(private messageService: MessageService) {}

    ngOnInit() {
        this.items = [
            {
                label: 'Files',
                icon: file,
                items: [
                    {
                        label: 'New',
                        icon: plus,
                        command: () => {
                            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'File created', life: 3000 });
                        }
                    },
                    {
                        label: 'Search',
                        icon: search,
                        command: () => {
                            this.messageService.add({
                                severity: 'warn',
                                summary: 'Search Results',
                                detail: 'No results found',
                                life: 3000
                            });
                        }
                    },
                    {
                        label: 'Print',
                        icon: print,
                        command: () => {
                            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No printer connected', life: 3000 });
                        }
                    }
                ]
            },
            {
                label: 'Sync',
                icon: cloudIcon,
                items: [
                    {
                        label: 'Import',
                        icon: cloudDownload,
                        command: () => {
                            this.messageService.add({
                                severity: 'info',
                                summary: 'Downloads',
                                detail: 'Downloaded from cloud',
                                life: 3000
                            });
                        }
                    },
                    {
                        label: 'Export',
                        icon: cloudUpload,
                        command: () => {
                            this.messageService.add({ severity: 'info', summary: 'Shared', detail: 'Exported to cloud', life: 3000 });
                        }
                    }
                ]
            },
            {
                label: 'Sign Out',
                icon: signOut,
                command: () => {
                    this.messageService.add({ severity: 'info', summary: 'Signed out', detail: 'User logged out', life: 3000 });
                }
            }
        ];
    }
}
