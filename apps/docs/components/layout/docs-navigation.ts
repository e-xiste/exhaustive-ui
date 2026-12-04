import MenuData from '@/assets/data/menu.json';
import { NEW_COMPONENT_NAMES } from '@/assets/data/new-components';
import type { Stability } from '@/components/doc/app.stabilitybadge';
import STABILITY from '@/doc/apidoc/stability.json';
import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

export interface MenuItem {
    name: string;
    routerLink?: string;
    href?: string;
    badge?: string;
    children?: MenuItem[];
}

/** A link of the menus, with the name of the section it belongs to. */
export interface NavLink {
    name: string;
    routerLink?: string;
    href?: string;
    section: string;
    isNew?: boolean;
    /** Experimental or developer preview component, see /stability */
    stability?: Stability;
}

export interface NavSection {
    name: string;
    links: NavLink[];
}

/** The parts of the site the top bar links to. 'none' is a page of no space, such as the roadmap. */
export type DocsSpace = 'docs' | 'components' | 'icons' | 'playground' | 'none';

export interface SpaceLink {
    space: DocsSpace;
    label: string;
    route: string;
}

/** The spaces of the site, linked from the top bar and from the mobile menu. */
export const SPACE_LINKS: SpaceLink[] = [
    { space: 'docs', label: 'Docs', route: '/installation' },
    { space: 'components', label: 'Components', route: '/components' },
    { space: 'icons', label: 'Icons', route: '/exhaustive-icons' },
    { space: 'playground', label: 'Playground', route: '/playground' }
];

/** The menu shown next to a page, if any. */
export type DocsSidebar = 'docs' | 'components' | null;

const NEW_NAMES = new Set(NEW_COMPONENT_NAMES);

/** The stability level of a component page, by route, generated with the API docs from the @experimental and @developerPreview tags. */
export const PAGE_STABILITY = STABILITY as Record<string, Stability>;

const toSection = (item: MenuItem): NavSection => ({
    name: item.name,
    links: (item.children ?? []).map((child) => ({ name: child.name, routerLink: child.routerLink, href: child.href, section: item.name, isNew: NEW_NAMES.has(child.name), stability: child.routerLink ? PAGE_STABILITY[child.routerLink] : undefined }))
});

const menu = MenuData.data as MenuItem[];

/** The Docs menu: the guides, grouped by section, in reading order. */
export const DOCS_MENU: NavSection[] = menu.filter((item) => item.name !== 'Components').map(toSection);

/** The Components menu: every component, grouped by category. */
export const COMPONENTS_MENU: NavSection[] = (menu.find((item) => item.name === 'Components')?.children ?? []).map(toSection);

/** The guides that have a page on the site, in the order of the Docs menu, for the Previous and Next links. */
export const GUIDE_LINKS: NavLink[] = DOCS_MENU.flatMap((section) => section.links).filter((link) => link.routerLink);

/** Every component page, for the search. */
export const COMPONENT_LINKS: NavLink[] = COMPONENTS_MENU.flatMap((section) => section.links).filter((link) => link.routerLink);

const COMPONENT_ROUTES = new Set(['/components', ...COMPONENT_LINKS.map((link) => link.routerLink)]);

const ICON_ROUTES = new Set(['/exhaustive-icons', '/customicons']);

/** Pages shown full width, without a menu next to them. */
const FULL_WIDTH_ROUTES = new Set(['/components', '/exhaustive-icons', '/customicons', '/playground', '/roadmap', '/contribution', '/notfound']);

/** The path of a url, without query, fragment or trailing slash. */
export function routePath(url: string): string {
    const path = url.split(/[?#]/)[0].replace(/\/+$/, '');
    return path || '/';
}

export function spaceOf(url: string): DocsSpace {
    const path = routePath(url);
    if (COMPONENT_ROUTES.has(path)) return 'components';
    if (ICON_ROUTES.has(path)) return 'icons';
    if (path === '/playground') return 'playground';
    if (path === '/' || FULL_WIDTH_ROUTES.has(path)) return 'none';
    return 'docs';
}

export function sidebarOf(url: string): DocsSidebar {
    const path = routePath(url);
    if (FULL_WIDTH_ROUTES.has(path)) return null;
    if (COMPONENT_ROUTES.has(path)) return 'components';
    return 'docs';
}

/** The link of the current page in the menus, with its section: the breadcrumb of the page header. */
export function linkOf(url: string): NavLink | undefined {
    const path = routePath(url);
    return GUIDE_LINKS.find((link) => link.routerLink === path) ?? COMPONENT_LINKS.find((link) => link.routerLink === path);
}

/** The current url as a signal, and what it means for the layout. Works during prerendering. */
@Injectable({ providedIn: 'root' })
export class DocsNavigation {
    private readonly router = inject(Router);

    readonly url = toSignal(
        this.router.events.pipe(
            filter((event): event is NavigationEnd => event instanceof NavigationEnd),
            map((event) => event.urlAfterRedirects)
        ),
        { initialValue: this.router.url }
    );

    readonly path = computed(() => routePath(this.url()));

    readonly space = computed(() => spaceOf(this.url()));

    readonly sidebar = computed(() => sidebarOf(this.url()));

    readonly link = computed(() => linkOf(this.url()));

    /** The previous and next guides, on a page of the Docs menu. */
    readonly pager = computed(() => {
        const index = GUIDE_LINKS.findIndex((link) => link.routerLink === this.path());
        if (index < 0) return null;
        return { previous: GUIDE_LINKS[index - 1], next: GUIDE_LINKS[index + 1] };
    });
}
