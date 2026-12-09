// Combines static.json, locales.json and runtime.json (when present) of the out dir into
// audit.json and a Markdown report, audit.md, ordered by phase of the i18n work.
//
//   node scripts/i18n-audit/report.mjs [--out-dir dir]   -> <dir>/audit.md, <dir>/audit.json
import fs from 'node:fs';
import path from 'node:path';
import { outDir, parseArgs, writeJson } from './lib.mjs';

const args = parseArgs();
const OUT = outDir(args);
const read = (name) => (fs.existsSync(path.join(OUT, name)) ? JSON.parse(fs.readFileSync(path.join(OUT, name), 'utf8')) : null);
const statics = read('static.json');
const locales = read('locales.json');
const runtime = read('runtime.json');
if (!statics || !locales) {
    console.error(`Run static.mjs and locales.mjs with --out-dir ${OUT} first.`);
    process.exit(2);
}

const lines = [];
const out = (...text) => lines.push(...text);
const list = (items) => items.join(', ') || 'none';
const comps = statics.components;
const everything = [...comps, ...statics.infrastructure];

out('# ExhaustiveUI i18n audit', '', `Generated ${new Date().toISOString()} by scripts/i18n-audit. ${comps.length} component folders, ${statics.infrastructure.length} infrastructure folders, ${locales.summary.locales} locale files.`, '');

// Phase 1 ------------------------------------------------------------------------------
out('## Phase 1: one global key per component (labels > translation > English)', '');
const phase = statics.summary.phase1;
const describe = {
    'labels+global': 'labels input and a global key merged (check the order labels > global > defaults)',
    'labels-only': 'labels input and defaults, NO global key: add a Translation key and merge it',
    'global-only': 'read the global translation but have no labels input: add `labels`',
    'hardcoded-only': 'hardcoded text only: add defaults, labels and a global key',
    'no-text': 'no default text found'
};
for (const [kind, text] of Object.entries(describe)) out(`- **${kind}** (${phase[kind]?.length ?? 0}): ${text}. ${list(phase[kind] ?? [])}`);
out('', '### Global keys read today', '', '| Component | labels | reactive | constants | global keys read |', '|---|---|---|---|---|');
for (const c of comps.filter((c) => c.phase1 !== 'no-text')) out(`| ${c.name} | ${c.labelsInput ? 'yes' : 'no'} | ${c.reactiveTranslation ? 'yes' : 'snapshot'} | ${c.constantsUsed.join(' ') || '-'} | ${c.globalReads.join(' ') || '-'} |`);
out('', '"snapshot" means the component reads `config.translation` without `translationObserver`: a later setTranslation does not update it.', '');

out('### Hardcoded user-visible strings', '');
const hardcoded = everything.flatMap((c) => c.hardcoded.map((h) => ({ ...h, component: c.name })));
const byKind = Object.groupBy(hardcoded, (h) => h.kind);
for (const [kind, items] of Object.entries(byKind)) {
    out(`#### ${kind} (${items.length})`, '');
    for (const h of items) out(`- ${h.component}: \`${h.text.slice(0, 100).replace(/\n/g, ' ')}\`${h.attribute ? ` (${h.attribute})` : ''} - ${h.at}`);
    out('');
}
out('### String inputs with an English default', '');
for (const c of comps) for (const i of c.inputDefaults) out(`- ${c.name}.${i.input} = \`${i.text}\` - ${i.at}`);
out('', '### Text inputs (names) per component', '', 'Inputs whose name ends with Label, Message, Text, Placeholder or Title (plus currentPageReportTemplate): candidates for keys of the component.', '');
for (const c of comps.filter((c) => c.textInputs.length)) out(`- ${c.name}: ${c.textInputs.map((t) => t.input + (t.default && t.default !== 'undefined' ? `=${t.default}` : '')).join(', ')}`);

out('', '### Plural-sensitive messages', '', `Global translation: ${statics.summary.globalPlurals.map((p) => `${p.key} \`${p.text}\``).join(', ')}`, '');
for (const c of comps) for (const p of c.plurals) out(`- ${c.name} ${p.constant}.${p.key}: \`${p.text}\``);

// Phase 2 ------------------------------------------------------------------------------
out('', '## Phase 2: DateAdapter (Date usage)', '', '| Folder | calls | kinds |', '|---|---|---|');
for (const c of everything.filter((c) => c.date.length).sort((a, b) => b.date.length - a.date.length)) {
    const kinds = Object.entries(Object.groupBy(c.date, (d) => d.kind)).map(([k, v]) => `${k} ${v.length}`);
    out(`| ${c.name} | ${c.date.length} | ${kinds.join(', ')} |`);
}

// Phase 3 ------------------------------------------------------------------------------
out('', '## Phase 3: Intl locale sources and collation', '', '### Intl and toLocale*String', '', '| Folder | API | locale source | where |', '|---|---|---|---|');
for (const c of everything) for (const i of c.intl) out(`| ${c.name} | ${i.api} | ${i.locale} | ${i.at} |`);
out('', '### Case-insensitive matching and sorting (Intl.Collator candidates)', '');
for (const c of everything) {
    const candidates = c.collation.filter((x) => x.candidate);
    if (candidates.length) out(`- ${c.name}: ${candidates.map((x) => `${x.kind}${x.usedIn ? `>${x.usedIn}` : ''}${x.localeArg ? `(${x.localeArg})` : '()'} in ${x.context} ${x.at.split(':').at(-1) ? `L${x.at.split(':').at(-1)}` : ''}`).join('; ')}`);
}
out('', `Other case conversions (keys, tag names, file extensions...): ${everything.reduce((s, c) => s + c.collation.filter((x) => !x.candidate).length, 0)}, listed in audit.json.`);

// Phase 4 ------------------------------------------------------------------------------
const ls = locales.summary;
out('', '## Phase 4: locale files', '', `${ls.locales} files, ${ls.expectedLeaves} expected keys (interface + English keys of the index sections).`, '');
out(`- Top-level keys missing from every file: ${list(ls.topLevelMissingEverywhere)}`);
out(`- aria keys missing from every file: ${list(ls.ariaMissingEverywhere)}`);
out(`- Keys of the interface without an English default in exhaustive.ts: ${list(ls.interfaceWithoutEnglish)}`);
out(`- Complete files: ${list(ls.complete)}`, '');
const unknown = Object.entries(
    Object.groupBy(
        locales.locales.flatMap((l) => l.unknown.map((key) => ({ key, code: l.code }))),
        (x) => x.key
    )
).map(([key, v]) => `${key} (${v.length})`);
out(`- Keys in locale files that the interface does not declare: ${list(unknown)}`, '');
out('| File | missing | unknown | placeholder mismatches | same as English | empty |', '|---|---|---|---|---|---|');
for (const l of locales.locales) out(`| ${l.file} | ${l.missing.length} | ${l.unknown.length} | ${l.placeholderMismatch.map((p) => p.key).join(' ') || 0} | ${l.sameAsEnglish.map((p) => p.key).join(' ') || 0} | ${l.empty.length} |`);

// Phase 5 ------------------------------------------------------------------------------
out('', '## Phase 5: RTL', '', '| Folder | RTL code refs | physical CSS | logical CSS | translateX | rtl selectors |', '|---|---|---|---|---|---|');
for (const c of comps.filter((c) => c.css.physical || c.css.translateX || c.rtl.length || c.css.rtlSelectors)) out(`| ${c.name} | ${c.rtl.length} | ${c.css.physical} | ${c.css.logical} | ${c.css.translateX} | ${c.css.rtlSelectors} |`);

// Runtime ------------------------------------------------------------------------------
out('', '## Runtime crawl (pseudo-locale)', '');
if (!runtime) out('Not run: no runtime.json in the out dir.');
else {
    const rs = runtime.summary;
    out(`${rs.pages} pages crawled on ${rs.base} in ${rs.seconds}s; ${rs.untranslated} untranslated strings (${rs.distinctStrings} distinct); ${rs.pagesWithErrors} pages with errors; pseudo-locale not seen on: ${list(rs.pagesWithoutPseudo)}.`, '');
    out('| Page | untranslated | demo matches | popups | strings (host where: text) |', '|---|---|---|---|---|');
    for (const p of runtime.pages)
        out(
            `| ${p.route} | ${p.hits.length} | ${p.demoMatches} | ${p.overlaysOpened} | ${p.hits
                .map((h) => `${h.host} ${h.where}: ${h.text}`)
                .join('; ')
                .slice(0, 600)}${p.error ? ` ERROR ${p.error}` : ''} |`
        );
}

fs.writeFileSync(path.join(OUT, 'audit.md'), lines.join('\n') + '\n');
writeJson(path.join(OUT, 'audit.json'), { static: statics, locales, runtime });
console.log(`i18n audit report -> ${path.join(OUT, 'audit.md')}, ${path.join(OUT, 'audit.json')}`);
