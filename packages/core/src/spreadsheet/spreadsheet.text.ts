/**
 * Text formats of the clipboard and of the files: CSV, tab separated values and HTML tables.
 */

/**
 * Writes rows of texts as CSV (RFC 4180): fields with the separator, a quote, a line break or spaces at the ends are quoted, and lines end with CRLF.
 * @param rows - The texts.
 * @param separator - Separator of the fields, `,` by default; `;` is common where the decimal separator is a comma.
 * @group Functions
 */
export function toCsv(rows: readonly (readonly string[])[], separator = ','): string {
    const quote = (field: string) => (field.includes(separator) || /["\r\n]/.test(field) || /^\s|\s$/.test(field) ? `"${field.replace(/"/g, '""')}"` : field);
    return rows.map((row) => row.map(quote).join(separator)).join('\r\n');
}

/**
 * Reads CSV text into rows of texts: quoted fields, doubled quotes and line breaks inside quotes are supported.
 * @param text - The CSV text.
 * @param separator - Separator of the fields. Guessed from the first line when undefined: tab, `;` or `,`, the most frequent outside quotes.
 * @group Functions
 */
export function parseCsv(text: string, separator?: string): string[][] {
    const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
    const sep = separator ?? guessSeparator(source);
    const rows: string[][] = [];
    let row: string[] = [];
    let field = '';
    let quoted = false;
    let i = 0;
    while (i < source.length) {
        const char = source[i];
        if (quoted) {
            if (char === '"') {
                if (source[i + 1] === '"') {
                    field += '"';
                    i += 2;
                    continue;
                }
                quoted = false;
                i++;
                continue;
            }
            field += char;
            i++;
            continue;
        }
        if (char === '"' && field === '') {
            quoted = true;
            i++;
            continue;
        }
        if (char === sep) {
            row.push(field);
            field = '';
            i++;
            continue;
        }
        if (char === '\r' || char === '\n') {
            row.push(field);
            rows.push(row);
            row = [];
            field = '';
            i += char === '\r' && source[i + 1] === '\n' ? 2 : 1;
            continue;
        }
        field += char;
        i++;
    }
    if (field !== '' || row.length) {
        row.push(field);
        rows.push(row);
    }
    return rows;
}

function guessSeparator(text: string): string {
    const counts: Record<string, number> = { '\t': 0, ';': 0, ',': 0 };
    let quoted = false;
    for (const char of text) {
        if (char === '"') quoted = !quoted;
        else if (!quoted && (char === '\n' || char === '\r')) break;
        else if (!quoted && char in counts) counts[char]++;
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][1] > 0 ? Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0] : ',';
}

/**
 * Writes rows of texts as tab separated values, as Excel and Google Sheets put them on the clipboard.
 * @group Functions
 */
export function toTsv(rows: readonly (readonly string[])[]): string {
    const quote = (field: string) => (/[\t\r\n"]/.test(field) ? `"${field.replace(/"/g, '""')}"` : field);
    return rows.map((row) => row.map(quote).join('\t')).join('\r\n');
}

/**
 * Reads tab separated values, such as the text that Excel and Google Sheets put on the clipboard. A final line break is ignored.
 * @group Functions
 */
export function parseTsv(text: string): string[][] {
    const source = text.replace(/\r?\n$/, '');
    const rows: string[][] = [];
    let row: string[] = [];
    let i = 0;
    const endOfField = (j: number) => j >= source.length || source[j] === '\t' || source[j] === '\r' || source[j] === '\n';
    while (i <= source.length) {
        let field = '';
        // as in Excel and Google Sheets, a field is quoted only when its closing quote is followed by the end of the field
        let closed = -1;
        if (source[i] === '"') {
            for (let j = i + 1; j < source.length; j++) {
                if (source[j] !== '"') continue;
                if (source[j + 1] === '"') {
                    j++;
                    continue;
                }
                if (endOfField(j + 1)) closed = j;
                break;
            }
        }
        if (closed >= 0) {
            field = source.slice(i + 1, closed).replace(/""/g, '"');
            i = closed + 1;
        } else {
            let j = i;
            while (!endOfField(j)) j++;
            field = source.slice(i, j);
            i = j;
        }
        row.push(field);
        if (i >= source.length) {
            rows.push(row);
            break;
        }
        if (source[i] === '\t') {
            i++;
            continue;
        }
        rows.push(row);
        row = [];
        i += source[i] === '\r' && source[i + 1] === '\n' ? 2 : 1;
    }
    return rows.length ? rows : [['']];
}

function escapeHtml(text: string): string {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Writes rows of texts as an HTML table, which spreadsheets and documents paste as a table.
 * @param rows - The texts.
 * @param id - Identifier written on the table, so that a paste of the same table can be recognised.
 * @group Functions
 */
export function toHtmlTable(rows: readonly (readonly string[])[], id?: string): string {
    const body = rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell).replace(/\r?\n/g, '<br>')}</td>`).join('')}</tr>`).join('');
    return `<table${id ? ` data-p-spreadsheet="${escapeHtml(id)}"` : ''}><tbody>${body}</tbody></table>`;
}

/**
 * Reads the first table of an HTML text, such as what Excel or Google Sheets put on the clipboard, with its merged cells spread. Returns null when
 * there is no table or no `DOMParser`.
 * @param html - The HTML text.
 * @param limit - Largest number of rows and columns to read; the spans of merged cells are also capped as in HTML (1,000 columns, 65,534 rows).
 * @group Functions
 */
export function parseHtmlTable(html: string, limit: { rows?: number; cols?: number } = {}): { rows: string[][]; id: string | null } | null {
    if (typeof DOMParser === 'undefined') return null;
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const table = doc.querySelector('table');
    if (!table) return null;
    const maxRows = Math.max(0, limit.rows ?? Infinity);
    const maxCols = Math.max(0, limit.cols ?? Infinity);
    const rows: string[][] = [];
    const taken: boolean[][] = [];
    Array.from(table.querySelectorAll('tr')).forEach((tr, r) => {
        if (r >= maxRows) return;
        rows[r] ??= [];
        taken[r] ??= [];
        let c = 0;
        for (const cell of Array.from(tr.children)) {
            if (cell.localName !== 'td' && cell.localName !== 'th') continue;
            while (taken[r][c]) c++;
            if (c >= maxCols) break;
            const text = (cell as HTMLElement).innerText ?? cell.textContent ?? '';
            const colspan = Math.min(Math.max(1, Number(cell.getAttribute('colspan')) || 1), 1000, maxCols - c);
            const rowspan = Math.min(Math.max(1, Number(cell.getAttribute('rowspan')) || 1), 65534, maxRows - r);
            for (let dr = 0; dr < rowspan; dr++) {
                rows[r + dr] ??= [];
                taken[r + dr] ??= [];
                for (let dc = 0; dc < colspan; dc++) {
                    rows[r + dr][c + dc] = dr === 0 && dc === 0 ? text.replace(/\u00a0/g, ' ') : '';
                    taken[r + dr][c + dc] = true;
                }
            }
            c += colspan;
        }
    });
    for (const row of rows) for (let i = 0; i < row.length; i++) row[i] ??= '';
    return { rows, id: table.getAttribute('data-p-spreadsheet') };
}
