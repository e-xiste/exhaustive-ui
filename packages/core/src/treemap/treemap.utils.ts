import type { TreemapNode, TreemapTextTone } from '@exhaustive-ui/core/types/treemap';

/**
 * A rectangle in pixels.
 * @group Interface
 */
export interface TreemapRect {
    x: number;
    y: number;
    width: number;
    height: number;
}

/**
 * A node of the hierarchy with its size and its key, as computed by `buildTreemapHierarchy`.
 * @group Interface
 */
export interface TreemapItem<T = any> {
    /** Unique key of the node in the whole hierarchy, the path of the keys of its ancestors. */
    key: string;
    node: TreemapNode<T>;
    /** Size of the node: its value for a leaf, the sum of the sizes of its children otherwise. */
    value: number;
    /** Depth of the node, 0 at the top of the hierarchy. */
    depth: number;
    parent: TreemapItem<T> | null;
    children: TreemapItem<T>[];
}

/**
 * Options of `layoutTreemap`.
 * @group Interface
 */
export interface TreemapLayoutOptions {
    /** Number of levels drawn, at least 1. */
    maxDepth: number;
    /** Height of the header of a group whose children are drawn, in pixels. */
    headerHeight: number;
    /** Space between a group and its children, in pixels. */
    padding: number;
    /** Smallest width and height of the area of the children: a smaller group is drawn without its children. */
    minChildArea?: number;
}

/**
 * A tile computed by `layoutTreemap`.
 * @group Interface
 */
export interface TreemapLayoutTile<T = any> {
    item: TreemapItem<T>;
    rect: TreemapRect;
    /** Level of the tile from 1, relative to the top of the view. */
    level: number;
    /** Position of the tile among its drawn siblings, from 1. */
    posinset: number;
    /** Number of drawn siblings. */
    setsize: number;
    /** Key of the parent tile, null at the top of the view. */
    parentKey: string | null;
    /** Index of the top tile of the view this tile belongs to, from 0. */
    branch: number;
    /** true when the children of a group are drawn, false when they are not, null for a leaf. */
    expanded: boolean | null;
}

/** Turns any value into a size: negative, invalid and missing values count as 0. */
export function treemapSize(value: unknown): number {
    const number = typeof value === 'number' ? value : value == null || value === '' ? NaN : Number(value);

    return Number.isFinite(number) && number > 0 ? number : 0;
}

/**
 * Computes the sizes and the keys of a hierarchy: the size of a node with children is the sum of the sizes of its children.
 * @group Utils
 */
export function buildTreemapHierarchy<T = any>(nodes: TreemapNode<T>[] | null | undefined, parent: TreemapItem<T> | null = null): TreemapItem<T>[] {
    if (!Array.isArray(nodes)) return [];
    const used = new Set<string>();

    return nodes
        .filter((node) => node != null && typeof node === 'object')
        .map((node, index) => {
            let own = String(node.key ?? index).replace(/[\\/]/g, '\\$&');

            if (used.has(own)) own = `${own}~${index}`;
            used.add(own);
            const item: TreemapItem<T> = { key: parent ? `${parent.key}/${own}` : own, node, value: 0, depth: parent ? parent.depth + 1 : 0, parent, children: [] };

            item.children = buildTreemapHierarchy(node.children, item);
            item.value = item.children.length ? item.children.reduce((sum, child) => sum + child.value, 0) : treemapSize(node.value);

            return item;
        });
}

/**
 * Lays out values in a rectangle with the squarified treemap algorithm of Bruls, Huizing and van Wijk: rectangles as close to squares as possible, the largest at the start. The result follows the order of the values; zero and invalid values get null.
 * @group Utils
 */
export function squarify(values: number[], rect: TreemapRect): (TreemapRect | null)[] {
    const result: (TreemapRect | null)[] = values.map(() => null);
    const order = values
        .map((_, index) => index)
        .filter((index) => treemapSize(values[index]) > 0)
        .sort((a, b) => values[b] - values[a] || a - b);
    const total = order.reduce((sum, index) => sum + values[index], 0);

    if (!order.length || !(rect.width > 0) || !(rect.height > 0)) return result;
    const scale = (rect.width * rect.height) / total;
    let { x, y, width, height } = rect;
    let row: number[] = [];
    let rowArea = 0;
    let rowMin = Infinity;
    let rowMax = 0;

    const worst = (area: number, min: number, max: number, side: number) => Math.max((side * side * max) / (area * area), (area * area) / (side * side * min));

    const placeRow = (last: boolean) => {
        if (width >= height) {
            const columnWidth = last ? width : Math.min(width, rowArea / height);
            let top = y;

            row.forEach((index, position) => {
                const itemHeight = position === row.length - 1 ? y + height - top : (values[index] * scale) / columnWidth;

                result[index] = { x, y: top, width: columnWidth, height: Math.max(0, itemHeight) };
                top += itemHeight;
            });
            x += columnWidth;
            width -= columnWidth;
        } else {
            const rowHeight = last ? height : Math.min(height, rowArea / width);
            let left = x;

            row.forEach((index, position) => {
                const itemWidth = position === row.length - 1 ? x + width - left : (values[index] * scale) / rowHeight;

                result[index] = { x: left, y, width: Math.max(0, itemWidth), height: rowHeight };
                left += itemWidth;
            });
            y += rowHeight;
            height -= rowHeight;
        }
        row = [];
        rowArea = 0;
        rowMin = Infinity;
        rowMax = 0;
    };

    for (let i = 0; i < order.length;) {
        const index = order[i];
        const area = values[index] * scale;
        const side = Math.min(width, height);

        if (row.length && worst(rowArea + area, Math.min(rowMin, area), Math.max(rowMax, area), side) > worst(rowArea, rowMin, rowMax, side)) {
            placeRow(false);
            continue;
        }
        row.push(index);
        rowArea += area;
        rowMin = Math.min(rowMin, area);
        rowMax = Math.max(rowMax, area);
        i++;
    }
    if (row.length) placeRow(true);

    return result;
}

/**
 * Lays out the tiles of a hierarchy in a rectangle, level after level, up to `maxDepth` levels. The tiles come in depth-first order, a group before its children, and the siblings from the largest.
 * @group Utils
 */
export function layoutTreemap<T = any>(items: TreemapItem<T>[], rect: TreemapRect, options: TreemapLayoutOptions): TreemapLayoutTile<T>[] {
    const tiles: TreemapLayoutTile<T>[] = [];
    const maxDepth = Math.max(1, Math.floor(options.maxDepth) || 1);
    const header = Math.max(0, options.headerHeight);
    const padding = Math.max(0, options.padding);
    const minChildArea = options.minChildArea ?? 12;

    const visit = (siblings: TreemapItem<T>[], area: TreemapRect, level: number, parentKey: string | null, branch: number) => {
        const rects = squarify(
            siblings.map((item) => item.value),
            area
        );
        // The tiles come largest first, the order of the layout, from the top left corner.
        const drawn = siblings
            .map((item, index) => ({ item, index, rect: rects[index] }))
            .filter((entry): entry is { item: TreemapItem<T>; index: number; rect: TreemapRect } => !!entry.rect && entry.rect.width > 0 && entry.rect.height > 0)
            .sort((a, b) => b.item.value - a.item.value || a.index - b.index);

        drawn.forEach(({ item, rect: box }, index) => {
            const tileBranch = level === 1 ? index : branch;
            const hasChildren = item.children.some((child) => child.value > 0);
            const inner: TreemapRect = { x: box.x + padding, y: box.y + header, width: box.width - 2 * padding, height: box.height - header - padding };
            const expanded = hasChildren ? level < maxDepth && inner.width >= minChildArea && inner.height >= minChildArea : null;
            const tile: TreemapLayoutTile<T> = { item, rect: box, level, posinset: index + 1, setsize: drawn.length, parentKey, branch: tileBranch, expanded };

            tiles.push(tile);
            if (expanded) visit(item.children, inner, level + 1, item.key, tileBranch);
        });
    };

    visit(items, rect, 1, null, 0);

    return tiles;
}

/**
 * Mirrors a rectangle horizontally in an area of the given width, for right-to-left pages.
 * @group Utils
 */
export function mirrorRect(rect: TreemapRect, width: number): TreemapRect {
    return { ...rect, x: width - rect.x - rect.width };
}

/**
 * Finds an item by its key.
 * @group Utils
 */
export function findTreemapItem<T = any>(items: TreemapItem<T>[], key: string | null | undefined): TreemapItem<T> | null {
    if (key == null) return null;
    for (const item of items) {
        if (item.key === key) return item;
        if (key.startsWith(item.key + '/')) return findTreemapItem(item.children, key);
    }

    return null;
}

/** Ancestors of an item, from the top of the hierarchy, the item included. */
export function treemapPath<T = any>(item: TreemapItem<T> | null): TreemapItem<T>[] {
    const path: TreemapItem<T>[] = [];

    for (let current = item; current; current = current.parent) path.unshift(current);

    return path;
}

/** Replaces `{name}` placeholders in a text. */
export function fillTreemapText(text: string, values: Record<string, string | number>): string {
    return text.replace(/\{(\w+)\}/g, (match, name) => (name in values ? String(values[name]) : match));
}

/**
 * Parses a hex, rgb() or hsl() CSS color into its red, green and blue channels, from 0 to 255. Returns null for other formats.
 * @group Utils
 */
export function parseTreemapColor(color: string | null | undefined): [number, number, number] | null {
    if (!color) return null;
    const value = color.trim().toLowerCase();

    if (value === 'white') return [255, 255, 255];
    if (value === 'black') return [0, 0, 0];
    const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(value);

    if (hex) {
        const digits = hex[1].length <= 4 ? [...hex[1].slice(0, 3)].map((digit) => digit + digit) : [hex[1].slice(0, 2), hex[1].slice(2, 4), hex[1].slice(4, 6)];

        return digits.map((pair) => parseInt(pair, 16)) as [number, number, number];
    }
    const srgb = /^color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(value);

    if (srgb) return [srgb[1], srgb[2], srgb[3]].map((channel) => Math.min(255, Math.max(0, Math.round(parseFloat(channel) * 255)))) as [number, number, number];
    const functional = /^(rgba?|hsla?)\(\s*([^)]*)\)$/.exec(value);

    if (!functional) return null;
    const parts = functional[2]
        .split(/[\s,/]+/)
        .filter(Boolean)
        .slice(0, 3);

    if (parts.length < 3) return null;
    if (functional[1].startsWith('rgb')) {
        const channels = parts.map((part) => (part.endsWith('%') ? (parseFloat(part) * 255) / 100 : parseFloat(part)));

        return channels.every(Number.isFinite) ? (channels.map((channel) => Math.min(255, Math.max(0, Math.round(channel)))) as [number, number, number]) : null;
    }
    const h = parseFloat(parts[0]);
    const s = parseFloat(parts[1]) / 100;
    const l = parseFloat(parts[2]) / 100;

    if (![h, s, l].every(Number.isFinite)) return null;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => {
        const k = (n + h / 30) % 12;

        return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    };

    return [f(0), f(8), f(4)];
}

/** Relative luminance of a color, as defined by WCAG. */
export function treemapLuminance([r, g, b]: [number, number, number]): number {
    const linear = (channel: number) => {
        const c = channel / 255;

        return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };

    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** Contrast ratio between two colors, from 1 to 21. */
export function treemapContrast(a: [number, number, number], b: [number, number, number]): number {
    const la = treemapLuminance(a);
    const lb = treemapLuminance(b);

    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Chooses a light or a dark text for a background color, whichever contrasts more. Returns null when the color cannot be parsed.
 * @group Utils
 */
export function treemapTextTone(background: string | null | undefined): TreemapTextTone | null {
    const rgb = parseTreemapColor(background);

    if (!rgb) {
        // oklch() and oklab(), as browsers compute some colors: their lightness decides.
        const lightness = /^okl(?:ch|ab)\(\s*([\d.]+)(%?)/.exec(background?.trim().toLowerCase() ?? '');

        if (!lightness) return null;
        const value = parseFloat(lightness[1]) / (lightness[2] ? 100 : 1);

        return value > 0.62 ? 'dark' : 'light';
    }

    return treemapContrast(rgb, [255, 255, 255]) >= treemapContrast(rgb, [0, 0, 0]) ? 'light' : 'dark';
}

/**
 * Index of the step of a value on a scale of `steps` steps from `min` to `max`.
 * @group Utils
 */
export function treemapScaleStep(value: number, min: number, max: number, steps: number): number {
    if (!Number.isFinite(value) || !(max > min)) return Math.floor((steps - 1) / 2);

    return Math.min(steps - 1, Math.max(0, Math.floor(((value - min) / (max - min)) * steps)));
}
