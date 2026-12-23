import { afterEach, describe, expect, it, vi } from 'vitest';
import { columnName, createXlsx, createXlsxEntries, createXlsxSync, crc32, downloadXlsx, escapeXml, sanitizeSheetNames, toExcelDate, toFileFormula, XLSX_MIME_TYPE, type XlsxWorkbook } from '@exhaustive-ui/core/xlsx';
import { NativeDateAdapter } from '@exhaustive-ui/core/date';
import { LuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';
import { DateTime } from 'luxon';
import { fromFileFormula, readXlsx } from './xlsx-read';
import { canDeflate, unzip as unzipFiles, zip, zipSync } from './zip';

interface ReadEntry {
    name: string;
    method: number;
    flags: number;
    text: string;
}

/** A tiny ZIP reader: reads the central directory, inflates with DecompressionStream and checks the CRC of every file. */
async function unzip(source: Blob | Uint8Array): Promise<Map<string, ReadEntry>> {
    const bytes = source instanceof Uint8Array ? source : new Uint8Array(await source.arrayBuffer());
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const end = bytes.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50);
    const count = view.getUint16(end + 10, true);
    let offset = view.getUint32(end + 16, true);
    expect(offset + view.getUint32(end + 12, true)).toBe(end);

    const entries = new Map<string, ReadEntry>();
    for (let i = 0; i < count; i++) {
        expect(view.getUint32(offset, true)).toBe(0x02014b50);
        const flags = view.getUint16(offset + 8, true);
        const method = view.getUint16(offset + 10, true);
        const crc = view.getUint32(offset + 16, true);
        const compressedSize = view.getUint32(offset + 20, true);
        const size = view.getUint32(offset + 24, true);
        const nameLength = view.getUint16(offset + 28, true);
        const extraLength = view.getUint16(offset + 30, true);
        const commentLength = view.getUint16(offset + 32, true);
        const localOffset = view.getUint32(offset + 42, true);
        const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLength));

        expect(view.getUint32(localOffset, true)).toBe(0x04034b50);
        expect(view.getUint32(localOffset + 14, true)).toBe(crc);
        const start = localOffset + 30 + view.getUint16(localOffset + 26, true) + view.getUint16(localOffset + 28, true);
        const compressed = bytes.subarray(start, start + compressedSize);
        let data = compressed;
        if (method === 8) {
            const stream = new Blob([compressed as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw' as CompressionFormat));
            data = new Uint8Array(await new Response(stream).arrayBuffer());
        } else {
            expect(method).toBe(0);
        }
        expect(data.length).toBe(size);
        expect(crc32(data)).toBe(crc);

        entries.set(name, { name, method, flags, text: new TextDecoder().decode(data) });
        offset += 46 + nameLength + extraLength + commentLength;
    }

    return entries;
}

function parse(text: string): Document {
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    expect(doc.getElementsByTagName('parsererror').length).toBe(0);

    return doc;
}

function part(entries: Map<string, ReadEntry>, name: string): Document {
    const entry = entries.get(name);
    expect(entry, name).toBeDefined();

    return parse(entry!.text);
}

/** The cells of a sheet by reference, with the shared strings resolved. */
function cells(entries: Map<string, ReadEntry>, sheet = 1): Record<string, { value: string | null; type: string | null; style: number }> {
    const strings = [...part(entries, 'xl/sharedStrings.xml').getElementsByTagName('si')].map((si) => si.textContent ?? '');
    const result: Record<string, { value: string | null; type: string | null; style: number }> = {};
    for (const c of part(entries, `xl/worksheets/sheet${sheet}.xml`).getElementsByTagName('c')) {
        const type = c.getAttribute('t');
        const raw = c.getElementsByTagName('v')[0]?.textContent ?? null;
        result[c.getAttribute('r')!] = { value: type === 's' ? strings[Number(raw)] : raw, type, style: Number(c.getAttribute('s') ?? 0) };
    }

    return result;
}

/** The cellXfs of the styles with their number format code. */
function styles(entries: Map<string, ReadEntry>): { numFmtId: number; formatCode?: string; bold: boolean; quotePrefix: boolean }[] {
    const doc = part(entries, 'xl/styles.xml');
    const formats = new Map([...doc.getElementsByTagName('numFmt')].map((format) => [Number(format.getAttribute('numFmtId')), format.getAttribute('formatCode')!]));
    const fonts = [...doc.getElementsByTagName('fonts')[0].getElementsByTagName('font')];
    const xfs = [...doc.getElementsByTagName('cellXfs')[0].getElementsByTagName('xf')];

    return xfs.map((xf) => {
        const numFmtId = Number(xf.getAttribute('numFmtId'));

        return {
            numFmtId,
            formatCode: formats.get(numFmtId),
            bold: fonts[Number(xf.getAttribute('fontId'))].getElementsByTagName('b').length > 0,
            quotePrefix: xf.getAttribute('quotePrefix') === '1'
        };
    });
}

const products: XlsxWorkbook = {
    sheets: [
        {
            name: 'Products',
            columns: [
                { header: 'Code', key: 'code' },
                { header: 'Name', key: 'name' },
                { header: 'Price', key: 'price', type: 'currency' },
                { header: 'Quantity', key: 'quantity' },
                { header: 'Since', key: 'since' },
                { header: 'Active', key: 'active' }
            ],
            rows: [
                { code: 'f230fh0g3', name: 'Bamboo Watch', price: 65, quantity: 24, since: new Date(2024, 0, 15), active: true },
                { code: 'nvklal433', name: 'Black Watch', price: 72.5, quantity: 61, since: new Date(2023, 6, 1), active: false }
            ]
        }
    ]
};

describe('xlsx', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    describe('zip', () => {
        it('computes the CRC-32 of the standard check value', () => {
            expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
            expect(crc32(new Uint8Array(0))).toBe(0);
        });

        it('stores the entries with zipSync', async () => {
            const entries = await unzip(
                zipSync([
                    { name: 'a.txt', data: 'hello' },
                    { name: 'dossier/é.txt', data: new Uint8Array([1, 2, 3]) }
                ])
            );
            expect([...entries.keys()]).toEqual(['a.txt', 'dossier/é.txt']);
            expect(entries.get('a.txt')!.method).toBe(0);
            expect(entries.get('a.txt')!.text).toBe('hello');
            // UTF-8 names flag
            expect(entries.get('dossier/é.txt')!.flags & 0x0800).toBe(0x0800);
        });

        it('deflates the entries with CompressionStream, and stores the ones that would grow', async () => {
            expect(canDeflate()).toBe(true);
            const big = 'abc'.repeat(2000);
            const archive = await zip([
                { name: 'big.txt', data: big },
                { name: 'tiny.txt', data: 'x' }
            ]);
            expect(archive.length).toBeLessThan(big.length);
            const entries = await unzip(archive);
            expect(entries.get('big.txt')!.method).toBe(8);
            expect(entries.get('big.txt')!.text).toBe(big);
            expect(entries.get('tiny.txt')!.method).toBe(0);
        });

        it('stores the entries when the compression is store', async () => {
            const entries = await unzip(await zip([{ name: 'big.txt', data: 'abc'.repeat(2000) }], 'store'));
            expect(entries.get('big.txt')!.method).toBe(0);
        });

        it('falls back to stored entries without CompressionStream', async () => {
            const original = globalThis.CompressionStream;
            try {
                // @ts-expect-error simulate an older browser
                delete globalThis.CompressionStream;
                expect(canDeflate()).toBe(false);
                const entries = await unzip(await zip([{ name: 'big.txt', data: 'abc'.repeat(2000) }]));
                expect(entries.get('big.txt')!.method).toBe(0);
            } finally {
                globalThis.CompressionStream = original;
            }
        });
    });

    describe('helpers', () => {
        it('names the columns like Excel', () => {
            expect([0, 1, 25, 26, 27, 51, 52, 701, 702, 16383].map(columnName)).toEqual(['A', 'B', 'Z', 'AA', 'AB', 'AZ', 'BA', 'ZZ', 'AAA', 'XFD']);
        });

        it('converts the local date and time to an Excel serial date', () => {
            expect(toExcelDate(new Date(1900, 2, 1))).toBe(61);
            expect(toExcelDate(new Date(2024, 0, 15))).toBe(45306);
            expect(toExcelDate(new Date(2024, 0, 15, 18))).toBe(45306.75);
        });

        it('escapes XML and removes the characters XML cannot hold', () => {
            expect(escapeXml(`<a href="x">&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&amp;'&lt;/a&gt;");
            expect(escapeXml('a\u0000b\u0008c\u001Fd\te\nf')).toBe('abcd\te\nf');
            expect(escapeXml('x\uD800y\uDC00z 😀')).toBe('xyz 😀');
        });

        it('makes the sheet names valid and unique', () => {
            expect(sanitizeSheetNames(['Q1: sales [EU]', 'a/b\\c?d*e', "'quoted'", '', undefined, 'x'.repeat(40), 'Data', 'data', 'DATA', 'History'])).toEqual([
                'Q1 sales EU',
                'a b c d e',
                'quoted',
                'Sheet4',
                'Sheet5',
                'x'.repeat(31),
                'Data',
                'data (2)',
                'DATA (3)',
                'History 1'
            ]);
            const long = sanitizeSheetNames(['y'.repeat(40), 'y'.repeat(40)]);
            expect(long[1]).toBe('y'.repeat(27) + ' (2)');
            expect(long[1].length).toBe(31);
        });
    });

    describe('createXlsx', () => {
        it('creates a compressed workbook with the parts of the package', async () => {
            const blob = await createXlsx(products);
            expect(blob.type).toBe(XLSX_MIME_TYPE);
            const entries = await unzip(blob);
            expect([...entries.keys()]).toEqual(['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/worksheets/sheet1.xml', 'xl/styles.xml', 'xl/sharedStrings.xml']);
            expect(entries.get('xl/worksheets/sheet1.xml')!.method).toBe(8);
            for (const entry of entries.values()) {
                expect(entry.text.startsWith('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>')).toBe(true);
                parse(entry.text);
            }
        });

        it('declares the content types and relationships of every part', async () => {
            const entries = await unzip(await createXlsx({ sheets: [{ rows: [[1]] }, { rows: [[2]] }] }));
            const overrides = [...part(entries, '[Content_Types].xml').getElementsByTagName('Override')].map((override) => override.getAttribute('PartName'));
            expect(overrides).toEqual(['/xl/workbook.xml', '/xl/worksheets/sheet1.xml', '/xl/worksheets/sheet2.xml', '/xl/styles.xml', '/xl/sharedStrings.xml']);
            expect(part(entries, '_rels/.rels').getElementsByTagName('Relationship')[0].getAttribute('Target')).toBe('xl/workbook.xml');
            const targets = [...part(entries, 'xl/_rels/workbook.xml.rels').getElementsByTagName('Relationship')].map((relationship) => [relationship.getAttribute('Id'), relationship.getAttribute('Target')]);
            expect(targets).toEqual([
                ['rId1', 'worksheets/sheet1.xml'],
                ['rId2', 'worksheets/sheet2.xml'],
                ['rId3', 'styles.xml'],
                ['rId4', 'sharedStrings.xml']
            ]);
            const sheets = [...part(entries, 'xl/workbook.xml').getElementsByTagName('sheet')].map((sheet) => [sheet.getAttribute('name'), sheet.getAttribute('sheetId'), sheet.getAttribute('r:id')]);
            expect(sheets).toEqual([
                ['Sheet1', '1', 'rId1'],
                ['Sheet2', '2', 'rId2']
            ]);
        });

        it('creates the same workbook uncompressed with createXlsxSync', async () => {
            const blob = createXlsxSync(products);
            expect(blob.type).toBe(XLSX_MIME_TYPE);
            const entries = await unzip(blob);
            expect([...entries.values()].every((entry) => entry.method === 0)).toBe(true);
            expect(cells(entries)).toEqual(cells(await unzip(await createXlsx(products))));
        });

        it('writes the header in bold, then the rows with their type', async () => {
            const entries = await unzip(await createXlsx(products));
            const c = cells(entries);
            const xfs = styles(entries);
            expect(['A1', 'B1', 'C1', 'D1', 'E1', 'F1'].map((ref) => c[ref].value)).toEqual(['Code', 'Name', 'Price', 'Quantity', 'Since', 'Active']);
            expect(xfs[c['A1'].style].bold).toBe(true);
            expect(c['A2']).toMatchObject({ value: 'f230fh0g3', type: 's' });
            expect(xfs[c['A2'].style].bold).toBe(false);
            expect(c['C2']).toMatchObject({ value: '65', type: null });
            expect(xfs[c['C2'].style].formatCode).toBe('"$"#,##0.00');
            expect(c['D3']).toMatchObject({ value: '61', type: null, style: 0 });
            expect(c['E2']).toMatchObject({ value: '45306', type: null });
            expect(xfs[c['E2'].style].numFmtId).toBe(14);
            expect(c['F2']).toMatchObject({ value: '1', type: 'b' });
            expect(c['F3']).toMatchObject({ value: '0', type: 'b' });
        });

        it('freezes the header row and adds the auto filter by default', async () => {
            const entries = await unzip(await createXlsx(products));
            const sheet = part(entries, 'xl/worksheets/sheet1.xml');
            const pane = sheet.getElementsByTagName('pane')[0];
            expect(pane.getAttribute('ySplit')).toBe('1');
            expect(pane.getAttribute('state')).toBe('frozen');
            expect(sheet.getElementsByTagName('autoFilter')[0].getAttribute('ref')).toBe('A1:F3');
            expect(sheet.getElementsByTagName('dimension')[0].getAttribute('ref')).toBe('A1:F3');
            const name = part(entries, 'xl/workbook.xml').getElementsByTagName('definedName')[0];
            expect(name.getAttribute('name')).toBe('_xlnm._FilterDatabase');
            expect(name.getAttribute('localSheetId')).toBe('0');
            expect(name.textContent).toBe("'Products'!$A$1:$F$3");
        });

        it('can leave out the frozen row, the filter and the bold header', async () => {
            const sheet = { ...products.sheets[0], frozenHeader: false, autoFilter: false, boldHeader: false };
            const entries = await unzip(await createXlsx({ sheets: [sheet] }));
            const doc = part(entries, 'xl/worksheets/sheet1.xml');
            expect(doc.getElementsByTagName('pane').length).toBe(0);
            expect(doc.getElementsByTagName('autoFilter').length).toBe(0);
            expect(part(entries, 'xl/workbook.xml').getElementsByTagName('definedNames').length).toBe(0);
            expect(cells(entries)['A1'].style).toBe(0);
        });

        it('displays a sheet from right to left', async () => {
            const entries = await unzip(await createXlsx({ sheets: [{ rows: [['שלום']], rightToLeft: true }] }));
            expect(part(entries, 'xl/worksheets/sheet1.xml').getElementsByTagName('sheetView')[0].getAttribute('rightToLeft')).toBe('1');
        });

        it('sizes the columns from their content, or uses the given width', async () => {
            const entries = await unzip(
                await createXlsx({
                    sheets: [
                        {
                            columns: [{ header: 'A' }, { header: 'Description' }, { header: 'Fixed', width: 42 }],
                            rows: [['x', 'A rather long description of the product', 'y']],
                            autoFilter: false
                        }
                    ]
                })
            );
            const widths = [...part(entries, 'xl/worksheets/sheet1.xml').getElementsByTagName('col')].map((col) => Number(col.getAttribute('width')));
            expect(widths[0]).toBe(8);
            expect(widths[1]).toBe('A rather long description of the product'.length + 2);
            expect(widths[2]).toBe(42);
        });

        it('caps the automatic width', async () => {
            const entries = await unzip(await createXlsx({ sheets: [{ rows: [['z'.repeat(500)]] }] }));
            expect(part(entries, 'xl/worksheets/sheet1.xml').getElementsByTagName('col')[0].getAttribute('width')).toBe('60');
        });

        it('writes several sheets, the first one selected, with unique valid names', async () => {
            const entries = await unzip(
                await createXlsx({
                    sheets: [
                        { name: 'Sales: 2026', rows: [['a']] },
                        { name: 'Sales: 2026', rows: [['b']] },
                        { name: 'Notes', rows: [] }
                    ]
                })
            );
            const names = [...part(entries, 'xl/workbook.xml').getElementsByTagName('sheet')].map((sheet) => sheet.getAttribute('name'));
            expect(names).toEqual(['Sales 2026', 'Sales 2026 (2)', 'Notes']);
            expect(part(entries, 'xl/worksheets/sheet1.xml').getElementsByTagName('sheetView')[0].getAttribute('tabSelected')).toBe('1');
            expect(part(entries, 'xl/worksheets/sheet2.xml').getElementsByTagName('sheetView')[0].getAttribute('tabSelected')).toBeNull();
            expect(cells(entries, 2)['A1'].value).toBe('b');
            expect(part(entries, 'xl/worksheets/sheet3.xml').getElementsByTagName('row').length).toBe(0);
        });

        it('creates one empty sheet for a workbook without sheets', async () => {
            const entries = await unzip(await createXlsx({ sheets: [] }));
            expect(entries.has('xl/worksheets/sheet1.xml')).toBe(true);
            expect(part(entries, 'xl/worksheets/sheet1.xml').getElementsByTagName('dimension')[0].getAttribute('ref')).toBe('A1:A1');
        });

        it('uses the keys of the first object row as columns when there are none', async () => {
            const c = cells(
                await unzip(
                    await createXlsx({
                        sheets: [
                            {
                                rows: [
                                    { id: 1, label: 'One' },
                                    { id: 2, label: 'Two' }
                                ]
                            }
                        ]
                    })
                )
            );
            expect([c['A1'].value, c['B1'].value, c['A3'].value, c['B3'].value]).toEqual(['id', 'label', '2', 'Two']);
        });

        it('writes array rows without a header when the columns have no header', async () => {
            const entries = await unzip(await createXlsx({ sheets: [{ rows: [[1, 'a'], [2]] }] }));
            const c = cells(entries);
            expect(c['A1'].value).toBe('1');
            expect(c['B1'].value).toBe('a');
            expect(c['B2']).toBeUndefined();
            expect(part(entries, 'xl/worksheets/sheet1.xml').getElementsByTagName('pane').length).toBe(0);
            expect(part(entries, 'xl/worksheets/sheet1.xml').getElementsByTagName('autoFilter').length).toBe(0);
        });

        it('reads dot paths of the row objects', async () => {
            const c = cells(
                await unzip(
                    await createXlsx({
                        sheets: [
                            {
                                columns: [
                                    { header: 'Country', key: 'country.name' },
                                    { header: 'Flat', key: 'a.b' }
                                ],
                                rows: [{ country: { name: 'France' }, 'a.b': 'flat key' }, { country: null }]
                            }
                        ]
                    })
                )
            );
            expect(c['A2'].value).toBe('France');
            expect(c['B2'].value).toBe('flat key');
            expect(c['A3']).toBeUndefined();
        });

        it('leaves null, undefined, NaN and empty values out', async () => {
            const c = cells(await unzip(await createXlsx({ sheets: [{ rows: [[null, undefined, '', NaN, 0, false]] }] })));
            expect(Object.keys(c)).toEqual(['E1', 'F1']);
            expect(c['E1'].value).toBe('0');
        });

        it('converts the values to the type of the column, and writes the ones that do not convert as text', async () => {
            const entries = await unzip(
                await createXlsx({
                    sheets: [
                        {
                            columns: [
                                { header: 'Number', type: 'number' },
                                { header: 'Date', type: 'date' },
                                { header: 'Boolean', type: 'boolean' },
                                { header: 'Text', type: 'string' }
                            ],
                            rows: [
                                [' 12.5 ', '2024-02-29', true, 42],
                                ['abc', 'not a date', 'yes', true],
                                [Infinity, Date.UTC(2024, 0, 1), false, new Date(Date.UTC(2024, 0, 1))]
                            ]
                        }
                    ]
                })
            );
            const c = cells(entries);
            expect(c['A2']).toMatchObject({ value: '12.5', type: null });
            // An ISO date without time is a local date
            expect(c['B2']).toMatchObject({ value: '45351', type: null });
            expect(c['C2']).toMatchObject({ value: '1', type: 'b' });
            expect(c['D2']).toMatchObject({ value: '42', type: 's' });
            expect(c['A3']).toMatchObject({ value: 'abc', type: 's' });
            expect(c['B3']).toMatchObject({ value: 'not a date', type: 's' });
            expect(c['C3']).toMatchObject({ value: 'yes', type: 's' });
            expect(c['D3']).toMatchObject({ value: 'true', type: 's' });
            expect(c['A4']).toMatchObject({ value: 'Infinity', type: 's' });
            expect(Number(c['B4'].value)).toBeCloseTo(toExcelDate(new Date(Date.UTC(2024, 0, 1))), 8);
            expect(c['D4']).toMatchObject({ value: '2024-01-01T00:00:00.000Z', type: 's' });
        });

        it('applies the default formats of the types and the custom ones', async () => {
            const entries = await unzip(
                await createXlsx({
                    sheets: [
                        {
                            columns: [
                                { header: 'Percent', type: 'percent' },
                                { header: 'Date time', type: 'datetime' },
                                { header: 'Euro', type: 'currency', currency: '€' },
                                { header: 'Custom', type: 'date', numFmt: 'dd/mm/yyyy' },
                                { header: 'Thousands', numFmt: '#,##0' },
                                { header: 'Custom percent', type: 'percent', numFmt: '0.0%' }
                            ],
                            rows: [[0.125, new Date(2024, 0, 15, 18), 9.99, new Date(2024, 0, 15), 1234567, 0.5]]
                        }
                    ]
                })
            );
            const c = cells(entries);
            const xfs = styles(entries);
            expect(xfs[c['A2'].style].numFmtId).toBe(10);
            expect(c['B2'].value).toBe('45306.75');
            expect(xfs[c['B2'].style].numFmtId).toBe(22);
            expect(xfs[c['C2'].style].formatCode).toBe('"€"#,##0.00');
            expect(xfs[c['D2'].style].formatCode).toBe('dd/mm/yyyy');
            expect(xfs[c['E2'].style].numFmtId).toBe(3);
            expect(xfs[c['F2'].style].formatCode).toBe('0.0%');
            expect(xfs[c['C2'].style].numFmtId).toBeGreaterThanOrEqual(164);
        });

        it('reuses the same style and string for the same cells', async () => {
            const entries = await unzip(await createXlsx({ sheets: [{ columns: [{ header: 'Date', type: 'date' }], rows: [[new Date()], [new Date()], ['x'], ['x']] }] }));
            const c = cells(entries);
            expect(c['A2'].style).toBe(c['A3'].style);
            const sst = part(entries, 'xl/sharedStrings.xml').documentElement;
            expect(sst.getAttribute('count')).toBe('3');
            expect(sst.getAttribute('uniqueCount')).toBe('2');
            expect(styles(entries).length).toBe(3);
        });

        it('accepts cell objects with their own type, format and bold font', async () => {
            const entries = await unzip(
                await createXlsx({
                    sheets: [
                        {
                            columns: [{ header: 'Label' }, { header: 'Amount', type: 'currency' }],
                            rows: [
                                ['Item', 10],
                                [
                                    { value: 'Total', bold: true },
                                    { value: 10, bold: true, numFmt: '0.0' }
                                ],
                                ['Ratio', { value: 0.5, type: 'percent' }]
                            ]
                        }
                    ]
                })
            );
            const c = cells(entries);
            const xfs = styles(entries);
            expect(xfs[c['A3'].style].bold).toBe(true);
            expect(xfs[c['B3'].style]).toMatchObject({ bold: true, formatCode: '0.0' });
            expect(xfs[c['B4'].style].numFmtId).toBe(10);
        });

        it('escapes the text of the cells', async () => {
            const text = `<b>Tom & "Jerry"</b> _x0041_ \u0001 😀`;
            const entries = await unzip(await createXlsx({ sheets: [{ name: `Tom & Jerry's <list>`, rows: [[text]] }] }));
            const sst = entries.get('xl/sharedStrings.xml')!.text;
            expect(sst).toContain('&lt;b&gt;Tom &amp; &quot;Jerry&quot;&lt;/b&gt; _x005F_x0041_  😀');
            expect(part(entries, 'xl/workbook.xml').getElementsByTagName('sheet')[0].getAttribute('name')).toBe(`Tom & Jerry's <list>`);
        });

        it('preserves the spaces and line breaks of the text', async () => {
            const entries = await unzip(await createXlsx({ sheets: [{ rows: [[' padded '], ['two\nlines'], ['plain']] }] }));
            const t = [...part(entries, 'xl/sharedStrings.xml').getElementsByTagName('t')];
            expect(t.map((node) => node.getAttribute('xml:space'))).toEqual(['preserve', 'preserve', null]);
            expect(t[1].textContent).toBe('two\nlines');
        });

        it('truncates the text at the 32767 characters of a cell', async () => {
            const entries = await unzip(await createXlsx({ sheets: [{ rows: [['a'.repeat(40000)]] }] }));
            expect(part(entries, 'xl/sharedStrings.xml').getElementsByTagName('t')[0].textContent!.length).toBe(32767);
        });

        it('writes the text that looks like a formula as text, never as a formula', async () => {
            const values = ['=1+1', '+33 1 23', '-2+3', '@SUM(A1)', '\t=cmd', '=HYPERLINK("http://evil","x")', 'safe'];
            const entries = await unzip(await createXlsx({ sheets: [{ rows: values.map((value) => [value]) }] }));
            const sheet = entries.get('xl/worksheets/sheet1.xml')!.text;
            expect(sheet).not.toContain('<f>');
            const c = cells(entries);
            const xfs = styles(entries);
            values.forEach((value, index) => {
                const cell = c[`A${index + 1}`];
                expect(cell.type).toBe('s');
                expect(cell.value).toBe(value);
                expect(xfs[cell.style].quotePrefix).toBe(value !== 'safe');
            });
        });

        it('writes a negative number of a number column as a number', async () => {
            const c = cells(await unzip(await createXlsx({ sheets: [{ columns: [{ header: 'n', type: 'number' }], rows: [[-5], ['-7']] }] })));
            expect(c['A2']).toMatchObject({ value: '-5', type: null });
            expect(c['A3']).toMatchObject({ value: '-7', type: null });
        });

        it('stores the workbook with the store compression', async () => {
            const entries = await unzip(await createXlsx(products, { compression: 'store' }));
            expect([...entries.values()].every((entry) => entry.method === 0)).toBe(true);
        });

        it('writes a valid file for a large sheet', async () => {
            const rows = Array.from({ length: 5000 }, (_, index) => ({ id: index, name: `Item ${index}`, price: index * 1.5, date: new Date(2024, 0, 1 + (index % 365)) }));
            const blob = await createXlsx({ sheets: [{ rows }] });
            const entries = await unzip(blob);
            expect(blob.size).toBeLessThan(entries.get('xl/worksheets/sheet1.xml')!.text.length / 3);
            expect(part(entries, 'xl/worksheets/sheet1.xml').getElementsByTagName('row').length).toBe(5001);
        });
    });

    describe('createXlsxEntries', () => {
        it('returns the files of the package', () => {
            const entries = createXlsxEntries(products);
            expect(entries.map((entry) => entry.name)).toContain('xl/sharedStrings.xml');
            expect(entries.every((entry) => typeof entry.data === 'string')).toBe(true);
        });
    });

    describe('downloadXlsx', () => {
        afterEach(() => {
            document.querySelectorAll('a[download]').forEach((link) => link.remove());
        });

        it('saves the file through a link with the .xlsx name', async () => {
            vi.useFakeTimers({ toFake: ['setTimeout'] });
            const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:xlsx');
            const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
            let clicked: HTMLAnchorElement | undefined;
            const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
                // eslint-disable-next-line @typescript-eslint/no-this-alias -- keeps the anchor the spied click() ran on
                clicked = this;
            });

            await downloadXlsx(products, 'products');

            expect(click).toHaveBeenCalledTimes(1);
            expect(clicked!.download).toBe('products.xlsx');
            expect(clicked!.href).toBe('blob:xlsx');
            expect(clicked!.isConnected).toBe(false);
            const blob = createObjectURL.mock.calls[0][0] as Blob;
            expect(blob.type).toBe(XLSX_MIME_TYPE);
            expect(cells(await unzip(blob))['B2'].value).toBe('Bamboo Watch');
            expect(revokeObjectURL).not.toHaveBeenCalled();
            vi.advanceTimersByTime(1000);
            expect(revokeObjectURL).toHaveBeenCalledWith('blob:xlsx');
        });

        it('keeps an .xlsx extension and defaults to download', async () => {
            vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:xlsx');
            vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
            const names: string[] = [];
            vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
                names.push(this.download);
            });

            await downloadXlsx(products, 'Report.XLSX');
            await downloadXlsx(products);

            expect(names).toEqual(['Report.XLSX', 'download.xlsx']);
        });
    });
});

describe('xlsx dates and time zones', () => {
    const workbook: XlsxWorkbook = {
        sheets: [
            {
                columns: [{ type: 'datetime' }, {}, { type: 'date' }, {}],
                rows: [['2026-12-09T23:00:00Z', DateTime.fromISO('2026-03-29T01:30:00Z'), '2026-12-10', new Date(Date.UTC(2026, 11, 9, 23))]]
            }
        ]
    };
    const serial = (year: number, month: number, day: number, hour = 0, minute = 0) => toExcelDate(new Date(year, month - 1, day, hour, minute));

    it('writes the wall clock of Paris with the Luxon adapter', async () => {
        const c = cells(await unzip(createXlsxSync(workbook, { dateAdapter: new LuxonDateAdapter({ zone: 'Europe/Paris' }) })));
        expect(Number(c['A1'].value)).toBeCloseTo(serial(2026, 12, 10), 8);
        // The DateTime is a date; on the day Paris moves to summer time, 01:30 UTC is 03:30
        expect(Number(c['B1'].value)).toBeCloseTo(serial(2026, 3, 29, 3, 30), 8);
        expect(Number(c['C1'].value)).toBeCloseTo(serial(2026, 12, 10), 8);
        expect(Number(c['D1'].value)).toBeCloseTo(serial(2026, 12, 10), 8);
    });

    it('writes the wall clock of UTC with the native adapter in UTC', async () => {
        const c = cells(await unzip(createXlsxSync(workbook, { dateAdapter: new NativeDateAdapter({ zone: 'utc', valueType: 'iso' }) })));
        expect(Number(c['A1'].value)).toBeCloseTo(serial(2026, 12, 9, 23), 8);
        expect(Number(c['C1'].value)).toBeCloseTo(serial(2026, 12, 10), 8);
        expect(Number(c['D1'].value)).toBeCloseTo(serial(2026, 12, 9, 23), 8);
    });

    it('writes the clock of the device with the default adapter, as without one', async () => {
        const local = new Date(2026, 11, 9, 23);
        const sheet: XlsxWorkbook = { sheets: [{ rows: [[local, 'not a date']] }] };
        const withAdapter = cells(await unzip(createXlsxSync(sheet, { dateAdapter: new NativeDateAdapter() })));
        const without = cells(await unzip(createXlsxSync(sheet)));
        expect(withAdapter).toEqual(without);
        expect(Number(without['A1'].value)).toBeCloseTo(serial(2026, 12, 9, 23), 8);
    });
});

describe('formulas, frozen panes and reading', () => {
    it('writes formulas with their cached results and asks for a recalculation', async () => {
        const entries = await unzip(
            createXlsxSync({
                sheets: [{ rows: [[1, 2, { value: 3, formula: 'SUM(A1:B1)' }, { value: 'ok', formula: '=IF(C1>2,"ok","no")' }, { value: null, formula: '1/0', error: '#DIV/0!' }, { value: true, formula: 'C1=3' }]] }]
            })
        );
        const sheet = entries.get('xl/worksheets/sheet1.xml')!.text;
        expect(sheet).toContain('<c r="C1"><f>SUM(A1:B1)</f><v>3</v></c>');
        expect(sheet).toContain('<c r="D1" t="str"><f>IF(C1&gt;2,&quot;ok&quot;,&quot;no&quot;)</f><v>ok</v></c>');
        expect(sheet).toContain('<c r="E1" t="e"><f>1/0</f><v>#DIV/0!</v></c>');
        expect(sheet).toContain('<c r="F1" t="b"><f>C1=3</f><v>1</v></c>');
        expect(entries.get('xl/workbook.xml')!.text).toContain('<calcPr fullCalcOnLoad="1"/>');
    });

    it('writes frozen rows and columns', async () => {
        const entries = await unzip(createXlsxSync({ sheets: [{ rows: [[1]], frozenRows: 2, frozenColumns: 1 }] }));
        expect(entries.get('xl/worksheets/sheet1.xml')!.text).toContain('<pane xSplit="1" ySplit="2" topLeftCell="B3" activePane="bottomRight" state="frozen"/>');
        const noPane = await unzip(createXlsxSync({ sheets: [{ rows: [[1]] }] }));
        expect(noPane.get('xl/worksheets/sheet1.xml')!.text).not.toContain('<pane');
        expect(noPane.get('xl/workbook.xml')!.text).not.toContain('calcPr');
    });

    it('writes merged cells after the data and skips invalid ranges', async () => {
        const entries = await unzip(createXlsxSync({ sheets: [{ rows: [['Region', 'Q1', null]], merges: ['B1:C1', 'a2:a3', '$D$1:$E$1', 'nope', 'A1'] }] }));
        const sheet = entries.get('xl/worksheets/sheet1.xml')!.text;
        expect(sheet).toContain('<mergeCells count="3"><mergeCell ref="B1:C1"/><mergeCell ref="A2:A3"/><mergeCell ref="D1:E1"/></mergeCells>');
        expect(sheet.indexOf('</sheetData>')).toBeLessThan(sheet.indexOf('<mergeCells'));
        expect(sheet.indexOf('<mergeCells')).toBeLessThan(sheet.indexOf('<pageMargins'));
        const none = await unzip(createXlsxSync({ sheets: [{ rows: [[1]] }] }));
        expect(none.get('xl/worksheets/sheet1.xml')!.text).not.toContain('mergeCells');
    });

    it('normalizes merged ranges: reversed corners, single cells, out of the sheet and overlaps', async () => {
        const merges = ['C3:A1', 'B2:B2', 'XFE1:XFF1', 'A1048576:B1048577', 'B2:D2', 'E5:F6', 'F6:G7', 'XFC1:XFD1'];
        const entries = await unzip(createXlsxSync({ sheets: [{ rows: [['x']], merges }] }));
        const sheet = entries.get('xl/worksheets/sheet1.xml')!.text;
        // C3:A1 is written A1:C3; B2:D2 overlaps it; F6:G7 overlaps E5:F6; the others are one cell or past XFD / row 1,048,576
        expect(sheet).toContain('<mergeCells count="3"><mergeCell ref="A1:C3"/><mergeCell ref="E5:F6"/><mergeCell ref="XFC1:XFD1"/></mergeCells>');
    });

    it('reads back what it writes: values, formulas, formats, bold, panes and widths', async () => {
        const blob = await createXlsx({
            sheets: [
                {
                    name: 'Budget',
                    columns: [{ width: 20 }, { width: 12 }],
                    rows: [
                        [{ value: 'Channel', bold: true }, 'Q1', { value: 0.25, type: 'percent' }],
                        ['Search', 12400, { value: new Date(2026, 11, 10), type: 'date' }],
                        ['Total', { value: 12400, formula: 'SUM(B2:B2)' }, { value: null, formula: 'FOO(1)', error: '#NAME?' }]
                    ],
                    frozenRows: 1,
                    frozenColumns: 1,
                    rightToLeft: true
                }
            ]
        });
        const workbook = await readXlsx(blob);
        const sheet = workbook.sheets[0];
        expect(sheet.name).toBe('Budget');
        expect(sheet.frozenRows).toBe(1);
        expect(sheet.frozenColumns).toBe(1);
        expect(sheet.rightToLeft).toBe(true);
        expect(sheet.columnWidths[0]).toBe(20);
        expect(sheet.rows[0][0]).toEqual({ value: 'Channel', bold: true });
        expect(sheet.rows[0][2]).toMatchObject({ value: 0.25, numFmt: '0.00%' });
        expect(sheet.rows[1][1]).toEqual({ value: 12400 });
        expect(sheet.rows[1][2]).toMatchObject({ value: toExcelDate(new Date(2026, 11, 10)), isDate: true });
        expect(sheet.rows[2][1]).toEqual({ value: 12400, formula: 'SUM(B2:B2)' });
        expect(sheet.rows[2][2]).toMatchObject({ formula: 'FOO(1)', error: '#NAME?' });
    });

    it('expands shared formulas and reads inline strings', async () => {
        const sheetXml =
            '<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' +
            '<row r="1"><c r="A1"><v>1</v></c><c r="B1"><f t="shared" ref="B1:B3" si="0">A1*2</f><v>2</v></c></row>' +
            '<row r="2"><c r="A2"><v>2</v></c><c r="B2"><f t="shared" si="0"/><v>4</v></c></row>' +
            '<row r="3"><c r="A3" t="inlineStr"><is><t>x</t></is></c></row>' +
            '</sheetData></worksheet>';
        const files = [
            { name: '[Content_Types].xml', data: '<Types/>' },
            { name: 'xl/workbook.xml', data: '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheets><sheet name="S" sheetId="1"/></sheets></workbook>' },
            { name: 'xl/worksheets/sheet1.xml', data: sheetXml }
        ];
        const shift = (formula: string, rows: number) => formula.replace(/A(\d+)/, (_, n) => `A${Number(n) + rows}`);
        const workbook = await readXlsx(await zip(files), { shiftFormula: shift });
        expect(workbook.sheets[0].rows[1][1]).toEqual({ value: 4, formula: 'A2*2' });
        expect(workbook.sheets[0].rows[2][0]).toEqual({ value: 'x' });
        const without = await readXlsx(zipSync(files));
        expect(without.sheets[0].rows[1][1]).toEqual({ value: 4 });
    });

    it('unzips stored and deflated entries, and refuses other files', async () => {
        const files = await unzipFiles(
            await zip([
                { name: 'a.txt', data: 'hello '.repeat(100) },
                { name: 'b.txt', data: 'b' }
            ])
        );
        expect(new TextDecoder().decode(files.get('a.txt'))).toBe('hello '.repeat(100));
        expect(new TextDecoder().decode(files.get('b.txt'))).toBe('b');
        await expect(unzipFiles(new TextEncoder().encode('not a zip file at all, really not'))).rejects.toThrow('Not a ZIP archive');
        await expect(readXlsx(zipSync([{ name: 'x.txt', data: 'x' }]))).rejects.toThrow('Not an Excel workbook');
    });

    it('refuses archives that inflate past the size limit', async () => {
        const bomb = await zip([{ name: 'a.txt', data: '0'.repeat(200_000) }]);
        await expect(unzipFiles(bomb, { maxSize: 100_000 })).rejects.toThrow('ZIP archive too large');
        expect((await unzipFiles(bomb, { maxSize: 300_000 })).get('a.txt')!.byteLength).toBe(200_000);
    });

    it('writes error cells and the _xlfn. prefix of recent functions, and reads them back without it', async () => {
        const blob = await createXlsx({
            sheets: [
                {
                    rows: [
                        [
                            { value: null, error: '#N/A' },
                            { value: 'ab', formula: 'CONCAT("a","b")&"CONCAT(x)"' },
                            { value: 1, formula: 'IFS(TRUE,1)+SUM(1)' }
                        ]
                    ]
                }
            ]
        });
        const xml = (await unzip(new Uint8Array(await blob.arrayBuffer()))).get('xl/worksheets/sheet1.xml')!.text;
        expect(xml).toContain('<c r="A1" t="e"><v>#N/A</v></c>');
        expect(xml).toContain('<f>_xlfn.CONCAT(&quot;a&quot;,&quot;b&quot;)&amp;&quot;CONCAT(x)&quot;</f>');
        expect(xml).toContain('<f>_xlfn.IFS(TRUE,1)+SUM(1)</f>');
        expect(toFileFormula('SORT(A1:A3)+_xlfn.DAYS(1,2)')).toBe('_xlfn._xlws.SORT(A1:A3)+_xlfn.DAYS(1,2)');
        const sheet = (await readXlsx(blob)).sheets[0];
        expect(sheet.rows[0][0]).toEqual({ value: null, error: '#N/A' });
        expect(sheet.rows[0][1]).toMatchObject({ formula: 'CONCAT("a","b")&"CONCAT(x)"' });
        expect(fromFileFormula('_xlfn._xlws.SORT(A1:A3)&"_xlfn.x"')).toBe('SORT(A1:A3)&"_xlfn.x"');
    });

    it('does not fill the rows up to an empty styled cell far below the data', async () => {
        const sheetXml =
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' +
            '<row r="1"><c r="A1"><v>1</v></c><c r="B1" s="1"/><c r="XFD1" s="1"/></row>' +
            '<row r="1048576"><c r="A1048576" s="1"/></row>' +
            '</sheetData></worksheet>';
        const styles = '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts><font/><font><b/></font></fonts><cellXfs><xf numFmtId="0"/><xf numFmtId="0" fontId="1"/></cellXfs></styleSheet>';
        const files = [
            { name: 'xl/workbook.xml', data: '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheets><sheet name="S" sheetId="1"/></sheets></workbook>' },
            { name: 'xl/styles.xml', data: styles },
            { name: 'xl/worksheets/sheet1.xml', data: sheetXml }
        ];
        const rows = (await readXlsx(await zip(files))).sheets[0].rows;
        expect(rows.length).toBe(1);
        expect(rows[0]).toEqual([{ value: 1 }]);
    });
});
