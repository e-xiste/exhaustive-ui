import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkSource, physicalReason } from './check-rtl-css.mjs';

const css = (body) => `export const style = /*css*/ \`\n${body}\n\`;`;

test('reports physical properties, values and asymmetric shorthands', () => {
    assert.ok(physicalReason('left', '0'));
    assert.ok(physicalReason('margin-right', 'auto'));
    assert.ok(physicalReason('border-left-color', 'red'));
    assert.ok(physicalReason('border-top-left-radius', '4px'));
    assert.ok(physicalReason('text-align', 'left'));
    assert.ok(physicalReason('float', 'right'));
    assert.ok(physicalReason('padding', '0 0 0 1rem'));
    assert.ok(physicalReason('border-radius', '4px 0 0 4px'));

    assert.equal(physicalReason('inset-inline-start', '0'), null);
    assert.equal(physicalReason('text-align', 'start'), null);
    assert.equal(physicalReason('padding', '1rem 2rem 1rem 2rem'), null);
    assert.equal(physicalReason('padding', "dt('x') dt('y')"), null);
    assert.equal(physicalReason('border-radius', '4px'), null);
    assert.equal(physicalReason('border-radius', '4px 4px 0 0'), null);
});

test('reads declarations inside rules only, with their line', () => {
    const problems = checkSource(css(`    .a {\n        left: 0;\n        top: 0;\n    }\n    .b:hover,\n    .c {\n        margin-left: auto;\n    }`));
    assert.deepEqual(
        problems.map((problem) => problem.line),
        [3, 8]
    );
});

test('accepts the allow comments and the direction-specific rules', () => {
    const source = css(`    .a {
        left: 0; /* rtl-physical: placed by JS */
    }
    /* rtl-physical-begin: map coordinates */
    .b {
        right: 0;
    }
    /* rtl-physical-end */
    .c:dir(rtl) {
        left: auto;
        right: 0;
    }
    .d {
        right: 0;
    }`);
    assert.deepEqual(
        checkSource(source).map((problem) => problem.text),
        ['right: 0;']
    );
});

test('reports a logical property inside a :dir(rtl) rule, which flips twice', () => {
    const [problem] = checkSource(css(`    .a:dir(rtl) {\n        padding-inline-start: 0;\n    }`));
    assert.match(problem.reason, /flips twice/);
});
