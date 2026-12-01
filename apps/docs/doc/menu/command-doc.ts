import { Component, OnInit } from '@angular/core';
import { MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { MenuModule } from '@exhaustive-ui/core/menu';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { plus, search } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'command-doc',
    standalone: true,
    imports: [MenuModule, ToastModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>The function to invoke when an item is clicked is defined using the <i>command</i> property.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-toast />
            <p-menu [model]="items" />
        </div>
        <app-code></app-code>
    `,
    providers: [MessageService]
})
export class CommandDoc implements OnInit {
    items: MenuItem[] | undefined;

    constructor(private messageService: MessageService) {}

    ngOnInit() {
        this.items = [
            {
                label: 'New',
                icon: plus,
                command: () => {
                    this.update();
                }
            },
            {
                label: 'Search',
                icon: search,
                command: () => {
                    this.delete();
                }
            }
        ];
    }

    update() {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'File created', life: 3000 });
    }

    delete() {
        this.messageService.add({ severity: 'warn', summary: 'Search Completed', detail: 'No results found', life: 3000 });
    }
}
