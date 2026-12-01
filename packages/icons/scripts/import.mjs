#!/usr/bin/env node
/**
 * Merges drawn icons into data/round.json and data/sharp.json, then regenerates the sources.
 *
 *   node scripts/import.mjs <dir...>
 *
 * Each <dir> is one of:
 * - a JSON file in the group format below (for instance a merged `all.json`)
 * - a group folder holding an `icons.json` file: { "round": { "<name>": { "stroke", "solid" } }, "sharp": { ... } }
 * - a folder of group folders (e.g. `full/`): every `<group>/icons.json` below it is merged
 * - a prototype folder with `regular/*.svg` and `solid/*.svg`, preceded by `--style=round` or `--style=sharp`
 *
 * An icon already in the data is replaced. Nothing is written when any icon is invalid.
 */
import fs from 'node:fs';
import path from 'node:path';
import { STYLES, readData, validate, writeData } from './shared.mjs';
import { generate } from './generate.mjs';

const pathOf = (svg) => {
    const paths = [...svg.matchAll(/<path\b[^>]*?\sd="([^"]+)"/g)].map((m) => m[1]);
    if (paths.length !== 1) throw new Error(`expected one <path>, found ${paths.length}`);
    return paths[0].trim();
};

function fromGroup(file, data) {
    const json = JSON.parse(fs.readFileSync(file, 'utf8'));
    let count = 0;
    for (const style of Object.keys(STYLES)) {
        for (const [name, icon] of Object.entries(json[style] ?? {})) {
            data[style][name] = { stroke: icon.stroke.trim(), solid: icon.solid == null ? null : icon.solid.trim() };
            count++;
        }
    }
    return count;
}

function fromSvg(dir, style, data) {
    if (!STYLES[style]) throw new Error(`${dir}: pass --style=round or --style=sharp before a folder of SVG files`);
    let count = 0;
    for (const file of fs.readdirSync(path.join(dir, 'regular')).filter((f) => f.endsWith('.svg'))) {
        const name = file.slice(0, -4);
        const solidFile = path.join(dir, 'solid', file);
        const read = (f) => {
            try {
                return pathOf(fs.readFileSync(f, 'utf8'));
            } catch (error) {
                throw new Error(`${f}: ${error.message}`);
            }
        };
        data[style][name] = { stroke: read(path.join(dir, 'regular', file)), solid: fs.existsSync(solidFile) ? read(solidFile) : null };
        count++;
    }
    return count;
}

export function importDirs(args) {
    const data = Object.fromEntries(Object.keys(STYLES).map((style) => [style, readData(style)]));
    let style;
    let count = 0;
    for (const arg of args) {
        if (arg.startsWith('--style=')) {
            style = arg.slice('--style='.length);
            continue;
        }
        const dir = path.resolve(arg);
        if (dir.endsWith('.json') && fs.statSync(dir).isFile()) count += fromGroup(dir, data);
        else if (fs.existsSync(path.join(dir, 'icons.json'))) count += fromGroup(path.join(dir, 'icons.json'), data);
        else if (fs.existsSync(path.join(dir, 'regular'))) count += fromSvg(dir, style, data);
        else {
            const groups = fs
                .readdirSync(dir, { withFileTypes: true })
                .filter((e) => e.isDirectory() && fs.existsSync(path.join(dir, e.name, 'icons.json')))
                .map((e) => path.join(dir, e.name, 'icons.json'));
            if (!groups.length) throw new Error(`${dir}: no icons.json, group folders or regular/ SVG folder found`);
            for (const file of groups) count += fromGroup(file, data);
        }
    }
    const problems = Object.entries(data).flatMap(([s, icons]) => Object.entries(icons).flatMap(([name, icon]) => validate(s, name, icon)));
    if (problems.length) throw new Error(`invalid icons, nothing written:\n${problems.join('\n')}`);
    for (const s of Object.keys(STYLES)) writeData(s, data[s]);
    return count;
}

if (import.meta.url === `file://${process.argv[1]}`) {
    const args = process.argv.slice(2);
    if (!args.length) {
        console.error('usage: node scripts/import.mjs [--style=round|sharp] <dir...>');
        process.exit(1);
    }
    try {
        const count = importDirs(args);
        const files = await generate();
        console.log(`imported ${count} icon entries, generated ${files.length} files`);
    } catch (error) {
        console.error(error.message);
        process.exit(1);
    }
}
