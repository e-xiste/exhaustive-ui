import Menu from '@/assets/data/menu.json';
import { NEW_COMPONENT_NAMES } from '@/pages/landing/newcomponents.data';
import type { Stability } from '@/components/doc/app.stabilitybadge';
import { PAGE_STABILITY } from '@/components/layout/docs-navigation';

export interface CatalogueEntry {
    name: string;
    route: string;
    isNew: boolean;
    stability?: Stability;
}

export interface CatalogueGroup {
    name: string;
    entries: CatalogueEntry[];
}

interface MenuNode {
    name?: string;
    routerLink?: string;
    children?: MenuNode[];
}

/** Groups of the Components menu that are services rather than components. */
const EXCLUDED_GROUPS = new Set(['Utilities']);

/** Every page of a menu node that has a route, at any depth. */
function pages(node: MenuNode): MenuNode[] {
    return (node.children ?? []).flatMap((child) => (child.routerLink ? [child] : pages(child)));
}

/**
 * The components and directives of the docs, grouped like the "Components" section of the menu. Tolerant of the
 * shape of menu.json: it looks for the "Components" node at any depth and reads the pages of each of its groups.
 */
export function catalogueGroups(menu: unknown = Menu): CatalogueGroup[] {
    const roots: MenuNode[] = Array.isArray(menu) ? menu : ((menu as { data?: MenuNode[] })?.data ?? []);
    const find = (nodes: MenuNode[]): MenuNode | undefined => nodes.find((node) => node.name === 'Components' && node.children?.length) ?? nodes.map((node) => find(node.children ?? [])).find(Boolean);
    const isNew = new Set(NEW_COMPONENT_NAMES);

    return (find(roots)?.children ?? [])
        .filter((group) => group.name && !group.routerLink && !EXCLUDED_GROUPS.has(group.name))
        .map((group) => ({
            name: group.name!,
            entries: pages(group).map((item) => ({ name: item.name ?? '', route: item.routerLink!, isNew: isNew.has(item.name ?? ''), stability: PAGE_STABILITY[item.routerLink!] }))
        }))
        .filter((group) => group.entries.length);
}

/** The groups of the docs, computed once. */
export const CATALOGUE_GROUPS: CatalogueGroup[] = catalogueGroups();

/** Number of components and directives in the catalogue. */
export const CATALOGUE_COUNT = CATALOGUE_GROUPS.reduce((total, group) => total + group.entries.length, 0);

/** Number of them added since the fork. */
export const CATALOGUE_NEW_COUNT = CATALOGUE_GROUPS.reduce((total, group) => total + group.entries.filter((entry) => entry.isNew).length, 0);

/** The group of a component, by its name. */
export function catalogueCategory(name: string): string | undefined {
    return CATALOGUE_GROUPS.find((group) => group.entries.some((entry) => entry.name === name))?.name;
}
