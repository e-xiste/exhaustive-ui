// Right-to-left check of the component styles (packages/styles/src): fails on physical CSS
// (left/right, margin-left, padding-right, border-left..., text-align: left, float: right,
// four-value shorthands whose left and right differ) so that new styles use logical properties
// (inset-inline-start, margin-inline-end, text-align: start...) and follow the reading direction.
//
// A declaration that really means a physical side (a map coordinate, a JS-positioned overlay,
// a position="left" option, a centring left: 50% + translateX(-50%)) is allowed with a comment
// on its line or around a block of lines:
//
//     left: 0; /* rtl-physical: positioned by absolutePosition() in page coordinates */
//
//     /* rtl-physical-begin: Leaflet panes and controls use map coordinates */
//     ...
//     /* rtl-physical-end */
//
// Declarations inside a :dir(rtl) / :dir(ltr) / [dir=...] rule are direction-specific already
// and are not reported. A logical property inside a :dir(rtl) rule is reported too: it flips twice.
//
//   node scripts/check-rtl-css.mjs [dir...]     (default: packages/styles/src and the style/ folders of packages/core/src)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ALLOW = /rtl-physical\s*:/;
const BEGIN = /rtl-physical-begin\s*:/;
const END = /rtl-physical-end/;
const DIRECTIONAL_SELECTOR = /:dir\((rtl|ltr)\)|\[dir=['"]?(rtl|ltr)/;

const PHYSICAL_PROPERTY = /^(left|right|(margin|padding|scroll-margin|scroll-padding)-(left|right)|border-(left|right)(-(width|style|color))?|border-(top|bottom)-(left|right)-radius)$/;
const PHYSICAL_VALUE = { 'text-align': /^(left|right)\b/, 'text-align-last': /^(left|right)\b/, float: /^(left|right)\b/, clear: /^(left|right)\b/ };
const FOUR_SIDES = /^(margin|padding|inset|border-width|border-style|border-color|scroll-margin|scroll-padding)$/;
const LOGICAL_PROPERTY = /^((margin|padding|border|inset|scroll-margin|scroll-padding)-inline(-start|-end)?(-(width|style|color))?|border-(start|end)-(start|end)-radius)$/;

/** Top-level space-separated tokens of a value (parentheses kept together). */
function tokens(value) {
    const out = [];
    let depth = 0;
    let current = '';
    for (const char of value) {
        if (char === '(') depth++;
        if (char === ')') depth--;
        if (/\s/.test(char) && depth === 0) {
            if (current) out.push(current);
            current = '';
        } else current += char;
    }
    if (current) out.push(current);
    return out;
}

/** Why a declaration is physical, or null. */
export function physicalReason(property, value) {
    property = property.toLowerCase();
    value = value.replace(/!important/, '').trim();
    if (PHYSICAL_PROPERTY.test(property)) return `${property} is physical`;
    if (PHYSICAL_VALUE[property]?.test(value)) return `${property}: ${value} is physical`;
    if (FOUR_SIDES.test(property)) {
        const parts = tokens(value);
        if (parts.length === 4 && parts[1] !== parts[3]) return `${property} has different left and right values`;
    }
    if (property === 'border-radius') {
        const corners = tokens(value.split('/')[0]);
        if (corners.length === 2 && corners[0] !== corners[1]) return 'border-radius has different left and right corners';
        if (corners.length === 3 && new Set(corners).size > 1) return 'border-radius has different left and right corners';
        if (corners.length === 4 && (corners[0] !== corners[1] || corners[2] !== corners[3])) return 'border-radius has different left and right corners';
    }
    return null;
}

/** Problems of one style source: [{ line, text, reason }]. */
export function checkSource(source) {
    const problems = [];
    const lines = source.split('\n');
    const selectors = [];
    let pending = '';
    let allowedBlock = false;

    lines.forEach((text, index) => {
        if (BEGIN.test(text)) allowedBlock = true;
        if (END.test(text)) allowedBlock = false;
        // drop comments, then read the line as selector text, declarations and braces
        const code = text.replace(/\/\*.*?\*\//g, '').replace(/^\s*\/\/.*$/, '');
        for (const part of code.split(/(?<=[{};])/)) {
            const trimmed = part.trim();
            if (!trimmed) continue;
            if (trimmed.endsWith('{')) {
                selectors.push(pending + ' ' + trimmed.slice(0, -1));
                pending = '';
            } else if (trimmed === '}') {
                selectors.pop();
                pending = '';
            } else {
                const declaration = /^([a-z-]+)\s*:\s*(.+?);?$/i.exec(trimmed);
                // a declaration only counts inside a rule; elsewhere it is selector text (a:hover...)
                if (declaration && selectors.length && trimmed.endsWith(';')) {
                    const [, property, value] = declaration;
                    const directional = selectors.some((selector) => DIRECTIONAL_SELECTOR.test(selector));
                    const allowed = allowedBlock || ALLOW.test(text);
                    if (!directional && !allowed) {
                        const reason = physicalReason(property, value);
                        if (reason) problems.push({ line: index + 1, text: text.trim(), reason });
                    }
                    if (directional && !allowed && /:dir\(rtl\)|\[dir=['"]?rtl/.test(selectors.at(-1)) && LOGICAL_PROPERTY.test(property.toLowerCase())) {
                        problems.push({ line: index + 1, text: text.trim(), reason: `${property} is logical inside a :dir(rtl) rule, so it flips twice` });
                    }
                } else if (!trimmed.endsWith(';')) {
                    pending += ' ' + trimmed;
                }
            }
        }
    });
    return problems;
}

/** Style sources under a directory; `styleOnly` keeps the files of style/ folders (component style classes). */
function* files(dir, styleOnly = false) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name !== 'node_modules') yield* files(full, styleOnly);
        } else if (/\.(ts|css|scss)$/.test(entry.name) && !/\.(test|spec)\.ts$/.test(entry.name) && (!styleOnly || path.basename(dir) === 'style')) yield full;
    }
}

const DEFAULT_DIRS = [
    { dir: 'packages/styles/src', styleOnly: false },
    { dir: 'packages/core/src', styleOnly: true }
];

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const dirs = process.argv.slice(2).length ? process.argv.slice(2).map((dir) => ({ dir, styleOnly: false })) : DEFAULT_DIRS;
    let count = 0;
    for (const { dir, styleOnly } of dirs) {
        for (const file of files(path.resolve(ROOT, dir), styleOnly)) {
            for (const problem of checkSource(fs.readFileSync(file, 'utf8'))) {
                count++;
                console.error(`${path.relative(ROOT, file)}:${problem.line}  ${problem.text}  (${problem.reason})`);
            }
        }
    }
    if (count) {
        console.error(
            `\n${count} physical CSS declaration(s). Use logical properties (inset-inline-start/end, margin-inline-*, padding-inline-*, border-inline-*, border-start-start-radius..., text-align: start/end, float: inline-start), or, when the side is really physical, add /* rtl-physical: reason */ on the line.`
        );
        process.exit(1);
    }
    console.log('RTL check: no physical CSS declarations.');
}
