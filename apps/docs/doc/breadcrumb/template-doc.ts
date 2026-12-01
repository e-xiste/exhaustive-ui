import { Component, OnInit } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { BreadcrumbModule } from '@exhaustive-ui/core/breadcrumb';
import { RouterModule } from '@angular/router';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { book, calculator, home as homeIcon, shoppingBag, sitemap, wallet } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, BreadcrumbModule, RouterModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Custom content can be placed inside the items using the <i>item</i> template. The divider between the items has its own <i>separator</i> template.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-breadcrumb [model]="items" [home]="home" ariaLabel="Templated breadcrumb">
                <ng-template #item let-item>
                    <a class="cursor-pointer" [routerLink]="item.url">
                        <svg pIcon [icon]="item.icon"></svg>
                    </a>
                </ng-template>
                <ng-template #separator> / </ng-template>
            </p-breadcrumb>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc implements OnInit {
    items: MenuItem[] | undefined;

    home: MenuItem | undefined;

    ngOnInit() {
        this.items = [{ icon: sitemap }, { icon: book }, { icon: wallet }, { icon: shoppingBag }, { icon: calculator }];

        this.home = { icon: homeIcon };
    }
}
