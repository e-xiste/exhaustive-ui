import type { SpreadsheetCellInput, SpreadsheetData, SpreadsheetDateParts, SpreadsheetEngineOptions, SpreadsheetFunction, SpreadsheetFunctionInfo, SpreadsheetRange } from '@exhaustive-ui/core/types/spreadsheet';
import { localDateParts, toSerialDate } from './dates';
import { BUILTIN_FUNCTIONS, BuiltinFunction, customFunction, FunctionContext, power } from './functions';
import { FormulaNode, parseFormula } from './parser';
import { parseCellRef, SPREADSHEET_MAX_COLUMNS, SPREADSHEET_MAX_ROWS } from './references';
import { deleteMapper, insertMapper, moveMapper, refRange, rewriteFormula } from './rewrite';
import { cleanNumber, compareValues, ErrorSignal, fail, SpreadsheetError, EngineValue, toNumber, toText, unquoteText } from './values';

/** A formula cell of the dependency graph. */
interface FormulaCell {
    row: number;
    col: number;
    text: string;
    node: FormulaNode | null;
    value: EngineValue;
    volatile: boolean;
    resultType?: SpreadsheetFunction['resultType'];
    singles: number[];
    ranges: RangeDependency[];
    // Tarjan bookkeeping
    pass: number;
    index: number;
    low: number;
    onStack: boolean;
}

interface RangeDependency extends SpreadsheetRange {
    cell: FormulaCell;
}

/** Ranges at most this wide are indexed by column; wider ones are checked one by one. */
const BUCKET_WIDTH = 32;

/** Rows of a tile of the range index: a range covering at most `MAX_TILES` tiles is indexed by tile, so short ranges of a busy column stay cheap. */
const TILE_ROWS = 128;
const TILES_PER_COLUMN = Math.ceil(SPREADSHEET_MAX_ROWS / TILE_ROWS);
const MAX_TILES = 256;

/** Keys of the buckets of the range index that hold a range: tiles (positive keys) or whole columns (negative keys); null for the wide list. */
function bucketKeys(range: SpreadsheetRange): number[] | null {
    const width = range.right - range.left + 1;
    const firstTile = Math.floor(range.top / TILE_ROWS);
    const lastTile = Math.floor(range.bottom / TILE_ROWS);
    const keys: number[] = [];
    if ((lastTile - firstTile + 1) * width <= MAX_TILES) {
        for (let col = range.left; col <= range.right; col++) {
            for (let tile = firstTile; tile <= lastTile; tile++) keys.push(col * TILES_PER_COLUMN + tile);
        }
        return keys;
    }
    if (width > BUCKET_WIDTH) return null;
    for (let col = range.left; col <= range.right; col++) keys.push(-(col + 1));
    return keys;
}

const keyOf = (row: number, col: number) => row * SPREADSHEET_MAX_COLUMNS + col;

/**
 * The formula engine of Spreadsheet, usable on its own: it holds the data of a sheet, evaluates its formulas with the rules of Excel, and recalculates
 * only the cells that depend on a change, in dependency order. Circular references are detected and marked `#CIRC!`. It has no dependency on Angular
 * or the DOM.
 *
 * ```ts
 * const engine = new SpreadsheetEngine({ data: [[1, 2, '=A1+B1']] });
 * engine.getValue('C1'); // 3
 * engine.setCell('A1', 10);
 * engine.getValue('C1'); // 12
 * ```
 * @group Components
 */
export class SpreadsheetEngine {
    private rows: SpreadsheetData = [];
    private width = 0;
    private formulas = new Map<number, FormulaCell>();
    private singles = new Map<number, Set<FormulaCell>>();
    private buckets = new Map<number, Set<RangeDependency>>();
    private wide = new Set<RangeDependency>();
    private volatileCells = new Set<FormulaCell>();
    private functions = new Map<string, BuiltinFunction>();
    private customs: Record<string, SpreadsheetFunction> = {};
    private descriptions = new Map<string, string>();
    private pass = 0;
    private copied: Set<number> | null = null;
    private readonly dateToParts: (date: Date) => SpreadsheetDateParts;
    private readonly nowParts: () => SpreadsheetDateParts;
    private readonly context: FunctionContext;
    private changeCount = 0;

    constructor(options: SpreadsheetEngineOptions = {}) {
        this.dateToParts = options.dateToParts ?? localDateParts;
        this.nowParts = options.now ?? (() => localDateParts(new Date()));
        this.context = {
            value: (node) => this.valueOf(node),
            range: (node) => (node.kind === 'ref' ? refRange(node.ref) : undefined),
            clip: (range) => this.clip(range),
            cell: (row, col) => this.valueAt(row, col),
            now: () => this.nowParts()
        };
        this.customs = options.functions ?? {};
        this.buildFunctions();
        this.load(options.data ?? []);
    }

    /** The data of the sheet. A new array is created at each change; unchanged rows are shared. */
    get data(): SpreadsheetData {
        return this.rows;
    }

    /** Number of rows that hold data. */
    get rowCount(): number {
        return this.rows.length;
    }

    /** Number of columns that hold data: the length of the longest row. */
    get columnCount(): number {
        return this.width;
    }

    /** Number of changes since the engine was created, incremented by every change of the data. */
    get version(): number {
        return this.changeCount;
    }

    /** Replaces the data and recalculates every formula. */
    load(data: SpreadsheetData): void {
        this.rows = Array.isArray(data) ? data : [];
        this.width = 0;
        this.formulas.clear();
        this.singles.clear();
        this.buckets.clear();
        this.wide.clear();
        this.volatileCells.clear();
        const created: FormulaCell[] = [];
        for (let row = 0; row < this.rows.length; row++) {
            const cells = this.rows[row];
            if (!Array.isArray(cells)) continue;
            if (cells.length > this.width) this.width = cells.length;
            for (let col = 0; col < cells.length; col++) {
                const raw = cells[col];
                if (typeof raw === 'string' && raw.charCodeAt(0) === 61 && raw.length > 0) {
                    created.push(this.addFormula(row, col, raw));
                }
            }
        }
        this.recalculate(created);
        this.changeCount++;
    }

    /** Replaces the custom functions and recalculates every formula. */
    setFunctions(functions: Record<string, SpreadsheetFunction> | undefined): void {
        this.customs = functions ?? {};
        this.buildFunctions();
        this.load(this.rows);
    }

    /** Whether a function of this name exists, built-in or custom. */
    hasFunction(name: string): boolean {
        return this.functions.has(name.toUpperCase());
    }

    /** The functions of the engine, sorted by name. */
    getFunctions(): SpreadsheetFunctionInfo[] {
        return [...this.functions.entries()].map(([name, fn]) => ({ name, category: fn.category, params: fn.params, description: this.descriptions.get(name) })).sort((a, b) => a.name.localeCompare(b.name));
    }

    /**
     * The raw value of a cell: what was typed or given, such as `=SUM(A1:A3)`.
     * @param ref - A reference such as `B2`, or the zero-based row with `col`.
     */
    getCell(ref: string): SpreadsheetCellInput;
    getCell(row: number, col: number): SpreadsheetCellInput;
    getCell(refOrRow: string | number, col?: number): SpreadsheetCellInput {
        const { row, col: column } = this.address(refOrRow, col);
        return this.rawAt(row, column);
    }

    /**
     * The computed value of a cell. Dates are serial numbers, errors are `SpreadsheetError` values.
     * @param ref - A reference such as `B2`, or the zero-based row with `col`.
     */
    getValue(ref: string): EngineValue;
    getValue(row: number, col: number): EngineValue;
    getValue(refOrRow: string | number, col?: number): EngineValue {
        const { row, col: column } = this.address(refOrRow, col);
        return this.valueAt(row, column);
    }

    /**
     * Changes a cell and recalculates the formulas that depend on it.
     * @param ref - A reference such as `B2`, or the zero-based row with `col`.
     */
    setCell(ref: string, value: SpreadsheetCellInput): void;
    setCell(row: number, col: number, value: SpreadsheetCellInput): void;
    setCell(refOrRow: string | number, colOrValue: number | SpreadsheetCellInput, value?: SpreadsheetCellInput): void {
        if (typeof refOrRow === 'string') {
            const { row, col } = this.address(refOrRow);
            this.setCells([{ row, col, value: colOrValue as SpreadsheetCellInput }]);
        } else {
            this.setCells([{ row: refOrRow, col: colOrValue as number, value: value ?? null }]);
        }
    }

    /** Changes several cells at once, with a single recalculation. */
    setCells(changes: ReadonlyArray<{ row: number; col: number; value: SpreadsheetCellInput }>): void {
        if (!changes.length) return;
        this.beginWrite();
        const roots = new Set<FormulaCell>();
        for (const { row, col, value } of changes) {
            if (row < 0 || col < 0 || row >= SPREADSHEET_MAX_ROWS || col >= SPREADSHEET_MAX_COLUMNS) continue;
            const normalized = value === undefined || value === '' ? null : value;
            const key = keyOf(row, col);
            const previous = this.formulas.get(key);
            if (previous) {
                this.removeFormula(previous);
                roots.delete(previous);
            }
            this.writeRaw(row, col, normalized);
            if (typeof normalized === 'string' && normalized.charCodeAt(0) === 61) {
                roots.add(this.addFormula(row, col, normalized));
            }
            this.collectDependents(row, col, roots);
        }
        this.copied = null;
        this.recalculate(roots);
        this.changeCount++;
    }

    /** Recalculates every formula, for example after the clock changed for `TODAY()`. */
    recalculateAll(): void {
        this.recalculate(this.formulas.values());
        this.changeCount++;
    }

    /** Whether the cell holds a formula. */
    isFormula(row: number, col: number): boolean {
        return this.formulas.has(keyOf(row, col));
    }

    /** Whether the formula of a cell can not be read. */
    hasSyntaxError(row: number, col: number): boolean {
        const cell = this.formulas.get(keyOf(row, col));
        return !!cell && !cell.node;
    }

    /** The display type a formula gives its result when the cell has no format, such as `date` for `=TODAY()`. */
    getResultType(row: number, col: number): SpreadsheetFunction['resultType'] | undefined {
        return this.formulas.get(keyOf(row, col))?.resultType;
    }

    /** Inserts empty rows before `at`, moving the cells below down and rewriting the references of every formula. */
    insertRows(at: number, count = 1): void {
        if (count <= 0) return;
        const mapper = insertMapper('row', at, count);
        const rows = this.rewriteAll(mapper);
        const inserted = Array.from({ length: count }, () => [] as SpreadsheetCellInput[]);
        this.load(at >= rows.length ? rows : [...rows.slice(0, at), ...inserted, ...rows.slice(at)]);
    }

    /** Deletes rows from `at`. References to the deleted cells become `#REF!`. */
    deleteRows(at: number, count = 1): void {
        if (count <= 0) return;
        const rows = this.rewriteAll(deleteMapper('row', at, count));
        this.load([...rows.slice(0, at), ...rows.slice(at + count)]);
    }

    /** Inserts empty columns before `at`, moving the cells on their right and rewriting the references of every formula. */
    insertColumns(at: number, count = 1): void {
        if (count <= 0) return;
        const rows = this.rewriteAll(insertMapper('col', at, count));
        const empty = new Array<SpreadsheetCellInput>(count).fill(null);
        this.load(rows.map((cells) => (Array.isArray(cells) && cells.length > at ? [...cells.slice(0, at), ...empty, ...cells.slice(at)] : cells)));
    }

    /** Deletes columns from `at`. References to the deleted cells become `#REF!`. */
    deleteColumns(at: number, count = 1): void {
        if (count <= 0) return;
        const rows = this.rewriteAll(deleteMapper('col', at, count));
        this.load(rows.map((cells) => (Array.isArray(cells) && cells.length > at ? [...cells.slice(0, at), ...cells.slice(at + count)] : cells)));
    }

    /**
     * Moves the cells of a range so that its top left corner is at `row` and `col`, as cutting and pasting does: the formulas that refer to the moved
     * cells follow them, and references to the overwritten cells become `#REF!`.
     */
    moveRange(source: SpreadsheetRange, row: number, col: number): void {
        const rows = source.bottom - source.top;
        const cols = source.right - source.left;
        const dRow = row - source.top;
        const dCol = col - source.left;
        if (!dRow && !dCol) return;
        if (row < 0 || col < 0 || row + rows >= SPREADSHEET_MAX_ROWS || col + cols >= SPREADSHEET_MAX_COLUMNS) return;
        const mapper = moveMapper(source, dRow, dCol);
        const rewritten = this.rewriteAll(mapper);
        const moved: SpreadsheetCellInput[][] = [];
        for (let r = source.top; r <= source.bottom; r++) {
            const line: SpreadsheetCellInput[] = [];
            for (let c = source.left; c <= source.right; c++) line.push(rewritten[r]?.[c] ?? null);
            moved.push(line);
        }
        const result = rewritten.slice();
        const copiedRows = new Set<number>();
        const write = (r: number, c: number, value: SpreadsheetCellInput) => {
            while (result.length <= r) result.push([]);
            if (!copiedRows.has(r)) {
                result[r] = Array.isArray(result[r]) ? result[r].slice() : [];
                copiedRows.add(r);
            }
            const cells = result[r];
            while (cells.length < c) cells.push(null);
            cells[c] = value;
        };
        for (let r = source.top; r <= source.bottom; r++) {
            for (let c = source.left; c <= source.right; c++) {
                if (result[r] && c < result[r].length) write(r, c, null);
            }
        }
        moved.forEach((line, i) => line.forEach((value, j) => write(row + i, col + j, value)));
        this.load(result);
    }

    /** Rewrites the references of every formula with a mapper; returns the new data without loading it. */
    private rewriteAll(mapper: (ref: any) => any): SpreadsheetData {
        const result = this.rows.slice();
        const copiedRows = new Set<number>();
        for (const cell of this.formulas.values()) {
            const text = rewriteFormula(cell.text, mapper);
            if (text === cell.text) continue;
            if (!copiedRows.has(cell.row)) {
                result[cell.row] = result[cell.row].slice();
                copiedRows.add(cell.row);
            }
            result[cell.row][cell.col] = text;
        }
        return result;
    }

    /******************** Storage ********************/

    private address(refOrRow: string | number, col?: number): { row: number; col: number } {
        if (typeof refOrRow === 'number') return { row: refOrRow, col: col ?? 0 };
        const address = parseCellRef(refOrRow);
        if (!address) throw new Error(`Invalid cell reference: ${refOrRow}`);
        return address;
    }

    private rawAt(row: number, col: number): SpreadsheetCellInput {
        const value = this.rows[row]?.[col];
        return value === undefined ? null : value;
    }

    private beginWrite(): void {
        this.rows = this.rows.slice();
        this.copied = new Set<number>();
    }

    private writeRaw(row: number, col: number, value: SpreadsheetCellInput): void {
        while (this.rows.length <= row) this.rows.push([]);
        if (!this.copied!.has(row)) {
            this.rows[row] = Array.isArray(this.rows[row]) ? this.rows[row].slice() : [];
            this.copied!.add(row);
        }
        const cells = this.rows[row];
        if (value === null && col >= cells.length) return;
        while (cells.length < col) cells.push(null);
        cells[col] = value;
        if (cells.length > this.width) this.width = cells.length;
    }

    /** The value of a cell: the cached result of a formula, or the raw value converted. */
    private valueAt(row: number, col: number): EngineValue {
        const formula = this.formulas.get(keyOf(row, col));
        if (formula) return formula.value;
        const raw = this.rows[row]?.[col];
        if (raw === undefined || raw === null || raw === '') return null;
        switch (typeof raw) {
            case 'number':
                return Number.isFinite(raw) ? raw : SpreadsheetError.NUM;
            case 'string':
                return unquoteText(raw);
            case 'boolean':
                return raw;
        }
        if (raw instanceof Date) {
            return Number.isNaN(raw.getTime()) ? SpreadsheetError.VALUE : toSerialDate(this.dateToParts(raw));
        }
        return SpreadsheetError.VALUE;
    }

    private clip(range: SpreadsheetRange): SpreadsheetRange | undefined {
        const bottom = Math.min(range.bottom, this.rows.length - 1);
        const right = Math.min(range.right, this.width - 1);
        if (bottom < range.top || right < range.left) return undefined;
        return { top: range.top, left: range.left, bottom, right };
    }

    /******************** Dependency graph ********************/

    private buildFunctions(): void {
        this.functions.clear();
        this.descriptions.clear();
        for (const [name, fn] of Object.entries(BUILTIN_FUNCTIONS)) this.functions.set(name, fn);
        for (const [name, fn] of Object.entries(this.customs)) {
            if (fn && typeof fn.evaluate === 'function') {
                this.functions.set(
                    name.toUpperCase(),
                    customFunction(fn, (date) => toSerialDate(this.dateToParts(date)))
                );
                if (fn.description) this.descriptions.set(name.toUpperCase(), fn.description);
            }
        }
    }

    private addFormula(row: number, col: number, text: string): FormulaCell {
        let node: FormulaNode | null = null;
        try {
            node = parseFormula(text.slice(1));
        } catch {
            node = null;
        }
        const cell: FormulaCell = { row, col, text, node, value: null, volatile: false, singles: [], ranges: [], pass: 0, index: 0, low: 0, onStack: false };
        if (node) this.collectReferences(node, cell);
        this.formulas.set(keyOf(row, col), cell);
        if (cell.volatile) this.volatileCells.add(cell);
        return cell;
    }

    private removeFormula(cell: FormulaCell): void {
        this.formulas.delete(keyOf(cell.row, cell.col));
        this.volatileCells.delete(cell);
        for (const key of cell.singles) {
            const set = this.singles.get(key);
            set?.delete(cell);
            if (set && !set.size) this.singles.delete(key);
        }
        for (const dependency of cell.ranges) {
            const keys = bucketKeys(dependency);
            if (keys) {
                for (const key of keys) {
                    const set = this.buckets.get(key);
                    set?.delete(dependency);
                    if (set && !set.size) this.buckets.delete(key);
                }
            } else {
                this.wide.delete(dependency);
            }
        }
    }

    private collectReferences(root: FormulaNode, cell: FormulaCell): void {
        const stack: FormulaNode[] = [root];
        let first = true;
        while (stack.length) {
            const node = stack.pop()!;
            switch (node.kind) {
                case 'ref': {
                    const range = refRange(node.ref);
                    if (range.top === range.bottom && range.left === range.right) {
                        const key = keyOf(range.top, range.left);
                        cell.singles.push(key);
                        let set = this.singles.get(key);
                        if (!set) this.singles.set(key, (set = new Set()));
                        set.add(cell);
                    } else {
                        const dependency: RangeDependency = { ...range, cell };
                        cell.ranges.push(dependency);
                        const keys = bucketKeys(range);
                        if (keys) {
                            for (const key of keys) {
                                let set = this.buckets.get(key);
                                if (!set) this.buckets.set(key, (set = new Set()));
                                set.add(dependency);
                            }
                        } else {
                            this.wide.add(dependency);
                        }
                    }
                    break;
                }
                case 'unary':
                case 'percent':
                    stack.push(node.operand);
                    break;
                case 'binary':
                    stack.push(node.left, node.right);
                    break;
                case 'call': {
                    const fn = this.functions.get(node.name);
                    if (fn?.volatile) cell.volatile = true;
                    if (first && fn?.resultType) cell.resultType = fn.resultType;
                    stack.push(...node.args);
                    break;
                }
            }
            first = false;
        }
    }

    /** Adds the formula cells that read the cell to the set. */
    private collectDependents(row: number, col: number, into: Set<FormulaCell>): void {
        const singles = this.singles.get(keyOf(row, col));
        if (singles) for (const cell of singles) into.add(cell);
        for (const key of [col * TILES_PER_COLUMN + Math.floor(row / TILE_ROWS), -(col + 1)]) {
            const bucket = this.buckets.get(key);
            if (!bucket) continue;
            for (const dependency of bucket) {
                if (row >= dependency.top && row <= dependency.bottom) into.add(dependency.cell);
            }
        }
        for (const dependency of this.wide) {
            if (row >= dependency.top && row <= dependency.bottom && col >= dependency.left && col <= dependency.right) into.add(dependency.cell);
        }
    }

    private dependentsOf(cell: FormulaCell): FormulaCell[] {
        const set = new Set<FormulaCell>();
        this.collectDependents(cell.row, cell.col, set);
        return [...set];
    }

    /**
     * Recalculates the cells reachable from the roots, and the volatile ones. The strongly connected components of the dependency graph are found with
     * an iterative Tarjan walk, so long chains never overflow the call stack; a component of several cells, or a cell that reads itself, is a cycle.
     */
    private recalculate(roots: Iterable<FormulaCell>): void {
        const pass = ++this.pass;
        let index = 0;
        const components: FormulaCell[][] = [];
        const selfLoops = new Set<FormulaCell>();
        const stack: FormulaCell[] = [];
        type Frame = { cell: FormulaCell; successors: FormulaCell[]; next: number };
        const visit = (start: FormulaCell) => {
            const frames: Frame[] = [];
            const open = (cell: FormulaCell) => {
                cell.pass = pass;
                cell.index = cell.low = index++;
                cell.onStack = true;
                stack.push(cell);
                frames.push({ cell, successors: this.dependentsOf(cell), next: 0 });
            };
            open(start);
            while (frames.length) {
                const frame = frames[frames.length - 1];
                if (frame.next < frame.successors.length) {
                    const successor = frame.successors[frame.next++];
                    if (successor === frame.cell) selfLoops.add(successor);
                    if (successor.pass !== pass) {
                        open(successor);
                    } else if (successor.onStack) {
                        frame.cell.low = Math.min(frame.cell.low, successor.index);
                    }
                    continue;
                }
                frames.pop();
                const cell = frame.cell;
                if (frames.length) {
                    const parent = frames[frames.length - 1].cell;
                    parent.low = Math.min(parent.low, cell.low);
                }
                if (cell.low === cell.index) {
                    const component: FormulaCell[] = [];
                    let member: FormulaCell;
                    do {
                        member = stack.pop()!;
                        member.onStack = false;
                        component.push(member);
                    } while (member !== cell);
                    components.push(component);
                }
            }
        };
        for (const root of roots) {
            if (root.pass !== pass && this.formulas.get(keyOf(root.row, root.col)) === root) visit(root);
        }
        for (const cell of this.volatileCells) {
            if (cell.pass !== pass) visit(cell);
        }
        // Tarjan emits the components after the ones they lead to: evaluate in reverse order
        for (let i = components.length - 1; i >= 0; i--) {
            const component = components[i];
            if (component.length > 1 || selfLoops.has(component[0])) {
                for (const cell of component) cell.value = SpreadsheetError.CIRC;
            } else {
                this.evaluateCell(component[0]);
            }
        }
    }

    /******************** Evaluation ********************/

    private evaluateCell(cell: FormulaCell): void {
        if (!cell.node) {
            cell.value = SpreadsheetError.ERROR;
            return;
        }
        let value: EngineValue;
        try {
            value = this.evaluate(cell.node);
        } catch (error) {
            value = error instanceof ErrorSignal ? error.error : SpreadsheetError.VALUE;
        }
        cell.value = value === null ? 0 : value;
    }

    /** The value of a node, errors returned as values. */
    private valueOf(node: FormulaNode): EngineValue {
        try {
            return this.evaluate(node);
        } catch (error) {
            if (error instanceof ErrorSignal) return error.error;
            throw error;
        }
    }

    /** Evaluates a node to a single value; errors of the operations are thrown, errors read from cells are returned. */
    private evaluate(node: FormulaNode): EngineValue {
        switch (node.kind) {
            case 'number':
            case 'string':
            case 'boolean':
            case 'error':
                return node.value;
            case 'missing':
                return null;
            case 'name':
                return SpreadsheetError.NAME;
            case 'ref': {
                const range = refRange(node.ref);
                if (range.top === range.bottom && range.left === range.right) return this.valueAt(range.top, range.left);
                return SpreadsheetError.VALUE;
            }
            case 'unary': {
                const value = toNumber(this.evaluate(node.operand));
                return node.op === '-' ? -value : value;
            }
            case 'percent':
                return cleanNumber(toNumber(this.evaluate(node.operand)) / 100);
            case 'binary':
                return this.binary(node.op, this.evaluate(node.left), this.evaluate(node.right));
            case 'call': {
                const fn = this.functions.get(node.name);
                if (!fn) return SpreadsheetError.NAME;
                if (node.args.length < fn.min || node.args.length > fn.max) return SpreadsheetError.VALUE;
                return fn.evaluate(node.args, this.context);
            }
        }
    }

    private binary(op: string, left: EngineValue, right: EngineValue): EngineValue {
        switch (op) {
            case '+':
                return check(toNumber(left) + toNumber(right));
            case '-':
                return check(toNumber(left) - toNumber(right));
            case '*':
                return check(toNumber(left) * toNumber(right));
            case '/': {
                const dividend = toNumber(left);
                const divisor = toNumber(right);
                if (divisor === 0) fail(SpreadsheetError.DIV0);
                return check(dividend / divisor);
            }
            case '^':
                return power(toNumber(left), toNumber(right));
            case '&':
                return toText(left) + toText(right);
        }
        const cmp = compareValues(left, right);
        switch (op) {
            case '=':
                return cmp === 0;
            case '<>':
                return cmp !== 0;
            case '<':
                return cmp < 0;
            case '>':
                return cmp > 0;
            case '<=':
                return cmp <= 0;
            default:
                return cmp >= 0;
        }
    }
}

function check(value: number): number {
    if (!Number.isFinite(value)) fail(SpreadsheetError.NUM);
    return cleanNumber(value);
}
