import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

// Size budget of the p-icon component (@exhaustive-ui/core/icon) and of the icon paths (@exhaustive-ui/icons).
// Runs after build:packages in CI, like the manifest tests. Raise a limit only on purpose: icons must stay the
// cheapest part of an app. The component limit is the size measured when it was added (14 730 bytes) + 10%.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const FESM = path.join(root, 'packages/core/dist/fesm2022/exhaustive-ui-core-icon.mjs');
const FESM_LIMIT = 16_200;
const STROKE_LIMIT = 700;

describe('icon size budget', () => {
    it(`keeps the component bundle (fesm) under ${FESM_LIMIT} bytes`, () => {
        assert.ok(fs.existsSync(FESM), 'build @exhaustive-ui/core first');
        const size = fs.statSync(FESM).size;
        assert.ok(size <= FESM_LIMIT, `exhaustive-ui-core-icon.mjs is ${size} bytes, over the ${FESM_LIMIT} bytes budget`);
    });

    it(`keeps every stroke path under ${STROKE_LIMIT} bytes`, () => {
        const over = [];
        for (const style of ['round', 'sharp']) {
            const data = JSON.parse(fs.readFileSync(path.join(root, `packages/icons/data/${style}.json`), 'utf8'));
            for (const [name, { stroke }] of Object.entries(data)) if (Buffer.byteLength(stroke) > STROKE_LIMIT) over.push(`${style}/${name}: ${Buffer.byteLength(stroke)} bytes`);
        }
        assert.deepEqual(over, []);
    });
});
