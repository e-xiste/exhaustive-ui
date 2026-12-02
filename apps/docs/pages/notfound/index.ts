import { AppMenuComponent } from '@/components/layout/menu/app.menu.component';
import { AppTopBarComponent } from '@/components/layout/topbar/app.topbar.component';
import { AppConfigService } from '@/service/appconfigservice';
import { Component, computed, inject, OnInit, viewChild } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { DomHandler } from '@exhaustive-ui/core/dom';

@Component({
    standalone: true,
    imports: [RouterModule, AppTopBarComponent, AppMenuComponent],
    template: `
        <div class="layout-wrapper layout-notfound">
            <app-topbar />
            @if (isMenuActive()) {
                <div class="layout-mask" (click)="hideMenu()"></div>
            }
            <app-menu class="landing-menu" />
            <main class="notfound">
                <div class="notfound-field" aria-hidden="true"></div>
                <div class="notfound-content">
                    <p class="notfound-code">404</p>
                    <h1>This page is not in the index</h1>
                    <p>The address may have changed. Search for the component, or start from the docs home.</p>
                    <div class="notfound-actions">
                        <a routerLink="/" class="site-button site-grad-border">Back to the home page</a>
                        <button type="button" class="site-button" (click)="openSearch()">
                            Search the docs <kbd>{{ topbar()?.modKey() ?? 'Ctrl' }} K</kbd>
                        </button>
                    </div>
                </div>
            </main>
        </div>
    `
})
export class NotFoundDemo implements OnInit {
    private titleService = inject(Title);

    private metaService = inject(Meta);

    private configService = inject(AppConfigService);

    readonly topbar = viewChild(AppTopBarComponent);

    readonly isMenuActive = computed(() => this.configService.appState().menuActive);

    ngOnInit() {
        this.titleService.setTitle('Page Not Found - ExhaustiveUI');
        this.metaService.updateTag({ name: 'robots', content: 'noindex' });
    }

    openSearch() {
        this.topbar()?.searchVisible.set(true);
    }

    hideMenu() {
        this.configService.hideMenu();
        DomHandler.unblockBodyScroll('blocked-scroll');
    }
}
