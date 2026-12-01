import { Component } from '@angular/core';
import { MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { SplitButtonModule } from '@exhaustive-ui/core/splitbutton';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { check, cog, powerOff, refresh, times } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'icons-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, SplitButtonModule, ToastModule],
    template: `
        <app-docsectiontext>
            <p>The buttons and menuitems have support to display icons.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-toast />
            <p-split-button label="Save" [icon]="check" [dropdownIcon]="cog" [model]="items" />
        </div>
        <app-code></app-code>
    `,
    providers: [MessageService]
})
export class IconsDoc {
    check = check;
    cog = cog;

    items: MenuItem[];

    constructor(private messageService: MessageService) {
        this.items = [
            {
                label: 'Update',
                icon: refresh,
                command: () => {
                    this.messageService.add({ severity: 'success', summary: 'Updated', detail: 'Data Updated', life: 3000 });
                }
            },
            {
                label: 'Delete',
                icon: times,
                command: () => {
                    this.messageService.add({ severity: 'warn', summary: 'Delete', detail: 'Data Deleted', life: 3000 });
                }
            },
            {
                separator: true
            },
            {
                label: 'Quit',
                icon: powerOff,
                command: () => {
                    window.open('https://angular.io/', '_blank');
                }
            }
        ];
    }
}
