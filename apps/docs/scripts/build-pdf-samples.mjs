/**
 * Writes the sample PDF files of the PdfViewer demos to public/demo/pdf: a three page document and the same document
 * protected by the password "exhaustive". The texts are original, and the files are written by hand, without a PDF
 * library: Helvetica text, vector shapes, a link to a page, a link to a website and the document information.
 *
 * The files are committed, run this script again only to change them: node scripts/build-pdf-samples.mjs
 * With --base64, it prints the files in base64 instead, for the unit tests of PdfViewer.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUTPUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/demo/pdf');

const PAGES = [
    {
        size: [595, 842],
        title: 'Field Notes on Paper Boats',
        paragraphs: [
            'This sample document shows the PdfViewer of ExhaustiveUI. Every word you see',
            'is real text: select it, search it, or let a screen reader read it. The pages',
            'are drawn on a canvas, and a transparent text layer sits on top of them.',
            '',
            'A paper boat starts as a plain rectangle. Fold it in half, bring the corners',
            'to the middle, open the base and press it flat. The hull holds its shape as',
            'long as the paper stays dry, which is rarely very long.',
            '',
            'Search for the word boat to see the matches highlighted on every page.'
        ],
        links: [
            { text: 'Go to the last page', page: 2 },
            { text: 'Visit exhaustive-ui.com', url: 'https://exhaustive-ui.com/' }
        ],
        shape: 'boat'
    },
    {
        size: [595, 842],
        title: 'Folding Steps',
        paragraphs: [
            '1. Fold the sheet in half from top to bottom, then open it again.',
            '2. Fold the two top corners down to the middle line to make a roof.',
            '3. Fold the bottom strips up on both sides, so the boat gets its brim.',
            '4. Open the hat from the bottom and press it into a square.',
            '5. Fold the bottom corners of the square up to the top, on both sides.',
            '6. Open again into a square, then pull the top corners apart.',
            '',
            'A larger sheet makes a sturdier boat. A waxed sheet floats for longer.'
        ],
        shape: 'steps'
    },
    {
        size: [842, 595],
        title: 'Log Book',
        paragraphs: [
            'This last page is in landscape, to show that each page keeps its own size.',
            'Monday: the first boat sailed for twelve seconds across the pond.',
            'Tuesday: a second boat, folded from a postcard, crossed the pond twice.',
            'Wednesday: rain. Every boat stayed in the harbour, which was the kitchen table.'
        ],
        shape: 'chart'
    }
];

const PADDING = Buffer.from('28bf4e5e4e758a4164004e56fffa01082e2e00b6d0683e802f0ca9fe6453697a', 'hex');

function rc4(key, data) {
    const s = Array.from({ length: 256 }, (_, i) => i);
    let j = 0;
    for (let i = 0; i < 256; i++) {
        j = (j + s[i] + key[i % key.length]) & 255;
        [s[i], s[j]] = [s[j], s[i]];
    }
    const out = Buffer.alloc(data.length);
    let i = 0;
    j = 0;
    for (let k = 0; k < data.length; k++) {
        i = (i + 1) & 255;
        j = (j + s[i]) & 255;
        [s[i], s[j]] = [s[j], s[i]];
        out[k] = data[k] ^ s[(s[i] + s[j]) & 255];
    }
    return out;
}

const md5 = (...parts) => crypto.createHash('md5').update(Buffer.concat(parts)).digest();

const pad = (password) => Buffer.concat([Buffer.from(password, 'latin1'), PADDING]).subarray(0, 32);

/** The standard security handler, revision 3: RC4 with a 128-bit key (PDF 1.4). */
function security(userPassword, ownerPassword, id) {
    const permissions = -4;
    let ownerKey = md5(pad(ownerPassword));
    for (let i = 0; i < 50; i++) ownerKey = md5(ownerKey);
    let owner = rc4(ownerKey, pad(userPassword));
    for (let i = 1; i <= 19; i++)
        owner = rc4(
            ownerKey.map((byte) => byte ^ i),
            owner
        );

    const p = Buffer.alloc(4);
    p.writeInt32LE(permissions);
    let key = md5(pad(userPassword), owner, p, id);
    for (let i = 0; i < 50; i++) key = md5(key);

    let user = rc4(key, md5(PADDING, id));
    for (let i = 1; i <= 19; i++)
        user = rc4(
            key.map((byte) => byte ^ i),
            user
        );
    user = Buffer.concat([user, Buffer.alloc(16)]);

    return { key, owner, user, permissions };
}

const escapeText = (text) => text.replace(/[\\()]/g, (c) => '\\' + c);

function pageContent(page, index, count) {
    const [width, height] = page.size;
    const ops = [];
    const text = (x, y, size, value, font = 'F1') => ops.push(`BT /${font} ${size} Tf ${x} ${y} Td (${escapeText(value)}) Tj ET`);
    // header band
    ops.push('0.93 0.95 0.98 rg', `0 ${height - 90} ${width} 90 re f`);
    ops.push('0.13 0.33 0.62 rg');
    text(56, height - 60, 24, page.title, 'F2');
    ops.push('0.2 0.2 0.2 rg');
    let y = height - 130;
    for (const line of page.paragraphs) {
        if (line) text(56, y, 11, line);
        y -= 18;
    }
    const links = [];
    if (page.links) {
        y -= 10;
        for (const link of page.links) {
            ops.push('0.1 0.35 0.75 rg');
            text(56, y, 12, link.text);
            const w = link.text.length * 6.2;
            ops.push('0.1 0.35 0.75 RG 0.8 w', `56 ${y - 3} m ${56 + w} ${y - 3} l S`);
            links.push({ ...link, rect: [54, y - 5, 58 + w, y + 13] });
            y -= 26;
        }
    }
    ops.push('0.2 0.2 0.2 rg');
    if (page.shape === 'boat') {
        // water and a folded boat
        ops.push('0.75 0.87 0.96 rg', `56 ${y - 220} ${width - 112} 140 re f`);
        ops.push('0.98 0.98 0.98 rg 0.25 0.25 0.3 RG 1.5 w');
        const cx = width / 2;
        const base = y - 120;
        ops.push(`${cx - 120} ${base} m ${cx + 120} ${base} l ${cx + 80} ${base - 50} l ${cx - 80} ${base - 50} l h B`);
        ops.push(`${cx - 60} ${base} m ${cx} ${base + 110} l ${cx + 60} ${base} l h B`);
    } else if (page.shape === 'steps') {
        for (let i = 0; i < 6; i++) {
            const x = 56 + i * 82;
            ops.push(`0.13 0.33 0.62 RG 1 w ${x} ${y - 110} 70 70 re S`);
            ops.push(`${x} ${y - 40} m ${x + 35} ${y - 40 - (i + 1) * 10} l ${x + 70} ${y - 40} l S`);
            text(x + 31, y - 130, 10, String(i + 1));
        }
    } else if (page.shape === 'chart') {
        const values = [12, 31, 0];
        const labels = ['Monday', 'Tuesday', 'Wednesday'];
        values.forEach((value, i) => {
            const x = 80 + i * 160;
            ops.push('0.2 0.55 0.45 rg', `${x} 120 100 ${Math.max(value * 6, 2)} re f`);
            ops.push('0.2 0.2 0.2 rg');
            text(x, 100, 11, `${labels[i]}: ${value} s`);
        });
    }
    ops.push('0.45 0.45 0.45 rg');
    text(width / 2 - 30, 30, 9, `Page ${index + 1} of ${count}`);
    return { stream: ops.join('\n'), links };
}

function build({ password } = {}) {
    const id = crypto
        .createHash('md5')
        .update(`exhaustive-ui-pdfviewer-sample-${password ? 'protected' : 'plain'}`)
        .digest();
    const sec = password ? security(password, `${password}-owner`, id) : null;
    const objects = [];
    const add = (body) => {
        objects.push(body);
        return objects.length;
    };
    const objectKey = (num) => md5(sec.key, Buffer.from([num & 255, (num >> 8) & 255, (num >> 16) & 255, 0, 0])).subarray(0, 16);
    const str = (num, value) => (sec ? `<${rc4(objectKey(num), Buffer.from(value, 'latin1')).toString('hex')}>` : `(${escapeText(value)})`);

    // reserve the numbers of the fixed objects
    const catalog = add(null);
    const pages = add(null);
    const font = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const bold = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const info = add(null);
    const pageNums = PAGES.map(() => add(null));
    const kids = [];
    PAGES.forEach((page, index) => {
        const { stream, links } = pageContent(page, index, PAGES.length);
        const contentNum = objects.length + 1;
        let data = Buffer.from(stream, 'latin1');
        if (sec) data = rc4(objectKey(contentNum), data);
        add({ stream: data });
        const annots = links.map((link) => {
            const num = objects.length + 1;
            const action = link.url ? `/A << /Type /Action /S /URI /URI ${str(num, link.url)} >>` : `/Dest [${pageNums[link.page]} 0 R /Fit]`;
            return add(`<< /Type /Annot /Subtype /Link /Rect [${link.rect.join(' ')}] /Border [0 0 0] ${action} >>`);
        });
        const pageNum = pageNums[index];
        objects[pageNum - 1] =
            `<< /Type /Page /Parent ${pages} 0 R /MediaBox [0 0 ${page.size.join(' ')}] /Resources << /Font << /F1 ${font} 0 R /F2 ${bold} 0 R >> >> /Contents ${contentNum} 0 R` +
            (annots.length ? ` /Annots [${annots.map((n) => `${n} 0 R`).join(' ')}]` : '') +
            ' >>';
        kids.push(`${pageNum} 0 R`);
    });
    objects[catalog - 1] = `<< /Type /Catalog /Pages ${pages} 0 R /PageMode /UseNone /Lang ${str(catalog, 'en')} >>`;
    objects[pages - 1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${PAGES.length} >>`;
    objects[info - 1] = `<< /Title ${str(info, 'Field Notes on Paper Boats')} /Author ${str(info, 'ExhaustiveUI')} /Subject ${str(info, 'Sample document of the PdfViewer component')} /Creator ${str(info, 'build-pdf-samples.mjs')} >>`;
    let encrypt = 0;
    if (sec) {
        encrypt = add(`<< /Filter /Standard /V 2 /R 3 /Length 128 /P ${sec.permissions} /O <${sec.owner.toString('hex')}> /U <${sec.user.toString('hex')}> >>`);
    }

    const chunks = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')];
    let offset = chunks[0].length;
    const offsets = [];
    objects.forEach((body, index) => {
        offsets.push(offset);
        const parts =
            typeof body === 'string'
                ? [Buffer.from(`${index + 1} 0 obj\n${body}\nendobj\n`, 'latin1')]
                : [Buffer.from(`${index + 1} 0 obj\n<< /Length ${body.stream.length} >>\nstream\n`, 'latin1'), body.stream, Buffer.from('\nendstream\nendobj\n', 'latin1')];
        for (const part of parts) {
            chunks.push(part);
            offset += part.length;
        }
    });
    const xref = [`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`, ...offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`)].join('');
    const hex = id.toString('hex');
    const trailer = `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R /ID [<${hex}> <${hex}>]${encrypt ? ` /Encrypt ${encrypt} 0 R` : ''} >>\nstartxref\n${offset}\n%%EOF\n`;
    chunks.push(Buffer.from(xref + trailer, 'latin1'));
    return Buffer.concat(chunks);
}

const files = { 'sample.pdf': build(), 'protected.pdf': build({ password: 'exhaustive' }) };

if (process.argv.includes('--base64')) {
    for (const [name, data] of Object.entries(files)) console.log(`${name} (${data.length} bytes):\n${data.toString('base64')}\n`);
} else {
    fs.mkdirSync(OUTPUT, { recursive: true });
    for (const [name, data] of Object.entries(files)) {
        fs.writeFileSync(path.join(OUTPUT, name), data);
        console.log(`${path.relative(process.cwd(), path.join(OUTPUT, name))}: ${data.length} bytes`);
    }
}
