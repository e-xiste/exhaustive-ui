import { numberAxis, type PivotAxis, type PivotResult } from './compute';
import { PIVOT_EMPTY_KEY, type PivotLevel } from './members';

/**
 * Order of an axis.
 * @group Interface
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export interface PivotAxisSort {
    /** Locale of the order of the texts. */
    locale?: string;
    /** Order of the members, by key of the level: `asc` by default. */
    directions?: Record<string, 'asc' | 'desc'>;
    /** Orders the members by a value instead, at every level; equal values keep the order of the labels. */
    byValue?: { value: (node: number) => number | null; direction: 'asc' | 'desc' };
}

const collators = new Map<string, Intl.Collator>();

function collator(locale: string | undefined): Intl.Collator {
    const key = locale ?? '';
    let result = collators.get(key);
    if (!result) {
        try {
            result = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
        } catch {
            result = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
        }
        collators.set(key, result);
    }
    return result;
}

/**
 * Order of two members of a number level: the finite numbers first, in increasing order, then the members that are not numbers, equal to each
 * other (the caller orders them by their labels). A consistent order, whatever the values hold.
 * @group Method
 */
export function compareNumbers(a: unknown, b: unknown): number {
    const x = typeof a === 'number' ? a : typeof a === 'string' && a.trim() !== '' ? Number(a) : Number.NaN;
    const y = typeof b === 'number' ? b : typeof b === 'string' && b.trim() !== '' ? Number(b) : Number.NaN;
    const fx = Number.isFinite(x);
    const fy = Number.isFinite(y);
    if (fx && fy) return x === y ? 0 : x < y ? -1 : 1;
    return fx === fy ? 0 : fx ? -1 : 1;
}

/** The natural order of the members of a level: blanks last, then the comparer of the field, then the order of the type. */
function naturalCompare(axis: PivotAxis, level: PivotLevel, locale: string | undefined): (a: number, b: number) => number {
    const { key, value, label, rank } = axis;
    const custom = level.definition?.sort;
    let textRank: Map<string, number> | null = null;
    if (!custom && (level.type === 'string' || level.type === 'number' || !level.type)) {
        // the distinct labels of the level are ordered once, then nodes compare by rank
        const distinct = new Set<string>();
        for (let n = 1; n < axis.size; n++) if (axis.levels[axis.depth[n] - 1] === level) distinct.add(label[n]);
        const texts = collator(locale);
        textRank = new Map([...distinct].sort(texts.compare).map((text, i) => [text, i]));
    }
    return (a, b) => {
        if (custom) return custom(value[a], value[b]) || 0;
        switch (level.type) {
            case 'date':
                return rank[a] - rank[b];
            case 'number':
                return compareNumbers(value[a], value[b]) || (textRank ? textRank.get(label[a])! - textRank.get(label[b])! : 0);
            case 'boolean':
                return (key[a] === 'true' ? 1 : 0) - (key[b] === 'true' ? 1 : 0);
            default:
                return textRank!.get(label[a])! - textRank!.get(label[b])!;
        }
    };
}

/**
 * Orders the children of every node of an axis, at every level, without recursion. Returns a new axis that shares the members of the given one.
 * @param axis - The axis.
 * @param sort - The order.
 * @group Method
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function sortPivotAxis(axis: PivotAxis, sort: PivotAxisSort = {}): PivotAxis {
    const childList = axis.childList.slice();
    const compareByLevel = axis.levels.map((level) => {
        const natural = naturalCompare(axis, level, sort.locale);
        const sign = sort.directions?.[level.key] === 'desc' ? -1 : 1;
        return (a: number, b: number) => {
            const blankA = axis.key[a] === PIVOT_EMPTY_KEY;
            const blankB = axis.key[b] === PIVOT_EMPTY_KEY;
            if (blankA || blankB) return blankA === blankB ? 0 : blankA ? 1 : -1;
            return sign * natural(a, b);
        };
    });
    const byValue = sort.byValue;
    const cache = byValue ? new Map<number, number | null>() : null;
    const valueOf = (node: number) => {
        let v = cache!.get(node);
        if (v === undefined) {
            v = byValue!.value(node);
            cache!.set(node, v);
        }
        return v;
    };
    for (let n = 0; n < axis.size; n++) {
        const start = axis.childStart[n];
        const end = axis.childStart[n + 1];
        if (end - start < 2) continue;
        const level = axis.depth[n];
        const compare = compareByLevel[level];
        const segment = Array.from(childList.subarray(start, end));
        if (byValue) {
            const sign = byValue.direction === 'desc' ? -1 : 1;
            segment.sort((a, b) => {
                const x = valueOf(a);
                const y = valueOf(b);
                if (x === null || y === null) return x === y ? compare(a, b) : x === null ? 1 : -1;
                return x === y ? compare(a, b) : sign * (x < y ? -1 : 1);
            });
        } else segment.sort(compare);
        childList.set(segment, start);
    }
    const sorted: PivotAxis = { ...axis, childList, posinset: new Int32Array(axis.size), setsize: new Int32Array(axis.size), enter: new Int32Array(axis.size), exit: new Int32Array(axis.size) };
    numberAxis(sorted);
    return sorted;
}

/**
 * The rows on the screen: the nodes in depth-first order without the children of the collapsed groups, then the grand total.
 * @group Interface
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export interface PivotVisibleRows {
    /** Node of each row. */
    rows: Int32Array;
    /** Number of rows. */
    count: number;
    /** Row of each node, -1 when hidden. */
    rowOf: Int32Array;
}

/**
 * The visible rows of an axis.
 * @param axis - The rows of the pivot, ordered.
 * @param collapsed - Nodes of the collapsed groups.
 * @param grandTotal - Whether the grand total row ends the list. It is the only row when there is no row field.
 * @group Method
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function pivotVisibleRows(axis: PivotAxis, collapsed: ReadonlySet<number>, grandTotal: boolean): PivotVisibleRows {
    const rows = new Int32Array(axis.size);
    const rowOf = new Int32Array(axis.size).fill(-1);
    let count = 0;
    const { childStart, childList } = axis;
    const stack: number[] = [];
    for (let k = childStart[1] - 1; k >= childStart[0]; k--) stack.push(childList[k]);
    while (stack.length) {
        const n = stack.pop()!;
        rowOf[n] = count;
        rows[count++] = n;
        if (collapsed.has(n)) continue;
        for (let k = childStart[n + 1] - 1; k >= childStart[n]; k--) stack.push(childList[k]);
    }
    if (grandTotal || !axis.levels.length) {
        rowOf[0] = count;
        rows[count++] = 0;
    }
    return { rows, count, rowOf };
}

/**
 * A column of the grid: a column node and a value.
 * @group Interface
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export interface PivotColumn {
    /** Column node, 0 for the grand total. */
    node: number;
    /** `leaf` for a member of the last level or a collapsed group, `total` for the subtotal of a group, `grand` for the grand total. */
    kind: 'leaf' | 'total' | 'grand';
    /** Index of the value. */
    valueIndex: number;
    /** Whether the column is a collapsed group. */
    collapsed: boolean;
}

/**
 * A cell of the column header.
 * @group Interface
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export interface PivotHeaderCell {
    /** Header row, from 0. */
    row: number;
    /** First column it covers. */
    column: number;
    /** Number of columns it covers. */
    span: number;
    /** Number of header rows it covers. */
    rowSpan: number;
    /** `group` for an expanded group above its members, `member` for a member of the last level or a collapsed group, `total` and `grand` for the totals, `value` for the names of the values. */
    kind: 'group' | 'member' | 'total' | 'grand' | 'value';
    /** Column node. */
    node: number;
    /** Index of the value of a `value` cell, or of the single value; -1 for a cell above several values. */
    valueIndex: number;
    /** Whether the cell sorts the rows: the lowest cell of a column. */
    sortable: boolean;
    /** Whether the group of the cell can be collapsed or expanded. */
    collapsible: boolean;
    /** Whether that group is expanded. */
    expanded: boolean;
}

/**
 * The columns and the column header of a pivot.
 * @group Interface
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export interface PivotColumnLayout {
    columns: PivotColumn[];
    /** Number of header rows. */
    headerRows: number;
    /** Cells of each header row, in the order of the columns. */
    header: PivotHeaderCell[][];
}

/**
 * The columns of the grid and its header: each member of the last level (or collapsed group) gives a column per value, each expanded group a
 * subtotal column after its members, and the grand total the last ones. Header cells span their members, totals span the rows below them.
 * @param axis - The columns of the pivot, ordered.
 * @param options - The collapsed groups, the number of values, and the totals to show.
 * @group Method
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function pivotColumnLayout(axis: PivotAxis, options: { collapsed?: ReadonlySet<number>; valueCount: number; subtotals?: boolean; grandTotal?: boolean }): PivotColumnLayout {
    const collapsed = options.collapsed ?? new Set<number>();
    const V = Math.max(1, options.valueCount);
    const L = axis.levels.length;
    const subtotals = options.subtotals !== false;
    const columns: PivotColumn[] = [];
    const { childStart, childList, depth } = axis;
    const pushColumns = (node: number, kind: PivotColumn['kind'], isCollapsed: boolean) => {
        for (let v = 0; v < V; v++) columns.push({ node, kind, valueIndex: v, collapsed: isCollapsed });
    };
    if (L > 0) {
        // depth-first: a group gives its members, then its subtotal; negative entries stand for the subtotal of a group
        const stack: number[] = [];
        for (let k = childStart[1] - 1; k >= childStart[0]; k--) stack.push(childList[k]);
        while (stack.length) {
            const entry = stack.pop()!;
            if (entry < 0) {
                pushColumns(-entry, 'total', false);
                continue;
            }
            const leaf = depth[entry] >= L || childStart[entry + 1] === childStart[entry];
            if (leaf || collapsed.has(entry)) {
                pushColumns(entry, 'leaf', !leaf);
                continue;
            }
            if (subtotals) stack.push(-entry);
            for (let k = childStart[entry + 1] - 1; k >= childStart[entry]; k--) stack.push(childList[k]);
        }
    }
    if (options.grandTotal !== false || L === 0 || !columns.length) pushColumns(0, 'grand', false);

    const levelRows = Math.max(L, 1);
    const headerRows = L === 0 ? 1 : L + (V > 1 ? 1 : 0);
    const header: PivotHeaderCell[][] = Array.from({ length: headerRows }, () => []);
    const ids: string[][] = Array.from({ length: headerRows }, () => []);
    const ancestors: number[] = [];
    const add = (row: number, id: string, column: number, make: () => Omit<PivotHeaderCell, 'row' | 'column' | 'span'>) => {
        const cells = header[row];
        const rowIds = ids[row];
        if (rowIds.length && rowIds[rowIds.length - 1] === id) {
            cells[cells.length - 1].span++;
            return;
        }
        rowIds.push(id);
        cells.push({ row, column, span: 1, ...make() });
    };
    columns.forEach((col, j) => {
        const n = col.node;
        if (L === 0) {
            add(0, V > 1 ? `v${j}` : 'G', j, () => ({ kind: V > 1 ? 'value' : 'grand', node: 0, valueIndex: V > 1 ? col.valueIndex : 0, rowSpan: 1, sortable: true, collapsible: false, expanded: false }));
            return;
        }
        const p = depth[n];
        ancestors.length = 0;
        for (let a = n; a > 0; a = axis.parent[a]) ancestors.unshift(a);
        const single = V > 1 ? -1 : 0;
        if (col.kind === 'grand') {
            add(0, 'G', j, () => ({ kind: 'grand', node: 0, valueIndex: single, rowSpan: levelRows, sortable: V === 1, collapsible: false, expanded: false }));
        } else {
            for (let r = 0; r < p - 1; r++) {
                const a = ancestors[r];
                add(r, `g${a}`, j, () => ({ kind: 'group', node: a, valueIndex: -1, rowSpan: 1, sortable: false, collapsible: true, expanded: true }));
            }
            const r = p - 1;
            if (col.kind === 'total') add(r, `s${n}`, j, () => ({ kind: 'total', node: n, valueIndex: single, rowSpan: levelRows - r, sortable: V === 1, collapsible: false, expanded: true }));
            else add(r, `m${n}`, j, () => ({ kind: 'member', node: n, valueIndex: single, rowSpan: levelRows - r, sortable: V === 1, collapsible: col.collapsed, expanded: false }));
        }
        if (V > 1) add(L, `v${j}`, j, () => ({ kind: 'value', node: n, valueIndex: col.valueIndex, rowSpan: 1, sortable: true, collapsible: false, expanded: false }));
    });
    return { columns, headerRows, header };
}

/**
 * The member keys of a node, from the first level.
 * @group Method
 */
export function pivotPath(axis: PivotAxis, node: number): string[] {
    const path: string[] = [];
    for (let n = node; n > 0; n = axis.parent[n]) path.unshift(axis.key[n]);
    return path;
}

/**
 * The labels of the members of a node, from the first level.
 * @group Method
 */
export function pivotPathLabels(axis: PivotAxis, node: number): string[] {
    const labels: string[] = [];
    for (let n = node; n > 0; n = axis.parent[n]) labels.unshift(axis.label[n]);
    return labels;
}

/**
 * The node of a path of member keys, -1 when it is not in the axis.
 * @group Method
 */
export function pivotNodeOf(axis: PivotAxis, path: readonly string[]): number {
    let node = 0;
    for (const key of path) {
        let found = -1;
        for (let k = axis.childStart[node]; k < axis.childStart[node + 1]; k++) {
            if (axis.key[axis.childList[k]] === key) {
                found = axis.childList[k];
                break;
            }
        }
        if (found < 0) return -1;
        node = found;
    }
    return node;
}

/**
 * The largest and the smallest value shown in the cells of the last level of rows and columns, by value index, for a heat map. It reads only the
 * cells that hold records, so its cost follows the records rather than rows × columns. `rowNodes` restricts it to some rows; null reads them all.
 * @group Method
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function pivotLeafRange(result: PivotResult, rowNodes: ArrayLike<number> | null, columns: readonly PivotColumn[], shown: (row: number, column: number, valueIndex: number) => number | null): Map<number, { min: number; max: number }> {
    const out = new Map<number, { min: number; max: number }>();
    const lastRow = result.rows.levels.length;
    const lastColumn = result.columns.levels.length;
    // the value indexes of each column node of the last level
    const valuesOf = new Map<number, number[]>();
    for (const column of columns) {
        if (lastColumn > 0 && (column.kind !== 'leaf' || column.collapsed)) continue;
        if (lastColumn === 0 && column.node !== 0) continue;
        let list = valuesOf.get(column.node);
        if (!list) valuesOf.set(column.node, (list = []));
        list.push(column.valueIndex);
    }
    let rowMask: Uint8Array | null = null;
    if (rowNodes) {
        rowMask = new Uint8Array(result.rows.size);
        for (let i = 0; i < rowNodes.length; i++) rowMask[rowNodes[i]] = 1;
    }
    const depth = result.rows.depth;
    result.forEachCell((r, c) => {
        if (depth[r] !== lastRow || (rowMask && !rowMask[r])) return;
        const list = valuesOf.get(c);
        if (!list) return;
        for (const valueIndex of list) {
            const v = shown(r, c, valueIndex);
            if (v === null || !Number.isFinite(v)) continue;
            const range = out.get(valueIndex);
            if (!range) out.set(valueIndex, { min: v, max: v });
            else {
                if (v < range.min) range.min = v;
                if (v > range.max) range.max = v;
            }
        }
    });
    return out;
}
