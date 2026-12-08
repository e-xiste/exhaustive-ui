import DocsPackage from '@/package.json';
import { BrandMark } from '@/components/brand/brand-mark.component';
import { githubBrand } from '@/components/brand/brand-icons';
import { AppConfiguratorComponent } from '@/components/layout/configurator/app.configurator.component';
import { DocsNavigation, SPACE_LINKS } from '@/components/layout/docs-navigation';
import { AppSearchComponent } from '@/components/layout/search/app.search.component';
import { AppConfigService } from '@/service/appconfigservice';
import { GITHUB_REPO_URL } from '@/utils/constants';
import { afterNextRender, booleanAttribute, Component, computed, inject, input, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DomHandler } from '@exhaustive-ui/core/dom';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { StyleClass } from '@exhaustive-ui/core/styleclass';
import { bars, externalLink, moon, palette, search, sun } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'app-topbar',
    standalone: true,
    imports: [SvgIcon, StyleClass, RouterModule, AppConfiguratorComponent, BrandMark, AppSearchComponent],
    template: `<header class="layout-topbar">
            <div class="layout-topbar-inner">
                <a routerLink="/" class="layout-topbar-logo" aria-label="ExhaustiveUI home">
                    <app-brand-mark [size]="30" />
                    <span class="layout-topbar-wordmark" aria-hidden="true">ExhaustiveUI</span>
                </a>

                <nav class="layout-topbar-nav" aria-label="Main">
                    @for (link of spaceLinks; track link.space) {
                        <a [routerLink]="link.route" [class.active]="space() === link.space" [attr.aria-current]="space() === link.space ? (path() === link.route ? 'page' : 'true') : null">{{ link.label }}</a>
                    }
                    <a href="/demos/dashboard" target="_blank" rel="noopener" class="layout-topbar-nav-external">Demo<svg pIcon [icon]="externalLink" aria-hidden="true"></svg><span class="sr-only"> (opens in a new tab)</span></a>
                </nav>

                <div class="topbar-items">
                    <button type="button" class="topbar-search" (click)="searchVisible.set(true)" aria-haspopup="dialog" [attr.aria-keyshortcuts]="'Control+K Meta+K'">
                        <svg pIcon [icon]="search"></svg>
                        <span class="topbar-search-label">Search</span>
                        <span class="topbar-search-keys" aria-hidden="true"
                            ><kbd>{{ modKey() }}</kbd
                            ><kbd>K</kbd></span
                        >
                    </button>
                    <a [href]="releaseUrl" target="_blank" rel="noopener noreferrer" class="topbar-version topbar-desktop-item">v{{ version }}<span class="sr-only"> release notes</span></a>
                    <a [href]="githubRepoUrl" target="_blank" rel="noopener noreferrer" class="topbar-item topbar-desktop-item" aria-label="Source code on GitHub">
                        <svg pIcon [icon]="githubBrand"></svg>
                    </a>
                    @if (showConfigurator()) {
                        <div class="relative topbar-desktop-item">
                            <button
                                type="button"
                                class="topbar-item"
                                aria-label="Theme configurator"
                                enterActiveClass="px-overlay-enter-active"
                                enterFromClass="hidden"
                                leaveActiveClass="px-overlay-leave-active"
                                leaveToClass="hidden"
                                pStyleClass="@next"
                                [hideOnOutsideClick]="true"
                            >
                                <svg pIcon [icon]="palette"></svg>
                            </button>
                            <app-configurator />
                        </div>
                    }
                    <button type="button" class="topbar-item" (click)="toggleDarkMode()" [attr.aria-label]="isDarkMode() ? 'Switch to light mode' : 'Switch to dark mode'">
                        <svg pIcon [icon]="isDarkMode() ? moon : sun"></svg>
                    </button>
                    @if (showMenuButton()) {
                        <button type="button" class="topbar-item menu-button" (click)="toggleMenu()" aria-label="Menu" [attr.aria-expanded]="isMenuActive()">
                            <svg pIcon [icon]="bars"></svg>
                        </button>
                    }
                </div>
            </div>
        </header>
        @defer (on idle) {
            <app-search [(visible)]="searchVisible" />
        }`
})
export class AppTopBarComponent {
    readonly githubBrand = githubBrand;

    readonly externalLink = externalLink;
    readonly moon = moon;
    readonly sun = sun;
    readonly palette = palette;
    readonly bars = bars;
    readonly search = search;

    readonly githubRepoUrl = GITHUB_REPO_URL;

    readonly spaceLinks = SPACE_LINKS;

    readonly showConfigurator = input(true, { transform: booleanAttribute });

    readonly showMenuButton = input(true, { transform: booleanAttribute });

    readonly version = DocsPackage.version;
    readonly releaseUrl = `${GITHUB_REPO_URL}/releases/tag/v${DocsPackage.version}`;

    readonly searchVisible = signal(false);

    /** The modifier key of the search shortcut, ⌘ on Apple devices: known in the browser only. */
    readonly modKey = signal('Ctrl');

    private readonly configService = inject(AppConfigService);

    private readonly navigation = inject(DocsNavigation);

    readonly space = this.navigation.space;

    readonly path = this.navigation.path;

    readonly isDarkMode = computed(() => this.configService.appState().darkTheme);

    readonly isMenuActive = computed(() => this.configService.appState().menuActive);

    constructor() {
        afterNextRender(() => {
            if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
                this.modKey.set('⌘');
            }
        });
    }

    toggleMenu() {
        if (this.isMenuActive()) {
            this.configService.hideMenu();
            DomHandler.unblockBodyScroll('blocked-scroll');
        } else {
            this.configService.showMenu();
            DomHandler.blockBodyScroll('blocked-scroll');
        }
    }

    toggleDarkMode() {
        this.configService.appState.update((state) => ({ ...state, darkTheme: !state.darkTheme }));
    }
}
