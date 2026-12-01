import { Component } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { BreadcrumbModule } from '@exhaustive-ui/core/breadcrumb';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { home as homeIcon } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'router-doc',
    standalone: true,
    imports: [BreadcrumbModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Menu items support navigation via routerLink, programmatic routing using commands, or external URLs.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-breadcrumb [home]="home" [model]="items" ariaLabel="Router breadcrumb" />
        </div>
        <app-code></app-code>
    `
})
export class RouterDoc {
    items: MenuItem[] = [{ label: 'Components' }, { label: 'Form' }, { label: 'InputText', routerLink: '/inputtext' }];

    home: MenuItem = { icon: homeIcon, routerLink: '/' };
}
