import { Component, OnInit } from '@angular/core';
import { MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { MenuModule } from '@exhaustive-ui/core/menu';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { ellipsisV, refresh, upload } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'popup-doc',
    standalone: true,
    imports: [MenuModule, ButtonModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Popup mode is enabled by setting <i>popup</i> property to <i>true</i> and calling <i>toggle</i> method with an event of the target.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-menu #menu [model]="items" [popup]="true" />
            <p-button (click)="menu.toggle($event)" [icon]="ellipsisV" ariaLabel="Show options" />
        </div>
        <app-code></app-code>
    `,
    providers: [MessageService]
})
export class PopupDoc implements OnInit {
    ellipsisV = ellipsisV;

    items: MenuItem[] | undefined;

    ngOnInit() {
        this.items = [
            {
                label: 'Options',
                items: [
                    {
                        label: 'Refresh',
                        icon: refresh
                    },
                    {
                        label: 'Export',
                        icon: upload
                    }
                ]
            }
        ];
    }
}
