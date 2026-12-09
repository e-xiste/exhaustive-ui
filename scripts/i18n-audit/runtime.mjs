// Runtime i18n audit (pseudo-locale crawl) of the documentation site.
//
//   node scripts/i18n-audit/runtime.mjs [--base http://localhost:4710] [--routes /table,/tree] [--limit 30] [--out-dir dir]
//   node scripts/i18n-audit/runtime.mjs --write-pseudo file.json   (only writes the pseudo-locale)
//
// 1. Builds a pseudo-locale from the English defaults: every string of the global translation
//    and of the sections kept in component constants (SECTION_CONSTANTS, and every section that a
//    component reads with injectLabels('<section>', CONSTANT)) becomes ⟦…⟧, about 40% longer, with
//    its placeholders intact; aria keys read by a component but defaulted in its *_LABELS
//    constant are filled from that constant.
// 2. Opens every component page of the docs dev server (start it with `npx ng serve --port 4710`
//    in apps/docs) with `?i18n-audit=pseudo`: the dev-only hook apps/docs/app/i18n-audit.ts
//    applies the pseudo-locale with setTranslation at startup.
// 3. Collects the text and the text attributes inside library hosts (tags p-*) and the overlays
//    appended to body, also after opening the popups of the page (best effort), and reports every
//    string that equals an English default exactly: text the library did not translate.
//    Strings that also appear in the demo or docs sources are demo data and are only counted.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { ROOT, SECTION_CONSTANTS, englishStrings, englishTranslation, flattenStrings, outDir, parseArgs, textConstants, writeJson } from './lib.mjs';

const args = parseArgs();
const OUT = outDir(args);
const DOCS = path.join(ROOT, 'apps/docs');

// Keys whose value is a format or a number, not a text.
const KEEP = new Set(['dateFormat', 'firstDayOfWeek']);

/** ⟦Ŝàmƥļé ţéxţ {0}···⟧: accented, about 40% longer, placeholders kept as they are. */
function pseudo(text) {
    const accents = { a: 'à', c: 'ç', e: 'é', i: 'î', n: 'ñ', o: 'ô', s: 'š', u: 'û', y: 'ý', A: 'Å', C: 'Ç', E: 'É', I: 'Î', N: 'Ñ', O: 'Ö', S: 'Š', U: 'Ü', Y: 'Ý' };
    const body = text
        .split(/(\{[\w.]+\})/)
        .map((part) => (/^\{[\w.]+\}$/.test(part) ? part : part.replace(/[a-zA-Z]/g, (c) => accents[c] ?? c)))
        .join('');
    return `⟦${body}${'·'.repeat(Math.ceil(text.length * 0.4))}⟧`;
}

function pseudoValue(value, key = '', root = true) {
    // dateFormat and firstDayOfWeek are formats only at the root of the translation: StampDesigner has a dateFormat label.
    if (root && KEEP.has(key)) return value;
    if (typeof value === 'string') return pseudo(value);
    if (Array.isArray(value)) return value.map((item) => pseudoValue(item, '', false));
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, pseudoValue(v, k, key === '' && root)]));
    return value;
}

/** The pseudo-locale, a full `Translation`. */
export function pseudoLocale() {
    const constants = textConstants();
    const translation = pseudoValue(englishTranslation());
    for (const [section, name] of Object.entries(SECTION_CONSTANTS)) translation[section] = pseudoValue(constants[name]?.value ?? {});
    // aria keys that components read but default in their own constant (aria.copy from COPYBUTTON_DEFAULT_LABELS...).
    const staticFile = path.join(OUT, 'static.json');
    if (!fs.existsSync(staticFile)) execFileSync(process.execPath, [path.join(ROOT, 'scripts/i18n-audit/static.mjs'), '--out-dir', OUT], { stdio: 'inherit' });
    const audit = JSON.parse(fs.readFileSync(staticFile, 'utf8'));
    // The sections that components read with injectLabels('<section>', CONSTANT): their English defaults, as pseudo-texts.
    for (const entry of [...audit.components, ...audit.infrastructure]) {
        for (const { section, constant } of entry.labelSections ?? []) {
            // injectLabels('<section>', {}, ...): the component merges its own *_DEFAULT_LABELS constant.
            const name = constant && constants[constant] ? constant : entry.constantsUsed.find((used) => /DEFAULT_LABELS$/.test(used) && constants[used]);
            if (translation[section] === undefined && name) translation[section] = pseudoValue(constants[name].value, section, false);
        }
    }
    for (const component of audit.components) {
        for (const read of component.globalReads.filter((key) => key.startsWith('aria.'))) {
            const key = read.slice(5);
            if (translation.aria[key] !== undefined) continue;
            const source = component.constantsUsed.map((name) => constants[name]?.value).find((value) => value && typeof value[key] === 'string');
            if (source) translation.aria[key] = pseudo(source[key]);
        }
    }
    return translation;
}

const translation = pseudoLocale();
if (args['write-pseudo']) {
    writeJson(path.resolve(args['write-pseudo']), translation);
    console.log(`pseudo-locale written to ${args['write-pseudo']}`);
    process.exit(0);
}

const english = englishStrings();
// Short words (Yes, No, Wk...) are kept: they are real defaults too.
const englishList = [...english.keys()];

/** Component pages: the menu routes that have a demo folder in apps/docs/doc and a component folder in packages/core/src. */
function componentRoutes() {
    const menu = JSON.parse(fs.readFileSync(path.join(DOCS, 'assets/data/menu.json'), 'utf8'));
    const routes = [];
    const walk = (items) => {
        for (const item of items ?? []) {
            if (typeof item.routerLink === 'string') routes.push(item.routerLink);
            walk(item.children);
        }
    };
    walk(menu.data);
    return [...new Set(routes)].filter((route) => fs.existsSync(path.join(DOCS, 'doc', route.slice(1))) && fs.existsSync(path.join(ROOT, 'packages/core/src', route.slice(1))));
}

/** Text of the demo sources of a page and of the docs layout: strings found there are demo data. */
const sourceCache = new Map();
function sourcesOf(dir) {
    if (!sourceCache.has(dir)) {
        const read = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? read(path.join(d, e.name)) : /\.(ts|html|json)$/.test(e.name) ? [fs.readFileSync(path.join(d, e.name), 'utf8')] : [])) : []);
        sourceCache.set(dir, read(dir).join('\n'));
    }
    return sourceCache.get(dir);
}
const docsChrome = sourcesOf(path.join(DOCS, 'components')) + sourcesOf(path.join(DOCS, 'domain')) + sourcesOf(path.join(DOCS, 'service'));
const inSources = (text, route) => {
    const sources = sourcesOf(path.join(DOCS, 'doc', route.slice(1))) + docsChrome;
    return [`'${text}'`, `"${text}"`, `>${text}<`, `\`${text}\``].some((form) => sources.includes(form)) || sources.includes(`>\n${text}`) || new RegExp(`>\\s*${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*<`).test(sources);
};

// Runs in the page: text nodes and text attributes inside p-* hosts and body-level overlays
// that equal one of the English strings.
function collect({ englishList, attributes }) {
    const english = new Set(englishList);
    const appRoot = document.querySelector('[ng-version]');
    const hostOf = (el) => {
        for (let e = el; e && e !== document.body; e = e.parentElement) if (e.tagName.startsWith('P-')) return e.tagName.toLowerCase();
        let top = el;
        while (top.parentElement && top.parentElement !== document.body) top = top.parentElement;
        if (top.parentElement === document.body && top !== appRoot && !/^(SCRIPT|STYLE|LINK|NOSCRIPT|TEMPLATE)$/.test(top.tagName)) return `overlay:${(top.className && String(top.className).split(' ')[0]) || top.tagName.toLowerCase()}`;
        return null;
    };
    const hits = [];
    for (const el of document.body.querySelectorAll('*')) {
        const host = hostOf(el);
        if (!host) continue;
        for (const name of attributes) {
            const value = el.getAttribute(name)?.trim();
            if (value && english.has(value)) hits.push({ host, where: `@${name}`, text: value });
        }
        for (const node of el.childNodes) {
            if (node.nodeType !== Node.TEXT_NODE) continue;
            const value = node.textContent.replace(/\s+/g, ' ').trim();
            if (value && english.has(value)) hits.push({ host, where: 'text', text: value });
        }
    }
    return hits;
}

const ATTRIBUTES = ['aria-label', 'title', 'placeholder', 'alt', 'aria-roledescription', 'aria-valuetext', 'aria-description', 'aria-placeholder'];
const base = (args.base ?? 'http://localhost:4710').replace(/\/$/, '');
let routes = args.routes ? args.routes.split(',') : componentRoutes();
if (args.limit) routes = routes.slice(0, Number(args.limit));

const { chromium } = createRequire(path.join(DOCS, 'package.json'))('playwright');
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
await context.addInitScript((value) => {
    window.__EXHAUSTIVE_I18N_AUDIT__ = value;
}, translation);

const pages = [];
const started = Date.now();
const file = path.join(OUT, 'runtime.json');

/** Writes runtime.json; called after every page so that a partial crawl keeps its results. */
function save() {
    const summary = {
        base,
        pages: pages.length,
        of: routes.length,
        seconds: Math.round((Date.now() - started) / 1000),
        pagesWithErrors: pages.filter((p) => p.error).length,
        pagesWithoutPseudo: pages.filter((p) => !p.pseudoApplied).map((p) => p.route),
        untranslated: pages.reduce((sum, p) => sum + p.hits.length, 0),
        distinctStrings: new Set(pages.flatMap((p) => p.hits.map((h) => h.text))).size,
        pseudoKeys: flattenStrings(translation).length
    };
    writeJson(file, { generatedAt: new Date().toISOString(), summary, pages });
    return summary;
}

/** Rejects after ms: a page that hangs (a blocking dialog, an endless load) must not stop the crawl. */
const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error(`page timeout after ${ms / 1000}s`)), ms).unref());

for (const route of routes) {
    const page = await context.newPage();
    page.on('dialog', (dialog) => dialog.dismiss().catch(() => {}));
    const entry = { route, hits: [], demoMatches: 0, demoStrings: {}, overlaysOpened: 0, error: null, pseudoApplied: false };
    const found = new Map();
    const record = (hits) => {
        for (const hit of hits) {
            if (inSources(hit.text, route)) {
                entry.demoMatches++;
                entry.demoStrings[hit.text] = (entry.demoStrings[hit.text] ?? 0) + 1;
                continue;
            }
            const key = `${hit.host}|${hit.where}|${hit.text}`;
            if (!found.has(key)) found.set(key, { ...hit, sources: english.get(hit.text).slice(0, 3) });
        }
    };
    const visit = async () => {
        await page.goto(`${base}${route}?i18n-audit=pseudo`, { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(1500);
        // Render the lazy demos.
        await page.evaluate(async () => {
            for (let y = 0; y < document.body.scrollHeight; y += 700) {
                window.scrollTo(0, y);
                await new Promise((resolve) => setTimeout(resolve, 120));
            }
            window.scrollTo(0, 0);
        });
        await page.waitForTimeout(800);
        // The pseudo-locale is on when some ⟦ text is visible, or at least the hook ran.
        entry.pseudoApplied = await page.evaluate(() => document.body.innerHTML.includes('⟦'));
        record(await page.evaluate(collect, { englishList, attributes: ATTRIBUTES }));
        // Open the popups of the page, best effort: a click on the first triggers of the demos.
        const triggers = await page.$$('main [aria-haspopup]:not([aria-haspopup="false"]), main [aria-expanded="false"]');
        for (const trigger of triggers.slice(0, Number(args.overlays ?? 8))) {
            try {
                if (!(await trigger.isVisible())) continue;
                const url = page.url();
                await trigger.click({ timeout: 1500 });
                await page.waitForTimeout(400);
                entry.overlaysOpened++;
                record(await page.evaluate(collect, { englishList, attributes: ATTRIBUTES }));
                await page.keyboard.press('Escape');
                await page.waitForTimeout(150);
                if (page.url() !== url) await page.goto(url, { waitUntil: 'load' });
            } catch {
                // detached or covered trigger: skip it
            }
        }
    };
    try {
        await Promise.race([visit(), timeout(Number(args['page-timeout'] ?? 90) * 1000)]);
    } catch (error) {
        entry.error = String(error.message ?? error).split('\n')[0];
    }
    entry.hits = [...found.values()];
    pages.push(entry);
    console.log(
        `${route.padEnd(24)} ${String(entry.hits.length).padStart(3)} untranslated, ${entry.demoMatches} demo matches, ${entry.overlaysOpened} popups${entry.pseudoApplied ? '' : ', no pseudo text seen'}${entry.error ? `, error: ${entry.error}` : ''}`
    );
    save();
    await page.close().catch(() => {});
}
await browser.close();

const summary = save();
console.log(`i18n runtime audit: ${summary.pages} pages in ${summary.seconds}s, ${summary.untranslated} untranslated strings (${summary.distinctStrings} distinct) -> ${file}`);
