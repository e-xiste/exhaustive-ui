import { computeDiff, diffArrays, diffInline, formatJsonForDiff, mergeDiff, normalizeDiffText, splitDiffLines, tokenizeDiffLine } from './diffviewer.diff';

/** Applies an edit script to `a` and returns the result, to check it rebuilds `b`. */
function apply<T>(a: T[], b: T[], runs: ReturnType<typeof diffArrays>): T[] {
    const out: T[] = [];
    let i = 0;
    let j = 0;
    for (const run of runs) {
        if (run.type === 'equal') {
            for (let c = 0; c < run.count; c++) {
                expect(a[i + c]).toEqual(b[j + c]);
                out.push(a[i + c]);
            }
            i += run.count;
            j += run.count;
        } else if (run.type === 'removed') {
            i += run.count;
        } else {
            out.push(...b.slice(j, j + run.count));
            j += run.count;
        }
    }
    expect(i).toBe(a.length);
    return out;
}

const edits = (runs: ReturnType<typeof diffArrays>) => runs.filter((run) => run.type !== 'equal').reduce((sum, run) => sum + run.count, 0);

/** Length of the longest common subsequence, by dynamic programming, to check the edit script is minimal. */
function lcs<T>(a: T[], b: T[]): number {
    const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
    return dp[a.length][b.length];
}

/** Small deterministic random generator. */
function random(seed: number) {
    let state = seed;
    return () => {
        state = (state * 1103515245 + 12345) & 0x7fffffff;
        return state / 0x7fffffff;
    };
}

describe('diffArrays', () => {
    it('should return nothing for two empty arrays', () => {
        expect(diffArrays([], [])).toEqual([]);
    });

    it('should return one equal run for identical arrays', () => {
        expect(diffArrays([1, 2, 3], [1, 2, 3])).toEqual([{ type: 'equal', count: 3 }]);
    });

    it('should handle insertions and deletions only', () => {
        expect(diffArrays([], ['a', 'b'])).toEqual([{ type: 'added', count: 2 }]);
        expect(diffArrays(['a', 'b'], [])).toEqual([{ type: 'removed', count: 2 }]);
    });

    it('should find the classic Myers example with 5 edits', () => {
        const a = 'ABCABBA'.split('');
        const b = 'CBABAC'.split('');
        const runs = diffArrays(a, b);
        expect(apply(a, b, runs)).toEqual(b);
        expect(edits(runs)).toBe(5);
    });

    it('should produce a minimal edit script on random inputs', () => {
        const next = random(42);
        for (let round = 0; round < 200; round++) {
            const a = Array.from({ length: Math.floor(next() * 30) }, () => Math.floor(next() * 5));
            const b = Array.from({ length: Math.floor(next() * 30) }, () => Math.floor(next() * 5));
            const runs = diffArrays(a, b);
            expect(apply(a, b, runs)).toEqual(b);
            expect(edits(runs)).toBe(a.length + b.length - 2 * lcs(a, b));
        }
    });

    it('should merge consecutive runs of the same type', () => {
        const runs = diffArrays([1, 2, 3, 4], [5, 6, 7, 8]);
        expect(runs).toEqual([
            { type: 'removed', count: 4 },
            { type: 'added', count: 4 }
        ]);
    });

    it('should compare with a key function', () => {
        const runs = diffArrays(['A', 'b'], ['a', 'B'], { key: (item) => item.toLowerCase() });
        expect(runs).toEqual([{ type: 'equal', count: 2 }]);
    });

    it('should fall back to anchors and stay correct past maxEditLength', () => {
        const next = random(7);
        const a = Array.from({ length: 400 }, (_, index) => `line ${index}`);
        const b = a.map((line) => (next() < 0.3 ? line + ' changed' : line));
        const runs = diffArrays(a, b, { maxEditLength: 5 });
        expect(apply(a, b, runs)).toEqual(b);
        // the unique unchanged lines are kept as anchors
        const equal = runs.filter((run) => run.type === 'equal').reduce((sum, run) => sum + run.count, 0);
        expect(equal).toBe(b.filter((line) => !line.endsWith('changed')).length);
    });

    it('should replace everything when there is no anchor in the fallback', () => {
        const a = ['x', 'x', 'y', 'y'];
        const b = ['y', 'y', 'x', 'x'];
        const runs = diffArrays(a, b, { maxEditLength: 1 });
        expect(apply(a, b, runs)).toEqual(b);
    });

    it('should diff 10 000 very different lines quickly', () => {
        const next = random(3);
        const a = Array.from({ length: 10000 }, () => String(Math.floor(next() * 1e9)));
        const b = Array.from({ length: 10000 }, () => String(Math.floor(next() * 1e9)));
        const start = performance.now();
        const runs = diffArrays(a, b);
        expect(performance.now() - start).toBeLessThan(3000);
        expect(apply(a, b, runs)).toEqual(b);
    });

    it('should diff 10 000 lines with scattered changes quickly', () => {
        const next = random(11);
        const a = Array.from({ length: 10000 }, (_, index) => `const value${index} = ${index};`);
        const b = a.filter(() => next() > 0.01).map((line) => (next() < 0.02 ? line + ' // edited' : line));
        const start = performance.now();
        const runs = diffArrays(a, b);
        expect(performance.now() - start).toBeLessThan(3000);
        expect(apply(a, b, runs)).toEqual(b);
    });
});

describe('splitDiffLines and normalizeDiffText', () => {
    it('should split on every kind of line break and ignore the final one', () => {
        expect(splitDiffLines('a\r\nb\rc\nd\n')).toEqual(['a', 'b', 'c', 'd']);
        expect(splitDiffLines('')).toEqual([]);
        expect(splitDiffLines(null)).toEqual([]);
        expect(splitDiffLines('\n')).toEqual(['']);
        expect(splitDiffLines('a\n\n')).toEqual(['a', '']);
    });

    it('should normalize whitespace and case', () => {
        expect(normalizeDiffText('  a \t b  ', { ignoreWhitespace: true })).toBe('a b');
        expect(normalizeDiffText('AbC', { ignoreCase: true })).toBe('abc');
        expect(normalizeDiffText(' A ', {})).toBe(' A ');
    });
});

describe('tokenizeDiffLine and diffInline', () => {
    it('should split words, spaces and punctuation', () => {
        expect(tokenizeDiffLine('const déjà = f(x1);')).toEqual(['const', ' ', 'déjà', ' ', '=', ' ', 'f', '(', 'x1', ')', ';']);
        expect(tokenizeDiffLine('a😀b', 'char')).toEqual(['a', '😀', 'b']);
    });

    it('should highlight the changed words', () => {
        const result = diffInline('const total = sum(a);', 'const total = sum(a, 0);');
        expect(result!.old).toEqual([{ type: 'equal', text: 'const total = sum(a);' }]);
        expect(result!.new).toEqual([
            { type: 'equal', text: 'const total = sum(a' },
            { type: 'added', text: ', 0' },
            { type: 'equal', text: ');' }
        ]);
    });

    it('should join the space between two changed words', () => {
        const result = diffInline('the quick brown fox jumps', 'the slow red fox jumps');
        expect(result!.old).toEqual([
            { type: 'equal', text: 'the ' },
            { type: 'removed', text: 'quick brown' },
            { type: 'equal', text: ' fox jumps' }
        ]);
    });

    it('should diff by character', () => {
        const result = diffInline('color', 'colour', { mode: 'char' });
        expect(result!.new).toEqual([
            { type: 'equal', text: 'colo' },
            { type: 'added', text: 'u' },
            { type: 'equal', text: 'r' }
        ]);
    });

    it('should return null for lines with too little in common', () => {
        expect(diffInline('completely different', 'nothing alike here')).toBeNull();
    });

    it('should keep the segments rebuilding each line', () => {
        const oldText = 'if (user.isAdmin && flags.beta) { show(); }';
        const newText = 'if (user.isAdmin || flags.preview) { show(true); }';
        const result = diffInline(oldText, newText)!;
        expect(result.old.map((s) => s.text).join('')).toBe(oldText);
        expect(result.new.map((s) => s.text).join('')).toBe(newText);
        expect(result.old.some((s) => s.type === 'added')).toBe(false);
        expect(result.new.some((s) => s.type === 'removed')).toBe(false);
    });
});

describe('formatJsonForDiff', () => {
    it('should sort keys recursively and pretty print', () => {
        expect(formatJsonForDiff('{"b":1,"a":{"d":[{"z":1,"y":2}],"c":null}}')).toBe(JSON.stringify({ a: { c: null, d: [{ y: 2, z: 1 }] }, b: 1 }, null, 2));
    });

    it('should return null for invalid JSON and keep empty texts', () => {
        expect(formatJsonForDiff('{oops')).toBeNull();
        expect(formatJsonForDiff('')).toBe('');
        expect(formatJsonForDiff(undefined)).toBeNull();
    });
});

describe('computeDiff', () => {
    const oldText = ['a', 'b', 'c', 'd', 'e'].join('\n');
    const newText = ['a', 'B', 'c', 'e', 'f'].join('\n');

    it('should number the lines and group the hunks', () => {
        const diff = computeDiff(oldText, newText);
        expect(diff.lines.map((line) => [line.type, line.oldNumber, line.newNumber, line.text])).toEqual([
            ['equal', 1, 1, 'a'],
            ['removed', 2, null, 'b'],
            ['added', null, 2, 'B'],
            ['equal', 3, 3, 'c'],
            ['removed', 4, null, 'd'],
            ['equal', 5, 4, 'e'],
            ['added', null, 5, 'f']
        ]);
        expect(diff.hunks.map((hunk) => [hunk.oldStart, hunk.oldLines, hunk.newStart, hunk.newLines])).toEqual([
            [2, 1, 2, 1],
            [4, 1, 3, 0],
            [5, 0, 5, 1]
        ]);
        expect(diff.stats).toEqual({ added: 2, removed: 2, changes: 3 });
        expect(diff.lines.filter((line) => line.type !== 'equal').map((line) => line.hunk)).toEqual([0, 0, 1, 2]);
    });

    it('should put the removed lines of a hunk before the added ones', () => {
        const diff = computeDiff('x\n1\n2\ny', 'x\n3\n4\ny');
        expect(diff.lines.map((line) => line.type)).toEqual(['equal', 'removed', 'removed', 'added', 'added', 'equal']);
    });

    it('should pair modified lines with inline segments', () => {
        const diff = computeDiff('let total = 1;', 'let total = 2;');
        expect(diff.lines[0].segments).toEqual([
            { type: 'equal', text: 'let total = ' },
            { type: 'removed', text: '1' },
            { type: 'equal', text: ';' }
        ]);
        expect(diff.lines[1].segments?.find((s) => s.type === 'added')?.text).toBe('2');
    });

    it('should skip the inline diff when asked', () => {
        const diff = computeDiff('let total = 1;', 'let total = 2;', { inline: 'none' });
        expect(diff.lines[0].segments).toBeUndefined();
    });

    it('should ignore whitespace and case and keep both texts of equal lines', () => {
        const diff = computeDiff('  Hello   World\nfoo', 'hello world\nfoo', { ignoreWhitespace: true, ignoreCase: true });
        expect(diff.stats.changes).toBe(0);
        expect(diff.lines[0]).toEqual({ type: 'equal', oldNumber: 1, newNumber: 1, text: 'hello world', oldText: '  Hello   World', hunk: -1 });
    });

    it('should handle empty texts', () => {
        expect(computeDiff('', '').lines).toEqual([]);
        expect(computeDiff('', 'a\nb').stats).toEqual({ added: 2, removed: 0, changes: 1 });
        expect(computeDiff(null, undefined).stats.changes).toBe(0);
    });

    it('should diff 5 000 lines quickly', () => {
        const a = Array.from({ length: 5000 }, (_, index) => `    line ${index}: ${index % 7 === 0 ? 'seven' : 'other'}`).join('\n');
        const b = a.replace(/line (\d*5): other/g, 'line $1: changed');
        const start = performance.now();
        const diff = computeDiff(a, b);
        expect(performance.now() - start).toBeLessThan(2000);
        expect(diff.stats.changes).toBeGreaterThan(100);
    });
});

describe('mergeDiff', () => {
    const oldText = 'a\nb\nc\nd\n';
    const newText = 'a\nB\nc\nD\n';

    it('should return the original text when nothing is accepted and the modified one when everything is', () => {
        const diff = computeDiff(oldText, newText);
        expect(mergeDiff(diff, () => false)).toBe(oldText);
        expect(mergeDiff(diff, () => true)).toBe(newText);
    });

    it('should mix accepted and rejected hunks', () => {
        const diff = computeDiff(oldText, newText);
        expect(mergeDiff(diff, (hunk) => hunk.index === 0)).toBe('a\nB\nc\nd\n');
        expect(mergeDiff(diff, (hunk) => hunk.index === 1)).toBe('a\nb\nc\nD\n');
    });

    it('should keep Windows line endings', () => {
        const diff = computeDiff('a\r\nb\r\nc', 'a\r\nB\r\nC');
        expect(mergeDiff(diff, (hunk) => hunk.index === 0 && false)).toBe('a\r\nb\r\nc');
        const partial = computeDiff('a\r\nb\r\nc\r\nd', 'A\r\nb\r\nc\r\nD');
        expect(mergeDiff(partial, (hunk) => hunk.index === 0)).toBe('A\r\nb\r\nc\r\nd');
    });

    it('should keep the original text of lines equal when whitespace is ignored', () => {
        const diff = computeDiff('x  =  1\ny\nz', 'x = 1\nY\nZ', { ignoreWhitespace: true });
        expect(diff.hunks.length).toBe(1);
        const two = computeDiff('x  =  1\ny\nk\nz', 'x = 1\nY\nk\nZ', { ignoreWhitespace: true });
        expect(mergeDiff(two, (hunk) => hunk.index === 0)).toBe('x  =  1\nY\nk\nz');
    });
});
