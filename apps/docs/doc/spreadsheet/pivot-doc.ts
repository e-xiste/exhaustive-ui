import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component, signal, viewChild } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { DrawerModule } from '@exhaustive-ui/core/drawer';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { PivotField, PivotGrid, PivotGridModule, PivotLayout } from '@exhaustive-ui/core/pivotgrid';
import { Spreadsheet, SpreadsheetCellFormat, SpreadsheetColumn, SpreadsheetData, SpreadsheetFormats, SpreadsheetModule, SpreadsheetPivotRequestEvent, SpreadsheetPivotSource, SpreadsheetRange } from '@exhaustive-ui/core/spreadsheet';
import { chartBar, copy } from '@exhaustive-ui/icons/round';

/** Marketing spend of 2026 by month, channel and region, with a header row. */
function spend(): SpreadsheetData {
    const rows: SpreadsheetData = [['Month', 'Channel', 'Region', 'Spend', 'Leads']];
    const channels = ['Search', 'Social', 'Email'];
    let seed = 5;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let month = 0; month < 6; month++) {
        for (const [c, channel] of channels.entries()) {
            for (const region of ['Europe', 'Americas']) {
                const amount = Math.round(([12, 8, 2.5][c] * 1000 * (0.8 + random() * 0.4)) / 10) * 10;
                rows.push([new Date(2026, month, 1), channel, region, amount, Math.round(amount / [40, 55, 25][c])]);
            }
        }
    }
    return rows;
}

/** Dates in column A and dollars in column D, under the header row. */
function spendFormats(): SpreadsheetFormats {
    const out: SpreadsheetFormats = { A1: { bold: true }, B1: { bold: true }, C1: { bold: true }, D1: { bold: true }, E1: { bold: true } };
    for (let row = 2; row <= 37; row++) {
        out[`A${row}`] = { type: 'date' };
        out[`D${row}`] = { type: 'currency', currency: 'USD' };
    }
    return out;
}

/** The format of a sheet cell that shows a number as the pivot does. */
function sheetFormat(format: Intl.NumberFormatOptions | null): SpreadsheetCellFormat | null {
    if (!format) return null;
    const { style, currency, ...rest } = format;
    if (style === 'currency') return { type: 'currency', currency, format: rest };
    if (style === 'percent') return { type: 'percent', format: rest };
    return { type: 'number', format: rest };
}

@Component({
    selector: 'pivot-doc',
    standalone: true,
    imports: [SpreadsheetModule, PivotGridModule, DrawerModule, ButtonModule, SvgIcon, RouterModule, AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                With <i>showPivotAction</i>, the context menu of the cells has a "Summarize in a pivot table" item. It takes the selection when it spans two rows or more, or else the block of filled cells around the active cell, and emits
                <i>pivotRequest</i> with the range, its reference and its <i>source</i>: the first row names the fields, the other rows are the records, with the results of the formulas. The sheet does not show the pivot table itself and does not
                load the <a routerLink="/pivotgrid">PivotGrid</a>: open one where it suits your application, here in a drawer. The menu also opens with the keyboard, with <i>Shift+F10</i> or the context menu key.
            </p>
            <p>
                <i>toPivotSource(range?, options?)</i> gives the same source from code, as the button above the sheet does. Dates become ISO dates, a cell whose formula gives an error is left empty and counted in <i>skipped</i>, and a number field
                keeps the currency, percent or number format of its column when all its cells share it. In the other direction, <i>toCells({{ '{' }} withFormats: true {{ '}' }})</i> of the PivotGrid gives the pivot as shown, with raw numbers and the
                number format of each value; "Copy to sheet" writes it next to the data with <i>setCells</i>, as one change that one undo reverts.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap gap-2">
                <p-button [icon]="chartBar" label="Summarize the data" severity="secondary" (onClick)="open(sheet.toPivotSource())" />
            </div>
            <p-spreadsheet #sheet [(data)]="data" [columns]="columns" [(formats)]="formats" [rowCount]="40" [colCount]="14" showPivotAction (pivotRequest)="onPivotRequest($event)" scrollHeight="22rem" ariaLabel="Marketing spend" />
            <p-drawer [(visible)]="visible" position="right" [header]="title()" [style]="{ width: 'min(48rem, 100vw)' }">
                @if (visible()) {
                    <div class="flex flex-col gap-3">
                        <p-pivot-grid [data]="pivotData()" [fields]="fields()" [(layout)]="layout" [showFieldPanel]="false" scrollHeight="28rem" ariaLabel="Spend by channel and region" />
                        <p-button [icon]="copy" label="Copy to sheet" severity="secondary" (onClick)="copyToSheet(sheet)" />
                    </div>
                }
            </p-drawer>
        </div>
        <app-code></app-code>
    `
})
export class PivotDoc {
    chartBar = chartBar;

    copy = copy;

    pivot = viewChild(PivotGrid);

    columns: SpreadsheetColumn[] = [{ width: 120 }, { width: 120 }, { width: 120 }, { width: 120 }, { width: 96 }];

    formats = signal<SpreadsheetFormats>(spendFormats());

    data = signal<SpreadsheetData>(spend());

    visible = signal(false);

    title = signal('');

    pivotData = signal<Record<string, unknown>[]>([]);

    fields = signal<PivotField[]>([]);

    range = signal<SpreadsheetRange | null>(null);

    layout = signal<PivotLayout>({ rows: ['channel'], columns: ['region'], values: [{ field: 'spend' }] });

    onPivotRequest(event: SpreadsheetPivotRequestEvent) {
        this.open(event.source);
    }

    open(source: SpreadsheetPivotSource) {
        if (!source.data.length) return;
        this.pivotData.set(source.data);
        this.fields.set(source.fields);
        this.range.set(source.range);
        const names = source.fields.map((field) => field.name);
        const pick = (preferred: string, index: number) => (names.includes(preferred) ? preferred : names[index]);
        const number = source.fields.find((field) => field.type === 'number');
        this.layout.set({ rows: [pick('channel', 0)], columns: names.length > 2 ? [pick('region', 1)] : [], values: number ? [{ field: number.name }] : [{ field: names[0], aggregate: 'count' }] });
        this.title.set(`Pivot of ${source.ref}${source.skipped ? `, ${source.skipped} errors skipped` : ''}`);
        this.visible.set(true);
    }

    copyToSheet(sheet: Spreadsheet) {
        const pivot = this.pivot();
        const range = this.range();
        if (!pivot || !range) return;
        const { cells, formats } = pivot.toCells({ withFormats: true });
        const values = cells.map((row) => row.map((value) => (typeof value === 'string' ? value.trim() : value)));
        sheet.setCells(
            { row: range.top, col: range.right + 2 },
            values,
            formats.map((row) => row.map(sheetFormat))
        );
        this.visible.set(false);
    }
}
