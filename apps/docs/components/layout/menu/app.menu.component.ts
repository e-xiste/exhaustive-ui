import { githubBrand } from '@/components/brand/brand-icons';
import DocsPackage from '@/package.json';
import { AppConfiguratorComponent } from '@/components/layout/configurator/app.configurator.component';
import { AppStabilityBadge } from '@/components/doc/app.stabilitybadge';
import { COMPONENT_LINKS, COMPONENTS_MENU, DOCS_MENU, DocsNavigation, NavSection, SPACE_LINKS } from '@/components/layout/docs-navigation';
import { AppConfigService } from '@/service/appconfigservice';
import { GITHUB_REPO_URL } from '@/utils/constants';
import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { DomHandler } from '@exhaustive-ui/core/dom';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { StyleClass } from '@exhaustive-ui/core/styleclass';
import { externalLink, moon, palette, search, sun, tag } from '@exhaustive-ui/icons/round';

/**
 * The menu next to the pages, which depends on the space of the page: the guides on the Docs pages, every component on the
 * component pages, none on the full width pages. Below 1200px it is the drawer of the menu button, with the links of the top bar.
 */
@Component({
    selector: 'app-menu',
    template: `<aside class="layout-menu-panel">
        <nav class="layout-menu-spaces" aria-label="Site">
            <ul>
                @for (link of spaceLinks; track link.space) {
                    <li>
                        <a [routerLink]="link.route" [class.active]="navigation.space() === link.space" [attr.aria-current]="navigation.space() === link.space ? 'true' : null">{{ link.label }}</a>
                    </li>
                }
            </ul>
        </nav>

        @if (sidebar() === 'components') {
            <nav class="layout-menu" aria-label="Components">
                <div class="layout-menu-filter">
                    <svg pIcon [icon]="search"></svg>
                    <input type="search" [value]="query()" (input)="query.set($any($event.target).value)" [placeholder]="'Filter ' + componentCount + ' components'" aria-label="Filter components" autocomplete="off" />
                </div>
                <ul>
                    <li><a class="layout-menu-all" routerLink="/components" routerLinkActive="router-link-active" [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page">All components</a></li>
                </ul>
                @for (section of componentSections(); track section.name; let i = $index) {
                    <span class="layout-menu-title" [id]="'menu-components-' + i">{{ section.name }}</span>
                    <ul [attr.aria-labelledby]="'menu-components-' + i">
                        @for (link of section.links; track link.name) {
                            <li>
                                <a [routerLink]="link.routerLink" routerLinkActive="router-link-active" [routerLinkActiveOptions]="exactOptions" ariaCurrentWhenActive="page">
                                    <span>{{ link.name }}</span>
                                    @if (link.isNew) {
                                        <span class="site-badge-new">New</span>
                                    }
                                    @if (link.stability) {
                                        <app-stability-badge [level]="link.stability" [link]="false" [compact]="true" />
                                    }
                                </a>
                            </li>
                        }
                    </ul>
                } @empty {
                    <p class="layout-menu-empty">No component matches “{{ query() }}”.</p>
                }
            </nav>
        } @else {
            <nav class="layout-menu" aria-label="Documentation">
                @for (section of docsSections; track section.name; let i = $index) {
                    <span class="layout-menu-title" [id]="'menu-docs-' + i">{{ section.name }}</span>
                    <ul [attr.aria-labelledby]="'menu-docs-' + i">
                        @for (link of section.links; track link.name) {
                            <li>
                                @if (link.routerLink) {
                                    <a [routerLink]="link.routerLink" routerLinkActive="router-link-active" [routerLinkActiveOptions]="exactOptions" ariaCurrentWhenActive="page">{{ link.name }}</a>
                                } @else {
                                    <a [href]="link.href" target="_blank" rel="noopener noreferrer"
                                        >{{ link.name }}<svg pIcon [icon]="externalLink" class="layout-menu-external" aria-hidden="true"></svg><span class="sr-only"> (opens in a new tab)</span></a
                                    >
                                }
                            </li>
                        }
                    </ul>
                }
            </nav>
        }

        <ul class="layout-menu-quickactions">
            <li>
                <a [href]="githubRepoUrl" target="_blank" rel="noopener noreferrer"><svg pIcon [icon]="githubBrand"></svg><span>Source code on GitHub</span></a>
            </li>
            <li>
                <button type="button" (click)="toggleDarkMode()">
                    <svg pIcon [icon]="isDarkMode() ? moon : sun"></svg><span>{{ isDarkMode() ? 'Light mode' : 'Dark mode' }}</span>
                </button>
            </li>
            <li class="relative">
                <button type="button" enterActiveClass="px-overlay-enter-active" enterFromClass="hidden" leaveActiveClass="px-overlay-leave-active" leaveToClass="hidden" pStyleClass="@next" [hideOnOutsideClick]="true">
                    <svg pIcon [icon]="palette"></svg><span>Customize theme</span>
                </button>
                <app-configurator />
            </li>
            <li>
                <a [href]="releaseUrl" target="_blank" rel="noopener noreferrer"
                    ><svg pIcon [icon]="tag"></svg><span>Release notes, v{{ version }}</span></a
                >
            </li>
        </ul>
    </aside>`,
    host: {
        class: 'layout-sidebar',
        '[class.active]': 'isActive()',
        '[class.layout-sidebar-none]': '!navigation.sidebar()'
    },
    standalone: true,
    imports: [SvgIcon, RouterModule, StyleClass, AppConfiguratorComponent, AppStabilityBadge]
})
export class AppMenuComponent {
    readonly githubBrand = githubBrand;

    readonly externalLink = externalLink;
    readonly moon = moon;
    readonly sun = sun;
    readonly palette = palette;
    readonly tag = tag;
    readonly search = search;

    readonly githubRepoUrl = GITHUB_REPO_URL;
    readonly version = DocsPackage.version;
    readonly releaseUrl = `${GITHUB_REPO_URL}/releases/tag/v${DocsPackage.version}`;

    readonly spaceLinks = SPACE_LINKS;

    readonly docsSections = DOCS_MENU;

    readonly componentCount = COMPONENT_LINKS.length;

    readonly exactOptions = { paths: 'exact', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored' } as const;

    readonly navigation = inject(DocsNavigation);

    private readonly configService = inject(AppConfigService);

    private readonly el = inject(ElementRef);

    private readonly router = inject(Router);

    private readonly destroyRef = inject(DestroyRef);

    /** The text of the components filter. */
    readonly query = signal('');

    /** On a page without a menu, the drawer of the menu button shows the Docs menu. */
    readonly sidebar = computed(() => this.navigation.sidebar() ?? 'docs');

    readonly componentSections = computed<NavSection[]>(() => {
        const query = this.query().trim().toLowerCase();
        if (!query) return COMPONENTS_MENU;
        return COMPONENTS_MENU.map((section) => ({ ...section, links: section.links.filter((link) => link.name.toLowerCase().includes(query)) })).filter((section) => section.links.length);
    });

    readonly isActive = computed(() => this.configService.appState().menuActive);

    readonly isDarkMode = computed(() => this.configService.appState().darkTheme);

    constructor() {
        afterNextRender(() => {
            setTimeout(() => this.scrollToActiveItem(), 1);

            this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
                if (event instanceof NavigationEnd && this.isActive()) {
                    this.configService.hideMenu();
                    DomHandler.unblockBodyScroll('blocked-scroll');
                }
            });
        });
    }

    toggleDarkMode() {
        this.configService.appState.update((state) => ({ ...state, darkTheme: !state.darkTheme }));
    }

    /** Scrolls the menu, not the page, to the link of the current page. */
    scrollToActiveItem() {
        const panel: HTMLElement | null = this.el.nativeElement.querySelector('.layout-menu-panel');
        const activeItem: HTMLElement | null = panel?.querySelector('.layout-menu .router-link-active') ?? null;
        if (!panel || !activeItem) return;
        const panelRect = panel.getBoundingClientRect();
        const itemRect = activeItem.getBoundingClientRect();
        if (itemRect.top < panelRect.top || itemRect.bottom > panelRect.bottom) {
            panel.scrollTop += itemRect.top - panelRect.top - panel.clientHeight / 2;
        }
    }
}
