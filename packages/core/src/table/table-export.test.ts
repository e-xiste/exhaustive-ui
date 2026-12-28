import { ChangeDetectionStrategy, Component, PLATFORM_ID, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Table, TableModule } from './table';

const tick = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

/** Reads the files of a ZIP archive, deflated or stored. */
async function unzip(blob: Blob): Promise<Map<string, string>> {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const view = new DataView(bytes.buffer);
    const end = bytes.length - 22;
    const count = view.getUint16(end + 10, true);
    let offset = view.getUint32(end + 16, true);
    const files = new Map<string, string>();
    for (let i = 0; i < count; i++) {
        const method = view.getUint16(offset + 10, true);
        const compressedSize = view.getUint32(offset + 20, true);
        const nameLength = view.getUint16(offset + 28, true);
        const localOffset = view.getUint32(offset + 42, true);
        const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
        const start = localOffset + 30 + view.getUint16(localOffset + 26, true) + view.getUint16(localOffset + 28, true);
        let data = bytes.subarray(start, start + compressedSize);
        if (method === 8) {
            const stream = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw' as CompressionFormat));
            data = new Uint8Array(await new Response(stream).arrayBuffer());
        }
        files.set(name, new TextDecoder().decode(data));
        offset += 46 + nameLength + view.getUint16(offset + 30, true) + view.getUint16(offset + 32, true);
    }

    return files;
}

interface Sheet {
    name: string;
    rows: (string | number | boolean | null)[][];
    styles: { numFmtId: number; formatCode?: string }[];
    xml: string;
}

/** The first sheet of a workbook as rows of values (shared strings resolved, numbers as numbers), with the number format of each cell. */
async function readSheet(blob: Blob): Promise<Sheet> {
    const files = await unzip(blob);
    const parser = new DOMParser();
    const strings = [...parser.parseFromString(files.get('xl/sharedStrings.xml')!, 'application/xml').getElementsByTagName('si')].map((si) => si.textContent ?? '');
    const stylesDoc = parser.parseFromString(files.get('xl/styles.xml')!, 'application/xml');
    const formats = new Map([...stylesDoc.getElementsByTagName('numFmt')].map((format) => [Number(format.getAttribute('numFmtId')), format.getAttribute('formatCode')!]));
    const xfs = [...stylesDoc.getElementsByTagName('cellXfs')[0].getElementsByTagName('xf')].map((xf) => ({ numFmtId: Number(xf.getAttribute('numFmtId')), formatCode: formats.get(Number(xf.getAttribute('numFmtId'))) }));
    const xml = files.get('xl/worksheets/sheet1.xml')!;
    const rows: (string | number | boolean | null)[][] = [];
    const styles: Sheet['styles'] = [];
    for (const row of parser.parseFromString(xml, 'application/xml').getElementsByTagName('row')) {
        const values: (string | number | boolean | null)[] = [];
        for (const c of row.getElementsByTagName('c')) {
            const column = c.getAttribute('r')!.replace(/\d+/, '').charCodeAt(0) - 65;
            const raw = c.getElementsByTagName('v')[0]?.textContent ?? '';
            const type = c.getAttribute('t');
            values[column] = type === 's' ? strings[Number(raw)] : type === 'b' ? raw === '1' : Number(raw);
            styles.push(xfs[Number(c.getAttribute('s') ?? 0)]);
        }
        rows.push(Array.from(values, (value) => (value === undefined ? null : value)));
    }
    const name = parser.parseFromString(files.get('xl/workbook.xml')!, 'application/xml').getElementsByTagName('sheet')[0].getAttribute('name')!;

    return { name, rows, styles, xml };
}

interface Product {
    code: string;
    name: string;
    price: number;
    quantity: number;
    since: Date;
    meta?: { supplier: string };
}

const PRODUCTS: Product[] = [
    { code: 'A1', name: 'Bamboo Watch', price: 65, quantity: 24, since: new Date(2024, 0, 15), meta: { supplier: 'Acme' } },
    { code: 'B2', name: 'Black Watch', price: 72, quantity: 61, since: new Date(2023, 5, 1), meta: { supplier: 'Globex' } },
    { code: 'C3', name: 'Blue Band', price: 79, quantity: 2, since: new Date(2022, 11, 31) },
    { code: 'D4', name: '=cmd|calc', price: 29, quantity: 25, since: new Date(2021, 2, 3) }
];

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TableModule],
    template: `
        <p-table
            #dt
            [columns]="cols()"
            [value]="products()"
            [frozenValue]="frozen()"
            [exportFilename]="filename()"
            [exportHeader]="'customExportHeader'"
            [exportFunction]="exportFunction()"
            [(selection)]="selection"
            [sortField]="sortField()"
            [sortOrder]="sortOrder()"
            [filterDelay]="0"
            dataKey="code"
        >
            <ng-template #header let-columns>
                <tr>
                    @for (col of columns; track col.field ?? $index) {
                        <th>{{ col.header }}</th>
                    }
                </tr>
            </ng-template>
            <ng-template #body let-row let-columns="columns">
                <tr>
                    @for (col of columns; track col.field ?? $index) {
                        <td>{{ row[col.field] }}</td>
                    }
                </tr>
            </ng-template>
        </p-table>
    `
})
class ExportTableComponent {
    readonly table = viewChild.required<Table>('dt');
    cols = signal<any[]>([
        { field: 'code', header: 'Code', customExportHeader: 'Product Code' },
        { field: 'name', header: 'Name' },
        { field: 'price', header: 'Price' },
        { field: 'quantity', header: 'Quantity', exportable: false },
        { field: 'since', header: 'Since' },
        { header: 'Actions' }
    ]);
    products = signal<Product[]>([...PRODUCTS]);
    frozen = signal<Product[] | undefined>(undefined);
    filename = signal('download');
    exportFunction = signal<Function | undefined>(undefined);
    selection = signal<Product[]>([]);
    sortField = signal<string | undefined>(undefined);
    sortOrder = signal(1);
}

async function mount(platform = 'browser'): Promise<ComponentFixture<ExportTableComponent>> {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [ExportTableComponent], providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: platform }] }).compileComponents();
    const fixture = TestBed.createComponent(ExportTableComponent);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();

    return fixture;
}

/** Catches the downloads: the file of each click on a download link and its name. */
function catchDownloads(): { name: string; blob: Blob }[] {
    const downloads: { name: string; blob: Blob }[] = [];
    const blobs = new Map<string, Blob>();
    let id = 0;
    vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
        const url = `blob:test-${id++}`;
        blobs.set(url, blob as Blob);

        return url;
    });
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
        downloads.push({ name: this.download, blob: blobs.get(this.getAttribute('href')!)! });
    });

    return downloads;
}

describe('Table exportExcel', () => {
    let fixture: ComponentFixture<ExportTableComponent> | undefined;

    afterEach(() => {
        fixture?.nativeElement.remove();
        fixture?.destroy();
        fixture = undefined;
    });

    it('exports the exportable columns with their export header and typed values', async () => {
        fixture = await mount();
        const downloads = catchDownloads();

        await fixture.componentInstance.table().exportExcel();

        expect(downloads.length).toBe(1);
        expect(downloads[0].name).toBe('download.xlsx');
        expect(downloads[0].blob.type).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        const sheet = await readSheet(downloads[0].blob);
        expect(sheet.name).toBe('Sheet1');
        expect(sheet.rows[0]).toEqual(['Product Code', 'Name', 'Price', 'Since']);
        expect(sheet.rows[1].slice(0, 3)).toEqual(['A1', 'Bamboo Watch', 65]);
        // A real date: serial number with a date format
        expect(sheet.rows[1][3]).toBe(45306);
        expect(sheet.rows.length).toBe(5);
        expect(sheet.xml).toContain('state="frozen"');
        expect(sheet.xml).toContain('<autoFilter ref="A1:D5"/>');
    });

    it('writes a value that starts like a formula as text', async () => {
        fixture = await mount();
        const downloads = catchDownloads();

        await fixture.componentInstance.table().exportExcel();

        const sheet = await readSheet(downloads[0].blob);
        expect(sheet.rows[4][1]).toBe('=cmd|calc');
        expect(sheet.xml).not.toContain('<f>');
    });

    it('names the file after exportFilename, or the filename option', async () => {
        fixture = await mount();
        fixture.componentInstance.filename.set('products');
        await fixture.whenStable();
        const downloads = catchDownloads();

        await fixture.componentInstance.table().exportExcel();
        await fixture.componentInstance.table().exportExcel({ filename: 'other', sheetName: 'Catalog: 2026' });

        expect(downloads.map((download) => download.name)).toEqual(['products.xlsx', 'other.xlsx']);
        expect((await readSheet(downloads[1].blob)).name).toBe('Catalog 2026');
    });

    it('exports the filtered rows in their sorted order', async () => {
        fixture = await mount();
        fixture.componentInstance.sortField.set('price');
        fixture.componentInstance.sortOrder.set(-1);
        await fixture.whenStable();
        const table = fixture.componentInstance.table();
        table.filter('Watch', 'name', 'contains');
        await tick(10);
        await fixture.whenStable();
        const downloads = catchDownloads();

        await table.exportExcel();

        const rows = (await readSheet(downloads[0].blob)).rows;
        expect(rows.slice(1).map((row) => row[0])).toEqual(['B2', 'A1']);
    });

    it('exports all the values, ignoring the filters, with allValues', async () => {
        fixture = await mount();
        const table = fixture.componentInstance.table();
        table.filter('Watch', 'name', 'contains');
        await tick(10);
        await fixture.whenStable();
        const downloads = catchDownloads();

        await table.exportExcel({ allValues: true });

        expect((await readSheet(downloads[0].blob)).rows.length).toBe(5);
    });

    it('exports the selection only with selectionOnly', async () => {
        fixture = await mount();
        fixture.componentInstance.selection.set([PRODUCTS[2]]);
        await fixture.whenStable();
        const downloads = catchDownloads();

        await fixture.componentInstance.table().exportExcel({ selectionOnly: true });

        const rows = (await readSheet(downloads[0].blob)).rows;
        expect(rows.length).toBe(2);
        expect(rows[1][0]).toBe('C3');
    });

    it('exports the header only when nothing is selected', async () => {
        fixture = await mount();
        const downloads = catchDownloads();

        await fixture.componentInstance.table().exportExcel({ selectionOnly: true });

        expect((await readSheet(downloads[0].blob)).rows).toEqual([['Product Code', 'Name', 'Price', 'Since']]);
    });

    it('puts the frozen rows first', async () => {
        fixture = await mount();
        fixture.componentInstance.frozen.set([{ code: 'Z9', name: 'Pinned', price: 1, quantity: 1, since: new Date(2020, 0, 1) }]);
        await fixture.whenStable();
        const downloads = catchDownloads();

        await fixture.componentInstance.table().exportExcel();

        const rows = (await readSheet(downloads[0].blob)).rows;
        expect(rows[1][0]).toBe('Z9');
        expect(rows.length).toBe(6);
    });

    it('passes the values through exportFunction', async () => {
        fixture = await mount();
        const exportFunction = vi.fn(({ data, field }: { data: any; field: string }) => (field === 'name' ? String(data).toUpperCase() : data));
        fixture.componentInstance.exportFunction.set(exportFunction);
        await fixture.whenStable();
        const downloads = catchDownloads();

        await fixture.componentInstance.table().exportExcel();

        const rows = (await readSheet(downloads[0].blob)).rows;
        expect(rows[1][1]).toBe('BAMBOO WATCH');
        expect(rows[1][2]).toBe(65);
        expect(exportFunction).toHaveBeenCalledWith({ data: 65, field: 'price' });
    });

    it('reads nested fields', async () => {
        fixture = await mount();
        fixture.componentInstance.cols.set([
            { field: 'code', header: 'Code' },
            { field: 'meta.supplier', header: 'Supplier' }
        ]);
        await fixture.whenStable();
        const downloads = catchDownloads();

        await fixture.componentInstance.table().exportExcel();

        const rows = (await readSheet(downloads[0].blob)).rows;
        expect(rows[1]).toEqual(['A1', 'Acme']);
        expect(rows[3]).toEqual(['C3']);
    });

    it('applies the column options: type, number format and width', async () => {
        fixture = await mount();
        const downloads = catchDownloads();

        await fixture.componentInstance.table().exportExcel({ columns: { price: { type: 'currency', currency: '€', width: 30 }, since: { numFmt: 'dd/mm/yyyy' } }, autoFilter: false, frozenHeader: false });

        const sheet = await readSheet(downloads[0].blob);
        // header (4 cells), then the first row: code, name, price, since
        expect(sheet.styles[6].formatCode).toBe('"€"#,##0.00');
        expect(sheet.styles[7].formatCode).toBe('dd/mm/yyyy');
        expect(sheet.xml).toContain('<col min="3" max="3" width="30" customWidth="1"/>');
        expect(sheet.xml).not.toContain('autoFilter');
        expect(sheet.xml).not.toContain('<pane');
    });

    it('does nothing on the server', async () => {
        fixture = await mount('server');
        const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

        await fixture.componentInstance.table().exportExcel();

        expect(click).not.toHaveBeenCalled();
    });

    it('keeps exportCSV working with the shared export data', async () => {
        fixture = await mount();
        const downloads = catchDownloads();

        fixture.componentInstance.table().exportCSV();

        expect(downloads[0].name).toBe('download.csv');
        const text = await downloads[0].blob.text();
        expect(text.replace(/^﻿/, '').split('\n')[0]).toBe('"Product Code","Name","Price","Since"');
        expect(text.split('\n').length).toBe(5);
    });
});

describe('Table toPivotSource', () => {
    let fixture: ComponentFixture<ExportTableComponent> | undefined;

    afterEach(() => {
        fixture?.nativeElement.remove();
        fixture?.destroy();
        fixture = undefined;
    });

    it('gives the columns with a field as typed fields, and the rows', async () => {
        fixture = await mount();
        const source = fixture.componentInstance.table().toPivotSource();
        expect(source.fields).toEqual([
            { name: 'code', header: 'Code', type: 'string' },
            { name: 'name', header: 'Name', type: 'string' },
            { name: 'price', header: 'Price', type: 'number' },
            { name: 'quantity', header: 'Quantity', type: 'number' },
            { name: 'since', header: 'Since', type: 'date' }
        ]);
        expect(source.data).toEqual(PRODUCTS);
        expect(source.data[0]).toBe(PRODUCTS[0]);
    });

    it('gives the filtered rows in their sorted order, all the values, or the selection', async () => {
        fixture = await mount();
        fixture.componentInstance.sortField.set('price');
        fixture.componentInstance.sortOrder.set(-1);
        fixture.componentInstance.selection.set([PRODUCTS[2]]);
        await fixture.whenStable();
        const table = fixture.componentInstance.table();
        table.filter('Watch', 'name', 'contains');
        await tick(10);
        await fixture.whenStable();
        expect(table.toPivotSource().data.map((row) => row.code)).toEqual(['B2', 'A1']);
        expect(table.toPivotSource({ scope: 'all' }).data.length).toBe(4);
        expect(table.toPivotSource({ scope: 'selection' }).data.map((row) => row.code)).toEqual(['C3']);
        fixture.componentInstance.selection.set([PRODUCTS[2], PRODUCTS[0], PRODUCTS[1]]);
        await fixture.whenStable();
        // the shown rows in the order of the table, then the selected rows filtered out
        expect(table.toPivotSource({ scope: 'selection' }).data.map((row) => row.code)).toEqual(['B2', 'A1', 'C3']);
        fixture.componentInstance.selection.set([]);
        await fixture.whenStable();
        expect(table.toPivotSource({ scope: 'selection' }).data).toEqual([]);
    });

    it('copies nested fields as own properties, and keeps number formats', async () => {
        fixture = await mount();
        fixture.componentInstance.cols.set([
            { field: 'meta.supplier', header: 'Supplier' },
            { field: 'price', header: 'Price' }
        ]);
        await fixture.whenStable();
        const source = fixture.componentInstance.table().toPivotSource({ formats: { price: { style: 'currency', currency: 'EUR' } } });
        expect(source.data.map((row: any) => row['meta.supplier'])).toEqual(['Acme', 'Globex', null, null]);
        expect(source.fields[1]).toEqual({ name: 'price', header: 'Price', type: 'number', format: { style: 'currency', currency: 'EUR' } });
        expect((PRODUCTS[0] as any)['meta.supplier']).toBeUndefined();
    });

    it('reads own keys with a dot as they are without columns', async () => {
        fixture = await mount();
        fixture.componentInstance.cols.set(undefined as any);
        fixture.componentInstance.products.set([{ code: 'X1', 'meta.supplier': 'Acme' } as any]);
        await fixture.whenStable();
        const source = fixture.componentInstance.table().toPivotSource();
        expect(source.fields.map((field) => field.name)).toEqual(['code', 'meta.supplier']);
        expect((source.data[0] as any)['meta.supplier']).toBe('Acme');
    });

    it('reads the keys of the rows without columns', async () => {
        fixture = await mount();
        fixture.componentInstance.cols.set(undefined as any);
        await fixture.whenStable();
        expect(
            fixture.componentInstance
                .table()
                .toPivotSource()
                .fields.map((field) => field.name)
        ).toEqual(['code', 'name', 'price', 'quantity', 'since']);
    });
});
