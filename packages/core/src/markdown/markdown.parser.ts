import type { MarkdownAlign, MarkdownBlock, MarkdownDocument, MarkdownHeading, MarkdownInline, MarkdownListItem, MarkdownParseOptions, MarkdownUrlTransform } from '@exhaustive-ui/core/types/markdown';

/*
 * A small GitHub flavoured Markdown parser, without dependency, that runs the same way on the server and in the browser.
 * It builds a tree that the component renders with Angular templates, so the Markdown never goes through innerHTML,
 * except raw HTML when allowHtml is enabled, which Angular sanitizes.
 */

interface LinkReference {
    href: string;
    title: string | null;
}

interface Context {
    refs: Map<string, LinkReference>;
    allowHtml: boolean;
    breaks: boolean;
    urlTransform: MarkdownUrlTransform | null;
}

type Proto =
    | { t: 'heading'; level: number; text: string }
    | { t: 'paragraph'; text: string }
    | { t: 'code'; language: string; code: string; closed: boolean }
    | { t: 'blockquote'; children: Proto[] }
    | { t: 'list'; ordered: boolean; start: number; loose: boolean; items: { task: boolean; checked: boolean; children: Proto[] }[] }
    | { t: 'table'; align: MarkdownAlign[]; header: string[]; rows: string[][] }
    | { t: 'hr' }
    | { t: 'html'; html: string };

interface Entry {
    proto: Proto;
    start: number;
    end: number;
}

let itemSequence = 0;

const BLANK = /^[ \t]*$/;
const ATX = /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/;
const FENCE = /^( {0,3})(`{3,}|~{3,})(.*)$/;
const FENCE_CLOSE = /^ {0,3}(`{3,}|~{3,})[ \t]*$/;
const HR = /^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/;
const QUOTE = /^ {0,3}>(.*)$/;
const LIST = /^( {0,3})([-+*]|(\d{1,9})([.)]))(?=[ \t]|$)([ \t]*)(.*)$/;
const SETEXT = /^ {0,3}(=+|-+)[ \t]*$/;
const TABLE_DELIMITER = /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/;
const HTML_BLOCK = /^ {0,3}(?:<!--|<\/?[a-zA-Z][a-zA-Z0-9-]*(?:[\s/>]|$))/;
const DEFINITION = /^ {0,3}\[((?:[^\\\]]|\\.){1,999})\]:[ \t]*(?:\n[ \t]*)?(<[^<>\n]*>|\S+)(?:(?:[ \t]+|[ \t]*\n[ \t]*)("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\((?:[^()\\]|\\.)*\)))?[ \t]*(?:\n|$)/;
const ASCII_PUNCTUATION = /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/;
const PUNCTUATION = /[\p{P}\p{S}]/u;
const WHITESPACE = /\s/;
const INLINE_HTML = /<(?:[a-zA-Z][a-zA-Z0-9-]*(?:\s+[a-zA-Z_:][a-zA-Z0-9_.:-]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*\/?>|\/[a-zA-Z][a-zA-Z0-9-]*\s*>|!--[\s\S]*?-->)/y;
const URI_AUTOLINK = /<([a-zA-Z][a-zA-Z0-9+.-]{1,31}:[^\s<>]*)>/y;
const EMAIL_AUTOLINK = /<([a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)>/y;
const ENTITY = /&(#[0-9]{1,7}|#[xX][0-9a-fA-F]{1,6}|[a-zA-Z][a-zA-Z0-9]{1,31});/y;
const EXTENDED_AUTOLINK = /(?:https?:\/\/|www\.)[^\s<]+|[a-zA-Z0-9._+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}/g;

const ENTITIES: Record<string, string> = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
    copy: '©',
    reg: '®',
    trade: '™',
    hellip: '…',
    mdash: '—',
    ndash: '–',
    laquo: '«',
    raquo: '»',
    ldquo: '“',
    rdquo: '”',
    lsquo: '‘',
    rsquo: '’',
    middot: '·',
    bull: '•',
    deg: '°',
    times: '×',
    divide: '÷',
    euro: '€',
    larr: '←',
    rarr: '→',
    uarr: '↑',
    darr: '↓',
    check: '✓'
};

const isBlank = (line: string | undefined) => line === undefined || BLANK.test(line);

const indentOf = (line: string) => {
    let i = 0;
    while (line[i] === ' ') i++;
    return i;
};

const stripIndent = (line: string, count: number) => {
    let i = 0;
    while (i < count && line[i] === ' ') i++;
    return line.slice(i);
};

/** Expands the tabs of the indentation to spaces, with tab stops every 4 columns. */
const expandTabs = (line: string) => {
    if (!line.includes('\t')) {
        return line;
    }
    let column = 0;
    let i = 0;
    let prefix = '';
    for (; i < line.length; i++) {
        const c = line[i];
        if (c === ' ') {
            prefix += ' ';
            column++;
        } else if (c === '\t') {
            const width = 4 - (column % 4);
            prefix += ' '.repeat(width);
            column += width;
        } else {
            break;
        }
    }
    return prefix + line.slice(i);
};

const unescapeText = (text: string) => text.replace(/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g, '$1').replace(/&(#[0-9]{1,7}|#[xX][0-9a-fA-F]{1,6}|[a-zA-Z][a-zA-Z0-9]{1,31});/g, (all, name) => decodeEntity(name) ?? all);

function decodeEntity(name: string): string | null {
    if (name[0] === '#') {
        const code = name[1] === 'x' || name[1] === 'X' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
        if (!code || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) {
            return '�';
        }
        return String.fromCodePoint(code);
    }
    return ENTITIES[name] ?? null;
}

const normalizeLabel = (label: string) => label.trim().replace(/\s+/g, ' ').toLowerCase();

interface ListMarker {
    ordered: boolean;
    char: string;
    start: number;
    contentIndent: number;
    content: string;
    empty: boolean;
}

function listMarker(line: string): ListMarker | null {
    const m = LIST.exec(line);
    if (!m) {
        return null;
    }
    const indent = m[1].length;
    const markerLength = m[2].length;
    let spaces = m[5].length;
    let content = m[6];
    if (!content) {
        spaces = 1;
    } else if (spaces > 4) {
        content = ' '.repeat(spaces - 1) + content;
        spaces = 1;
    }
    return { ordered: !!m[3], char: m[3] ? m[4] : m[2], start: m[3] ? parseInt(m[3], 10) : 1, contentIndent: indent + markerLength + spaces, content, empty: !m[6] };
}

function isFence(line: string) {
    const m = FENCE.exec(line);
    return !!m && !(m[2][0] === '`' && m[3].includes('`'));
}

/** Whether a line starts a block that interrupts a paragraph. */
function interruptsParagraph(line: string, allowHtml: boolean) {
    if (ATX.test(line) || isFence(line) || HR.test(line) || QUOTE.test(line)) {
        return true;
    }
    const marker = listMarker(line);
    if (marker && !marker.empty && (!marker.ordered || marker.start === 1)) {
        return true;
    }
    return allowHtml && HTML_BLOCK.test(line);
}

/** Splits a table row on the pipes that are not escaped. */
function splitRow(line: string): string[] {
    let row = line.trim();
    if (row.startsWith('|')) {
        row = row.slice(1);
    }
    if (row.endsWith('|') && !row.endsWith('\\|')) {
        row = row.slice(0, -1);
    }
    const cells: string[] = [];
    let current = '';
    for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === '\\' && row[i + 1] === '|') {
            current += '|';
            i++;
        } else if (c === '|') {
            cells.push(current.trim());
            current = '';
        } else {
            current += c;
        }
    }
    cells.push(current.trim());
    return cells;
}

function alignOf(cell: string): MarkdownAlign {
    const left = cell.startsWith(':');
    const right = cell.endsWith(':');
    return left && right ? 'center' : right ? 'right' : left ? 'left' : null;
}

/** Whether the lines end inside a fenced code block that is still open. */
function endsInsideFence(lines: string[]) {
    let open: string | null = null;
    for (const line of lines) {
        if (open) {
            const close = FENCE_CLOSE.exec(line);
            if (close && close[1][0] === open[0] && close[1].length >= open.length) {
                open = null;
            }
        } else if (isFence(line)) {
            open = FENCE.exec(line)![2];
        }
    }
    return open !== null;
}

interface BlockOptions {
    allowHtml: boolean;
    refs: Map<string, LinkReference>;
    /** Whether the lines reach the end of a document that is still being written. */
    streamingTail: boolean;
}

/** Extracts the link reference definitions at the start of a paragraph, returns the rest. */
function extractDefinitions(text: string, refs: Map<string, LinkReference>): string {
    let rest = text;
    let m: RegExpExecArray | null;
    while ((m = DEFINITION.exec(rest))) {
        const label = normalizeLabel(m[1]);
        if (!label) {
            break;
        }
        let href = m[2];
        if (href.startsWith('<')) {
            href = href.slice(1, -1);
        }
        if (!refs.has(label)) {
            refs.set(label, { href: unescapeText(href), title: m[3] ? unescapeText(m[3].slice(1, -1)) : null });
        }
        rest = rest.slice(m[0].length);
    }
    return rest;
}

function parseBlocks(lines: string[], options: BlockOptions): Entry[] {
    const entries: Entry[] = [];
    const { allowHtml, refs } = options;
    let i = 0;

    const push = (proto: Proto, start: number) => entries.push({ proto, start, end: i });

    while (i < lines.length) {
        const line = lines[i];
        if (isBlank(line)) {
            i++;
            continue;
        }
        const start = i;
        let m: RegExpExecArray | null;

        // indented code
        if (indentOf(line) >= 4) {
            const code: string[] = [];
            while (i < lines.length && (isBlank(lines[i]) || indentOf(lines[i]) >= 4)) {
                code.push(stripIndent(lines[i], 4));
                i++;
            }
            while (code.length && isBlank(code[code.length - 1])) {
                code.pop();
                i--;
            }
            push({ t: 'code', language: '', code: code.join('\n'), closed: true }, start);
            continue;
        }

        // fenced code
        if (isFence(line)) {
            m = FENCE.exec(line)!;
            const fenceIndent = m[1].length;
            const marker = m[2];
            const info = unescapeText(m[3].trim());
            const body: string[] = [];
            let closed = false;
            i++;
            while (i < lines.length) {
                const close = FENCE_CLOSE.exec(lines[i]);
                if (close && close[1][0] === marker[0] && close[1].length >= marker.length) {
                    closed = true;
                    i++;
                    break;
                }
                body.push(stripIndent(lines[i], fenceIndent));
                i++;
            }
            push({ t: 'code', language: info.split(/\s+/)[0] ?? '', code: body.join('\n'), closed }, start);
            continue;
        }

        // ATX heading
        if ((m = ATX.exec(line))) {
            const text = (m[2] ?? '').replace(/(?:^|[ \t]+)#+[ \t]*$/, '').trim();
            i++;
            push({ t: 'heading', level: m[1].length, text }, start);
            continue;
        }

        if (HR.test(line)) {
            i++;
            push({ t: 'hr' }, start);
            continue;
        }

        // blockquote, with lazy continuation lines
        if (QUOTE.test(line)) {
            const inner: string[] = [];
            while (i < lines.length) {
                const current = lines[i];
                const q = QUOTE.exec(current);
                if (q) {
                    inner.push(expandTabs(q[1].startsWith(' ') ? q[1].slice(1) : q[1]));
                    i++;
                    continue;
                }
                const previous = inner[inner.length - 1];
                if (!isBlank(current) && !isBlank(previous) && !interruptsParagraph(current, allowHtml) && indentOf(previous) < 4 && !endsInsideFence(inner)) {
                    inner.push(current);
                    i++;
                    continue;
                }
                break;
            }
            push({ t: 'blockquote', children: parseBlocks(inner, { ...options, streamingTail: options.streamingTail && i >= lines.length }).map((e) => e.proto) }, start);
            continue;
        }

        // list
        const first = listMarker(line);
        if (first) {
            const items: { lines: string[]; blankAfter: boolean; task: boolean; checked: boolean }[] = [];
            while (i < lines.length) {
                const marker = listMarker(lines[i]);
                if (!marker || marker.ordered !== first.ordered || marker.char !== first.char || HR.test(lines[i])) {
                    break;
                }
                const itemLines = [marker.content];
                i++;
                while (i < lines.length) {
                    const current = lines[i];
                    if (isBlank(current)) {
                        // an empty item ends at the first blank line
                        if (itemLines.length === 1 && marker.empty) {
                            break;
                        }
                        itemLines.push('');
                        i++;
                        continue;
                    }
                    if (indentOf(current) >= marker.contentIndent) {
                        itemLines.push(stripIndent(current, marker.contentIndent));
                        i++;
                        continue;
                    }
                    const previous = itemLines[itemLines.length - 1];
                    if (!isBlank(previous) && !interruptsParagraph(current, allowHtml) && !listMarker(current) && !endsInsideFence(itemLines) && indentOf(previous) < 4) {
                        itemLines.push(current.trimStart());
                        i++;
                        continue;
                    }
                    break;
                }
                let trailing = 0;
                while (itemLines.length > 1 && isBlank(itemLines[itemLines.length - 1])) {
                    itemLines.pop();
                    trailing++;
                }
                i -= trailing;
                let task = false;
                let checked = false;
                const taskMatch = /^\[([ xX])\](?:[ \t]+|$)/.exec(itemLines[0]);
                if (taskMatch && (itemLines[0].length > taskMatch[0].length || itemLines.length > 1 || taskMatch[0].length > 3)) {
                    task = true;
                    checked = taskMatch[1] !== ' ';
                    itemLines[0] = itemLines[0].slice(taskMatch[0].length);
                }
                // blank lines between this item and the next one
                let next = i;
                while (next < lines.length && isBlank(lines[next])) next++;
                const blankAfter = next > i;
                items.push({ lines: itemLines, blankAfter, task, checked });
                if (blankAfter) {
                    const following = lines[next] !== undefined ? listMarker(lines[next]) : null;
                    if (following && following.ordered === first.ordered && following.char === first.char && !HR.test(lines[next])) {
                        i = next;
                    } else {
                        break;
                    }
                }
            }
            let loose = items.some((item, index) => item.blankAfter && index < items.length - 1);
            const parsed = items.map((item, index) => {
                const children = parseBlocks(item.lines, { ...options, streamingTail: options.streamingTail && index === items.length - 1 && i >= lines.length });
                for (let k = 1; k < children.length; k++) {
                    if (children[k].start > children[k - 1].end) {
                        loose = true;
                    }
                }
                return { task: item.task, checked: item.checked, children: children.map((e) => e.proto) };
            });
            push({ t: 'list', ordered: first.ordered, start: first.start, loose, items: parsed }, start);
            continue;
        }

        // raw HTML block
        if (allowHtml && HTML_BLOCK.test(line)) {
            const html: string[] = [];
            if (/^ {0,3}<!--/.test(line)) {
                while (i < lines.length) {
                    html.push(lines[i]);
                    i++;
                    if (html[html.length - 1].includes('-->')) break;
                }
            } else {
                while (i < lines.length && !isBlank(lines[i])) {
                    html.push(lines[i]);
                    i++;
                }
            }
            push({ t: 'html', html: html.join('\n') }, start);
            continue;
        }

        // table
        if (line.includes('|') && i + 1 < lines.length && lines[i + 1].includes('|') && TABLE_DELIMITER.test(lines[i + 1])) {
            const header = splitRow(line);
            const delimiter = splitRow(lines[i + 1]);
            if (header.length === delimiter.length) {
                i += 2;
                const rows: string[][] = [];
                while (i < lines.length && !isBlank(lines[i]) && !interruptsParagraph(lines[i], allowHtml)) {
                    const cells = splitRow(lines[i]);
                    rows.push(header.map((_, k) => cells[k] ?? ''));
                    i++;
                }
                push({ t: 'table', align: delimiter.map(alignOf), header, rows }, start);
                continue;
            }
        }

        // a table still being written: its header row, maybe with the start of the delimiter row
        if (options.streamingTail && line.includes('|')) {
            const nextLine = lines[i + 1];
            const last = i === lines.length - 1 && line.trimStart().startsWith('|');
            const partialDelimiter = i === lines.length - 2 && /^ {0,3}[|: \t-]*$/.test(nextLine) && nextLine.includes('-');
            if (last || partialDelimiter) {
                const header = splitRow(line);
                i = lines.length;
                push({ t: 'table', align: header.map(() => null), header, rows: [] }, start);
                continue;
            }
        }

        // paragraph, maybe a setext heading or the header of a table
        const text: string[] = [];
        let setext = 0;
        while (i < lines.length) {
            const current = lines[i];
            if (isBlank(current)) break;
            if (text.length) {
                const s = SETEXT.exec(current);
                if (s) {
                    if (options.streamingTail && i === lines.length - 1 && s[1].length < 3 && s[1][0] === '-') {
                        // could be the start of a list item or a table: wait for the next characters
                        i++;
                        break;
                    }
                    setext = s[1][0] === '=' ? 1 : 2;
                    i++;
                    break;
                }
                if (interruptsParagraph(current, allowHtml)) break;
                if (current.includes('|') && lines[i + 1]?.includes('|') && TABLE_DELIMITER.test(lines[i + 1]) && splitRow(current).length === splitRow(lines[i + 1]).length) break;
            }
            text.push(current.trimStart());
            i++;
        }
        const content = extractDefinitions(text.join('\n'), refs);
        if (setext && content.trim()) {
            push({ t: 'heading', level: setext, text: content.trim() }, start);
        } else if (content.trim()) {
            push({ t: 'paragraph', text: content.replace(/[ \t]+$/, '') }, start);
        } else if (setext === 2) {
            push({ t: 'hr' }, start);
        }
    }
    return entries;
}

/******************** Inline ********************/

type Item = { k: 'text'; v: string } | { k: 'node'; n: MarkdownInline } | { k: 'delim'; ch: string; count: number; orig: number; open: boolean; close: boolean } | { k: 'bracket'; image: boolean; active: boolean; pos: number };

function matchAt(re: RegExp, src: string, index: number): RegExpExecArray | null {
    re.lastIndex = index;
    return re.exec(src);
}

/** Checks a URL of a link or an image: only http, https, mailto, tel, relative URLs and images in data URLs are kept. */
export function sanitizeMarkdownUrl(url: string, kind: 'link' | 'image', transform?: MarkdownUrlTransform | null): string | null {
    const trimmed = url.trim();
    const normalized = trimmed.replace(/[\u0000- \u007f]+/g, '').toLowerCase();
    const scheme = /^([a-z][a-z0-9+.-]*):/.exec(normalized)?.[1];
    const safe = !scheme || ['http', 'https', 'mailto', 'tel'].includes(scheme) || (kind === 'image' && /^data:image\/(?:png|gif|jpe?g|webp|avif);/.test(normalized));
    if (!safe) {
        return null;
    }
    return transform ? transform(trimmed, kind) : trimmed;
}

const isExternal = (href: string | null) => !!href && /^(?:https?:)?\/\//i.test(href);

export function markdownPlainText(nodes: MarkdownInline[]): string {
    let text = '';
    for (const node of nodes) {
        switch (node.type) {
            case 'text':
            case 'code':
                text += node.text;
                break;
            case 'image':
                text += node.alt;
                break;
            case 'br':
                text += '\n';
                break;
            case 'html':
                break;
            default:
                text += markdownPlainText(node.children);
        }
    }
    return text;
}

function parseLinkTail(src: string, pos: number, label: string, ctx: Context): { href: string; title: string | null; end: number } | null {
    if (src[pos] === '(') {
        let i = pos + 1;
        while (i < src.length && WHITESPACE.test(src[i])) i++;
        let href = '';
        if (src[i] === '<') {
            const close = src.indexOf('>', i);
            if (close < 0 || src.slice(i + 1, close).includes('\n')) return null;
            href = src.slice(i + 1, close);
            i = close + 1;
        } else {
            let depth = 0;
            const begin = i;
            while (i < src.length) {
                const c = src[i];
                if (c === '\\' && ASCII_PUNCTUATION.test(src[i + 1] ?? '')) {
                    i += 2;
                    continue;
                }
                if (WHITESPACE.test(c) || c.charCodeAt(0) < 0x20) break;
                if (c === '(') depth++;
                if (c === ')') {
                    if (depth === 0) break;
                    depth--;
                }
                i++;
            }
            href = src.slice(begin, i);
        }
        const beforeTitle = i;
        while (i < src.length && WHITESPACE.test(src[i])) i++;
        let title: string | null = null;
        const opener = src[i];
        if ((opener === '"' || opener === "'" || opener === '(') && i > beforeTitle) {
            const closer = opener === '(' ? ')' : opener;
            let j = i + 1;
            while (j < src.length && src[j] !== closer) {
                if (src[j] === '\\') j++;
                j++;
            }
            if (j >= src.length) return null;
            title = unescapeText(src.slice(i + 1, j));
            i = j + 1;
            while (i < src.length && WHITESPACE.test(src[i])) i++;
        }
        if (src[i] !== ')') return null;
        return { href: unescapeText(href), title, end: i + 1 };
    }
    let refLabel = label;
    let end = pos;
    if (src[pos] === '[') {
        const close = src.indexOf(']', pos + 1);
        if (close >= 0) {
            const inner = src.slice(pos + 1, close);
            if (inner.trim()) {
                refLabel = inner;
            }
            end = close + 1;
        }
    }
    const ref = ctx.refs.get(normalizeLabel(refLabel));
    return ref ? { href: ref.href, title: ref.title, end } : null;
}

function processEmphasis(items: Item[], autolink: boolean) {
    let i = 0;
    while (i < items.length) {
        const closer = items[i];
        if (closer.k !== 'delim' || !closer.close) {
            i++;
            continue;
        }
        let found = -1;
        for (let j = i - 1; j >= 0; j--) {
            const opener = items[j];
            if (opener.k !== 'delim' || opener.ch !== closer.ch || !opener.open) continue;
            if (closer.ch === '~') {
                if (opener.count === closer.count) {
                    found = j;
                    break;
                }
                continue;
            }
            const oddMatch = (opener.close || closer.open) && (opener.orig + closer.orig) % 3 === 0 && !(opener.orig % 3 === 0 && closer.orig % 3 === 0);
            if (!oddMatch) {
                found = j;
                break;
            }
        }
        if (found < 0) {
            i++;
            continue;
        }
        const opener = items[found] as Extract<Item, { k: 'delim' }>;
        const use = closer.ch === '~' ? closer.count : opener.count >= 2 && closer.count >= 2 ? 2 : 1;
        const inner = items.slice(found + 1, i);
        const node: MarkdownInline = { type: closer.ch === '~' ? 'del' : use === 2 ? 'strong' : 'em', children: toNodes(inner, autolink) };
        opener.count -= use;
        closer.count -= use;
        items.splice(found + 1, i - found - 1, { k: 'node', n: node });
        i = found + 2;
        if (opener.count === 0) {
            items.splice(found, 1);
            i--;
        }
        if (closer.count === 0) {
            items.splice(i, 1);
        }
    }
}

function linkify(text: string): MarkdownInline[] {
    const out: MarkdownInline[] = [];
    let last = 0;
    EXTENDED_AUTOLINK.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = EXTENDED_AUTOLINK.exec(text))) {
        const before = m.index > 0 ? text[m.index - 1] : ' ';
        if (/[\p{L}\p{N}_/.@-]/u.test(before)) {
            continue;
        }
        let url = m[0];
        // trailing punctuation and unbalanced closing parentheses are not part of the link
        for (;;) {
            const trimmed = url.replace(/[?!.,:*_~'"]+$/, '');
            if (trimmed.endsWith(')') && (trimmed.match(/\)/g)?.length ?? 0) > (trimmed.match(/\(/g)?.length ?? 0)) {
                url = trimmed.slice(0, -1);
                continue;
            }
            url = trimmed;
            break;
        }
        const isEmail = !/^(?:https?:\/\/|www\.)/.test(url);
        if ((url.startsWith('www.') && !/^www\.[^.\s]+\.[^\s]/.test(url)) || url.length < 5 || (!isEmail && /^https?:\/\/$/.test(url))) {
            continue;
        }
        if (m.index > last) out.push({ type: 'text', text: text.slice(last, m.index) });
        const href = isEmail ? `mailto:${url}` : url.startsWith('www.') ? `https://${url}` : url;
        out.push({ type: 'link', href, title: null, external: !isEmail, children: [{ type: 'text', text: url }] });
        last = m.index + url.length;
        EXTENDED_AUTOLINK.lastIndex = last;
    }
    if (last === 0) {
        return [{ type: 'text', text }];
    }
    if (last < text.length) out.push({ type: 'text', text: text.slice(last) });
    return out;
}

function toNodes(items: Item[], autolink: boolean): MarkdownInline[] {
    const out: MarkdownInline[] = [];
    let text = '';
    const flush = () => {
        if (text) {
            if (autolink && /www\.|:\/\/|@/.test(text)) {
                out.push(...linkify(text));
            } else {
                out.push({ type: 'text', text });
            }
            text = '';
        }
    };
    for (const item of items) {
        switch (item.k) {
            case 'text':
                text += item.v;
                break;
            case 'delim':
                text += item.ch.repeat(item.count);
                break;
            case 'bracket':
                text += item.image ? '![' : '[';
                break;
            default:
                flush();
                out.push(item.n);
        }
    }
    flush();
    return out;
}

function parseInline(src: string, ctx: Context): MarkdownInline[] {
    const items: Item[] = [];
    let buffer = '';
    let i = 0;
    const flush = () => {
        if (buffer) {
            items.push({ k: 'text', v: buffer });
            buffer = '';
        }
    };
    while (i < src.length) {
        const c = src[i];
        switch (c) {
            case '\\': {
                const next = src[i + 1];
                if (next === '\n') {
                    flush();
                    items.push({ k: 'node', n: { type: 'br' } });
                    i += 2;
                    while (src[i] === ' ') i++;
                } else if (next !== undefined && ASCII_PUNCTUATION.test(next)) {
                    buffer += next;
                    i += 2;
                } else {
                    buffer += c;
                    i++;
                }
                continue;
            }
            case '`': {
                let end = i;
                while (src[end] === '`') end++;
                const length = end - i;
                let found = -1;
                let j = end;
                while (j < src.length) {
                    const k = src.indexOf('`', j);
                    if (k < 0) break;
                    let e = k;
                    while (src[e] === '`') e++;
                    if (e - k === length) {
                        found = k;
                        break;
                    }
                    j = e;
                }
                if (found < 0) {
                    buffer += src.slice(i, end);
                    i = end;
                    continue;
                }
                let code = src.slice(end, found).replace(/\n/g, ' ');
                if (code.length > 2 && code[0] === ' ' && code[code.length - 1] === ' ' && code.trim()) {
                    code = code.slice(1, -1);
                }
                flush();
                items.push({ k: 'node', n: { type: 'code', text: code } });
                i = found + length;
                continue;
            }
            case '*':
            case '_':
            case '~': {
                let end = i;
                while (src[end] === c) end++;
                const count = end - i;
                if (c === '~' && count > 2) {
                    buffer += src.slice(i, end);
                    i = end;
                    continue;
                }
                const before = i > 0 ? src[i - 1] : ' ';
                const after = end < src.length ? src[end] : ' ';
                const wsBefore = WHITESPACE.test(before);
                const wsAfter = WHITESPACE.test(after);
                const pBefore = PUNCTUATION.test(before);
                const pAfter = PUNCTUATION.test(after);
                const leftFlanking = !wsAfter && (!pAfter || wsBefore || pBefore);
                const rightFlanking = !wsBefore && (!pBefore || wsAfter || pAfter);
                const open = c === '_' ? leftFlanking && (!rightFlanking || pBefore) : leftFlanking;
                const close = c === '_' ? rightFlanking && (!leftFlanking || pAfter) : rightFlanking;
                flush();
                items.push({ k: 'delim', ch: c, count, orig: count, open, close });
                i = end;
                continue;
            }
            case '!':
                if (src[i + 1] === '[') {
                    flush();
                    items.push({ k: 'bracket', image: true, active: true, pos: i + 2 });
                    i += 2;
                    continue;
                }
                buffer += c;
                i++;
                continue;
            case '[':
                flush();
                items.push({ k: 'bracket', image: false, active: true, pos: i + 1 });
                i++;
                continue;
            case ']': {
                let b = -1;
                for (let k = items.length - 1; k >= 0; k--) {
                    if (items[k].k === 'bracket') {
                        b = k;
                        break;
                    }
                }
                if (b < 0) {
                    buffer += c;
                    i++;
                    continue;
                }
                const bracket = items[b] as Extract<Item, { k: 'bracket' }>;
                if (!bracket.active) {
                    items[b] = { k: 'text', v: bracket.image ? '![' : '[' };
                    buffer += c;
                    i++;
                    continue;
                }
                const tail = parseLinkTail(src, i + 1, src.slice(bracket.pos, i), ctx);
                if (!tail) {
                    items[b] = { k: 'text', v: bracket.image ? '![' : '[' };
                    buffer += c;
                    i++;
                    continue;
                }
                flush();
                const inner = items.splice(b).slice(1);
                processEmphasis(inner, false);
                const children = toNodes(inner, false);
                if (bracket.image) {
                    items.push({ k: 'node', n: { type: 'image', src: sanitizeMarkdownUrl(tail.href, 'image', ctx.urlTransform), alt: markdownPlainText(children), title: tail.title } });
                } else {
                    const href = sanitizeMarkdownUrl(tail.href, 'link', ctx.urlTransform);
                    items.push({ k: 'node', n: { type: 'link', href, title: tail.title, external: isExternal(href), children } });
                    for (const item of items) {
                        if (item.k === 'bracket' && !item.image) {
                            item.active = false;
                        }
                    }
                }
                i = tail.end;
                continue;
            }
            case '<': {
                let m = matchAt(URI_AUTOLINK, src, i);
                if (m) {
                    flush();
                    const href = sanitizeMarkdownUrl(m[1], 'link', ctx.urlTransform);
                    items.push({ k: 'node', n: { type: 'link', href, title: null, external: isExternal(href), children: [{ type: 'text', text: m[1] }] } });
                    i += m[0].length;
                    continue;
                }
                m = matchAt(EMAIL_AUTOLINK, src, i);
                if (m) {
                    flush();
                    items.push({ k: 'node', n: { type: 'link', href: sanitizeMarkdownUrl(`mailto:${m[1]}`, 'link', ctx.urlTransform), title: null, external: false, children: [{ type: 'text', text: m[1] }] } });
                    i += m[0].length;
                    continue;
                }
                if (ctx.allowHtml && (m = matchAt(INLINE_HTML, src, i))) {
                    flush();
                    items.push({ k: 'node', n: { type: 'html', html: m[0] } });
                    i += m[0].length;
                    continue;
                }
                buffer += c;
                i++;
                continue;
            }
            case '&': {
                const m = matchAt(ENTITY, src, i);
                const decoded = m ? decodeEntity(m[1]) : null;
                if (m && decoded !== null) {
                    buffer += decoded;
                    i += m[0].length;
                    continue;
                }
                buffer += c;
                i++;
                continue;
            }
            case '\n': {
                const hard = / {2,}$/.test(buffer);
                buffer = buffer.replace(/ +$/, '');
                if (hard || ctx.breaks) {
                    flush();
                    items.push({ k: 'node', n: { type: 'br' } });
                } else {
                    buffer += '\n';
                }
                i++;
                while (src[i] === ' ') i++;
                continue;
            }
            default:
                buffer += c;
                i++;
        }
    }
    flush();
    processEmphasis(items, true);
    return toNodes(items, true);
}

/******************** Streaming ********************/

/**
 * Closes provisionally what is still open at the end of a text being written: code spans, emphasis, strikethrough,
 * links and images, so that the partial text does not show Markdown syntax that is about to become formatting.
 */
export function repairMarkdownInline(text: string): string {
    let result = text;

    // an unclosed code span: closed, or removed when nothing follows it
    let openRun: string | null = null;
    let openIndex = -1;
    for (const run of result.matchAll(/(?<!\\)`+/g)) {
        if (openRun === null) {
            openRun = run[0];
            openIndex = run.index!;
        } else if (run[0] === openRun) {
            openRun = null;
        }
    }
    if (openRun !== null) {
        result = result.slice(openIndex + openRun.length).trim() ? result + openRun : result.slice(0, openIndex);
    }

    // an image still being written is hidden, a link shows its text
    result = result.replace(/!\[[^\]\n]*(?:\]\([^)\n]*)?$/, '').replace(/!\[[^\]\n]*\]$/, '');
    result = result
        .replace(/\[([^\]\n]*)\]\([^)\n]*$/, '$1')
        .replace(/\[([^\]\n]*)\]$/, '$1')
        .replace(/\[([^\]\n]*)$/, '$1');

    // a delimiter run alone at the end, after a space: nothing to emphasize yet
    if (/(?:^|\s)(?:\*{1,3}|_{1,3}|~{1,2})$/.test(result)) {
        result = result.replace(/(?:\*{1,3}|_{1,3}|~{1,2})$/, '').trimEnd();
    }

    // emphasis and strikethrough outside code spans
    const stack: string[] = [];
    const masked = result.replace(/(`+)[\s\S]*?\1/g, (all) => ' '.repeat(all.length));
    const re = /\*\*|__|~~|\*|_/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(masked))) {
        const token = m[0];
        const before = m.index > 0 ? masked[m.index - 1] : ' ';
        const after = masked[m.index + token.length] ?? ' ';
        if (masked[m.index - 1] === '\\') continue;
        if (WHITESPACE.test(before) && WHITESPACE.test(after)) continue;
        if (token[0] === '_' && /[\p{L}\p{N}]/u.test(before) && /[\p{L}\p{N}]/u.test(after)) continue;
        const index = stack.lastIndexOf(token);
        if (index >= 0 && !WHITESPACE.test(before)) {
            stack.splice(index);
        } else if (!WHITESPACE.test(after)) {
            stack.push(token);
        }
    }
    if (!stack.length) {
        return result;
    }
    let trimmed = result.trimEnd();
    // an opener with nothing after it is removed rather than closed
    while (stack.length && trimmed.endsWith(stack[stack.length - 1])) {
        trimmed = trimmed.slice(0, -stack[stack.length - 1].length).trimEnd();
        stack.pop();
    }
    return trimmed + stack.reverse().join('');
}

/******************** Document ********************/

/**
 * Cache of the blocks of the previous parse, to keep the blocks whose source did not change.
 * @group Interface
 */
export interface MarkdownParseCache {
    blocks: Map<string, MarkdownBlock[]>;
    signature: string;
    urlTransform: MarkdownUrlTransform | null;
}

export function createMarkdownParseCache(): MarkdownParseCache {
    return { blocks: new Map(), signature: '', urlTransform: null };
}

function htmlEscape(text: string) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Serializes inline content to HTML, for the content with raw HTML; the result is sanitized by Angular. */
export function markdownInlineToHtml(nodes: MarkdownInline[]): string {
    return nodes
        .map((node) => {
            switch (node.type) {
                case 'text':
                    return htmlEscape(node.text);
                case 'code':
                    return `<code class="p-markdown-inline-code">${htmlEscape(node.text)}</code>`;
                case 'br':
                    return '<br>';
                case 'html':
                    return node.html;
                case 'image':
                    return node.src ? `<img class="p-markdown-image" src="${htmlEscape(node.src)}" alt="${htmlEscape(node.alt)}"${node.title ? ` title="${htmlEscape(node.title)}"` : ''}>` : htmlEscape(node.alt);
                case 'link':
                    return node.href
                        ? `<a class="p-markdown-link" href="${htmlEscape(node.href)}"${node.title ? ` title="${htmlEscape(node.title)}"` : ''}${node.external ? ' rel="noopener noreferrer"' : ''}>${markdownInlineToHtml(node.children)}</a>`
                        : markdownInlineToHtml(node.children);
                default: {
                    const tag = node.type === 'strong' ? 'strong' : node.type === 'em' ? 'em' : 'del';
                    return `<${tag}>${markdownInlineToHtml(node.children)}</${tag}>`;
                }
            }
        })
        .join('');
}

const hasHtml = (nodes: MarkdownInline[]): boolean => nodes.some((node) => node.type === 'html' || ((node.type === 'strong' || node.type === 'em' || node.type === 'del' || node.type === 'link') && hasHtml(node.children)));

function lastLeaf(proto: Proto): Proto {
    if (proto.t === 'blockquote' && proto.children.length) {
        return lastLeaf(proto.children[proto.children.length - 1]);
    }
    if (proto.t === 'list' && proto.items.length) {
        const item = proto.items[proto.items.length - 1];
        return item.children.length ? lastLeaf(item.children[item.children.length - 1]) : proto;
    }
    return proto;
}

function build(proto: Proto, ctx: Context, repair: Proto | null): MarkdownBlock {
    const inline = (text: string, leaf: boolean) => parseInline(leaf ? repairMarkdownInline(text) : text, ctx);
    switch (proto.t) {
        case 'heading': {
            const children = inline(proto.text, proto === repair);
            return { type: 'heading', level: proto.level, children, text: markdownPlainText(children).trim(), id: null, ...(ctx.allowHtml && hasHtml(children) ? { html: markdownInlineToHtml(children) } : {}) };
        }
        case 'paragraph': {
            const children = inline(proto.text, proto === repair);
            return ctx.allowHtml && hasHtml(children) ? { type: 'paragraph', children, html: markdownInlineToHtml(children) } : { type: 'paragraph', children };
        }
        case 'code':
            return { type: 'code', language: proto.language, code: proto.code, closed: proto.closed };
        case 'blockquote':
            return { type: 'blockquote', children: proto.children.map((child) => build(child, ctx, repair)) };
        case 'list':
            return {
                type: 'list',
                ordered: proto.ordered,
                start: proto.start,
                loose: proto.loose,
                items: proto.items.map((item): MarkdownListItem => ({ id: `p-markdown-item-${++itemSequence}`, task: item.task, checked: item.checked, children: item.children.map((child) => build(child, ctx, repair)) }))
            };
        case 'table': {
            const lastRow = proto.rows.length - 1;
            return {
                type: 'table',
                align: proto.align,
                header: proto.header.map((cell, k) => inline(cell, proto === repair && lastRow < 0 && k === proto.header.length - 1)),
                rows: proto.rows.map((row, r) => row.map((cell, k) => inline(cell, proto === repair && r === lastRow && k === row.length - 1)))
            };
        }
        case 'hr':
            return { type: 'hr' };
        case 'html':
            return { type: 'html', html: proto.html };
    }
}

export function slugifyMarkdownHeading(text: string): string {
    return (
        text
            .toLowerCase()
            .trim()
            .replace(/[^\p{L}\p{N}\s_-]/gu, '')
            .replace(/\s/g, '-') || 'section'
    );
}

/**
 * Parses GitHub flavoured Markdown into blocks. With a cache, the top level blocks whose source did not change since the previous parse are kept as is.
 */
export function parseMarkdown(value: string | null | undefined, options: MarkdownParseOptions = {}, cache?: MarkdownParseCache): MarkdownDocument {
    const allowHtml = !!options.allowHtml;
    const streaming = !!options.streaming;
    const prefix = options.headingIdPrefix ?? '';
    const refs = new Map<string, LinkReference>();
    const source = (value ?? '').replace(/\r\n?/g, '\n').replace(/\u0000/g, '�');
    let lines = source.split('\n').map(expandTabs);

    if (streaming) {
        // the first backticks or tildes of a fence still being written
        while (lines.length && /^ {0,3}(?:`{1,2}|~{1,2})$/.test(lines[lines.length - 1])) {
            lines = lines.slice(0, -1);
        }
    }

    const entries = parseBlocks(lines, { allowHtml, refs, streamingTail: streaming });
    const ctx: Context = { refs, allowHtml, breaks: !!options.breaks, urlTransform: options.urlTransform ?? null };

    const signature = JSON.stringify([allowHtml, ctx.breaks, [...refs.entries()]]);
    const previous = cache && cache.signature === signature && cache.urlTransform === ctx.urlTransform ? cache.blocks : new Map<string, MarkdownBlock[]>();
    const next = new Map<string, MarkdownBlock[]>();

    const tail = streaming && entries.length ? lastLeaf(entries[entries.length - 1].proto) : null;
    const used = new Map<string, number>();
    const headings: MarkdownHeading[] = [];

    const blocks = entries.map((entry, index) => {
        const repair = index === entries.length - 1 ? tail : null;
        const key = lines.slice(entry.start, entry.end).join('\n') + (repair ? '\u0001' : '');
        const list = next.get(key) ?? [];
        let block = previous.get(key)?.[list.length] ?? build(entry.proto, ctx, repair);
        list.push(block);
        next.set(key, list);
        if (block.type === 'heading') {
            const slug = slugifyMarkdownHeading(block.text);
            const count = used.get(slug) ?? 0;
            used.set(slug, count + 1);
            const id = prefix + (count ? `${slug}-${count}` : slug);
            if (block.id !== id) {
                block = { ...block, id };
                list[list.length - 1] = block;
            }
            headings.push({ id, text: block.text, level: block.level });
        }
        return block;
    });

    if (cache) {
        cache.blocks = next;
        cache.signature = signature;
        cache.urlTransform = ctx.urlTransform;
    }
    return { blocks, headings };
}
