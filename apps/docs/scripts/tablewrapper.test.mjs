import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const DOCS = fileURLToPath(new URL('..', import.meta.url));
const IGNORED = new Set(['node_modules', 'dist', '.angular']);

function sources(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const entryPath = path.join(dir, entry.name);
        if (entry.isDirectory()) return IGNORED.has(entry.name) ? [] : sources(entryPath);
        return entry.name.endsWith('.ts') ? [entryPath] : [];
    });
}

describe('doc tables', () => {
    it('are wrapped in a scrollable region that the keyboard can reach', () => {
        const missing = sources(DOCS).flatMap((file) => [...fs.readFileSync(file, 'utf8').matchAll(/<div\b[^>]*class="[^"]*\bdoc-tablewrapper\b[^"]*"[^>]*>/g)].filter((match) => !/\btabindex="0"/.test(match[0])).map(() => path.relative(DOCS, file)));
        assert.deepEqual(missing, [], 'add tabindex="0" to these .doc-tablewrapper elements');
    });
});
