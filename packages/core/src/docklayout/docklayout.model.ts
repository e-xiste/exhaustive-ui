import type { DockLayoutBounds, DockLayoutFloatingGroup, DockLayoutGroup, DockLayoutLogicalSide, DockLayoutMinimizedPanel, DockLayoutMinimizedSide, DockLayoutPlace, DockLayoutSplit, DockLayoutState } from '@exhaustive-ui/core/types/docklayout';

/*
 * The layout as plain data, without Angular nor the DOM. Nothing here changes its arguments: an operation returns a new layout, or the
 * same one when it changes nothing.
 *
 * Horizontal positions follow the reading direction: x starts at the inline start, the right in a right-to-left page.
 */

/** A group once read: it always has an id and an active panel. */
export type Group = Required<DockLayoutGroup>;

export interface Split extends DockLayoutSplit {
    sizes: number[];
    children: Node[];
}

export type Node = Group | Split;

export type Floating = Required<DockLayoutFloatingGroup>;

/** A layout once read: every list is there. */
export interface Layout extends DockLayoutState {
    root: Node | null;
    floating: Floating[];
    minimized: DockLayoutMinimizedPanel[];
    maximized: string | null;
    closed: string[];
    places: DockLayoutPlace[];
    missing: string[];
}

export type Target =
    | { kind: 'group'; group: string; index?: number }
    | { kind: 'split'; group: string; side: DockLayoutLogicalSide; size?: number }
    | { kind: 'edge'; side: DockLayoutLogicalSide; size?: number }
    | { kind: 'floating'; bounds: DockLayoutBounds }
    | { kind: 'minimized'; side: DockLayoutMinimizedSide };

export interface Size {
    width: number;
    height: number;
}

export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

/** Places remembered for the panels that are not in the layout. */
const MAX_PLACES = 100;

/** Panels kept in the layout although nobody declares them any more, and closed panels in the same case. */
export const MAX_MISSING = 200;
const MAX_CLOSED = 500;

const MAX_DEPTH = 32;

/** Share of the layout, and of the group, that a panel dropped on a side takes. */
export const EDGE_SIZE = 0.25;
export const SPLIT_SIZE = 0.5;

export const isGroup = (node: Node): node is Group => 'panels' in node;

const round = (value: number) => Math.round(value * 1e5) / 1e5;

/** Shares that add up to 1, short enough to be read in a saved layout. */
export function shares(values: readonly number[]): number[] {
    const most = Math.max(...values);
    // nothing to compare: equal shares. Divided by the largest first, for a sum that is a number whatever was saved
    const parts = most > 0 ? values.map((value) => value / most) : values.map(() => 1);
    const sum = parts.reduce((total, value) => total + value, 0);
    const result = parts.map((value) => round(value / sum));
    const largest = result.indexOf(Math.max(...result));
    result[largest] = round(1 - result.reduce((total, value, index) => (index === largest ? total : total + value), 0));
    return result;
}

export function groupsOf(node: Node | null): Group[] {
    return !node ? [] : isGroup(node) ? [node] : node.children.flatMap(groupsOf);
}

export const panelsOf = (node: Node | null): string[] => groupsOf(node).flatMap((group) => group.panels);

/** Every panel of the layout that is open: docked, floating or minimized. */
export const openPanels = (layout: Layout): string[] => [...panelsOf(layout.root), ...layout.floating.flatMap((group) => group.panels), ...layout.minimized.map((item) => item.panel)];

export function groupOf(layout: Layout, panel: string): Group | Floating | undefined {
    return [...groupsOf(layout.root), ...layout.floating].find((group) => group.panels.includes(panel));
}

const groupById = (layout: Layout, id: string) => [...groupsOf(layout.root), ...layout.floating].find((group) => group.id === id);

export const isFloating = (layout: Layout, id: string) => layout.floating.some((group) => group.id === id);

/** No empty group, no split of a single child, no split in a split of the same direction, shares that add up to 1. */
export function normalize(node: Node | null): Node | null {
    if (!node) {
        return null;
    }
    if (isGroup(node)) {
        return node.panels.length ? node : null;
    }
    const children: Node[] = [];
    const sizes: number[] = [];
    node.children.forEach((child, index) => {
        const next = normalize(child);
        if (!next) {
            return;
        }
        if (!isGroup(next) && next.direction === node.direction) {
            next.children.forEach((inner, innerIndex) => {
                children.push(inner);
                sizes.push(node.sizes[index] * next.sizes[innerIndex]);
            });
        } else {
            children.push(next);
            sizes.push(node.sizes[index]);
        }
    });
    if (children.length < 2) {
        return children[0] ?? null;
    }
    const next = shares(sizes);
    const same = children.length === node.children.length && children.every((child, index) => child === node.children[index] && next[index] === node.sizes[index]);
    return same ? node : { direction: node.direction, sizes: next, children };
}

function mapGroups(node: Node | null, change: (group: Group) => Node): Node | null {
    if (!node) {
        return null;
    }
    if (isGroup(node)) {
        return change(node);
    }
    const children = node.children.map((child) => mapGroups(child, change)!);
    return children.every((child, index) => child === node.children[index]) ? node : { ...node, children };
}

function updateGroup(layout: Layout, id: string, change: (group: Group) => Partial<Group>): Layout {
    return {
        ...layout,
        root: mapGroups(layout.root, (group) => (group.id === id ? { ...group, ...change(group) } : group)),
        floating: layout.floating.map((group) => (group.id === id ? { ...group, ...change(group) } : group))
    };
}

/** An id that no group has, nor had when the place of one of its panels is remembered. */
function newGroupId(layout: Layout): string {
    const used = new Set([...groupsOf(layout.root), ...layout.floating].map((group) => group.id));
    layout.places.forEach((place) => used.add(place.group));
    let index = used.size + 1;
    while (used.has(`g${index}`)) {
        index++;
    }
    return `g${index}`;
}

/******************** Reading ********************/

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

const isId = (value: unknown): value is string => typeof value === 'string' && value !== '';

const finite = (value: unknown, fallback: number, min: number): number => (typeof value === 'number' && Number.isFinite(value) ? Math.max(min, Math.round(value)) : fallback);

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

export const emptyLayout = (): Layout => ({ version: 1, root: null, floating: [], minimized: [], maximized: null, closed: [], places: [], missing: [] });

/**
 * Reads a layout given by the application or by the storage. What cannot be read is left out: a panel already seen, a group without
 * panel, a size that is not a number or is negative. It never throws, and what it returns is normalised.
 */
export function readLayout(input: unknown): Layout {
    const layout = emptyLayout();
    if (!isObject(input)) {
        return layout;
    }
    const seen = new Set<string>();
    const ids = new Set<string>();
    const unnamed: Group[] = [];

    const readGroup = (value: Record<string, unknown>): Group | null => {
        const panels = list(value['panels']).filter((panel): panel is string => {
            const valid = isId(panel) && !seen.has(panel);
            valid && seen.add(panel);
            return valid;
        });
        if (!panels.length) {
            return null;
        }
        const group: Group = { id: '', panels, active: panels.includes(value['active'] as string) ? (value['active'] as string) : panels[0] };
        if (isId(value['id']) && !ids.has(value['id'])) {
            group.id = value['id'];
            ids.add(group.id);
        } else {
            unnamed.push(group);
        }
        return group;
    };

    const readNode = (value: unknown, depth: number): Node | null => {
        if (!isObject(value) || depth > MAX_DEPTH) {
            return null;
        }
        if (!Array.isArray(value['children'])) {
            return readGroup(value);
        }
        const given = list(value['sizes']).map((size) => (typeof size === 'number' && Number.isFinite(size) && size >= 0 ? size : null));
        const children: Node[] = [];
        const sizes: (number | null)[] = [];
        value['children'].forEach((child, index) => {
            const node = readNode(child, depth + 1);
            if (node) {
                children.push(node);
                sizes.push(given[index] ?? null);
            }
        });
        const known = sizes.filter((size) => size !== null);
        const average = known.reduce((total, size) => total + size / known.length, 0) || 1;
        return children.length ? { direction: value['direction'] === 'column' ? 'column' : 'row', sizes: sizes.map((size) => size ?? average), children } : null;
    };

    const root = readNode(input['root'], 0);
    for (const value of list(input['floating'])) {
        const group = isObject(value) && readGroup(value);
        if (group) {
            // the same object, so that it gets its id below
            layout.floating.push(Object.assign(group, readBounds(value)));
        }
    }
    for (const value of list(input['minimized'])) {
        if (isObject(value) && isId(value['panel']) && !seen.has(value['panel'])) {
            seen.add(value['panel']);
            layout.minimized.push({ panel: value['panel'], side: value['side'] === 'end' || value['side'] === 'bottom' ? value['side'] : 'start' });
        }
    }
    let next = 1;
    for (const group of unnamed) {
        while (ids.has(`g${next}`)) {
            next++;
        }
        group.id = `g${next}`;
        ids.add(group.id);
    }
    layout.root = normalize(root);
    layout.closed = [...new Set(list(input['closed']).filter((panel): panel is string => isId(panel) && !seen.has(panel)))];
    layout.places = readPlaces(input['places'], new Set(panelsOf(layout.root)));
    layout.missing = [...new Set(list(input['missing']).filter((panel): panel is string => isId(panel) && seen.has(panel)))];
    if (groupsOf(layout.root).some((group) => group.id === input['maximized'])) {
        layout.maximized = input['maximized'] as string;
    }
    return layout;
}

/** A position and a size that can be used, whatever was given. */
export const readBounds = (value: { [key in keyof DockLayoutBounds]?: unknown }, fallback: DockLayoutBounds = { x: 0, y: 0, width: 420, height: 260 }): DockLayoutBounds => ({
    x: finite(value.x, fallback.x, 0),
    y: finite(value.y, fallback.y, 0),
    width: finite(value.width, fallback.width, 1),
    height: finite(value.height, fallback.height, 1)
});

function readPlaces(input: unknown, docked: ReadonlySet<string>): DockLayoutPlace[] {
    const places = new Map<string, DockLayoutPlace>();
    for (const value of list(input)) {
        if (!isObject(value) || !isId(value['panel']) || !isId(value['group']) || docked.has(value['panel'])) {
            continue;
        }
        const place: DockLayoutPlace = { panel: value['panel'], group: value['group'], panels: list(value['panels']).filter(isId) };
        const beside = list(value['beside']).filter(isId);
        const size = value['size'];
        const bounds = value['bounds'];
        if (beside.length && ['start', 'end', 'top', 'bottom'].includes(value['side'] as string) && typeof size === 'number' && size >= 0 && size < 1) {
            Object.assign(place, { beside, side: value['side'], size });
        } else if (isObject(bounds)) {
            place.bounds = readBounds(bounds);
        }
        places.set(place.panel, place);
    }
    return [...places.values()].slice(-MAX_PLACES);
}

/******************** Taking panels out and putting them back ********************/

/** Where a group is: beside which panels, on which side of them, and with which share. */
function areaOf(node: Node | null, id: string): Pick<DockLayoutPlace, 'beside' | 'side' | 'size'> | null {
    if (!node || isGroup(node)) {
        return null;
    }
    const index = node.children.findIndex((child) => isGroup(child) && child.id === id);
    if (index < 0) {
        for (const child of node.children) {
            const area = areaOf(child, id);
            if (area) {
                return area;
            }
        }
        return null;
    }
    const row = node.direction === 'row';
    const neighbour = node.children[index ? index - 1 : 1];
    return { beside: panelsOf(neighbour), side: index ? (row ? 'end' : 'bottom') : row ? 'start' : 'top', size: node.sizes[index] };
}

const insertAt = (items: readonly string[], index: number, item: string) => [...items.slice(0, index), item, ...items.slice(index)];

/** Where a panel goes among tabs: after the nearest of those that were before it, or before the nearest of those that were after. */
function tabIndex(tabs: readonly string[], { panel, panels }: DockLayoutPlace): number {
    const index = panels.indexOf(panel);
    const before = panels
        .slice(0, index)
        .reverse()
        .find((other) => tabs.includes(other));
    const after = panels.slice(index + 1).find((other) => tabs.includes(other));
    return before ? tabs.indexOf(before) + 1 : after ? tabs.indexOf(after) : 0;
}

/** Takes a panel out of wherever it is. `remember` keeps its place, so that it can come back. */
export function takeOut(layout: Layout, panel: string, remember = false): Layout {
    if (layout.minimized.some((item) => item.panel === panel)) {
        // the place it had before it was minimized is still remembered
        return { ...layout, minimized: layout.minimized.filter((item) => item.panel !== panel) };
    }
    const group = groupOf(layout, panel);
    if (!group) {
        return layout;
    }
    let places = layout.places;
    if (remember) {
        // with the tabs that already left the group, so that they come back in order whichever is first
        const panels = places.reduce((tabs, other) => (other.group !== group.id || tabs.includes(other.panel) ? tabs : insertAt(tabs, tabIndex(tabs, other), other.panel)), group.panels);
        const place: DockLayoutPlace = { panel, group: group.id, panels };
        places = [...places.filter((other) => other.panel !== panel), place].slice(-MAX_PLACES);
    }
    if (group.panels.length === 1) {
        // the group goes away with its last panel: all those that were in it can bring it back
        const floating = layout.floating.find((other) => other.id === group.id);
        const area = floating ? { bounds: { x: floating.x, y: floating.y, width: floating.width, height: floating.height } } : areaOf(layout.root, group.id);
        places = places.map((other) => (other.group === group.id && area && !other.beside && !other.bounds ? { ...other, ...area } : other));
    }
    const index = group.panels.indexOf(panel);
    const panels = group.panels.filter((other) => other !== panel);
    const next = updateGroup({ ...layout, places }, group.id, () => ({ panels, active: group.active === panel ? panels[Math.min(index, panels.length - 1)] : group.active }));
    return clean({ ...next, root: normalize(next.root), floating: next.floating.filter((other) => other.panels.length) });
}

/** Forgets a maximized group that is not there any more. */
function clean(layout: Layout): Layout {
    return layout.maximized && !groupsOf(layout.root).some((group) => group.id === layout.maximized) ? { ...layout, maximized: null } : layout;
}

const forget = (layout: Layout, panels: readonly string[]): Layout => ({
    ...layout,
    closed: layout.closed.filter((panel) => !panels.includes(panel)),
    places: layout.places.filter((place) => !panels.includes(place.panel))
});

function splitNode(node: Node, side: DockLayoutLogicalSide, added: Node, size: number): Split {
    const first = side === 'start' || side === 'top';
    return {
        direction: side === 'start' || side === 'end' ? 'row' : 'column',
        sizes: first ? [size, 1 - size] : [1 - size, size],
        children: first ? [added, node] : [node, added]
    };
}

/** Adds a group on a side of the smallest part of the tree that holds all the given panels. */
function addBeside(node: Node, beside: readonly string[], side: DockLayoutLogicalSide, added: Group, size: number): Node {
    if (!isGroup(node)) {
        const direction = side === 'start' || side === 'end' ? 'row' : 'column';
        const index = node.children.findIndex((child) => {
            const panels = panelsOf(child);
            return beside.every((panel) => panels.includes(panel));
        });
        if (index >= 0) {
            const child = node.children[index];
            const inside = !isGroup(child) && child.children.some((inner) => beside.every((panel) => panelsOf(inner).includes(panel)));
            if (inside || node.direction !== direction) {
                return { ...node, children: node.children.map((other, position) => (position === index ? addBeside(child, beside, side, added, size) : other)) };
            }
            // the share is the one it had in this split: the others make room for it together
            const at = side === 'start' || side === 'top' ? index : index + 1;
            const sizes = node.sizes.map((other) => other * (1 - size));
            return { ...node, sizes: [...sizes.slice(0, at), size, ...sizes.slice(at)], children: [...node.children.slice(0, at), added, ...node.children.slice(at)] };
        }
    }
    return splitNode(node, side, added, size);
}

/**
 * Puts panels in the layout, taking them out of where they were. Returns the same layout when nothing changes: the target does not
 * exist, or the panels are already there.
 */
export function place(layout: Layout, panels: readonly string[], target: Target, active = panels[0]): Layout {
    if (!panels.length) {
        return layout;
    }
    if (target.kind === 'group' || target.kind === 'split') {
        const group = groupById(layout, target.group);
        if (!group) {
            return layout;
        }
        const staying = group.panels.filter((panel) => !panels.includes(panel));
        if (target.kind === 'split' && isFloating(layout, group.id)) {
            return place(layout, panels, { kind: 'group', group: group.id }, active);
        }
        if (!staying.length) {
            return layout;
        }
        if (target.kind === 'group') {
            const inside = panels.every((panel) => group.panels.includes(panel));
            if (inside && target.index === undefined) {
                return layout;
            }
            // the place is counted among the tabs as they are now
            const before = group.panels.slice(0, target.index ?? group.panels.length).filter((panel) => !panels.includes(panel)).length;
            const next = [...staying.slice(0, before), ...panels, ...staying.slice(before)];
            if (inside && group.active === active && next.every((panel, index) => panel === group.panels[index])) {
                return layout;
            }
            const cleared = panels.filter((panel) => !group.panels.includes(panel)).reduce((result, panel) => takeOut(result, panel), layout);
            const joined = forget(
                updateGroup(cleared, group.id, () => ({ panels: next, active })),
                panels
            );
            return joined.maximized && joined.maximized !== group.id ? { ...joined, maximized: null } : joined;
        }
    }
    if (target.kind === 'minimized') {
        return panels.reduce((result, panel) => {
            const current = result.minimized.find((item) => item.panel === panel);
            if (current?.side === target.side) {
                return result;
            }
            const cleared = takeOut(result, panel, true);
            return { ...cleared, closed: cleared.closed.filter((other) => other !== panel), minimized: [...cleared.minimized, { panel, side: target.side }] };
        }, layout);
    }

    const source = groupOf(layout, panels[0]);
    const whole = !!source && source.panels.length === panels.length && panels.every((panel) => source.panels.includes(panel));
    if (whole && target.kind === 'edge' && layout.root && (isGroup(layout.root) ? layout.root.id === source.id : isAtEdge(layout.root, source.id, target.side))) {
        return layout;
    }
    if (whole && target.kind === 'floating' && isFloating(layout, source.id)) {
        return setBounds(layout, source.id, target.bounds);
    }
    // a group that moves as a whole keeps its id
    const group: Group = { id: whole ? source.id : newGroupId(layout), panels: whole ? source.panels : [...panels], active };
    let next = panels.reduce((result, panel) => takeOut(result, panel, target.kind === 'floating'), layout);
    if (target.kind === 'floating') {
        next = { ...next, closed: next.closed.filter((panel) => !panels.includes(panel)), floating: [...next.floating, { ...group, ...target.bounds }] };
        return clean(next);
    }
    if (!next.root) {
        next = { ...next, root: group };
    } else if (target.kind === 'edge') {
        next = { ...next, root: normalize(splitNode(next.root, target.side, group, target.size ?? EDGE_SIZE)) };
    } else {
        next = { ...next, root: normalize(mapGroups(next.root, (other) => (other.id === target.group ? splitNode(other, target.side, group, target.size ?? SPLIT_SIZE) : other))) };
    }
    return { ...forget(next, panels), maximized: null };
}

/** Whether a group already takes the whole of a side of the layout. */
function isAtEdge(root: Split, id: string, side: DockLayoutLogicalSide): boolean {
    const child = root.children[side === 'start' || side === 'top' ? 0 : root.children.length - 1];
    return root.direction === (side === 'start' || side === 'end' ? 'row' : 'column') && isGroup(child) && child.id === id;
}

/** The group with the most room: where a panel goes when nothing says better. */
function largestGroup(node: Node | null): Group | null {
    let best: { group: Group; area: number } | null = null;
    const visit = (current: Node, area: number) => {
        if (isGroup(current)) {
            if (!best || area > best.area + 1e-6) {
                best = { group: current, area };
            }
        } else {
            current.children.forEach((child, index) => visit(child, area * current.sizes[index]));
        }
    };
    node && visit(node, 1);
    return (best as { group: Group; area: number } | null)?.group ?? null;
}

/** Puts a panel back where it was, or else in the group with the most room, among those with a panel of `shown` if there is one. */
export function putBack(layout: Layout, panel: string, activate = true, shown?: ReadonlySet<string>): Layout {
    const known = layout.places.find((other) => other.panel === panel);
    const cleared = takeOut(layout, panel);
    const activeOf = (group: Group) => (activate ? panel : group.active);
    if (known) {
        const group = groupById(cleared, known.group);
        if (group) {
            return place(cleared, [panel], { kind: 'group', group: group.id, index: tabIndex(group.panels, known) }, activeOf(group));
        }
        const added: Group = { id: known.group, panels: [panel], active: panel };
        if (known.bounds) {
            return { ...forget(cleared, [panel]), floating: [...cleared.floating, { ...added, ...known.bounds }] };
        }
        if (!cleared.root) {
            return { ...forget(cleared, [panel]), root: added };
        }
        const docked = new Set(panelsOf(cleared.root));
        const beside = (known.beside ?? []).filter((other) => docked.has(other));
        if (beside.length) {
            return { ...forget(cleared, [panel]), root: normalize(addBeside(cleared.root, beside, known.side!, added, known.size!)) };
        }
    }
    const seen = shown && largestGroup(visibleLayout(cleared, shown).root);
    const group = (seen && groupById(cleared, seen.id)) ?? largestGroup(cleared.root);
    return group ? place(cleared, [panel], { kind: 'group', group: group.id }, activeOf(group)) : { ...forget(cleared, [panel]), root: { id: newGroupId(cleared), panels: [panel], active: panel } };
}

/** Docks a floating window: its panels go back where they were, together. */
export function dockGroup(layout: Layout, id: string): Layout {
    const group = layout.floating.find((other) => other.id === id);
    if (!group) {
        return layout;
    }
    const cleared = group.panels.reduce((result, panel) => takeOut(result, panel), layout);
    const known = cleared.places.find((other) => group.panels.includes(other.panel) && !other.bounds);
    const first = known?.panel ?? group.panels[0];
    // a panel that has no other place than this window goes with the others
    let next = putBack({ ...cleared, places: cleared.places.filter((other) => !(group.panels.includes(other.panel) && other.bounds)) }, first);
    for (const panel of group.panels) {
        if (panel !== first) {
            const home = groupOf(next, first)!;
            next = next.places.some((other) => other.panel === panel) ? putBack(next, panel) : place(next, [panel], { kind: 'group', group: home.id });
        }
    }
    return activatePanel(next, group.active);
}

/** Takes a panel out of the layout, and keeps in mind that the user closed it. */
export function closePanel(layout: Layout, panel: string): Layout {
    if (!openPanels(layout).includes(panel)) {
        return layout;
    }
    const next = takeOut(layout, panel, true);
    return { ...next, closed: [...next.closed, panel] };
}

/******************** Panels that are not there ********************/

/*
 * A layout holds more panels than those the application declares: files that are still loading, a panel behind a condition. They stay
 * in it, at their place, and only the visible layout leaves them out. So whatever arrives late, in any order, finds the arrangement as
 * it was saved, and what is saved meanwhile is whole.
 */

const nearestShown = (group: Group, panels: readonly string[]): string => {
    const index = group.panels.indexOf(group.active);
    return panels.includes(group.active) ? group.active : (group.panels.slice(index).find((panel) => panels.includes(panel)) ?? panels[panels.length - 1]);
};

/** The layout with the known panels only. The same object when there is nothing to leave out. */
export function visibleLayout(layout: Layout, known: ReadonlySet<string>, maximizable = true): Layout {
    const whole = openPanels(layout).every((panel) => known.has(panel));
    if (whole && (maximizable || !layout.maximized)) {
        return layout;
    }
    const filter = <G extends Group>(group: G): G => {
        const panels = group.panels.filter((panel) => known.has(panel));
        return panels.length === group.panels.length ? group : { ...group, panels, active: nearestShown(group, panels) };
    };
    const root = whole ? layout.root : normalize(mapGroups(layout.root, filter));
    return {
        ...layout,
        root,
        floating: layout.floating.map(filter).filter((group) => group.panels.length),
        minimized: layout.minimized.filter((item) => known.has(item.panel)),
        maximized: maximizable && groupsOf(root).some((group) => group.id === layout.maximized) ? layout.maximized : null
    };
}

/** The place in a group of the whole layout of a tab counted among the visible ones. */
export function wholeIndex(layout: Layout, id: string, known: ReadonlySet<string>, index: number | undefined): number | undefined {
    const group = groupById(layout, id);
    if (index === undefined || !group) {
        return undefined;
    }
    const shown = group.panels.filter((panel) => known.has(panel));
    return index < shown.length ? group.panels.indexOf(shown[Math.max(0, index)]) : shown.length ? group.panels.indexOf(shown[shown.length - 1]) + 1 : group.panels.length;
}

/** The panels that were not there the last time, and whether they come in front. */
export interface Arrivals {
    /** Those that the layout says nothing about: they are opened. */
    added: string[];
    /** Those that have their place in it. */
    returning: string[];
    activate: boolean;
}

/**
 * @param seen - The panels declared so far.
 * @param present - Those declared the last time.
 */
export function arrivals(layout: Layout, declared: readonly string[], seen: ReadonlySet<string>, present: ReadonlySet<string>): Arrivals {
    const inside = new Set(openPanels(layout));
    const coming = declared.filter((panel) => !present.has(panel));
    const returning = coming.filter((panel) => inside.has(panel));
    const added = declared.filter((panel) => !inside.has(panel) && !layout.closed.includes(panel));
    // the panels of a saved layout, or several that come back together, are a page that loads: the tabs in front stay as saved
    const loading = returning.some((panel) => !seen.has(panel)) || (returning.length > 0 && coming.length > 1);
    return { added, returning, activate: seen.size > 0 && !loading };
}

/**
 * Makes the layout hold the panels the application declares. A declared panel that the layout says nothing about is opened: none is
 * ever lost. One that is not declared keeps its place.
 * @param targets - Where to put panels that appear, when it was asked before they did.
 */
export function settle(layout: Layout, declared: readonly string[], seen: ReadonlySet<string> = new Set(), present: ReadonlySet<string> = new Set(), targets: ReadonlyMap<string, (layout: Layout) => Target | null> = new Map()): Layout {
    const known = new Set(declared);
    let next = layout;
    // closed, then gone: it is not closed any more when it comes back
    const closed = next.closed.filter((panel) => known.has(panel) || !seen.has(panel));
    const missing = next.missing.filter((panel) => !known.has(panel));
    if (closed.length !== next.closed.length || missing.length !== next.missing.length) {
        next = { ...next, closed, missing };
    }
    const { added, returning, activate } = arrivals(next, declared, seen, present);
    if (activate) {
        returning.forEach((panel) => (next = activatePanel(next, panel)));
    }
    for (const panel of added) {
        if (!targets.has(panel)) {
            next = putBack(next, panel, activate, known);
        }
    }
    targets.forEach((find, panel) => {
        if (known.has(panel)) {
            const target = find(next);
            const placed = target ? place(next, [panel], target) : next;
            next = activatePanel(placed === next && !openPanels(next).includes(panel) ? putBack(next, panel, true, known) : placed, panel);
        }
    });
    return next;
}

/**
 * Notes which panels are missing when a layout is written. Those that never come back would pile up: past a number, the oldest leave,
 * but only if they were already missing the time before, so that a long layout that is still loading loses nothing.
 */
export function noteMissing(layout: Layout, declared: readonly string[]): Layout {
    const known = new Set(declared);
    const absent = openPanels(layout).filter((panel) => !known.has(panel));
    const before = layout.missing.filter((panel) => absent.includes(panel));
    const all = [...before, ...absent.filter((panel) => !before.includes(panel))];
    const leaving = before.slice(0, Math.max(0, all.length - MAX_MISSING));
    const missing = all.slice(leaving.length);
    const lost = layout.closed.filter((panel) => !known.has(panel));
    const forgotten = lost.slice(0, Math.max(0, lost.length - MAX_CLOSED));
    if (!leaving.length && !forgotten.length && missing.length === layout.missing.length && missing.every((panel, index) => panel === layout.missing[index])) {
        return layout;
    }
    const next = leaving.reduce((result, panel) => takeOut(result, panel), layout);
    return { ...next, missing, closed: next.closed.filter((panel) => !forgotten.includes(panel)) };
}

/******************** Small changes ********************/

export function activatePanel(layout: Layout, panel: string): Layout {
    const group = groupOf(layout, panel);
    if (!group) {
        return layout;
    }
    let next = group.active === panel ? layout : updateGroup(layout, group.id, () => ({ active: panel }));
    if (isFloating(next, group.id)) {
        next = bringToFront(next, group.id);
    } else if (next.maximized && next.maximized !== group.id) {
        next = { ...next, maximized: null };
    }
    return next;
}

export function bringToFront(layout: Layout, id: string): Layout {
    const index = layout.floating.findIndex((group) => group.id === id);
    return index < 0 || index === layout.floating.length - 1 ? layout : { ...layout, floating: [...layout.floating.filter((group) => group.id !== id), layout.floating[index]] };
}

export function setBounds(layout: Layout, id: string, bounds: DockLayoutBounds): Layout {
    const { x, y, width, height } = bounds;
    const current = layout.floating.find((group) => group.id === id);
    if (!current || (current.x === x && current.y === y && current.width === width && current.height === height)) {
        return layout;
    }
    return { ...layout, floating: layout.floating.map((group) => (group.id === id ? { ...group, x, y, width, height } : group)) };
}

export function nodeAt(root: Node | null, path: readonly number[]): Node | null {
    return path.reduce<Node | null>((node, index) => (node && !isGroup(node) ? (node.children[index] ?? null) : null), root);
}

/**
 * Gives the children of a visible split new shares, in the whole layout. There, missing panels can stand between them and hold some of
 * the children in splits of their own: what is missing keeps its share.
 */
export function setSizes(root: Node, shown: Split, sizes: readonly number[]): Node {
    const childOf = new Map(shown.children.flatMap((child, index) => panelsOf(child).map((panel) => [panel, index] as const)));
    const visit = (node: Node): Node => {
        if (isGroup(node)) {
            return node;
        }
        const held = node.children.map((child) => [...new Set(panelsOf(child).flatMap((panel) => childOf.get(panel) ?? []))]);
        const holders = held.filter((children) => children.length);
        // inside one child of the visible split, or outside of it
        if (new Set(held.flat()).size < 2) {
            return node;
        }
        const children = node.children.map((child, index) => (held[index].length ? visit(child) : child));
        if (holders.length === 1 || node.direction !== shown.direction) {
            return { ...node, children };
        }
        const sum = (indexes: readonly number[]) => indexes.reduce((total, index) => total + sizes[index], 0);
        const total = sum(holders.flat()) || 1;
        const room = node.sizes.reduce((all, size, index) => (held[index].length ? all + size : all), 0) || 1;
        return { ...node, children, sizes: shares(node.sizes.map((size, index) => (held[index].length ? (room * sum(held[index])) / total : size))) };
    };
    return visit(root);
}

/** The nearest split in a direction that a group belongs to, and which of its children holds the group. */
export function splitAround(root: Node | null, id: string, direction: DockLayoutSplit['direction']): { path: number[]; index: number } | null {
    const search = (node: Node, path: number[]): { path: number[]; index: number } | null | undefined => {
        if (isGroup(node)) {
            return node.id === id ? null : undefined;
        }
        for (let index = 0; index < node.children.length; index++) {
            const found = search(node.children[index], [...path, index]);
            if (found !== undefined) {
                return found ?? (node.direction === direction ? { path, index } : null);
            }
        }
        return undefined;
    };
    return (root && search(root, [])) || null;
}

/******************** Geometry ********************/

export interface Limits {
    /** Smallest size of a group, in pixels, header included. */
    of: (group: Group) => Size;
    gap: number;
}

export function minSizeOf(node: Node, limits: Limits): Size {
    if (isGroup(node)) {
        return limits.of(node);
    }
    const sizes = node.children.map((child) => minSizeOf(child, limits));
    const gaps = limits.gap * (sizes.length - 1);
    const sum = (key: keyof Size) => sizes.reduce((total, size) => total + size[key], gaps);
    const max = (key: keyof Size) => Math.max(...sizes.map((size) => size[key]));
    return node.direction === 'row' ? { width: sum('width'), height: max('height') } : { width: max('width'), height: sum('height') };
}

/** Shares where none is under its minimum. When there is not enough room for all the minimums, each gives up the same part. */
export function fitShares(sizes: readonly number[], mins: readonly number[], total: number): readonly number[] {
    const needed = mins.reduce((sum, min) => sum + min, 0);
    if (total <= 0 || sizes.every((size, index) => size * total >= mins[index] - 0.5)) {
        return sizes;
    }
    if (needed >= total) {
        return needed ? mins.map((min) => min / needed) : sizes;
    }
    const fixed = new Set<number>();
    for (;;) {
        const free = total - [...fixed].reduce((sum, index) => sum + mins[index], 0);
        const share = sizes.reduce((sum, size, index) => (fixed.has(index) ? sum : sum + size), 0);
        const short = sizes.findIndex((size, index) => !fixed.has(index) && (size / share) * free < mins[index]);
        if (short < 0) {
            return sizes.map((size, index) => (fixed.has(index) ? mins[index] : (size / share) * free) / total);
        }
        fixed.add(short);
    }
}

/** The tree as it is shown: its shares respect the smallest sizes in the given room. The same object when they already do. */
export function fit(node: Node | null, size: Size, limits: Limits): Node | null {
    if (!node || isGroup(node)) {
        return node;
    }
    const row = node.direction === 'row';
    const total = (row ? size.width : size.height) - limits.gap * (node.children.length - 1);
    const mins = node.children.map((child) => minSizeOf(child, limits)[row ? 'width' : 'height']);
    const sizes = fitShares(node.sizes, mins, total);
    const children = node.children.map((child, index) => fit(child, row ? { width: sizes[index] * total, height: size.height } : { width: size.width, height: sizes[index] * total }, limits)!);
    return sizes === node.sizes && children.every((child, index) => child === node.children[index]) ? node : { direction: node.direction, sizes: [...sizes], children };
}

/** A length: a part of the layout, plus a number of gaps. It needs no measure, so the server can write it. */
export interface Length {
    part: number;
    gaps: number;
}

export interface Box {
    x: Length;
    y: Length;
    width: Length;
    height: Length;
}

export interface Separator {
    path: number[];
    /** The separator is between this child of the split and the next one. */
    index: number;
    direction: DockLayoutSplit['direction'];
    first: Node;
    second: Node;
    box: Box;
}

export interface Geometry {
    groups: { group: Group; box: Box }[];
    separators: Separator[];
    /** Groups and separators in reading order. */
    order: ({ group: string } | { separator: string })[];
}

export const FULL_BOX: Box = { x: { part: 0, gaps: 0 }, y: { part: 0, gaps: 0 }, width: { part: 1, gaps: 0 }, height: { part: 1, gaps: 0 } };

const plus = (a: Length, b: Length): Length => ({ part: a.part + b.part, gaps: a.gaps + b.gaps });

export const separatorKey = (separator: Pick<Separator, 'path' | 'index'>) => [...separator.path, separator.index].join('-');

export function geometryOf(root: Node | null): Geometry {
    const geometry: Geometry = { groups: [], separators: [], order: [] };
    const visit = (node: Node, box: Box, path: number[]) => {
        if (isGroup(node)) {
            geometry.groups.push({ group: node, box });
            geometry.order.push({ group: node.id });
            return;
        }
        const row = node.direction === 'row';
        const extent = row ? box.width : box.height;
        const total: Length = { part: extent.part, gaps: extent.gaps - (node.children.length - 1) };
        let at = row ? box.x : box.y;
        node.children.forEach((child, index) => {
            const size: Length = { part: total.part * node.sizes[index], gaps: total.gaps * node.sizes[index] };
            visit(child, row ? { ...box, x: at, width: size } : { ...box, y: at, height: size }, [...path, index]);
            at = plus(at, size);
            if (index < node.children.length - 1) {
                const gap: Length = { part: 0, gaps: 1 };
                const separator: Separator = { path, index, direction: node.direction, first: child, second: node.children[index + 1], box: row ? { ...box, x: at, width: gap } : { ...box, y: at, height: gap } };
                geometry.separators.push(separator);
                geometry.order.push({ separator: separatorKey(separator) });
                at = plus(at, gap);
            }
        });
    };
    root && visit(root, FULL_BOX, []);
    return geometry;
}

export function toRect(box: Box, size: Size, gap: number): Rect {
    const px = (length: Length, extent: number) => length.part * extent + length.gaps * gap;
    return { x: px(box.x, size.width), y: px(box.y, size.height), width: px(box.width, size.width), height: px(box.height, size.height) };
}

/** Where a separator can go: the share of its first side in the two it separates. */
export interface SeparatorRange {
    now: number;
    min: number;
    max: number;
    /** Room of the two sides, in pixels, and as a share of the split. */
    room: number;
    share: number;
}

export function separatorRange(root: Node, separator: Separator, size: Size, limits: Limits): SeparatorRange {
    const split = nodeAt(root, separator.path) as Split;
    const key = separator.direction === 'row' ? 'width' : 'height';
    const total = toRect(boxOf(root, separator.path), size, limits.gap)[key] - limits.gap * (split.children.length - 1);
    const share = split.sizes[separator.index] + split.sizes[separator.index + 1];
    const room = total * share;
    const now = split.sizes[separator.index] / share;
    const low = room > 0 ? minSizeOf(separator.first, limits)[key] / room : 0;
    const high = room > 0 ? 1 - minSizeOf(separator.second, limits)[key] / room : 1;
    // not enough room for both: the separator stays where it is
    return low <= high ? { now, min: Math.min(low, now), max: Math.max(high, now), room, share } : { now, min: now, max: now, room, share };
}

function boxOf(root: Node, path: readonly number[]): Box {
    let box = FULL_BOX;
    let node = root;
    for (const index of path) {
        const split = node as Split;
        const row = split.direction === 'row';
        const extent = row ? box.width : box.height;
        const gaps = extent.gaps - (split.children.length - 1);
        const before = split.sizes.slice(0, index).reduce((sum, size) => sum + size, 0);
        const start = plus(row ? box.x : box.y, { part: extent.part * before, gaps: gaps * before + index });
        const size: Length = { part: extent.part * split.sizes[index], gaps: gaps * split.sizes[index] };
        box = row ? { ...box, x: start, width: size } : { ...box, y: start, height: size };
        node = split.children[index];
    }
    return box;
}

/** Moves a separator: `now` is the share of its first side in the two it separates, in the tree as it is shown. `root` is the whole one. */
export function moveSeparator(root: Node, separator: Pick<Separator, 'path' | 'index'>, now: number, shown = root): Node {
    const split = nodeAt(shown, separator.path);
    if (!split || isGroup(split) || separator.index >= split.children.length - 1) {
        return root;
    }
    const share = split.sizes[separator.index] + split.sizes[separator.index + 1];
    const sizes = [...split.sizes];
    sizes[separator.index] = share * now;
    sizes[separator.index + 1] = share * (1 - now);
    return setSizes(root, split, shares(sizes));
}

/** A floating window as it is shown: inside the layout, or with enough of its header there to take hold of it. */
export function reachable(bounds: DockLayoutBounds, area: Size, header: number, min: Size = { width: 0, height: 0 }): DockLayoutBounds {
    if (!area.width || !area.height) {
        return bounds;
    }
    const width = Math.min(Math.max(bounds.width, min.width), area.width);
    const height = Math.min(Math.max(bounds.height, min.height), area.height);
    return { x: Math.max(0, Math.min(bounds.x, area.width - Math.min(width, 120))), y: Math.max(0, Math.min(bounds.y, area.height - header)), width, height };
}

/** The edge a minimized panel goes to: the side when the group is near it, else the bottom. */
export function nearestEdge(box: Rect, width: number): DockLayoutMinimizedSide {
    const center = (box.x + box.width / 2) / (width || 1);
    return center < 0.3 ? 'start' : center > 0.7 ? 'end' : 'bottom';
}

/******************** Dropping ********************/

export interface DropGroup {
    id: string;
    panels: readonly string[];
    floating: boolean;
    rect: Rect;
    header: number;
    /** Start and end of each tab, from the inline start of the layout. */
    tabs: { start: number; end: number }[];
}

export interface DropContext {
    size: Size;
    /** Docked groups, then floating ones, the front one last. */
    groups: DropGroup[];
}

export interface DropHit {
    target: Target;
    rect: Rect;
    /** Whether the panel goes between two tabs. */
    between: boolean;
}

/** How near the outer edge a full-height or full-width panel starts, and how far out of the layout it still counts. */
const EDGE = 14;
/** Thinner where there are tabs, for a panel to go before the first one. */
const TAB_EDGE = 4;
const OUTSIDE = 20;

const holds = (rect: Rect, x: number, y: number) => x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;

function betweenTabs(group: DropGroup, x: number): DropHit {
    const { tabs, rect } = group;
    const found = tabs.findIndex((tab) => x < (tab.start + tab.end) / 2);
    const index = found < 0 ? tabs.length : found;
    const at = !tabs.length ? rect.x : index < tabs.length ? tabs[index].start : tabs[tabs.length - 1].end;
    return { target: { kind: 'group', group: group.id, index }, rect: { x: Math.max(rect.x, Math.min(at, rect.x + rect.width) - 2), y: rect.y + 2, width: 4, height: group.header - 4 }, between: true };
}

/** What a drop does at a point, or null when it does nothing. */
export function dropAt(context: DropContext, moving: readonly string[], x: number, y: number): DropHit | null {
    const { size, groups } = context;
    const own = (group: DropGroup) => group.panels.every((panel) => moving.includes(panel));
    const inside = (group: DropGroup): DropHit | null =>
        own(group) ? null : y < group.rect.y + group.header ? betweenTabs(group, x) : moving.every((panel) => group.panels.includes(panel)) ? null : { target: { kind: 'group', group: group.id }, rect: group.rect, between: false };

    for (const group of groups.filter((other) => other.floating).reverse()) {
        if (holds(group.rect, x, y) && !own(group)) {
            return inside(group);
        }
    }
    if (x < -OUTSIDE || y < -OUTSIDE || x > size.width + OUTSIDE || y > size.height + OUTSIDE) {
        return null;
    }
    const docked = groups.filter((group) => !group.floating);
    if (!docked.length) {
        return { target: { kind: 'edge', side: 'start' }, rect: { x: 0, y: 0, ...size }, between: false };
    }
    const group = docked.find((other) => holds(other.rect, x, y));
    const depth = group && y < group.rect.y + group.header ? TAB_EDGE : EDGE;
    const edge: DockLayoutLogicalSide | null = x < depth ? 'start' : x > size.width - depth ? 'end' : y > size.height - EDGE ? 'bottom' : y < TAB_EDGE ? 'top' : null;
    if (edge) {
        if (docked.length === 1 && own(docked[0])) {
            return null;
        }
        const width = edge === 'start' || edge === 'end' ? size.width * EDGE_SIZE : size.width;
        const height = edge === 'top' || edge === 'bottom' ? size.height * EDGE_SIZE : size.height;
        return { target: { kind: 'edge', side: edge }, rect: { x: edge === 'end' ? size.width - width : 0, y: edge === 'bottom' ? size.height - height : 0, width, height }, between: false };
    }
    if (!group || own(group) || y < group.rect.y + group.header) {
        return group ? inside(group) : null;
    }
    const { rect } = group;
    const distances: [DockLayoutLogicalSide, number][] = [
        ['start', (x - rect.x) / rect.width],
        ['end', 1 - (x - rect.x) / rect.width],
        ['top', (y - rect.y) / rect.height],
        ['bottom', 1 - (y - rect.y) / rect.height]
    ];
    const [side, distance] = distances.reduce((best, current) => (current[1] < best[1] ? current : best));
    if (distance > 0.26) {
        return inside(group);
    }
    const width = side === 'start' || side === 'end' ? rect.width / 2 : rect.width;
    const height = side === 'top' || side === 'bottom' ? rect.height / 2 : rect.height;
    return {
        target: { kind: 'split', group: group.id, side },
        rect: { x: side === 'end' ? rect.x + width : rect.x, y: side === 'bottom' ? rect.y + height : rect.y, width, height },
        between: false
    };
}
