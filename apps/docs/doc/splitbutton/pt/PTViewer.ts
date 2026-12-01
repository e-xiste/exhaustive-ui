import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { SplitButtonModule } from '@exhaustive-ui/core/splitbutton';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { check, cog } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'splitbutton-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, SplitButtonModule, ToastModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-toast />
            <p-split-button label="Save" [icon]="check" [dropdownIcon]="cog" [model]="items" />
        </app-docptviewer>
    `
})
export class PTViewer {
    check = check;
    cog = cog;

    items: MenuItem[];

    constructor() {
        this.items = [
            {
                label: 'Update'
            },
            {
                label: 'Delete'
            },
            { label: 'Angular.dev', url: 'https://angular.dev' }
        ];
    }

    docs = [
        {
            data: getPTOptions('SplitButton'),
            key: 'SplitButton'
        }
    ];
}
