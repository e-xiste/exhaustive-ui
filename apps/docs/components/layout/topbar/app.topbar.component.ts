import DocsPackage from '@/package.json';
import { BrandMark } from '@/components/brand/brand-mark.component';
import { githubBrand } from '@/components/brand/brand-icons';
import { AppConfiguratorComponent } from '@/components/layout/configurator/app.configurator.component';
import { AppConfigService } from '@/service/appconfigservice';
import { GITHUB_DISCUSSIONS_URL, GITHUB_REPO_URL } from '@/utils/constants';
import { CommonModule, DOCUMENT } from '@angular/common';
import { afterNextRender, booleanAttribute, Component, computed, ElementRef, Inject, Input, OnDestroy, Renderer2 } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DomHandler } from '@exhaustive-ui/core/dom';
import { StyleClass } from '@exhaustive-ui/core/styleclass';
import { bars, comments, moon, palette, sun } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'app-topbar',
    standalone: true,
    imports: [SvgIcon, CommonModule, FormsModule, StyleClass, RouterModule, AppConfiguratorComponent, BrandMark],
    template: `<header class="layout-topbar">
        <div class="layout-topbar-inner">
            <div class="layout-topbar-logo-container">
                <a [routerLink]="['/']" class="layout-topbar-logo" aria-label="ExhaustiveUI home">
                    <app-brand-mark [size]="28" />
                    <span class="layout-topbar-wordmark">Exhaustive<span>UI</span></span>
                </a>
            </div>

            <nav class="layout-topbar-nav" aria-label="Main">
                <a [routerLink]="['/installation']" routerLinkActive="active">Docs</a>
                <a [routerLink]="['/']" fragment="components">Components</a>
                <a [routerLink]="['/theming']" routerLinkActive="active">Theming</a>
                <a [routerLink]="['/exhaustive-icons']" routerLinkActive="active">Icons</a>
                <a [routerLink]="['/comparison']" routerLinkActive="active">Comparison</a>
            </nav>

            <ul class="topbar-items">
                <li class="topbar-desktop-item">
                    <a [href]="githubRepoUrl" target="_blank" rel="noopener noreferrer" class="topbar-item" aria-label="GitHub repository">
                        <svg pIcon [icon]="githubBrand" class="text-surface-700 dark:text-surface-100"></svg>
                    </a>
                </li>
                <li class="topbar-desktop-item">
                    <a [href]="githubDiscussionsUrl" target="_blank" rel="noopener noreferrer" class="topbar-item" aria-label="GitHub discussions">
                        <svg pIcon [icon]="comments" class="text-surface-700 dark:text-surface-100"></svg>
                    </a>
                </li>
                <li class="topbar-desktop-item">
                    <button type="button" class="topbar-item" (click)="toggleDarkMode()" [attr.aria-label]="isDarkMode() ? 'Switch to light mode' : 'Switch to dark mode'">
                        <svg pIcon [icon]="isDarkMode() ? moon : sun"></svg>
                    </button>
                </li>
                <li *ngIf="showConfigurator" class="relative topbar-desktop-item">
                    <button
                        type="button"
                        class="topbar-item config-item"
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
                </li>
                <li class="topbar-desktop-item">
                    <a [href]="releaseUrl" target="_blank" rel="noopener noreferrer" class="topbar-version">v{{ version }}<span class="sr-only"> release notes</span></a>
                </li>
                <li *ngIf="showMenuButton" class="menu-button">
                    <button type="button" class="topbar-item menu-button" (click)="toggleMenu()" aria-label="Menu">
                        <svg pIcon [icon]="bars"></svg>
                    </button>
                </li>
            </ul>
        </div>
    </header>`
})
export class AppTopBarComponent implements OnDestroy {
    githubBrand = githubBrand;
    moon = moon;
    sun = sun;
    comments = comments;
    palette = palette;
    bars = bars;

    readonly githubRepoUrl = GITHUB_REPO_URL;
    readonly githubDiscussionsUrl = GITHUB_DISCUSSIONS_URL;
    @Input({ transform: booleanAttribute }) showConfigurator = true;

    @Input({ transform: booleanAttribute }) showMenuButton = true;

    readonly version = DocsPackage.version;
    readonly releaseUrl = `${GITHUB_REPO_URL}/releases/tag/v${DocsPackage.version}`;

    scrollListener: VoidFunction | null;

    private window: Window;

    constructor(
        @Inject(DOCUMENT) private document: Document,
        private el: ElementRef,
        private renderer: Renderer2,
        private configService: AppConfigService
    ) {
        this.window = this.document.defaultView as Window;

        afterNextRender(() => {
            this.bindScrollListener();
        });
    }

    isDarkMode = computed(() => this.configService.appState().darkTheme);

    isMenuActive = computed(() => this.configService.appState().menuActive);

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

    bindScrollListener() {
        if (!this.scrollListener) {
            this.scrollListener = this.renderer.listen(this.window, 'scroll', () => {
                if (this.window.scrollY > 0) {
                    this.el.nativeElement.children[0].classList.add('layout-topbar-sticky');
                } else {
                    this.el.nativeElement.children[0].classList.remove('layout-topbar-sticky');
                }
            });
        }
    }

    unbindScrollListener() {
        if (this.scrollListener) {
            this.scrollListener();
            this.scrollListener = null;
        }
    }

    ngOnDestroy() {
        this.unbindScrollListener();
    }
}
