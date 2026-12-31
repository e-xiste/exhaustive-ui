import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MenuItem } from '@exhaustive-ui/core/api';
import { DockModule } from '@exhaustive-ui/core/dock';
import { RadioButtonModule } from '@exhaustive-ui/core/radiobutton';
import { TooltipModule } from '@exhaustive-ui/core/tooltip';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [CommonModule, FormsModule, DockModule, RadioButtonModule, TooltipModule, RouterLink, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Dock requires a collection of menuitems as its <i>model</i>. Default location is <i>bottom</i> and other sides are also available when defined with the <i>position</i> property. Content of the dock component is defined by
                <i>item</i> template.
            </p>
            <p>Dock is a bar of icons that opens applications or pages; to let the user arrange the panels of a workspace, see <a [routerLink]="'/docklayout'">DockLayout</a>.</p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex flex-wrap gap-4 mb-8">
                <div *ngFor="let pos of positionOptions" class="flex items-center">
                    <p-radio-button name="dock" [value]="pos.value" [(ngModel)]="position" [inputId]="pos.label" />
                    <label [for]="pos.label" class="ml-2"> {{ pos.label }} </label>
                </div>
            </div>
            <div class="dock-window">
                <p-dock [model]="items" [position]="position">
                    <ng-template #item let-item>
                        <img [pTooltip]="item.label" tooltipPosition="top" [src]="item.icon" [alt]="item.label" width="100%" />
                    </ng-template>
                </p-dock>
            </div>
        </div>
        <app-code></app-code>
    `,
    styles: [
        `
            :host ::ng-deep {
                .dock-window {
                    width: 100%;
                    height: 450px;
                    position: relative;
                    background-image: url('https://exhaustive-ui.com/demo/dock/window.jpg');
                    background-repeat: no-repeat;
                    background-size: cover;
                }

                .p-dock {
                    z-index: 1000;
                }
            }
        `
    ]
})
export class BasicDoc implements OnInit {
    items: MenuItem[] | undefined;

    position: 'left' | 'right' | 'top' | 'bottom' = 'bottom';

    positionOptions = [
        {
            label: 'Bottom',
            value: 'bottom'
        },
        {
            label: 'Top',
            value: 'top'
        },
        {
            label: 'Left',
            value: 'left'
        },
        {
            label: 'Right',
            value: 'right'
        }
    ];

    ngOnInit() {
        this.items = [
            {
                label: 'Finder',
                icon: 'https://exhaustive-ui.com/demo/dock/finder.svg'
            },
            {
                label: 'App Store',
                icon: 'https://exhaustive-ui.com/demo/dock/appstore.svg'
            },
            {
                label: 'Photos',
                icon: 'https://exhaustive-ui.com/demo/dock/photos.svg'
            },
            {
                label: 'Trash',
                icon: 'https://exhaustive-ui.com/demo/dock/trash.png'
            }
        ];
    }
}
