// Accessibility audit of the built documentation site with axe-core.
//
//   node scripts/a11y/axe-audit.mjs [--dist dist/docs/browser] [--shard 1/4] [--routes /button,/table] [--report report.json]
//
// Serves the built site, opens every page of the menu (plus the home page and the catalog)
// in the light then the dark theme, scrolls every demo (.card) into view, since the demos
// render lazily, and runs axe on each of them, then on the whole page. It fails when axe
// finds a WCAG violation or when a page does not load. Console errors are reported but do
// not fail the run: some demos load remote content (map tiles) that a CI runner may lack.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const docsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const args = Object.fromEntries(
    process.argv
        .slice(2)
        .join(' ')
        .split('--')
        .filter(Boolean)
        .map((pair) => pair.trim().split(/\s+/))
);
const dist = path.resolve(docsDir, args.dist ?? 'dist/docs/browser');
const [shard, shards] = (args.shard ?? '1/1').split('/').map(Number);
const reportFile = args.report ? path.resolve(args.report) : null;

// Long enough for the lazy demos and their entry animations: shorter waits gave false
// color-contrast results on animated demos.
const SETTLE_MS = 2000;
const THEMES = ['light', 'dark'];
// The tags of the rules that make up WCAG 2.2 level A and AA
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
// Nodes a rule does not apply to, each with the reason. Keep this list short and justified.
const EXEMPTIONS = [
    {
        rule: 'target-size',
        selector: '.p-pdfviewer-link',
        // The links of a PDF cover the words the author linked, at the size the page is drawn:
        // the "essential" exception of WCAG 2.5.8, since moving or growing them would cover other text.
        reason: 'link areas drawn by the PDF document'
    }
];

if (!fs.existsSync(path.join(dist, 'index.html')) && !fs.existsSync(path.join(dist, 'index.csr.html'))) {
    console.error(`No built site in ${dist}: run the docs build first.`);
    process.exit(2);
}

const menuRoutes = () => {
    const menu = JSON.parse(fs.readFileSync(path.join(docsDir, 'assets/data/menu.json'), 'utf8'));
    const routes = [];
    const walk = (items) => {
        for (const item of items ?? []) {
            if (typeof item.routerLink === 'string' && item.routerLink.startsWith('/')) routes.push(item.routerLink);
            walk(item.children);
        }
    };
    walk(Array.isArray(menu) ? menu : menu.data);
    return ['/', '/components', ...new Set(routes)];
};

const allRoutes = args.routes ? args.routes.split(',') : menuRoutes();
const routes = allRoutes.filter((_, index) => index % shards === shard - 1);

const types = {
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.css': 'text/css',
    '.html': 'text/html',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
    '.ico': 'image/x-icon',
    '.pdf': 'application/pdf',
    '.md': 'text/markdown',
    '.txt': 'text/plain'
};
const fallback = fs.existsSync(path.join(dist, 'index.csr.html')) ? 'index.csr.html' : 'index.html';
const server = http.createServer((request, response) => {
    let file = path.resolve(dist, '.' + path.posix.normalize(decodeURIComponent(request.url.split('?')[0])));
    if (!file.startsWith(dist + path.sep)) file = path.join(dist, fallback);
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) file = path.join(dist, fallback);
    response.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
});
await new Promise((resolve) => server.listen(0, resolve));
const origin = `http://localhost:${server.address().port}`;

const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const browser = await chromium.launch();
const results = {};
let violations = 0;
let failures = 0;

console.log(`Shard ${shard}/${shards}: ${routes.length} of ${allRoutes.length} pages, light and dark`);

for (const route of routes) {
    for (const theme of THEMES) {
        const key = `${route} (${theme})`;
        const context = await browser.newContext({ viewport: { width: 1400, height: 1000 }, reducedMotion: 'reduce' });
        await context.addInitScript((dark) => {
            localStorage.setItem('exhaustive-ui-docs-app-state', JSON.stringify({ preset: 'Aura', primary: 'noir', surface: null, darkTheme: dark, version: 3 }));
            localStorage.setItem('exhaustive-ui-docs-analytics-consent', 'denied');
        }, theme === 'dark');
        const page = await context.newPage();
        const errors = new Set();
        page.on('console', (message) => message.type() === 'error' && errors.add(message.text().slice(0, 200)));
        page.on('pageerror', (error) => errors.add(String(error).slice(0, 200)));
        try {
            await page.goto(origin + route, { waitUntil: 'networkidle', timeout: 60000 });
            await page.addScriptTag({ content: axeSource });
            const found = new Map();
            const audit = async (index) => {
                const list = await page.evaluate(
                    async ([index, tags, exemptions]) => {
                        const target = index < 0 ? document : document.querySelectorAll('.card')[index];
                        if (!target) return [];
                        const result = await window.axe.run(target, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] });
                        const exempt = (id, node) => exemptions.some((e) => e.rule === id && document.querySelector(node.target[0])?.matches(e.selector));
                        return result.violations
                            .map((violation) => ({ ...violation, nodes: violation.nodes.filter((node) => !exempt(violation.id, node)) }))
                            .filter((violation) => violation.nodes.length)
                            .map((violation) => ({
                                id: violation.id,
                                impact: violation.impact,
                                help: violation.help,
                                nodes: violation.nodes.map((node) => `${node.html.slice(0, 200)}\n        ${(node.failureSummary ?? '').split('\n').slice(1).join(' ').trim().slice(0, 240)}`)
                            }));
                    },
                    [index, WCAG_TAGS, EXEMPTIONS]
                );
                for (const violation of list) {
                    const entry = found.get(violation.id) ?? { impact: violation.impact, help: violation.help, nodes: new Set() };
                    violation.nodes.forEach((node) => entry.nodes.add(node));
                    found.set(violation.id, entry);
                }
            };
            const cards = await page.locator('.card').count();
            for (let index = 0; index < cards; index++) {
                await page.evaluate((index) => document.querySelectorAll('.card')[index]?.scrollIntoView({ block: 'center' }), index);
                await page.waitForTimeout(SETTLE_MS);
                await audit(index);
            }
            await page.evaluate(() => window.scrollTo(0, 0));
            await page.waitForTimeout(300);
            await audit(-1);
            const list = [...found].map(([id, entry]) => ({ id, impact: entry.impact, help: entry.help, nodes: [...entry.nodes].slice(0, 5) }));
            violations += list.length;
            results[key] = { cards, violations: list, consoleErrors: [...errors].slice(0, 5) };
            const status = list.length ? `${list.length} violation(s): ${list.map((v) => v.id).join(', ')}` : 'ok';
            console.log(`${key}: ${cards} demos, ${status}${errors.size ? `, ${errors.size} console error(s)` : ''}`);
        } catch (error) {
            failures++;
            results[key] = { failed: String(error).slice(0, 300) };
            console.log(`${key}: FAILED ${String(error).slice(0, 200)}`);
        }
        await context.close();
    }
}

await browser.close();
server.close();

if (reportFile) fs.writeFileSync(reportFile, JSON.stringify(results, null, 2));

for (const [key, result] of Object.entries(results)) {
    for (const violation of result.violations ?? []) {
        console.log(`\n${key} - ${violation.id} (${violation.impact}): ${violation.help}`);
        violation.nodes.forEach((node) => console.log(`    ${node}`));
    }
}

console.log(`\n${routes.length * THEMES.length} page loads, ${violations} violation(s), ${failures} failed load(s)`);
process.exit(violations || failures ? 1 : 0);
