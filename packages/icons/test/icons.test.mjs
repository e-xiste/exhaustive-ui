import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { check } from '../scripts/generate.mjs';
import { MAX_STROKE_BYTES, ROOT, STYLES, camel, readData } from '../scripts/shared.mjs';

const dist = path.join(ROOT, 'dist');
const data = Object.fromEntries(Object.keys(STYLES).map((style) => [style, readData(style)]));

describe('data', () => {
    it('has the same names in every style', () => {
        assert.deepEqual(Object.keys(data.round), Object.keys(data.sharp));
    });

    it(`keeps every stroke path under ${MAX_STROKE_BYTES} bytes`, () => {
        const over = Object.entries(data).flatMap(([style, icons]) =>
            Object.entries(icons)
                .filter(([, icon]) => Buffer.byteLength(icon.stroke) > MAX_STROKE_BYTES)
                .map(([name, icon]) => `${style}/${name}: ${Buffer.byteLength(icon.stroke)} bytes`)
        );
        assert.deepEqual(over, []);
    });

    it('maps the renamed font icons to existing icons', () => {
        const aliases = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/aliases.json'), 'utf8'));
        for (const [from, { icon, solid }] of Object.entries(aliases.renamed)) {
            assert.ok(!data.round[from], `${from} exists, it needs no alias`);
            assert.ok(data.round[icon], `${from} -> ${icon}: no such icon`);
        }
        for (const name of aliases.removed) assert.ok(!data.round[name], `${name} is listed as removed but exists`);
    });

    it('has linear icons, whose solid is the Bold stroke', () => {
        for (const icons of Object.values(data)) assert.ok(Object.values(icons).some((icon) => icon.solid === null));
    });

    it('matches the generated sources', async () => {
        assert.deepEqual(await check(), []);
    });
});

describe('package', () => {
    it('was built', () => {
        assert.ok(fs.existsSync(path.join(dist, 'round/index.mjs')), 'run pnpm --filter @exhaustive-ui/icons build first');
    });

    for (const [style, code] of Object.entries(STYLES)) {
        it(`exports one frozen constant per ${style} icon`, async () => {
            const mod = await import(path.join(dist, style, 'index.mjs'));
            for (const [name, { stroke, solid }] of Object.entries(data[style])) {
                assert.deepEqual(mod[camel(name)], { n: name, d: stroke, s: code });
                assert.ok(Object.isFrozen(mod[camel(name)]));
                // every icon has a Solid constant: the fill drawing, or the stroke flagged to be drawn at the Bold width
                if (solid === null) assert.deepEqual(mod[`${camel(name)}Solid`], { n: `${name}-solid`, d: stroke, s: code, b: 1 });
                else assert.deepEqual(mod[`${camel(name)}Solid`], { n: `${name}-solid`, d: solid });
                assert.ok(Object.isFrozen(mod[`${camel(name)}Solid`]));
            }
        });
    }

    it('exports the names from their own entry point only', async () => {
        const { ICON_NAMES } = await import(path.join(dist, 'names/index.mjs'));
        assert.deepEqual([...ICON_NAMES], Object.keys(data.round).sort());
        const round = await import(path.join(dist, 'round/index.mjs'));
        assert.equal(round.ICON_NAMES, undefined);
    });

    it('maps every renamed font icon to an exported constant', async () => {
        const aliases = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/aliases.json'), 'utf8'));
        for (const style of Object.keys(STYLES)) {
            const mod = await import(path.join(dist, style, 'index.mjs'));
            for (const [from, { icon, solid }] of Object.entries(aliases.renamed)) assert.ok(mod[`${camel(icon)}${solid ? 'Solid' : ''}`], `${style}: ${from}`);
        }
    });

    const bundle = async (code) => {
        const contents = code.replace(/@round/g, path.join(dist, 'round/index.mjs')).replace(/@sharp/g, path.join(dist, 'sharp/index.mjs'));
        const result = await build({ stdin: { contents, resolveDir: ROOT }, bundle: true, minify: true, format: 'esm', write: false, logLevel: 'silent' });
        return result.outputFiles[0].text;
    };
    const occurrences = (text, d) => text.split(d).length - 1;
    const linear = Object.keys(data.round).find((name) => data.round[name].solid === null);
    const linearId = camel(linear);
    const linearPath = data.round[linear].stroke;

    it(`shares the path of a linear icon and of its Solid constant (${linear})`, async () => {
        const both = await bundle(`import { ${linearId}, ${linearId}Solid } from '@round'; console.log(${linearId}, ${linearId}Solid);`);
        assert.equal(occurrences(both, linearPath), 1);
        assert.ok(both.includes(`"${linear}-solid"`));
        const solidOnly = await bundle(`import { ${linearId}Solid } from '@round'; console.log(${linearId}Solid);`);
        assert.equal(occurrences(solidOnly, linearPath), 1);
        assert.ok(!solidOnly.includes(`"${linear}"`), 'the stroke constant is dropped');
        const strokeOnly = await bundle(`import { ${linearId} } from '@round'; console.log(${linearId});`);
        assert.ok(!strokeOnly.includes(`"${linear}-solid"`), 'the Solid constant is dropped');
    });

    it('lets a bundler keep only the imported icons', async () => {
        const entry = `import { check, trashSolid } from '${path.join(dist, 'round/index.mjs')}'; import { user } from '${path.join(dist, 'sharp/index.mjs')}'; console.log(check, trashSolid, user);`;
        const result = await build({ stdin: { contents: entry, resolveDir: ROOT }, bundle: true, minify: true, format: 'esm', write: false, logLevel: 'silent' });
        const out = result.outputFiles[0].text;
        const kept = [data.round.check.stroke, data.round.trash.solid, data.sharp.user.stroke];
        for (const d of kept) assert.ok(out.includes(d), `missing ${d}`);
        const dropped = Object.entries(data)
            .flatMap(([, icons]) => Object.values(icons).flatMap((icon) => [icon.stroke, icon.solid]))
            .filter((d) => d && !kept.includes(d));
        assert.deepEqual(
            dropped.filter((d) => out.includes(d)),
            []
        );
        // three paths plus the 90-byte factory: no other code
        const size = Buffer.byteLength(out) - kept.reduce((sum, d) => sum + Buffer.byteLength(d), 0);
        assert.ok(size < 300, `${size} bytes of code around the paths`);
        console.log(`# 3 icons bundled: ${Buffer.byteLength(out)} bytes raw, ${gzipSync(out).length} bytes gzip`);
    });
});
