import type { DiffHunk, DiffInlineMode, DiffLine, DiffOptions, DiffResult, DiffRun, DiffSegment } from '@exhaustive-ui/core/types/diffviewer';

/**
 * Default maximum number of edits the Myers algorithm looks for before it falls back to anchoring the unique common lines.
 * @group Constants
 */
export const DIFF_DEFAULT_MAX_EDIT_LENGTH = 1000;

const EQUAL = 0;
const DELETE = 1;
const INSERT = 2;

type Op = typeof EQUAL | typeof DELETE | typeof INSERT;

interface Run {
    op: Op;
    count: number;
}

function pushRun(runs: Run[], op: Op, count: number) {
    if (count <= 0) {
        return;
    }
    const last = runs[runs.length - 1];
    if (last && last.op === op) {
        last.count += count;
    } else {
        runs.push({ op, count });
    }
}

/**
 * Furthest x reachable on diagonal k at step d, from the furthest points of step d - 1 read through `get`, or -1 when no move stays in the grid.
 * Returns the x and whether the move was down (an insertion) through the out parameter.
 */
function furthest(get: (k: number) => number, k: number, d: number, n: number, m: number, out: { down: boolean }): number {
    let best = -1;
    if (d === 0) {
        out.down = true;
        return 0;
    }
    if (k + 1 <= d - 1) {
        const x = get(k + 1);
        if (x >= 0 && x - k <= m) {
            best = x;
            out.down = true;
        }
    }
    if (k - 1 >= -(d - 1)) {
        const prev = get(k - 1);
        if (prev >= 0 && prev + 1 <= n && prev + 1 > best) {
            best = prev + 1;
            out.down = false;
        }
    }
    return best;
}

/**
 * Myers O(ND) diff of a[as, ae) and b[bs, be), with at most maxD edits. Returns null when more edits are needed.
 */
function myers(a: ArrayLike<number>, as: number, ae: number, b: ArrayLike<number>, bs: number, be: number, maxD: number): Run[] | null {
    const n = ae - as;
    const m = be - bs;
    const max = Math.min(n + m, maxD);
    const off = max + 1;
    const v = new Int32Array(2 * max + 3).fill(-1);
    const trace: Int32Array[] = [];
    const out = { down: false };
    const getV = (k: number) => v[off + k];
    for (let d = 0; d <= max; d++) {
        trace.push(v.slice(off - d - 1, off + d + 2));
        for (let k = -d; k <= d; k += 2) {
            let x = furthest(getV, k, d, n, m, out);
            if (x < 0) {
                v[off + k] = -1;
                continue;
            }
            let y = x - k;
            while (x < n && y < m && a[as + x] === b[bs + y]) {
                x++;
                y++;
            }
            v[off + k] = x;
            if (x === n && y === m) {
                return backtrack(trace, n, m);
            }
        }
    }
    return null;
}

function backtrack(trace: Int32Array[], n: number, m: number): Run[] {
    const reversed: Run[] = [];
    const out = { down: false };
    let x = n;
    let y = m;
    for (let d = trace.length - 1; d >= 0; d--) {
        const slice = trace[d];
        const k = x - y;
        const get = (kk: number) => slice[kk + d + 1];
        const start = furthest(get, k, d, n, m, out);
        // the point right after the move of step d, before the snake
        const afterX = start;
        const snake = x - afterX;
        if (snake > 0) {
            reversed.push({ op: EQUAL, count: snake });
        }
        if (d === 0) {
            break;
        }
        if (out.down) {
            reversed.push({ op: INSERT, count: 1 });
            x = afterX;
            y = afterX - k - 1;
        } else {
            reversed.push({ op: DELETE, count: 1 });
            x = afterX - 1;
            y = afterX - k;
        }
    }
    const runs: Run[] = [];
    for (let i = reversed.length - 1; i >= 0; i--) {
        pushRun(runs, reversed[i].op, reversed[i].count);
    }
    return runs;
}

/**
 * Anchors the lines that appear once in each range, in the order of their longest increasing subsequence, and diffs the ranges between them.
 */
function anchored(a: ArrayLike<number>, as: number, ae: number, b: ArrayLike<number>, bs: number, be: number, maxD: number, runs: Run[]) {
    const countA = new Map<number, number>();
    const posA = new Map<number, number>();
    for (let i = as; i < ae; i++) {
        countA.set(a[i], (countA.get(a[i]) ?? 0) + 1);
        posA.set(a[i], i);
    }
    const countB = new Map<number, number>();
    const posB = new Map<number, number>();
    for (let j = bs; j < be; j++) {
        countB.set(b[j], (countB.get(b[j]) ?? 0) + 1);
        posB.set(b[j], j);
    }
    const pairs: [number, number][] = [];
    for (let i = as; i < ae; i++) {
        if (countA.get(a[i]) === 1 && countB.get(a[i]) === 1) {
            pairs.push([i, posB.get(a[i])!]);
        }
    }
    const anchors = longestIncreasing(pairs);
    if (!anchors.length) {
        pushRun(runs, DELETE, ae - as);
        pushRun(runs, INSERT, be - bs);
        return;
    }
    let pa = as;
    let pb = bs;
    for (const [ia, ib] of anchors) {
        diffRange(a, pa, ia, b, pb, ib, maxD, runs);
        pushRun(runs, EQUAL, 1);
        pa = ia + 1;
        pb = ib + 1;
    }
    diffRange(a, pa, ae, b, pb, be, maxD, runs);
}

/**
 * Longest subsequence of the pairs, already sorted by their first value, whose second values increase (patience sorting).
 */
function longestIncreasing(pairs: [number, number][]): [number, number][] {
    const tails: number[] = [];
    const previous = new Int32Array(pairs.length);
    for (let i = 0; i < pairs.length; i++) {
        const value = pairs[i][1];
        let lo = 0;
        let hi = tails.length;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (pairs[tails[mid]][1] < value) {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }
        previous[i] = lo > 0 ? tails[lo - 1] : -1;
        tails[lo] = i;
    }
    const result: [number, number][] = [];
    let index = tails.length ? tails[tails.length - 1] : -1;
    while (index >= 0) {
        result.push(pairs[index]);
        index = previous[index];
    }
    return result.reverse();
}

function diffRange(a: ArrayLike<number>, as: number, ae: number, b: ArrayLike<number>, bs: number, be: number, maxD: number, runs: Run[]) {
    let prefix = 0;
    while (as + prefix < ae && bs + prefix < be && a[as + prefix] === b[bs + prefix]) {
        prefix++;
    }
    let suffix = 0;
    while (ae - suffix > as + prefix && be - suffix > bs + prefix && a[ae - 1 - suffix] === b[be - 1 - suffix]) {
        suffix++;
    }
    pushRun(runs, EQUAL, prefix);
    const s1 = as + prefix;
    const e1 = ae - suffix;
    const s2 = bs + prefix;
    const e2 = be - suffix;
    if (s1 === e1) {
        pushRun(runs, INSERT, e2 - s2);
    } else if (s2 === e2) {
        pushRun(runs, DELETE, e1 - s1);
    } else {
        const result = myers(a, s1, e1, b, s2, e2, maxD);
        if (result) {
            for (const run of result) {
                pushRun(runs, run.op, run.count);
            }
        } else {
            anchored(a, s1, e1, b, s2, e2, maxD, runs);
        }
    }
    pushRun(runs, EQUAL, suffix);
}

function toIds<T>(a: readonly T[], b: readonly T[], key: (item: T) => unknown): [Int32Array, Int32Array] {
    const ids = new Map<unknown, number>();
    const map = (items: readonly T[]) => {
        const result = new Int32Array(items.length);
        for (let i = 0; i < items.length; i++) {
            const k = key(items[i]);
            let id = ids.get(k);
            if (id === undefined) {
                id = ids.size;
                ids.set(k, id);
            }
            result[i] = id;
        }
        return result;
    };
    return [map(a), map(b)];
}

const RUN_TYPES: DiffRun['type'][] = ['equal', 'removed', 'added'];

/**
 * Shortest edit script between two arrays, as runs of equal, removed and added items, computed with the Myers O(ND) algorithm.
 * Past `maxEditLength` edits it anchors the items that appear once in each array and diffs between them, so very different inputs stay fast.
 * @param a - Original items.
 * @param b - Modified items.
 * @param options - `key` maps an item to the value compared (default: the item itself), `maxEditLength` bounds the Myers search.
 * @group Functions
 */
export function diffArrays<T>(a: readonly T[], b: readonly T[], options: { key?: (item: T) => unknown; maxEditLength?: number } = {}): DiffRun[] {
    const [ia, ib] = toIds(a, b, options.key ?? ((item) => item));
    const runs: Run[] = [];
    diffRange(ia, 0, ia.length, ib, 0, ib.length, Math.max(1, options.maxEditLength ?? DIFF_DEFAULT_MAX_EDIT_LENGTH), runs);
    return runs.map((run) => ({ type: RUN_TYPES[run.op], count: run.count }));
}

/**
 * Splits a text into lines. A line break at the end does not start an empty line; an empty text has no line.
 * @group Functions
 */
export function splitDiffLines(text: string | null | undefined): string[] {
    if (!text) {
        return [];
    }
    const lines = text.split(/\r\n|\r|\n/);
    if (lines[lines.length - 1] === '') {
        lines.pop();
    }
    return lines;
}

/**
 * Normalizes a line or a token for the comparison, as the ignoreWhitespace and ignoreCase options ask.
 * @group Functions
 */
export function normalizeDiffText(text: string, options: Pick<DiffOptions, 'ignoreWhitespace' | 'ignoreCase'> = {}): string {
    let result = text;
    if (options.ignoreWhitespace) {
        result = result.trim().replace(/\s+/g, ' ');
    }
    if (options.ignoreCase) {
        result = result.toLowerCase();
    }
    return result;
}

const WORD_PATTERN = /[\p{L}\p{N}_]+|\s+|[^\p{L}\p{N}_\s]/gu;

/**
 * Splits a line into the tokens of the inline diff: words, runs of whitespace and single punctuation characters, or characters.
 * @group Functions
 */
export function tokenizeDiffLine(text: string, mode: Exclude<DiffInlineMode, 'none'> = 'word'): string[] {
    return mode === 'char' ? Array.from(text) : (text.match(WORD_PATTERN) ?? []);
}

const INLINE_MAX_TOKENS = 1000;
const INLINE_MIN_SIMILARITY = 0.4;

/**
 * Inline diff of two versions of a line, by word or by character. Returns null when the lines have too little in common for the highlight to help, or are too long.
 * @group Functions
 */
export function diffInline(oldText: string, newText: string, options: Pick<DiffOptions, 'ignoreWhitespace' | 'ignoreCase'> & { mode?: Exclude<DiffInlineMode, 'none'> } = {}): { old: DiffSegment[]; new: DiffSegment[] } | null {
    const mode = options.mode ?? 'word';
    const a = tokenizeDiffLine(oldText, mode);
    const b = tokenizeDiffLine(newText, mode);
    if (a.length > INLINE_MAX_TOKENS || b.length > INLINE_MAX_TOKENS) {
        return null;
    }
    const key = (token: string) => (options.ignoreWhitespace && /^\s+$/.test(token) ? ' ' : options.ignoreCase ? token.toLowerCase() : token);
    const runs = diffArrays(a, b, { key, maxEditLength: 200 });
    const oldSegments: DiffSegment[] = [];
    const newSegments: DiffSegment[] = [];
    let i = 0;
    let j = 0;
    let common = 0;
    const push = (segments: DiffSegment[], type: DiffSegment['type'], text: string) => {
        const last = segments[segments.length - 1];
        if (last && last.type === type) {
            last.text += text;
        } else if (text) {
            segments.push({ type, text });
        }
    };
    for (const run of runs) {
        if (run.type === 'equal') {
            const oldPart = a.slice(i, i + run.count).join('');
            const newPart = b.slice(j, j + run.count).join('');
            if (!/^\s*$/.test(newPart)) {
                common += newPart.length;
            }
            push(oldSegments, 'equal', oldPart);
            push(newSegments, 'equal', newPart);
            i += run.count;
            j += run.count;
        } else if (run.type === 'removed') {
            push(oldSegments, 'removed', a.slice(i, i + run.count).join(''));
            i += run.count;
        } else {
            push(newSegments, 'added', b.slice(j, j + run.count).join(''));
            j += run.count;
        }
    }
    const size = Math.max(oldText.trim().length, newText.trim().length);
    if (size > 0 && common / size < INLINE_MIN_SIMILARITY) {
        return null;
    }
    return { old: absorbSpaces(oldSegments), new: absorbSpaces(newSegments) };
}

/**
 * Joins a whitespace-only equal segment between two changed segments into one change, so "a b" to "c d" reads as one change.
 */
function absorbSpaces(segments: DiffSegment[]): DiffSegment[] {
    const result: DiffSegment[] = [];
    for (let index = 0; index < segments.length; index++) {
        const segment = segments[index];
        const previous = result[result.length - 1];
        const next = segments[index + 1];
        if (segment.type === 'equal' && previous && next && previous.type !== 'equal' && next.type === previous.type && /^\s+$/.test(segment.text)) {
            previous.text += segment.text + next.text;
            index++;
            continue;
        }
        if (previous && previous.type === segment.type) {
            previous.text += segment.text;
        } else {
            result.push({ ...segment });
        }
    }
    return result;
}

function sortKeys(value: unknown): unknown {
    if (Array.isArray(value)) {
        return value.map(sortKeys);
    }
    if (value && typeof value === 'object') {
        return Object.keys(value as object)
            .sort()
            .reduce<Record<string, unknown>>((acc, key) => {
                acc[key] = sortKeys((value as Record<string, unknown>)[key]);
                return acc;
            }, {});
    }
    return value;
}

/**
 * Pretty prints a JSON text with sorted object keys, so two documents compare by content. Returns null when the text is not valid JSON.
 * @group Functions
 */
export function formatJsonForDiff(text: string | null | undefined, indent = 2): string | null {
    if (text == null || !text.trim()) {
        return text === null || text === undefined ? null : '';
    }
    try {
        return JSON.stringify(sortKeys(JSON.parse(text)), null, indent);
    } catch {
        return null;
    }
}

/**
 * Compares two texts line by line, then by word or character inside the modified lines.
 * The lines are in unified order: in each hunk, the removed lines come before the added ones.
 * @group Functions
 */
export function computeDiff(oldText: string | null | undefined, newText: string | null | undefined, options: DiffOptions = {}): DiffResult {
    const oldSource = oldText ?? '';
    const newSource = newText ?? '';
    const oldLines = splitDiffLines(oldSource);
    const newLines = splitDiffLines(newSource);
    const normalize = options.ignoreWhitespace || options.ignoreCase ? (line: string) => normalizeDiffText(line, options) : (line: string) => line;
    const runs = diffArrays(
        oldLines.map((line) => normalize(line)),
        newLines.map((line) => normalize(line)),
        { maxEditLength: options.maxEditLength }
    );
    const inline = options.inline ?? 'word';
    const lines: DiffLine[] = [];
    const hunks: DiffHunk[] = [];
    let oldIndex = 0;
    let newIndex = 0;
    let removed: DiffLine[] = [];
    let added: DiffLine[] = [];
    let addedTotal = 0;
    let removedTotal = 0;

    const flush = () => {
        if (!removed.length && !added.length) {
            return;
        }
        const index = hunks.length;
        for (const line of removed) line.hunk = index;
        for (const line of added) line.hunk = index;
        if (inline !== 'none') {
            const pairs = Math.min(removed.length, added.length);
            for (let p = 0; p < pairs; p++) {
                const segments = diffInline(removed[p].text, added[p].text, { ...options, mode: inline });
                if (segments) {
                    removed[p].segments = segments.old;
                    added[p].segments = segments.new;
                }
            }
        }
        const hunkLines = [...removed, ...added];
        hunks.push({
            index,
            oldStart: removed.length ? removed[0].oldNumber! : oldIndex,
            oldLines: removed.length,
            newStart: added.length ? added[0].newNumber! : newIndex,
            newLines: added.length,
            added: added.length,
            removed: removed.length,
            lines: hunkLines
        });
        lines.push(...hunkLines);
        addedTotal += added.length;
        removedTotal += removed.length;
        removed = [];
        added = [];
    };

    for (const run of runs) {
        for (let c = 0; c < run.count; c++) {
            if (run.type === 'equal') {
                flush();
                const text = newLines[newIndex];
                const oldLine = oldLines[oldIndex];
                const line: DiffLine = { type: 'equal', oldNumber: oldIndex + 1, newNumber: newIndex + 1, text, hunk: -1 };
                if (oldLine !== text) {
                    line.oldText = oldLine;
                }
                lines.push(line);
                oldIndex++;
                newIndex++;
            } else if (run.type === 'removed') {
                removed.push({ type: 'removed', oldNumber: oldIndex + 1, newNumber: null, text: oldLines[oldIndex], hunk: -1 });
                oldIndex++;
            } else {
                added.push({ type: 'added', oldNumber: null, newNumber: newIndex + 1, text: newLines[newIndex], hunk: -1 });
                newIndex++;
            }
        }
    }
    flush();

    return {
        lines,
        hunks,
        stats: { added: addedTotal, removed: removedTotal, changes: hunks.length },
        oldLines,
        newLines,
        oldText: oldSource,
        newText: newSource
    };
}

/**
 * Builds the text that results from accepting some hunks of a diff and rejecting the others: an accepted hunk takes the modified lines, a rejected one keeps the original lines.
 * Lines that compare equal keep the original text, unless every hunk is accepted: then the result is the modified text.
 * @param diff - Result of computeDiff.
 * @param accepted - Whether a hunk is accepted.
 * @group Functions
 */
export function mergeDiff(diff: DiffResult, accepted: (hunk: DiffHunk) => boolean): string {
    const decisions = diff.hunks.map((hunk) => accepted(hunk));
    if (decisions.every((value) => !value)) {
        return diff.oldText;
    }
    if (decisions.every((value) => value)) {
        return diff.newText;
    }
    const eol = /\r\n/.test(diff.oldText) ? '\r\n' : /\r\n/.test(diff.newText) ? '\r\n' : '\n';
    const out: string[] = [];
    for (const line of diff.lines) {
        if (line.type === 'equal') {
            out.push(line.oldText ?? line.text);
        } else if (line.type === 'removed') {
            if (!decisions[line.hunk]) {
                out.push(line.text);
            }
        } else if (decisions[line.hunk]) {
            out.push(line.text);
        }
    }
    const trailing = /(\r\n|\r|\n)$/.test(diff.oldText) || (!diff.oldText && /(\r\n|\r|\n)$/.test(diff.newText));
    return out.join(eol) + (trailing && out.length ? eol : '');
}
