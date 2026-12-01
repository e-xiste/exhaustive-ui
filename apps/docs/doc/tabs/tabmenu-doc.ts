import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';
import { TabsModule } from '@exhaustive-ui/core/tabs';
import { chartLine, home, inbox, list } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'tabmenu-doc',
    standalone: true,
    imports: [SvgIcon, CommonModule, AppDocSectionText, AppCode, TabsModule],
    template: `
        <app-docsectiontext>
            <p>
                A navigation menu is implemented using tabs without the panels where the content of a tab is provided by a route component like
                <a href="https://angular.dev/api/router/RouterOutlet?tab=description" target="_blank" rel="noopener noreferrer">router-outlet</a>. For the purpose of this demo, <i>router-outlet</i> is not included.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-tabs value="dashboard">
                <p-tab-list>
                    @for (tab of tabs; track tab.route) {
                        <p-tab [value]="tab.route" class="flex items-center gap-2! text-inherit">
                            <svg pIcon [icon]="tab.icon"></svg>
                            <span>{{ tab.label }}</span>
                        </p-tab>
                    }
                </p-tab-list>
            </p-tabs>
            <!--<router-outlet></router-outlet>-->
        </div>
        <app-code></app-code>
    `
})
export class TabmenuDoc {
    tabs = [
        { route: 'dashboard', label: 'Dashboard', icon: home },
        { route: 'transactions', label: 'Transactions', icon: chartLine },
        { route: 'products', label: 'Products', icon: list },
        { route: 'messages', label: 'Messages', icon: inbox }
    ];
}
