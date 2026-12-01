import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { BreadcrumbModule } from '@exhaustive-ui/core/breadcrumb';
import { home as homeIcon } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'breadcrumb-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, BreadcrumbModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-breadcrumb [model]="items" [home]="home" />
        </app-docptviewer>
    `
})
export class PTViewer implements OnInit {
    items: MenuItem[] | undefined;

    home: MenuItem | undefined;

    ngOnInit() {
        this.items = [{ label: 'Electronics' }, { label: 'Computer' }, { label: 'Accessories' }, { label: 'Keyboard' }, { label: 'Wireless' }];

        this.home = { icon: homeIcon };
    }

    docs = [
        {
            data: getPTOptions('Breadcrumb'),
            key: 'Breadcrumb'
        }
    ];
}
