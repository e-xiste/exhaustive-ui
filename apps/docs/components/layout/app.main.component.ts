import { AppConfigService } from '@/service/appconfigservice';
import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Exhaustive } from '@exhaustive-ui/core/config';
import { DomHandler } from '@exhaustive-ui/core/dom';
import { DocsNavigation } from './docs-navigation';
import { AppFooterComponent } from './footer/app.footer.component';
import { AppMenuComponent } from './menu/app.menu.component';
import { AppTopBarComponent } from './topbar/app.topbar.component';

@Component({
    selector: 'app-main',
    template: `
        <div class="layout-wrapper" [ngClass]="containerClass()">
            <!-- <app-news /> -->
            <app-topbar />
            @if (isMenuActive()) {
                <div class="layout-mask" (click)="hideMenu()" animate.enter="px-modal-enter" animate.leave="px-modal-leave"></div>
            }
            <div class="layout-content">
                <app-menu />
                <main class="layout-content-slot">
                    <router-outlet></router-outlet>
                </main>
            </div>
            <app-footer />
        </div>
    `,
    standalone: true,
    imports: [RouterOutlet, AppFooterComponent, CommonModule, AppMenuComponent, AppTopBarComponent]
})
export class AppMainComponent {
    configService: AppConfigService = inject(AppConfigService);

    config: Exhaustive = inject(Exhaustive);

    navigation = inject(DocsNavigation);

    isNewsActive = computed(() => false);

    isMenuActive = computed(() => this.configService.appState().menuActive);

    containerClass = computed(() => {
        return {
            'layout-news-active': this.isNewsActive(),
            'layout-full-width': !this.navigation.sidebar()
        };
    });

    hideMenu() {
        this.configService.hideMenu();
        DomHandler.unblockBodyScroll('blocked-scroll');
    }
}
