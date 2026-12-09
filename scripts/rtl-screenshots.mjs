// Right-to-left screenshots of representative docs pages, to review the RTL layout of the components by eye.
//
//   cd apps/docs && npx ng serve --port 4710        (dev server: the ?dir=rtl switch is dev-only)
//   node scripts/rtl-screenshots.mjs [--base http://localhost:4710] [--routes /tabs,/menubar] [--out-dir dir] [--ltr]
//
// Opens each page with ?dir=rtl (apps/docs/app/rtl-preview.ts then sets dir="rtl" on <html>) and saves a
// full-page PNG to <out-dir>/<route>.rtl.png (default out dir: tmp/rtl-screenshots). With --ltr it also saves
// <route>.ltr.png, to compare both directions side by side.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'apps/docs');

// Pages whose components have directional layouts, icons or arrow-key navigation.
const ROUTES = ['/tabs', '/menubar', '/megamenu', '/tieredmenu', '/panelmenu', '/tree', '/treetable', '/datepicker', '/slider', '/splitter', '/stepper', '/timeline', '/galleria', '/toast', '/table', '/inputotp', '/picklist', '/paginator'];

function option(name, fallback) {
    const index = process.argv.indexOf(`--${name}`);
    return index > -1 ? process.argv[index + 1] : fallback;
}

const base = option('base', 'http://localhost:4710');
const routes = option('routes', '') ? option('routes', '').split(',') : ROUTES;
const out = path.resolve(ROOT, option('out-dir', 'tmp/rtl-screenshots'));
const withLtr = process.argv.includes('--ltr');

fs.mkdirSync(out, { recursive: true });

const { chromium } = createRequire(path.join(DOCS, 'package.json'))('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

for (const route of routes) {
    for (const dir of withLtr ? ['rtl', 'ltr'] : ['rtl']) {
        const url = `${base}${route}${dir === 'rtl' ? '?dir=rtl' : ''}`;
        await page.goto(url, { waitUntil: 'networkidle' });
        if (dir === 'rtl' && (await page.getAttribute('html', 'dir')) !== 'rtl') {
            console.error(`${url}: <html> is not dir="rtl" (is this the dev server?)`);
            process.exitCode = 1;
        }
        const file = path.join(out, `${route.replace(/^\//, '').replace(/\//g, '_') || 'home'}.${dir}.png`);
        await page.screenshot({ path: file, fullPage: true });
        console.log(file);
    }
}

await browser.close();
