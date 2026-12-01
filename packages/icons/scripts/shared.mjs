import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_DIR = path.join(ROOT, 'data');
export const SRC_DIR = path.join(ROOT, 'src');

/** Style name -> the one-letter code stored in each icon constant. */
export const STYLES = { round: 'r', sharp: 's' };

/** Budget of one stroke path, in bytes of raw `d` data. */
export const MAX_STROKE_BYTES = 700;

const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const PATH = /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s-]+$/;

export const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

export function readData(style) {
    const file = path.join(DATA_DIR, `${style}.json`);
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
}

export function writeData(style, data) {
    const sorted = Object.fromEntries(
        Object.keys(data)
            .sort()
            .map((name) => [name, data[name]])
    );
    fs.writeFileSync(path.join(DATA_DIR, `${style}.json`), JSON.stringify(sorted, null, 4) + '\n');
}

/**
 * Checks one icon entry and returns the list of problems (empty when valid).
 */
export function validate(style, name, icon) {
    const problems = [];
    const where = `${style}/${name}`;
    if (!NAME.test(name)) problems.push(`${where}: the name must be kebab case`);
    if (name.endsWith('-solid')) problems.push(`${where}: "-solid" is reserved for the solid constants`);
    if (!icon || typeof icon.stroke !== 'string' || !icon.stroke.trim()) problems.push(`${where}: missing stroke path`);
    else if (!PATH.test(icon.stroke)) problems.push(`${where}: the stroke path has characters outside the path grammar`);
    else if (Buffer.byteLength(icon.stroke) > MAX_STROKE_BYTES) problems.push(`${where}: the stroke path is ${Buffer.byteLength(icon.stroke)} bytes, over the ${MAX_STROKE_BYTES} bytes budget`);
    if (icon && icon.solid !== null && (typeof icon.solid !== 'string' || !PATH.test(icon.solid))) problems.push(`${where}: solid must be a path or null`);
    return problems;
}
