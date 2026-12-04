import { COMPONENT_LINKS, DocsNavigation, GUIDE_LINKS } from '@/components/layout/docs-navigation';
import { ChangeDetectionStrategy, Component, computed, inject, model } from '@angular/core';
import { CommandPaletteItem, CommandPaletteModule } from '@exhaustive-ui/core/commandpalette';

/** The pages the search finds: every component with its category, then every guide with its section. */
const SEARCH_ITEMS: CommandPaletteItem[] = [
    {
        id: 'components',
        label: 'Components',
        items: COMPONENT_LINKS.map((link) => ({
            id: `component:${link.routerLink}`,
            label: link.name,
            description: [link.section, link.isNew ? 'new' : '', link.stability === 'experimental' ? 'experimental' : link.stability === 'developer-preview' ? 'developer preview' : ''].filter(Boolean).join(', '),
            keywords: [link.routerLink.slice(1)],
            routerLink: link.routerLink
        }))
    },
    {
        id: 'guides',
        label: 'Guides',
        items: GUIDE_LINKS.map((link) => ({
            id: `guide:${link.routerLink}`,
            label: link.name,
            description: link.section,
            routerLink: link.routerLink
        }))
    }
];

/**
 * The search of the docs, opened with Ctrl K or ⌘K anywhere on the site, or the search button of the top bar: the library's
 * own CommandPalette over the pages of the menus. Selecting a page navigates to it with the router.
 */
@Component({
    selector: 'app-search',
    standalone: true,
    imports: [CommandPaletteModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <p-command-palette
            [items]="items"
            [(visible)]="visible"
            [shortcut]="shortcut()"
            [labels]="labels"
            ariaLabel="Search the docs"
            placeholder="Search components and guides"
            panelStyleClass="site-search"
            scrollHeight="min(26rem, 60vh)"
            appendTo="body"
        />
    `
})
export class AppSearchComponent {
    readonly visible = model(false);

    readonly items = SEARCH_ITEMS;

    readonly labels = { title: 'Search the docs', inputLabel: 'Search the docs', listLabel: 'Pages', emptyMessage: 'No page matches' };

    private readonly navigation = inject(DocsNavigation);

    /** The CommandPalette page has a demo that listens to Ctrl K itself: the search leaves the shortcut to it there. */
    readonly shortcut = computed(() => (this.navigation.path() === '/commandpalette' ? false : 'mod+k'));
}
