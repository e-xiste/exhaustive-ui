import type { PivotAggregate, PivotAxisField, PivotField, PivotFilter, PivotLayout, PivotShowAs, PivotValue } from '@exhaustive-ui/core/types/pivotgrid';
import { createKeyReader, defaultDayParts, escapePivotKey, isPivotDateGroup, PIVOT_EMPTY_KEY, pivotFilterMemberKey, type PivotDayParts, type PivotKeyReader, type PivotLevel, resolvePivotLevel } from './members';

/**
 * Options of {@link computePivot}.
 * @group Interface
 */
export interface PivotComputeOptions {
    /** Locale of the labels and of the order of the texts. */
    locale?: string;
    /** Reads the day of a date value, in the zone of the application: `Date` objects in local time and ISO dates as written by default. */
    dayParts?: (value: unknown) => PivotDayParts | null;
    /** First day of the weeks of the `week` grouping, 0 for Sunday; 1 (ISO 8601 weeks) by default. */
    firstDayOfWeek?: number;
    /** Label of a member of a level: used by the label filters and the order of the texts. `parent` is the level above in the same axis. */
    label?: (level: PivotLevel, value: unknown, key: string, parent: PivotLevel | undefined) => string;
}

/**
 * The members of the rows or of the columns, as a tree: node 0 is the grand total, the nodes of the first level are its children. Nodes are
 * numbered in the order they were met; `childStart`/`childList` list the children of each node in the order of the members.
 * @group Interface
 */
export interface PivotAxis {
    /** The levels, outermost first. */
    levels: PivotLevel[];
    /** Number of nodes, the grand total included. */
    size: number;
    /** Parent of each node, -1 for the grand total. */
    parent: Int32Array;
    /** Depth of each node: 0 for the grand total, 1 for the first level. */
    depth: Int32Array;
    /** Member key of each node. */
    key: string[];
    /** Member value of each node: the value of the field, or a `PivotDateMember`. */
    value: unknown[];
    /** Label of each node. */
    label: string[];
    /** Rank of each node in the natural order of a date level. */
    rank: Float64Array;
    /** Path key of each node, as `collapsed` stores it. */
    pathKey: string[];
    /** Node of a path key. */
    nodeOf: Map<string, number>;
    /** Children of node `n`: `childList[childStart[n]]` to `childList[childStart[n + 1] - 1]`, in the order of the members. */
    childStart: Int32Array;
    childList: Int32Array;
    /** Position of each node among its siblings, from 1. */
    posinset: Int32Array;
    /** Number of siblings of each node, itself included. */
    setsize: Int32Array;
    /** Start and end of each node in a depth-first numbering, to test whether a leaf is inside a group. */
    enter: Int32Array;
    exit: Int32Array;
}

type AggregateKind = 'sum' | 'avg' | 'count' | 'distinctCount' | 'min' | 'max' | 'custom';

/**
 * Result of {@link computePivot}: the trees of the rows and columns, and the aggregated value of every row group by every column group.
 * @group Interface
 */
export interface PivotResult<T = any> {
    rows: PivotAxis;
    columns: PivotAxis;
    /** The values of the layout. */
    values: PivotValue<T>[];
    /** Number of records left after the filters. */
    recordCount: number;
    /** Aggregated value of a row node, a column node and a value; `null` when the cell has no value. */
    value(row: number, column: number, valueIndex: number): number | null;
    /** Number of records of a row node by a column node. */
    count(row: number, column: number): number;
    /** The records of a row node by a column node, in the order of the data. */
    records(row: number, column: number): T[];
    /**
     * Calls `callback` for every row node and column node that hold records, totals included, in no particular order. Much faster than reading
     * every pair of nodes when most of them are empty.
     */
    forEachCell(callback: (row: number, column: number) => void): void;
}

/**
 * The accumulators of the cells, interleaved in one array so that a cell is one cache line: for each slot, the number of records, then for each
 * value its count, its sum and the Neumaier compensation of the sum (so that totals of many values do not drift), its minimum and its maximum.
 */
class Store {
    capacity = 0;
    data = new Float64Array(0);
    readonly stride: number;

    constructor(valueCount: number) {
        this.stride = 1 + 5 * valueCount;
    }

    ensure(size: number): void {
        if (size <= this.capacity) return;
        const capacity = Math.max(size, this.capacity * 2, 64);
        const data = new Float64Array(capacity * this.stride);
        data.set(this.data);
        this.data = data;
        this.capacity = capacity;
    }
}

/**
 * Largest number of doubles of a dense store (32 MB): beyond it the cells go in a hash table that only holds the cells with records. A dense store
 * holds every pair of nodes, so its size is rows × columns × (1 + 5 × values).
 */
const DENSE_DOUBLES = 4_194_304;

/** Slots of the cells of a sparse pivot: an open addressing table of (row, column) pairs on typed arrays. */
class SlotTable {
    private mask = 0;
    private rows = new Int32Array(0);
    private columns = new Int32Array(0);
    private slots = new Int32Array(0);
    size = 0;

    constructor() {
        this.resize(1 << 12);
    }

    private resize(capacity: number): void {
        const { rows, columns, slots } = this;
        this.rows = new Int32Array(capacity).fill(-1);
        this.columns = new Int32Array(capacity);
        this.slots = new Int32Array(capacity);
        this.mask = capacity - 1;
        for (let i = 0; i < rows.length; i++) if (rows[i] >= 0) this.place(rows[i], columns[i], slots[i]);
    }

    private place(r: number, c: number, slot: number): void {
        let h = (Math.imul(r, 0x9e3779b1) ^ Math.imul(c, 0x85ebca77)) & this.mask;
        while (this.rows[h] >= 0) h = (h + 1) & this.mask;
        this.rows[h] = r;
        this.columns[h] = c;
        this.slots[h] = slot;
    }

    /** Calls `callback` with each pair of nodes and its slot. */
    forEach(callback: (row: number, column: number, slot: number) => void): void {
        const { rows, columns, slots } = this;
        for (let i = 0; i < rows.length; i++) if (rows[i] >= 0) callback(rows[i], columns[i], slots[i]);
    }

    get(r: number, c: number): number {
        let h = (Math.imul(r, 0x9e3779b1) ^ Math.imul(c, 0x85ebca77)) & this.mask;
        for (;;) {
            const row = this.rows[h];
            if (row < 0) return -1;
            if (row === r && this.columns[h] === c) return this.slots[h];
            h = (h + 1) & this.mask;
        }
    }

    add(r: number, c: number): number {
        let h = (Math.imul(r, 0x9e3779b1) ^ Math.imul(c, 0x85ebca77)) & this.mask;
        for (;;) {
            const row = this.rows[h];
            if (row < 0) break;
            if (row === r && this.columns[h] === c) return this.slots[h];
            h = (h + 1) & this.mask;
        }
        const slot = this.size++;
        this.rows[h] = r;
        this.columns[h] = c;
        this.slots[h] = slot;
        if (this.size * 2 > this.mask) this.resize((this.mask + 1) * 2);
        return slot;
    }
}

/**
 * Whether a value counts as a value, for every aggregation: not `null` nor `undefined`, and when it is a number, a finite one (`NaN` and the
 * infinities are left out, so `count` and `sum` agree on the records they read).
 */
function present(value: unknown): boolean {
    return value !== null && value !== undefined && !(typeof value === 'number' && !Number.isFinite(value));
}

function kindOf(aggregate: PivotAggregate | undefined): AggregateKind {
    if (typeof aggregate === 'function') return 'custom';
    switch (aggregate) {
        case 'avg':
        case 'count':
        case 'distinctCount':
        case 'min':
        case 'max':
            return aggregate;
        default:
            return 'sum';
    }
}

function distinctKey(value: unknown): unknown {
    return value instanceof Date ? value.getTime() : value;
}

/**
 * Aggregates a list of values with an aggregation, with the rules of the pivot: `null`, `undefined`, `NaN` and the infinities are not values;
 * `sum`, `avg`, `min` and `max` read the finite numbers, `count` and `distinctCount` every value. A custom aggregation receives the values and
 * the records that hold them, in the same order: `records[i]` is the record of `values[i]`.
 * @param values - The values of the field.
 * @param records - The records of the values, one per value, for a custom aggregation.
 * @param aggregate - The aggregation.
 * @group Method
 */
export function aggregatePivotValues<T>(values: readonly unknown[], records: readonly T[], aggregate: PivotAggregate | undefined): number | null {
    const kind = kindOf(aggregate);
    if (kind === 'custom') {
        const kept: unknown[] = [];
        const keptRecords: T[] = [];
        for (let i = 0; i < values.length; i++) {
            if (!present(values[i])) continue;
            kept.push(values[i]);
            keptRecords.push(records[i]);
        }
        const result = (aggregate as (values: any[], records: T[]) => number | null | undefined)(kept, keptRecords);
        return typeof result === 'number' && !Number.isNaN(result) ? result : null;
    }
    if (kind === 'count') return values.reduce<number>((n, value) => n + (present(value) ? 1 : 0), 0);
    if (kind === 'distinctCount') return new Set(values.filter((value) => present(value)).map(distinctKey)).size;
    let n = 0;
    let sum = 0;
    let comp = 0;
    let min = Number.POSITIVE_INFINITY;
    let max = Number.NEGATIVE_INFINITY;
    for (const value of values) {
        if (typeof value !== 'number' || !Number.isFinite(value)) continue;
        n++;
        const t = sum + value;
        comp += Math.abs(sum) >= Math.abs(value) ? sum - t + value : value - t + sum;
        sum = t;
        if (value < min) min = value;
        if (value > max) max = value;
    }
    if (!n) return null;
    if (kind === 'min') return min;
    if (kind === 'max') return max;
    return kind === 'avg' ? (sum + comp) / n : sum + comp;
}

/** Mutable tree while the records are read. */
class AxisBuilder {
    parent: number[] = [-1];
    depth: number[] = [0];
    key: string[] = [''];
    children: (Map<string, number> | undefined)[] = [undefined];

    child(parent: number, key: string): number {
        let map = this.children[parent];
        if (!map) {
            map = new Map();
            this.children[parent] = map;
        }
        let node = map.get(key);
        if (node === undefined) {
            node = this.parent.length;
            map.set(key, node);
            this.parent.push(parent);
            this.depth.push(this.depth[parent] + 1);
            this.key.push(key);
            this.children.push(undefined);
        }
        return node;
    }
}

function englishLabel(level: PivotLevel, value: unknown, key: string): string {
    if (key === PIVOT_EMPTY_KEY) return '(blank)';
    if (level.type === 'boolean') return key === 'true' ? 'Yes' : 'No';
    if (level.type === 'date' && value && typeof value === 'object') return key;
    return String(value ?? key);
}

/** Builds the frozen axis from the builder: labels, ranks, path keys, children in the order met and a depth-first numbering. */
function freezeAxis(builder: AxisBuilder, levels: PivotLevel[], readers: PivotKeyReader[], label: NonNullable<PivotComputeOptions['label']>): PivotAxis {
    const size = builder.parent.length;
    const parent = Int32Array.from(builder.parent);
    const depth = Int32Array.from(builder.depth);
    const value: unknown[] = new Array(size);
    const labels: string[] = new Array(size);
    const rank = new Float64Array(size);
    const pathKey: string[] = new Array(size);
    const nodeOf = new Map<string, number>();
    value[0] = null;
    labels[0] = '';
    pathKey[0] = '';
    nodeOf.set('', 0);
    // parents are always created before their children, so one pass in node order sees each parent first
    for (let n = 1; n < size; n++) {
        const d = depth[n] - 1;
        const key = builder.key[n];
        const reader = readers[d];
        value[n] = reader.value(key);
        rank[n] = reader.rank(key);
        labels[n] = label(levels[d], value[n], key, d > 0 ? levels[d - 1] : undefined);
        const p = parent[n];
        pathKey[n] = p === 0 ? escapePivotKey(key) : `${pathKey[p]}/${escapePivotKey(key)}`;
        nodeOf.set(pathKey[n], n);
    }
    const childStart = new Int32Array(size + 1);
    for (let n = 1; n < size; n++) childStart[parent[n] + 1]++;
    for (let n = 0; n < size; n++) childStart[n + 1] += childStart[n];
    const fill = childStart.slice(0, size);
    const childList = new Int32Array(Math.max(0, size - 1));
    for (let n = 1; n < size; n++) childList[fill[parent[n]]++] = n;
    const axis: PivotAxis = {
        levels,
        size,
        parent,
        depth,
        key: builder.key,
        value,
        label: labels,
        rank,
        pathKey,
        nodeOf,
        childStart,
        childList,
        posinset: new Int32Array(size),
        setsize: new Int32Array(size),
        enter: new Int32Array(size),
        exit: new Int32Array(size)
    };
    numberAxis(axis);
    return axis;
}

/**
 * Positions among siblings and the depth-first numbering, after the children are ordered. No recursion.
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function numberAxis(axis: PivotAxis): void {
    const { childStart, childList, posinset, setsize, enter, exit } = axis;
    posinset[0] = 1;
    setsize[0] = 1;
    for (let n = 0; n < axis.size; n++) {
        const size = childStart[n + 1] - childStart[n];
        for (let k = childStart[n]; k < childStart[n + 1]; k++) {
            posinset[childList[k]] = k - childStart[n] + 1;
            setsize[childList[k]] = size;
        }
    }
    let clock = 0;
    const stack: number[] = [0];
    const next = new Int32Array(axis.size);
    enter[0] = clock++;
    while (stack.length) {
        const n = stack[stack.length - 1];
        const k = childStart[n] + next[n];
        if (k < childStart[n + 1]) {
            next[n]++;
            const child = childList[k];
            enter[child] = clock++;
            stack.push(child);
        } else {
            exit[n] = clock;
            stack.pop();
        }
    }
}

function matchesLabel(text: string, condition: NonNullable<PivotFilter['label']>, locale: string | undefined): boolean {
    const a = text.toLocaleLowerCase(locale);
    const b = String(condition.value ?? '').toLocaleLowerCase(locale);
    switch (condition.operator) {
        case 'contains':
            return a.includes(b);
        case 'notContains':
            return !a.includes(b);
        case 'startsWith':
            return a.startsWith(b);
        case 'endsWith':
            return a.endsWith(b);
        case 'equals':
            return a === b;
        case 'notEquals':
            return a !== b;
        default:
            return true;
    }
}

function matchesValue(total: number | null, condition: NonNullable<PivotFilter['value']>): boolean {
    if (total === null) return false;
    const { value, value2 } = condition;
    switch (condition.operator) {
        case 'greaterThan':
            return total > value;
        case 'greaterThanOrEqual':
            return total >= value;
        case 'lessThan':
            return total < value;
        case 'lessThanOrEqual':
            return total <= value;
        case 'equals':
            return total === value;
        case 'notEquals':
            return total !== value;
        case 'between':
            return total >= Math.min(value, value2 ?? value) && total <= Math.max(value, value2 ?? value);
        case 'notBetween':
            return total < Math.min(value, value2 ?? value) || total > Math.max(value, value2 ?? value);
        default:
            return true;
    }
}

/**
 * The records kept by the filters, as a mask. Every filter applies, the ones of fields that are not in the rows or columns included, in a fixed
 * order: the levels of the rows, outermost first, then those of the columns, then the other keys in alphabetical order. The member lists and
 * label conditions come first, then the conditions on the totals, each over the records the ones before it left.
 */
function applyFilters<T>(
    data: readonly T[],
    filters: Record<string, PivotFilter> | undefined,
    values: PivotValue<T>[],
    axes: readonly PivotLevel[][],
    fields: readonly PivotField[] | undefined,
    dayParts: (value: unknown) => PivotDayParts | null,
    firstDayOfWeek: number,
    label: NonNullable<PivotComputeOptions['label']>,
    locale: string | undefined
): Uint8Array {
    const keep = new Uint8Array(data.length).fill(1);
    if (!filters) return keep;
    const prepared: { filter: PivotFilter; level: PivotLevel; parent: PivotLevel | undefined; reader: PivotKeyReader; keys: string[] }[] = [];
    const seen = new Set<string>();
    const prepare = (level: PivotLevel, parent: PivotLevel | undefined) => {
        const filter = filters[level.key];
        if (!filter || seen.has(level.key)) return;
        seen.add(level.key);
        const reader = createKeyReader(level, dayParts, firstDayOfWeek);
        const keys = new Array<string>(data.length);
        for (let i = 0; i < data.length; i++) keys[i] = reader.read(data[i]);
        prepared.push({ filter, level, parent, reader, keys });
    };
    for (const levels of axes) levels.forEach((level, d) => prepare(level, d > 0 ? levels[d - 1] : undefined));
    for (const key of Object.keys(filters).sort()) {
        if (seen.has(key) || !filters[key]) continue;
        const colon = key.lastIndexOf(':');
        const group = colon > 0 ? key.slice(colon + 1) : undefined;
        const axisField: PivotAxisField = isPivotDateGroup(group) ? { field: key.slice(0, colon), dateGroup: group } : { field: key };
        const level = resolvePivotLevel(axisField, fields, data as any[]);
        // a key that names a date field without its grouping reads it by year, but stays under its own key
        prepare(level.key === key ? level : { ...level, key }, undefined);
    }
    if (!prepared.length) return keep;
    // member lists and label conditions first
    for (const { filter, level, parent, reader, keys } of prepared) {
        const include = filter.include ? new Set(filter.include.map(pivotFilterMemberKey)) : null;
        const exclude = filter.exclude?.length ? new Set(filter.exclude.map(pivotFilterMemberKey)) : null;
        const labelCache = filter.label ? new Map<string, boolean>() : null;
        for (let i = 0; i < data.length; i++) {
            if (!keep[i]) continue;
            const key = keys[i];
            if (include && !include.has(key)) keep[i] = 0;
            else if (exclude?.has(key)) keep[i] = 0;
            else if (labelCache) {
                let ok = labelCache.get(key);
                if (ok === undefined) {
                    // the label as the grid shows it, under the level above it
                    ok = matchesLabel(label(level, reader.value(key), key, parent), filter.label!, locale);
                    labelCache.set(key, ok);
                }
                if (!ok) keep[i] = 0;
            }
        }
    }
    // then the conditions on the totals of the members, over the records left
    for (const { filter, keys } of prepared) {
        if (!filter.value && !filter.top) continue;
        const conditionIndex = filter.value?.valueIndex ?? 0;
        const topIndex = filter.top?.valueIndex ?? 0;
        const totals = (index: number): Map<string, number | null> => {
            const spec = values[index];
            const groups = new Map<string, { values: unknown[]; records: T[] }>();
            for (let i = 0; i < data.length; i++) {
                if (!keep[i]) continue;
                let group = groups.get(keys[i]);
                if (!group) groups.set(keys[i], (group = { values: [], records: [] }));
                group.values.push(spec ? (data[i] as any)?.[spec.field] : 1);
                group.records.push(data[i]);
            }
            const out = new Map<string, number | null>();
            for (const [key, group] of groups) out.set(key, spec ? aggregatePivotValues(group.values, group.records, spec.aggregate) : group.records.length);
            return out;
        };
        const allowed = new Set<string>();
        let restricted = false;
        if (filter.value) {
            restricted = true;
            for (const [key, total] of totals(conditionIndex)) if (matchesValue(total, filter.value)) allowed.add(key);
        }
        if (filter.top && filter.top.count >= 0) {
            const bottom = filter.top.direction === 'bottom';
            const ranked = [...totals(topIndex)]
                .filter(([key]) => !restricted || allowed.has(key))
                .sort((a, b) => {
                    if (a[1] === null) return b[1] === null ? 0 : 1;
                    if (b[1] === null) return -1;
                    return bottom ? a[1] - b[1] : b[1] - a[1];
                });
            allowed.clear();
            for (const [key] of ranked.slice(0, Math.floor(filter.top.count))) allowed.add(key);
            restricted = true;
        }
        if (!restricted) continue;
        for (let i = 0; i < data.length; i++) if (keep[i] && !allowed.has(keys[i])) keep[i] = 0;
    }
    return keep;
}

/**
 * The fields of the rows and the columns as levels.
 * @experimental A building block of the grid, exported for custom views and workers: its shape may change in a minor release.
 */
export function resolvePivotLevels(axis: readonly (PivotAxisField | string)[] | undefined, fields: readonly PivotField[] | undefined, data: readonly any[]): PivotLevel[] {
    return (axis ?? []).filter((item) => !!item && (typeof item === 'string' || !!item.field)).map((item) => resolvePivotLevel(item, fields, data));
}

/**
 * Groups the records by the fields of the rows and of the columns and aggregates the values of every row group by every column group, totals
 * included. One pass over the records builds both trees, a second one over typed arrays adds each record to the cells of its row and column
 * groups. Pure: no Angular, no DOM.
 * @param data - The records.
 * @param fields - The fields, for their types, groupings and orders.
 * @param layout - The rows, columns, values and filters (the sort, the collapsed groups and `showAs` are not read here).
 * @param options - Locale, date reading and labels.
 * @group Method
 */
export function computePivot<T = any>(data: readonly T[] | null | undefined, fields: readonly PivotField[] | null | undefined, layout: Pick<PivotLayout, 'rows' | 'columns' | 'values' | 'filters'>, options: PivotComputeOptions = {}): PivotResult<T> {
    const records = data ?? [];
    const defs = fields ?? undefined;
    const dayParts = options.dayParts ?? defaultDayParts;
    const firstDayOfWeek = options.firstDayOfWeek ?? 1;
    const label = options.label ?? englishLabel;
    const rowLevels = resolvePivotLevels(layout.rows, defs, records);
    const columnLevels = resolvePivotLevels(layout.columns, defs, records);
    const values = (layout.values ?? []).filter((value) => !!value?.field) as PivotValue<T>[];
    const kinds = values.map((value) => kindOf(value.aggregate));
    const keep = applyFilters(records, layout.filters, values, [rowLevels, columnLevels], defs, dayParts, firstDayOfWeek, label, options.locale);

    const rowReaders = rowLevels.map((level) => createKeyReader(level, dayParts, firstDayOfWeek));
    const columnReaders = columnLevels.map((level) => createKeyReader(level, dayParts, firstDayOfWeek));
    const rowBuilder = new AxisBuilder();
    const columnBuilder = new AxisBuilder();
    const n = records.length;
    const rowLeaf = new Int32Array(n).fill(-1);
    const columnLeaf = new Int32Array(n).fill(-1);
    let recordCount = 0;
    for (let i = 0; i < n; i++) {
        if (!keep[i]) continue;
        const record = records[i];
        let node = 0;
        for (let d = 0; d < rowReaders.length; d++) node = rowBuilder.child(node, rowReaders[d].read(record));
        rowLeaf[i] = node;
        node = 0;
        for (let d = 0; d < columnReaders.length; d++) node = columnBuilder.child(node, columnReaders[d].read(record));
        columnLeaf[i] = node;
        recordCount++;
    }

    const rows = freezeAxis(rowBuilder, rowLevels, rowReaders, label);
    const columns = freezeAxis(columnBuilder, columnLevels, columnReaders, label);
    const R = rows.size;
    const C = columns.size;
    const store = new Store(values.length);
    const dense = R * C * store.stride <= DENSE_DOUBLES;
    const slots = dense ? null : new SlotTable();
    if (dense) store.ensure(R * C);
    const slotOf = (r: number, c: number): number => {
        if (r < 0 || c < 0 || r >= R || c >= C) return -1;
        if (dense) return store.data[(r * C + c) * store.stride] > 0 ? r * C + c : -1;
        return slots!.get(r, c);
    };

    const V = values.length;
    const stride = store.stride;
    const valueFields = values.map((value) => value.field);
    const counting = Uint8Array.from(kinds, (kind) => (kind === 'count' ? 1 : 0));
    const rowChain = new Int32Array(rowLevels.length + 1);
    const columnChain = new Int32Array(columnLevels.length + 1);
    const { parent: rowParent } = rows;
    const { parent: columnParent } = columns;
    const numbers = new Float64Array(V);
    const isNumber = new Uint8Array(V);
    const isPresent = new Uint8Array(V);
    let acc = store.data;
    for (let i = 0; i < n; i++) {
        let r = rowLeaf[i];
        if (r < 0) continue;
        let rc = 0;
        for (; r >= 0; r = rowParent[r]) rowChain[rc++] = r;
        let cc = 0;
        for (let c = columnLeaf[i]; c >= 0; c = columnParent[c]) columnChain[cc++] = c;
        const record = records[i] as any;
        for (let v = 0; v < V; v++) {
            const raw = record == null ? undefined : record[valueFields[v]];
            isPresent[v] = present(raw) ? 1 : 0;
            if (typeof raw === 'number' && Number.isFinite(raw)) {
                numbers[v] = raw;
                isNumber[v] = 1;
            } else isNumber[v] = 0;
        }
        for (let a = 0; a < rc; a++) {
            const rowNode = rowChain[a];
            for (let b = 0; b < cc; b++) {
                let slot: number;
                if (dense) slot = rowNode * C + columnChain[b];
                else {
                    slot = slots!.add(rowNode, columnChain[b]);
                    if (slot >= store.capacity) {
                        store.ensure(slot + 1);
                        acc = store.data;
                    }
                }
                const base = slot * stride;
                acc[base]++;
                for (let v = 0, o = base + 1; v < V; v++, o += 5) {
                    if (counting[v]) {
                        if (isPresent[v]) acc[o]++;
                        continue;
                    }
                    if (!isNumber[v]) continue;
                    const x = numbers[v];
                    const s = acc[o + 1];
                    const t = s + x;
                    acc[o + 2] += (s >= 0 ? s : -s) >= (x >= 0 ? x : -x) ? s - t + x : x - t + s;
                    acc[o + 1] = t;
                    if (acc[o]++ === 0) {
                        acc[o + 3] = x;
                        acc[o + 4] = x;
                    } else {
                        if (x < acc[o + 3]) acc[o + 3] = x;
                        if (x > acc[o + 4]) acc[o + 4] = x;
                    }
                }
            }
        }
    }

    // the records ordered by the depth-first number of their row leaf, so that the records of a row group are one range: a cell reads the range
    // of its row and keeps the records of its column group
    let byRow: Int32Array | null = null;
    let rowStart: Int32Array | null = null;
    const indexRecords = () => {
        const clocks = rows.size + 1;
        const start = new Int32Array(clocks + 1);
        for (let i = 0; i < n; i++) if (rowLeaf[i] >= 0) start[rows.enter[rowLeaf[i]] + 1]++;
        for (let k = 0; k < clocks; k++) start[k + 1] += start[k];
        const fill = start.slice(0, clocks);
        const order = new Int32Array(recordCount);
        for (let i = 0; i < n; i++) if (rowLeaf[i] >= 0) order[fill[rows.enter[rowLeaf[i]]]++] = i;
        byRow = order;
        rowStart = start;
    };
    /** Indexes of the records of a cell, in the order of the data. */
    const recordsOf = (row: number, column: number): number[] => {
        if (!byRow) indexRecords();
        const ce = columns.enter[column];
        const cx = columns.exit[column];
        const out: number[] = [];
        const all = column === 0;
        for (let k = rowStart![rows.enter[row]], end = rowStart![rows.exit[row]]; k < end; k++) {
            const i = byRow![k];
            if (all) out.push(i);
            else {
                const ec = columns.enter[columnLeaf[i]];
                if (ec >= ce && ec < cx) out.push(i);
            }
        }
        // a group holds its leaves in depth-first order: back to the order of the data
        return rows.depth[row] < rowLevels.length ? Array.from(Int32Array.from(out).sort()) : out;
    };

    const lazy = values.map(() => new Map<number, number | null>());
    const value = (row: number, column: number, valueIndex: number): number | null => {
        const slot = slotOf(row, column);
        if (slot < 0 || valueIndex < 0 || valueIndex >= values.length) return null;
        const kind = kinds[valueIndex];
        const o = slot * stride + 1 + 5 * valueIndex;
        const d = store.data;
        switch (kind) {
            case 'count':
                return d[o];
            case 'sum':
                return d[o] ? d[o + 1] + d[o + 2] : null;
            case 'avg':
                return d[o] ? (d[o + 1] + d[o + 2]) / d[o] : null;
            case 'min':
                return d[o] ? d[o + 3] : null;
            case 'max':
                return d[o] ? d[o + 4] : null;
            default: {
                const cache = lazy[valueIndex];
                if (cache.has(slot)) return cache.get(slot)!;
                const indexes = recordsOf(row, column);
                const field = valueFields[valueIndex];
                const cellRecords = indexes.map((i) => records[i]);
                const result = aggregatePivotValues(
                    cellRecords.map((record: any) => record?.[field]),
                    cellRecords,
                    values[valueIndex].aggregate
                );
                cache.set(slot, result);
                return result;
            }
        }
    };
    const count = (row: number, column: number): number => {
        const slot = slotOf(row, column);
        return slot < 0 ? 0 : store.data[slot * stride];
    };
    const recordsAt = (row: number, column: number): T[] => {
        if (slotOf(row, column) < 0) return [];
        return recordsOf(row, column).map((i) => records[i]);
    };
    const forEachCell = (callback: (row: number, column: number) => void): void => {
        if (slots) {
            slots.forEach((r, c) => callback(r, c));
            return;
        }
        const d = store.data;
        for (let r = 0, slot = 0; r < R; r++) for (let c = 0; c < C; c++, slot++) if (d[slot * stride] > 0) callback(r, c);
    };
    return { rows, columns, values, recordCount, value, count, records: recordsAt, forEachCell };
}

/**
 * The value shown in a cell: the aggregated value, or its share of the grand total, of the total of its column or of the total of its row.
 * @param result - The pivot.
 * @param row - Row node.
 * @param column - Column node.
 * @param valueIndex - Index of the value.
 * @param showAs - How the value is shown.
 * @group Method
 */
export function pivotShownValue(result: PivotResult, row: number, column: number, valueIndex: number, showAs: PivotShowAs | undefined): number | null {
    const value = result.value(row, column, valueIndex);
    if (value === null || !showAs || showAs === 'value') return value;
    const total = showAs === 'percentOfGrandTotal' ? result.value(0, 0, valueIndex) : showAs === 'percentOfColumnTotal' ? result.value(0, column, valueIndex) : result.value(row, 0, valueIndex);
    return total ? value / total : null;
}
