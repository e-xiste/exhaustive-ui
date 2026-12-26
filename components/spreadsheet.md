# Angular Spreadsheet Component

Spreadsheet is a keyboard-first spreadsheet with an Excel compatible formula engine: 45 functions and your own, a formula bar with suggestions and colored references, rows and columns virtualized for 100,000 rows, frozen panes, copy and paste with Excel and Google Sheets, fill, undo, and .xlsx and .csv import and export. It has no dependency and works in template-driven, reactive and Signal Forms.

## Basic

The value of the sheet is a matrix of cells, bound with [(data)] : numbers, texts, booleans, dates, and formulas written as texts that start with = . columns gives the columns a caption, a width and a type. Click a cell or move with the arrows, type to replace it, press Enter or F2 to edit it. Typing = starts a formula: the functions are suggested as you type, and the arrows or a click insert the reference of a cell. The status bar shows the sum, the average and the count of the selected numbers.

```typescript
import { Component, signal } from '@angular/core';
import { SpreadsheetColumn, SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';

@Component({
    template: `
        <div class="card">
            <p-spreadsheet [(data)]="data" [columns]="columns" [rowCount]="12" [colCount]="8" fileName="marketing-budget" ariaLabel="Marketing budget">
                <ng-template #cell let-value>
                    <span [class]="value === 'Over target' ? 'font-medium text-orange-700 dark:text-orange-300' : 'text-surface-600 dark:text-surface-300'">{{ value }}</span>
                </ng-template>
            </p-spreadsheet>
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule]
})
export class SpreadsheetBasicDemo {
    columns: SpreadsheetColumn[] = [
        { header: 'Channel', width: 168 },
        { header: 'Q1', type: 'currency', currency: 'USD' },
        { header: 'Q2', type: 'currency', currency: 'USD' },
        { header: 'Q3', type: 'currency', currency: 'USD' },
        { header: 'Total', type: 'currency', currency: 'USD', width: 120 },
        { header: 'Target', type: 'currency', currency: 'USD', width: 120 },
        { header: 'Status', width: 120, template: true }
    ];

    data = signal<SpreadsheetData>([
        ['Search', 12400, 13100, 14800, '=SUM(B1:D1)', 38000, '=IF(E1>F1,"Over target","On track")'],
        ['Social', 8000, 9200, 8700, '=SUM(B2:D2)', 27000, '=IF(E2>F2,"Over target","On track")'],
        ['Email', 2500, 2300, 2900, '=SUM(B3:D3)', 9000, '=IF(E3>F3,"Over target","On track")'],
        ['Events', 6000, 0, 11000, '=SUM(B4:D4)', 15000, '=IF(E4>F4,"Over target","On track")'],
        ['Total', '=SUM(B1:B4)', '=SUM(C1:C4)', '=SUM(D1:D4)', '=SUM(E1:E4)', '=SUM(F1:F4)', '=IF(E5>F5,"Over target","On track")']
    ]);
}
```

## Data and Column Types

A cell holds a number, a text, a boolean, a Date or a formula. The type of a column formats its values: number , currency with its currency code, percent , date , datetime , boolean or text , and format passes more Intl options. align , width and readonly complete it. Without a type, a value is shown as it is and a typed text is read as a number, a percentage, a date or a boolean. In a text column, anything typed stays a text, such as 00123 . A text that starts with = is a formula. As in Excel, an apostrophe makes it a text: typing '=1+1 shows =1+1 , and the data holds "'=1+1" , with the apostrophe, so that it is not read as a formula again. Only a text that starts with '= or '' loses its first apostrophe; a text such as 's-Hertogenbosch is shown as it is. A validator returns true , false or a message. A cell that fails it, or whose value is not of the type of its column, is marked with aria-invalid , a wavy underline and its message as tooltip and description.

```typescript
import { Component } from '@angular/core';
import { SpreadsheetColumn, SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';

@Component({
    template: `
        <div class="card">
            <p-spreadsheet [data]="data" [columns]="columns" [rowCount]="8" [colCount]="6" ariaLabel="Orders" />
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule]
})
export class SpreadsheetColumnsDemo {
    columns: SpreadsheetColumn[] = [
        { header: 'Order', width: 96, readonly: true },
        { header: 'Ordered', type: 'date', width: 120 },
        { header: 'Quantity', type: 'number', format: { maximumFractionDigits: 0 }, validator: (value) => (typeof value === 'number' && value > 0 && Number.isInteger(value) ? true : 'A whole number above 0') },
        { header: 'Unit price', type: 'currency', currency: 'EUR' },
        { header: 'Discount', type: 'percent' },
        { header: 'Paid', type: 'boolean' }
    ];

    data: SpreadsheetData = [
        ['#1042', new Date(2026, 10, 3), 4, 18.5, 0.1, true],
        ['#1043', new Date(2026, 10, 7), 1, 240, 0, false],
        ['#1044', new Date(2026, 10, 12), 2.5, 32, 0.05, true],
        ['#1045', new Date(2026, 10, 20), 12, 'unknown', 0, false]
    ];
}
```

## Formulas

Formulas follow Excel: references such as A1 , $A$1 , B2:D5 , A:A and 3:3 , the operators + - * / ^ &amp; , the comparisons, percentages such as 15% , and the error values #DIV/0! , #REF! , #NAME? , #VALUE! , #N/A and #NUM! . A circular reference shows #CIRC! and a formula that can not be read shows #ERROR! . The engine keeps a dependency graph and computes again only the cells that depend on a change, so a change that 10,000 formulas depend on takes a few milliseconds. While a formula is edited, each reference is outlined in the sheet with its own color, the function at the caret shows its parameters, and F4 cycles the reference at the caret through A1 , $A$1 , A$1 and $A1 . Copying, pasting, filling and inserting or deleting rows and columns move the relative references as Excel does. The built-in functions:

```typescript
import { Component } from '@angular/core';
import { functionSignature, SPREADSHEET_DEFAULT_LABELS, SpreadsheetData, SpreadsheetEngine, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';

@Component({
    template: `
        <div class="card">
            <p-spreadsheet [data]="data" [rowCount]="10" [colCount]="6" ariaLabel="Formulas" />
        </div>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Function</th>
                        <th>Category</th>
                        <th>Description</th>
                    </tr>
                </thead>
                <tbody>
                    @for (fn of functions; track fn.name) {
                        <tr>
                            <td>
                                <i>{{ fn.signature }}</i>
                            </td>
                            <td>{{ fn.category }}</td>
                            <td>{{ fn.description }}</td>
                        </tr>
                    }
                </tbody>
            </table>
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule]
})
export class SpreadsheetFormulasDemo {
    data: SpreadsheetData = [
        ['Price', 'Quantity', 'Line', 'Label'],
        [120, 3, '=A2*B2', '=IF(C2>300,"Large","Small")'],
        [45.5, 10, '=A3*B3', '=IF(C3>300,"Large","Small")'],
        [8, 24, '=A4*B4', '=IF(C4>300,"Large","Small")'],
        ['Total', '=SUM(B2:B4)', '=SUM(C2:C4)', '=CONCAT(COUNTIF(D2:D4,"Large")," large lines")'],
        ['Average', null, '=ROUND(AVERAGE(C2:C4),2)', '=XLOOKUP(MAX(C2:C4),C2:C4,A2:A4)'],
        ['Errors', '=1/0', '=A2+"text"', '=UNKNOWN(1)']
    ];

    functions = new SpreadsheetEngine().getFunctions().map((fn) => ({
        name: fn.name,
        category: fn.category,
        signature: functionSignature(fn.name, fn.params, ','),
        description: SPREADSHEET_DEFAULT_LABELS.functions[fn.name] ?? ''
    }));
}
```

## Custom Functions

functions adds functions to the formulas, by name. evaluate receives the values of the arguments: numbers, texts, booleans, null for an empty cell, and a two-dimensional array for a range. It returns a value, a Date , or an error such as SpreadsheetError.NA ; an exception becomes #VALUE! . params and description feed the suggestions and the signature hint, minArgs and maxArgs check the calls, volatile computes it again at every change, and resultType formats its result. Type =VAT in a cell to see it suggested. To give functions to every spreadsheet of an application or a component, provide them with provideSpreadsheetFunctions .

```typescript
import { Component } from '@angular/core';
import { SpreadsheetData, SpreadsheetError, SpreadsheetFunction, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';

@Component({
    template: `
        <div class="card">
            <p-spreadsheet [data]="data" [functions]="functions" [rowCount]="8" [colCount]="5" ariaLabel="Invoice" />
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule]
})
export class SpreadsheetCustomfunctionsDemo {
    functions: Record<string, SpreadsheetFunction> = {
        VAT: {
            evaluate: (amount: number, rate = 0.2) => Math.round(amount * rate * 100) / 100,
            params: ['amount', '[rate]'],
            description: 'Value added tax of an amount',
            minArgs: 1,
            maxArgs: 2,
            resultType: 'currency'
        },
        WEIGHTED: {
            evaluate: (values: unknown[][], weights: unknown[][]) => {
                const v = values.flat() as number[];
                const w = weights.flat() as number[];
                const total = w.reduce((sum, weight) => sum + weight, 0);
                return total ? v.reduce((sum, value, i) => sum + value * w[i], 0) / total : SpreadsheetError.DIV0;
            },
            params: ['values', 'weights'],
            description: 'Weighted average of a range',
            minArgs: 2,
            maxArgs: 2
        }
    };

    data: SpreadsheetData = [
        ['Item', 'Amount', 'VAT', 'Score', 'Weight'],
        ['Consulting', 1800, '=VAT(B2)', 4, 3],
        ['Training', 950, '=VAT(B3,0.055)', 5, 1],
        ['Licenses', 400, '=VAT(B4)', 3, 2],
        ['Total', '=SUM(B2:B4)', '=SUM(C2:C4)', '=WEIGHTED(D2:D4,E2:E4)']
    ];
}
```

## Formats and Locale

The numbers, the dates and the formulas follow locale , or the locale of the application. In French, 1 234,5 is typed and shown with a decimal comma, and the arguments of the functions are separated by ; , as in the French Excel, while the function names stay in English: =ROUND(B2;1) . formulaArgumentSeparator forces , or ; . Formulas are always stored in the value with , and . , so the data does not depend on the language of the person who typed it. The Format select of the toolbar sets the number format of the selected cells, kept in [(formats)] by reference: number , currency , percent , date , datetime , boolean or text , with bold and align . Dates go through the DateAdapter of the application, and every text of the component, the function descriptions included, can be translated, see the Internationalization guide .

```typescript
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SpreadsheetColumn, SpreadsheetData, SpreadsheetFormats, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';

@Component({
    template: `
        <div class="card">
            <p-spreadsheet [(data)]="data" [(formats)]="formats" [columns]="columns" locale="fr-FR" [rowCount]="8" [colCount]="5" ariaLabel="Budget en euros" />
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule, RouterLink]
})
export class SpreadsheetLocaleDemo {
    columns: SpreadsheetColumn[] = [
        { header: 'Poste', width: 150 },
        { header: 'Montant', type: 'currency', currency: 'EUR', width: 130 },
        { header: 'Part', type: 'percent' },
        { header: 'Échéance', type: 'date', width: 120 }
    ];

    data = signal<SpreadsheetData>([
        ['Loyer', 1234.5, '=B1/B5', new Date(2027, 0, 5)],
        ['Énergie', 310.25, '=B2/B5', new Date(2027, 0, 12)],
        ['Logiciels', 189.99, '=B3/B5', new Date(2027, 0, 20)],
        ['Assurance', 96, '=B4/B5', new Date(2027, 1, 1)],
        ['Total', '=ROUND(SUM(B1:B4),1)', '=SUM(C1:C4)', '=MAX(D1:D4)']
    ]);

    formats = signal<SpreadsheetFormats>({ A5: { bold: true }, B5: { bold: true } });
}
```

## Frozen Panes

frozenRows and frozenColumns keep the first rows and columns in view while the sheet scrolls. Both are two-way bindable: the Freeze button of the toolbar freezes the rows above and the columns before the active cell, or unfreezes them. Frozen panes are saved in exported .xlsx files and read from imported ones.

```typescript
import { Component, signal } from '@angular/core';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';

@Component({
    template: `
        <div class="card">
            <p-spreadsheet [data]="data" [(frozenRows)]="rows" [(frozenColumns)]="columns" [rowCount]="60" [colCount]="14" scrollHeight="18rem" ariaLabel="Monthly sales" />
            <p class="mt-4 text-sm text-surface-600 dark:text-surface-300">Frozen: {{ rows() }} row(s), {{ columns() }} column(s)</p>
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule]
})
export class SpreadsheetFrozenDemo {
    rows = signal(1);

    columns = signal(1);

    data: SpreadsheetData = [
        ['Store', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Year'],
        ...Array.from({ length: 50 }, (_, i) => [`Store ${i + 1}`, ...Array.from({ length: 12 }, (_, m) => 1000 + ((i * 37 + m * 53) % 900)), `=SUM(B${i + 2}:M${i + 2})`])
    ];
}
```

## Size

size sets the height of the rows: 26 pixels when small , 32 by default and 38 when large . showToolbar , showFormulaBar , showStatusBar , showHeaders and showGridlines hide the parts a compact sheet does not need, and scrollHeight limits the height of the grid.

```typescript
import { Component } from '@angular/core';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';

@Component({
    template: `
        <div class="card flex flex-col gap-6">
            <p-spreadsheet [data]="data" size="small" [showToolbar]="false" [showStatusBar]="false" [rowCount]="5" [colCount]="6" ariaLabel="Small sheet" />
            <p-spreadsheet [data]="data" size="large" [showFormulaBar]="false" [showGridlines]="false" [rowCount]="5" [colCount]="6" ariaLabel="Large sheet" />
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule]
})
export class SpreadsheetSizeDemo {
    data: SpreadsheetData = [
        ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        [7.5, 8, 6.5, 8, 7],
        ['=A2*42', '=B2*42', '=C2*42', '=D2*42', '=E2*42']
    ];
}
```

## Readonly and Disabled

A readonly sheet can be navigated, selected, copied and exported, but not changed: the grid has aria-readonly . A disabled sheet leaves the tab order and ignores the keyboard and the mouse. Single columns are made read-only with the readonly property of the column.

```typescript
import { Component } from '@angular/core';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';

@Component({
    template: `
        <div class="card flex flex-col gap-6">
            <p-spreadsheet [data]="data" readonly [rowCount]="4" [colCount]="4" ariaLabel="Read-only sheet" />
            <p-spreadsheet [data]="data" disabled [rowCount]="4" [colCount]="4" ariaLabel="Disabled sheet" />
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule]
})
export class SpreadsheetReadonlyDemo {
    data: SpreadsheetData = [
        ['Plan', 'Seats', 'Price', 'Total'],
        ['Team', 12, 19, '=B2*C2'],
        ['Business', 40, 39, '=B3*C3']
    ];
}
```

## Clipboard and Fill

Ctrl+C , Ctrl+X and Ctrl+V copy, cut and paste ranges. A copy puts tab separated values and an HTML table on the clipboard, so it pastes as a table in Excel, Google Sheets, Numbers and documents; a paste reads tab separated values and HTML tables, with numbers, percentages and dates read in the locale. Inside the sheet, a paste keeps the formulas, with their relative references moved, and the formats; a cut and paste moves the cells and updates the formulas that refer to them. A paste is one step of undo, and a range copied into a larger selection fills it. Drag the fill handle at the corner of the selection to repeat it, or continue a series of numbers such as 1, 2. Ctrl+D fills down and Ctrl+R fills right. The context menu, opened with a right click, Shift+F10 or the context menu key, also cuts, copies, pastes, inserts and deletes rows and columns, clears, formats and resizes.

```typescript
import { Component } from '@angular/core';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';

@Component({
    template: `
        <div class="card">
            <p-spreadsheet [data]="data" [rowCount]="12" [colCount]="6" ariaLabel="Clipboard and fill" />
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule]
})
export class SpreadsheetClipboardDemo {
    data: SpreadsheetData = [
        ['Week', 'Visits', 'Signups', 'Rate'],
        [1, 1200, 36, '=C2/B2'],
        [2, 1350, 41],
        [3, 1500, 52],
        [4, 1720, 49]
    ];
}
```

## Import and Export

The Import and Export buttons of the toolbar read an .xlsx or a .csv file and save the sheet as an .xlsx file named by fileName . The methods do the same from code: exportXlsx() writes the values, the formulas with their results, the number formats, the bold cells, the column widths and the frozen panes; importXlsx(file) reads them back from the first sheet of a workbook, and a formula with a function the engine does not know shows #NAME? but is kept, with its result, for the next export. exportCsv() and importCsv(file) write and read the displayed values, with ; as separator in the languages with a decimal comma. An import is one step of undo. Reading .xlsx files uses the DecompressionStream of the browser. toXlsxSheet() returns the sheet in the format of @exhaustive-ui/core/xlsx , to write a workbook of several sheets.

```typescript
import { Component } from '@angular/core';
import { Spreadsheet, SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap gap-2">
                <p-button label="Export .csv" severity="secondary" size="small" (onClick)="sheet.exportCsv('expenses')" />
                <p-button label="Copy as CSV" severity="secondary" size="small" (onClick)="copyCsv(sheet)" />
            </div>
            <p-spreadsheet #sheet [data]="data" fileName="expenses" [rowCount]="10" [colCount]="5" ariaLabel="Expenses" />
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule, ButtonModule]
})
export class SpreadsheetFilesDemo {
    data: SpreadsheetData = [
        ['Date', 'Category', 'Amount'],
        [new Date(2026, 11, 1), 'Travel', 420],
        [new Date(2026, 11, 3), 'Meals', 64.8],
        [new Date(2026, 11, 8), 'Software', 129],
        ['Total', null, '=SUM(C2:C4)']
    ];

    copyCsv(sheet: Spreadsheet) {
        navigator.clipboard?.writeText(sheet.toCsv());
    }
}
```

## Pivot Table

With showPivotAction , the context menu of the cells has a "Summarize in a pivot table" item. It takes the selection when it spans two rows or more, or else the block of filled cells around the active cell, and emits pivotRequest with the range, its reference and its source : the first row names the fields, the other rows are the records, with the results of the formulas. The sheet does not show the pivot table itself and does not load the PivotGrid : open one where it suits your application, here in a drawer. The menu also opens with the keyboard, with Shift+F10 or the context menu key. toPivotSource(range?, options?) gives the same source from code, as the button above the sheet does. Dates become ISO dates, a cell whose formula gives an error is left empty and counted in skipped , and a number field keeps the currency, percent or number format of its column when all its cells share it. In the other direction, toCells({{ '{' }} withFormats: true {{ '}' }}) of the PivotGrid gives the pivot as shown, with raw numbers and the number format of each value; "Copy to sheet" writes it next to the data with setCells , as one change that one undo reverts.

```typescript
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
    template: `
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
    `,
    standalone: true,
    imports: [SpreadsheetModule, PivotGridModule, DrawerModule, ButtonModule, SvgIcon, RouterModule]
})
export class SpreadsheetPivotDemo {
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
```

## Large Data

Rows and columns are both virtualized: only the visible cells and a few around them are in the page, so a sheet of 100,000 rows and 50 columns opens and scrolls as fast as a small one. The active cell is followed with aria-activedescendant and aria-rowcount , aria-colcount , aria-rowindex and aria-colindex give screen readers the real size and position. Ctrl with an arrow jumps to the edge of the data.

```typescript
import { Component, signal } from '@angular/core';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-button [label]="data() ? 'Loaded: 5,000,000 cells' : 'Load 100,000 rows'" [disabled]="!!data()" severity="secondary" size="small" class="self-start" (onClick)="load()" />
            @if (data(); as rows) {
                <p-spreadsheet [data]="rows" [frozenRows]="1" [frozenColumns]="1" scrollHeight="24rem" ariaLabel="Large sheet" />
            }
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule, ButtonModule]
})
export class SpreadsheetLargedataDemo {
    data = signal<SpreadsheetData | null>(null);

    load() {
        const rows: SpreadsheetData = [['Id', ...Array.from({ length: 48 }, (_, c) => `Metric ${c + 1}`), 'Total']];
        for (let r = 1; r < 100_000; r++) {
            const row: (number | string)[] = [r];
            for (let c = 1; c < 49; c++) row.push((r * 31 + c * 17) % 1000);
            row.push(`=SUM(B${r + 1}:AW${r + 1})`);
            rows.push(row);
        }
        this.data.set(rows);
    }
}
```

## Forms: Template Driven

Spreadsheet works with template-driven forms through ngModel . Each change emits a new matrix; the rows that did not change are the same arrays as before.

```typescript
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <p-toast />
        <div class="card">
            <form #exampleForm="ngForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <label id="quote-label" class="font-medium">Quote</label>
                    <p-spreadsheet name="quote" [(ngModel)]="quote" [rowCount]="5" [colCount]="4" [showToolbar]="false" [showStatusBar]="false" ariaLabelledBy="quote-label" />
                </div>
                <p class="m-0 text-sm text-surface-600 dark:text-surface-300">Rows in the model: {{ quote.length }}</p>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
    `,
    standalone: true,
    imports: [FormsModule, SpreadsheetModule, ToastModule, ButtonModule],
    providers: [MessageService]
})
export class SpreadsheetTemplatedrivenformsDemo {
    messageService = inject(MessageService);

    quote: SpreadsheetData = [
        ['Design', 3, 650, '=B1*C1'],
        ['Development', 8, 700, '=B2*C2'],
        ['Total', null, null, '=SUM(D1:D2)']
    ];

    onSubmit() {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
    }
}
```

## Reactive Forms

Spreadsheet can also be used with reactive forms. In this case, the formControlName property is used to bind the component to a form control holding the data of the sheet.

```typescript
import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { MessageModule } from '@exhaustive-ui/core/message';
import { ButtonModule } from '@exhaustive-ui/core/button';

/** Every hour of the timesheet is a number between 0 and 12. */
function validHours(control: AbstractControl<SpreadsheetData>): ValidationErrors | null {
    const hours = (control.value ?? []).flatMap((row) => row.slice(1, 6));
    return hours.every((value) => value === null || (typeof value === 'number' && value >= 0 && value <= 12)) ? null : { hours: true };
}

@Component({
    template: `
        <p-toast />
        <div class="card">
            <form [formGroup]="exampleForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <label id="timesheet-label" class="font-medium">Timesheet</label>
                    <p-spreadsheet formControlName="timesheet" [columns]="columns" [rowCount]="4" [colCount]="7" [showToolbar]="false" ariaLabelledBy="timesheet-label" [invalid]="isInvalid('timesheet')" />
                    @if (isInvalid('timesheet')) {
                        <p-message severity="error" size="small" variant="simple">Hours must be between 0 and 12.</p-message>
                    }
                </div>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
    `,
    standalone: true,
    imports: [ReactiveFormsModule, SpreadsheetModule, ToastModule, MessageModule, ButtonModule],
    providers: [MessageService]
})
export class SpreadsheetReactiveformsDemo {
    private fb = inject(FormBuilder);

    messageService = inject(MessageService);

    columns = [{ header: 'Person', width: 140 }, { header: 'Mon' }, { header: 'Tue' }, { header: 'Wed' }, { header: 'Thu' }, { header: 'Fri' }, { header: 'Week' }];

    exampleForm: FormGroup;

    formSubmitted = false;

    constructor() {
        this.exampleForm = this.fb.group({
            timesheet: [
                [
                    ['Ana', 8, 8, 7.5, 8, 6, '=SUM(B1:F1)'],
                    ['Malik', 7, 9, 8, 14, 8, '=SUM(B2:F2)']
                ] as SpreadsheetData,
                validHours
            ]
        });
    }

    onSubmit() {
        this.formSubmitted = true;
        if (this.exampleForm.valid) {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
            this.formSubmitted = false;
        }
    }

    isInvalid(controlName: string) {
        const control = this.exampleForm.get(controlName);
        return !!control?.invalid && (control.touched || this.formSubmitted);
    }
}
```

## Signal Forms

Spreadsheet can also be used with Angular Signal Forms . The [formField] directive binds the component to a field holding the data of the sheet.

```typescript
import { Component, inject, signal } from '@angular/core';
import { form, FormField, submit, validate } from '@angular/forms/signals';
import { MessageService } from '@exhaustive-ui/core/api';
import { SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { MessageModule } from '@exhaustive-ui/core/message';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <p-toast />
        <div class="card">
            <form novalidate (submit)="onSubmit($event)" class="flex flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <label id="inventory-label" class="font-medium">Inventory</label>
                    <p-spreadsheet [formField]="inventoryForm.items" [rowCount]="5" [colCount]="3" [showToolbar]="false" ariaLabelledBy="inventory-label" />
                    @let items = inventoryForm.items();
                    @if (items.invalid()) {
                        <p-message severity="error" size="small" variant="simple">{{ items.errors()[0].message }}</p-message>
                    }
                </div>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Submit</span></button>
            </form>
        </div>
    `,
    standalone: true,
    imports: [FormField, SpreadsheetModule, ToastModule, MessageModule, ButtonModule],
    providers: [MessageService]
})
export class SpreadsheetSignalformsDemo {
    messageService = inject(MessageService);

    model = signal<{ items: SpreadsheetData }>({
        items: [
            ['Keyboards', 14],
            ['Monitors', 6],
            ['Docks', -2]
        ]
    });

    inventoryForm = form(this.model, (f) => {
        validate(f.items, ({ value }) => (value().some((row) => typeof row[1] === 'number' && row[1] < 0) ? { kind: 'negative', message: 'Stock can not be negative.' } : null));
    });

    onSubmit(event: Event) {
        event.preventDefault();
        submit(this.inventoryForm, async () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Form is submitted', life: 3000 });
        });
    }
}
```

## Templates

#toolbarStart and #toolbarEnd add content to the toolbar. #cell renders the cells of the columns with template: true : its context holds the computed value as $implicit , the raw value, the row, the column and the reference. Those cells are read-only; screen readers still read their value as text.

```typescript
import { Component } from '@angular/core';
import { SpreadsheetColumn, SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ProgressBarModule } from '@exhaustive-ui/core/progressbar';

@Component({
    template: `
        <div class="card">
            <p-spreadsheet [data]="data" [columns]="columns" [rowCount]="6" [colCount]="4" ariaLabel="Project progress">
                <ng-template #toolbarStart>
                    <span class="font-semibold px-2">Projects</span>
                </ng-template>
                <ng-template #toolbarEnd>
                    <p-button icon="pi pi-share-alt" ariaLabel="Share" [text]="true" size="small" />
                </ng-template>
                <ng-template #cell let-value>
                    <p-progress-bar [value]="value" [showValue]="false" class="w-full" [style]="{ height: '0.5rem' }" ariaLabel="Progress" />
                </ng-template>
            </p-spreadsheet>
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule, ButtonModule, ProgressBarModule]
})
export class SpreadsheetTemplateDemo {
    columns: SpreadsheetColumn[] = [{ header: 'Project', width: 160 }, { header: 'Done' }, { header: 'Total' }, { header: 'Progress', width: 160, template: true }];

    data: SpreadsheetData = [
        ['Website', 18, 24, '=ROUND(B1/C1*100,0)'],
        ['Mobile app', 7, 30, '=ROUND(B2/C2*100,0)'],
        ['Data export', 12, 12, '=ROUND(B3/C3*100,0)']
    ];
}
```

## Events

cellChange is emitted once per changed cell, by typing, pasting, filling, clearing, undoing or from code, with the old and the new raw value. selectionChange gives the range and the active cell, and cellClick the clicked cell. cellEditStart and cellEditEnd can be cancelled with preventDefault() : here the cells of row 1 can not be edited.

```typescript
import { Component, signal } from '@angular/core';
import { SpreadsheetCellChangeEvent, SpreadsheetCellEditStartEvent, SpreadsheetData, SpreadsheetModule, SpreadsheetSelectionChangeEvent } from '@exhaustive-ui/core/spreadsheet';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-spreadsheet [data]="data" [rowCount]="6" [colCount]="4" ariaLabel="Events" (cellChange)="onChange($event)" (selectionChange)="onSelection($event)" (cellEditStart)="onEditStart($event)" />
            <ul class="m-0 p-0 list-none text-sm text-surface-600 dark:text-surface-300 flex flex-col gap-1" aria-label="Event log">
                @for (entry of log(); track $index) {
                    <li>{{ entry }}</li>
                }
            </ul>
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule]
})
export class SpreadsheetEventsDemo {
    data: SpreadsheetData = [
        ['Locked', 'Locked', 'Locked'],
        [1, 2, '=A2+B2']
    ];

    log = signal<string[]>([]);

    onChange(event: SpreadsheetCellChangeEvent) {
        this.add(`cellChange ${event.ref}: ${event.oldValue ?? 'empty'} → ${event.newValue ?? 'empty'}`);
    }

    onSelection(event: SpreadsheetSelectionChangeEvent) {
        this.add(`selectionChange ${event.ref}`);
    }

    onEditStart(event: SpreadsheetCellEditStartEvent) {
        if (event.row === 0) {
            event.preventDefault();
            this.add(`cellEditStart ${event.ref} prevented`);
        }
    }

    private add(entry: string) {
        this.log.update((log) => [entry, ...log].slice(0, 5));
    }
}
```

## Right to Left

In a right-to-left page the columns start on the right, the frozen columns stick to the right edge, and the left and right arrows swap so that the right arrow moves to the previous column on screen, as in Excel. Exported workbooks open from right to left. Formulas keep their Latin function names and references, and digits typed in Arabic-Indic or Persian are read as numbers.

```typescript
import { Component } from '@angular/core';
import { SpreadsheetColumn, SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';

@Component({
    template: `
        <div class="card" dir="rtl">
            <p-spreadsheet [data]="data" [columns]="columns" locale="ar" [frozenColumns]="1" [rowCount]="6" [colCount]="5" ariaLabel="ميزانية" />
        </div>
    `,
    standalone: true,
    imports: [SpreadsheetModule]
})
export class SpreadsheetRtlDemo {
    columns: SpreadsheetColumn[] = [
        { header: 'البند', width: 140 },
        { header: 'المبلغ', type: 'currency', currency: 'SAR', width: 130 },
        { header: 'النسبة', type: 'percent' }
    ];

    data: SpreadsheetData = [
        ['الإيجار', 4500, '=B1/B4'],
        ['الرواتب', 12000, '=B2/B4'],
        ['التسويق', 2500, '=B3/B4'],
        ['المجموع', '=SUM(B1:B3)', '=SUM(C1:C3)']
    ];
}
```

## Accessibility

Screen Reader The sheet follows the grid pattern of the ARIA Authoring Practices. The scrollable grid has the grid role, is named by ariaLabel , ariaLabelledBy or "Spreadsheet", described by a summary of its keyboard shortcuts, and keeps the focus while aria-activedescendant points to the active cell, so the focus survives the virtualization. aria-rowcount and aria-colcount give the full size of the sheet and every row and cell carries its aria-rowindex and aria-colindex ; the column letters are column headers and the row numbers row headers, and aria-selected marks the selected cells and headers. The active cell is read with its reference, the caption of its column and its value as spoken text, such as "B2, Q1, 12,400.00 US dollars"; its formula, its error, its validation message and its read-only state are read as its description. Invalid cells have aria-invalid . The editor is a combobox named "Edit B2"; the function suggestions are a listbox followed with aria-activedescendant , and the signature hint describes the editor. A polite live region announces the selection of a range, the committed values, the copies, pastes, fills, undos and structural changes, throttled while the arrows are held down. The toolbar has the toolbar role and its Freeze button is a toggle button with aria-pressed . The selection, the active cell, the copied range and the references of a formula are never shown by color only: outlines, borders and dashes mark them, and they use system colors in forced colors mode. Every text, the function descriptions included, comes from the labels, or for the whole application from the spreadsheet section of the translation ; the counts are ICU plural messages.

```typescript
provideExhaustive({
    translation: {
        spreadsheet: {
            ready: 'Prêt',
            sum: 'Somme',
            cellName: '{ref}, {header}, {value}',
            cellsPasted: '{count, plural, one {# cellule collée} other {# cellules collées}}'
        }
    }
});
```

## Spreadsheet

Spreadsheet is an accessible, keyboard-first spreadsheet with an Excel compatible formula engine: formulas with 45 functions and custom ones, a
formula bar with suggestions, virtualized rows and columns for large sheets, frozen panes, clipboard interoperability with Excel and Google Sheets,
fill, undo and redo, and import and export of .xlsx and .csv files. Its value is the data of the sheet, in template-driven forms, reactive forms
and Signal Forms.

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| dt | object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | SpreadsheetPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |
| required | boolean | false | There must be a value (if set). |
| invalid | boolean | false | When present, it specifies that the component should have invalid state style. |
| touched | boolean | undefined | Whether the field has been touched. Signal Forms sets it through  `[formField]` : the invalid style and  `aria-invalid`  then wait until the field is touched, or the form is submitted, like the error messages. Left unset,  `invalid`  applies at once. |
| $invalid | Signal<boolean> | - | The invalid state shown by the component:  `invalid` , once the field is touched when  `touched`  is set; undefined when  `invalid`  is unset. |
| disabled | boolean | false | When present, it specifies that the component should have disabled state style. |
| name | string | undefined | When present, it specifies that the name of the input. |
| data | SpreadsheetData | EMPTY_DATA | Data of the sheet, two-way bindable for use outside forms. A new array is emitted at each change; unchanged rows are shared. |
| columns | SpreadsheetColumn[] | - | Columns of the sheet, with their captions, widths, types, formats and validators. Without them, the columns are named A, B, C… |
| rowCount | number | 100 | Smallest number of rows shown; the sheet grows with its data and when the active cell moves past the last row. |
| colCount | number | 26 | Smallest number of columns shown. |
| maxRows | number | SPREADSHEET_MAX_ROWS | Largest number of rows. |
| maxCols | number | SPREADSHEET_MAX_COLUMNS | Largest number of columns. |
| formats | SpreadsheetFormats | {} | Formats of the cells by A1 reference, set by the format select of the toolbar. Two-way bindable. |
| frozenRows | number | 0 | Number of rows that stay visible at the top when scrolling. Two-way bindable: the Freeze button of the toolbar changes it. |
| frozenColumns | number | 0 | Number of columns that stay visible at the start when scrolling. Two-way bindable. |
| showGridlines | boolean | true | Whether the lines between the cells are shown. |
| showToolbar | boolean | true | Whether the toolbar is shown. |
| showFormulaBar | boolean | true | Whether the formula bar is shown. |
| showStatusBar | boolean | true | Whether the status bar is shown. |
| showPivotAction | boolean | false | Whether the context menu has a "Summarize in a pivot table" item, which emits  `pivotRequest`  with the range around the selection as records and fields. The sheet does not show the pivot table itself: open a PivotGrid with them. |
| showHeaders | boolean | true | Whether the column letters and the row numbers are shown. |
| readonly | boolean | false | When present, the cells can be selected and copied but not changed. |
| size | "small" \| "large" | - | Size of the component: rows of 26px when small, 32px by default, 38px when large. |
| fluid | boolean | undefined | Spans 100% width of the container when enabled. |
| scrollHeight | string | '24rem' | Largest height of the scrollable grid, a CSS length. |
| locale | string | - | Locale of the numbers, the dates and the separators of the formulas. Defaults to the locale of the configuration, then to the browser. |
| formulaArgumentSeparator | "auto" \| " | 'auto' | Separator of the arguments of the formulas as they are typed and shown:  `auto`  uses  `;`  when the decimal separator of the locale is a comma. Formulas are always stored with  `,`  and  `.` . |
| functions | Record<string, SpreadsheetFunction> | - | Custom functions of the formulas, by name, added to the built-in ones and to  `provideSpreadsheetFunctions` . |
| labels | Partial<SpreadsheetLabels> | - | Texts of the component, merged with the  `spreadsheet`  section of the translation and the English defaults. |
| ariaLabel | string | - | Accessible name of the grid, used instead of the Spreadsheet label. |
| ariaLabelledBy | string | - | Identifier of the element that labels the grid. |
| fileName | string | 'spreadsheet' | Name of the file of the Export button, without extension. |

### Emits

| Name | Parameters | Description |
|------|------------|-------------|
| cellChange | event: SpreadsheetCellChangeEvent | Callback to invoke when a cell changes, by editing, pasting, filling, clearing, or undoing; once per changed cell. |
| selectionChange | event: SpreadsheetSelectionChangeEvent | Callback to invoke when the selection changes. |
| cellEditStart | event: SpreadsheetCellEditStartEvent | Callback to invoke before a cell is edited;  `event.preventDefault()`  keeps the cell from being edited. |
| cellEditEnd | event: SpreadsheetCellEditEndEvent | Callback to invoke when the editing of a cell ends;  `event.preventDefault()`  rejects the value and keeps editing. |
| cellClick | event: SpreadsheetCellClickEvent | Callback to invoke when a cell is clicked. |
| pivotRequest | event: SpreadsheetPivotRequestEvent | Callback to invoke when "Summarize in a pivot table" is chosen in the context menu, shown with  `showPivotAction` : the range, its reference and its records and fields, to give to a PivotGrid. |

### Templates

| Name | Type | Description |
|------|------|-------------|
| toolbarStart | TemplateRef<void> | Content at the start of the toolbar. |
| toolbarEnd | TemplateRef<void> | Content at the end of the toolbar, before the import and export buttons. |
| cell | TemplateRef<SpreadsheetCellTemplateContext> | Read-only rendering of the cells of the columns with  `template: true` . |

### Methods

| Name | Parameters | Return Type | Description |
|------|------------|-------------|-------------|
| getCell | ref: string | void | The raw value of a cell: what was typed or given, such as  `=SUM(A1:A3)` . |
| getValue | ref: string | void | The computed value of a cell. Dates are serial numbers, errors are  `SpreadsheetError`  values. |
| setCell | ref: string, value: SpreadsheetCellInput | void | Changes a cell, as typing would, with undo. |
| setCells | ref: string \| { row: number; col: number }, values: readonly (readonly SpreadsheetCellInput[])[], formats: readonly (readonly SpreadsheetCellFormat[])[] | void | Writes a block of cells from a top-left cell, as one change that one undo reverts, such as the result of  `toCells()`  of a PivotGrid.  `formats`  gives the formats of the cells, in the same shape ( `null`  or  `undefined`  keeps a format as it is). The sheet grows to hold the block, up to  `maxRows`  and  `maxCols` ; cells beyond are dropped. |
| select | range: string \| SpreadsheetRange | void | Selects a range, such as  `B2:D5` , a cell, or a range object, and scrolls it into view. |
| undo |  | void | Undoes the last change. |
| redo |  | void | Redoes the last undone change. |
| clear | range: string \| SpreadsheetRange | void | Clears the contents of a range, the selection by default. |
| insertRows | at: number, count: number | void | Inserts empty rows before  `at` , rewriting the references of the formulas. |
| deleteRows | at: number, count: number | void | Deletes rows from  `at` . References to the deleted cells become  `#REF!` . |
| insertColumns | at: number, count: number | void | Inserts empty columns before  `at` , rewriting the references of the formulas. |
| deleteColumns | at: number, count: number | void | Deletes columns from  `at` . References to the deleted cells become  `#REF!` . |
| exportXlsx | fileName: string | void | Saves the sheet as an Excel workbook, with its formulas, number formats, column widths and frozen panes. Does nothing outside the browser. |
| toXlsxSheet |  | void | The sheet as an  `XlsxSheet`  of  `@exhaustive-ui/core/xlsx` , to add to a workbook of several sheets. |
| importXlsx | file: ArrayBuffer \| Blob | void | Replaces the sheet with the first sheet of an Excel workbook: values, formulas, number formats, bold cells, column widths and frozen panes. Formulas with functions the engine does not know are kept and show  `#NAME?` ; their cached results are exported back as they were. Undo brings the previous sheet back. |
| exportCsv | fileName: string, separator: string | void | Saves the sheet as a CSV file of the displayed values. Does nothing outside the browser. |
| toCsv | separator: string | void | The sheet as CSV text of the displayed values. |
| importCsv | source: string \| Blob, separator: string | void | Replaces the sheet with CSV data: numbers, dates, percentages and formulas are read with the locale. Undo brings the previous sheet back. |
| focus |  | void | Moves the focus to the grid. |
| toPivotSource | range: string \| SpreadsheetRange, options: { headerRow?: boolean } | void | A range as records and fields for a PivotGrid. The range is the one given, or the selection when it spans two rows or more, or else the current region around the active cell (the block of cells that are not empty around it). The first row names the fields, unless  `headerRow`  is false; the other rows give the records, with the computed values of the formulas: a cell whose formula gives an error is left empty and counted in  `skipped` , dates become ISO dates ( `2026-03-01` , or empty for a serial that is not a real day such as 0 or 60), and a number field keeps the number, currency or percent format of its column when all its cells share it. The sheet does not load the PivotGrid: bind  `data`  and  `fields`  to it. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host element. |
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element. |
| toolbar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the toolbar. |
| toolbarButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the buttons of the toolbar. |
| toolbarIcon | PassThroughOption<SVGElement, I> | Used to pass attributes to the icons of the toolbar buttons. |
| toolbarSeparator | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the separators of the toolbar. |
| formatLabel | PassThroughOption<HTMLLabelElement, I> | Used to pass attributes to the label around the format select. |
| formatSelect | PassThroughOption<HTMLSelectElement, I> | Used to pass attributes to the number format select. |
| formulaBar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the formula bar. |
| nameBox | PassThroughOption<HTMLInputElement, I> | Used to pass attributes to the name box input. |
| formulaLabel | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the fx label of the formula bar. |
| formulaInput | PassThroughOption<HTMLInputElement, I> | Used to pass attributes to the formula input. |
| grid | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the scrollable grid element. |
| content | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the content of the grid, sized to the whole sheet. |
| headerRow | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the header row. |
| corner | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the corner above the row headers. |
| columnHeader | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the column headers. |
| columnCaption | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the captions of the column headers. |
| columnResizer | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the resize handles of the column headers. |
| row | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the rows. |
| rowHeader | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the row headers. |
| cell | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the cells. |
| cellText | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the text of the cells. |
| cellEditor | PassThroughOption<HTMLInputElement, I> | Used to pass attributes to the in-cell editor. |
| fillHandle | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the fill handle. |
| suggestions | PassThroughOption<HTMLUListElement, I> | Used to pass attributes to the list of function suggestions. |
| suggestion | PassThroughOption<HTMLLIElement, I> | Used to pass attributes to a function suggestion. |
| signatureHint | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the signature hint shown inside a function call. |
| statusBar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the status bar. |
| mode | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the mode of the status bar. |
| stat | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the statistics of the status bar. |
| pcContextMenu | ContextMenuPassThrough | Used to pass attributes to the ContextMenu component. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-spreadsheet | Class name of the root element |
| p-spreadsheet-toolbar | Class name of the toolbar |
| p-spreadsheet-toolbar-button | Class name of the buttons of the toolbar |
| p-spreadsheet-format-select | Class name of the number format select |
| p-spreadsheet-formula-bar | Class name of the formula bar |
| p-spreadsheet-name-box | Class name of the name box |
| p-spreadsheet-formula-input | Class name of the formula input |
| p-spreadsheet-grid | Class name of the scrollable grid |
| p-spreadsheet-header-row | Class name of the row of column headers |
| p-spreadsheet-column-header | Class name of the column headers |
| p-spreadsheet-row-header | Class name of the row headers |
| p-spreadsheet-row | Class name of the rows |
| p-spreadsheet-cell | Class name of the cells |
| p-spreadsheet-cell-selected | Class name of the selected cells |
| p-spreadsheet-cell-active | Class name of the active cell |
| p-spreadsheet-cell-editor | Class name of the cell editor |
| p-spreadsheet-fill-handle | Class name of the fill handle |
| p-spreadsheet-suggestions | Class name of the function suggestions |
| p-spreadsheet-signature-hint | Class name of the signature hint |
| p-spreadsheet-status-bar | Class name of the status bar |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| spreadsheet.width | --p-spreadsheet-width | Width of the component |
| spreadsheet.background | --p-spreadsheet-background | Background of the component |
| spreadsheet.color | --p-spreadsheet-color | Text color of the component |
| spreadsheet.border.color | --p-spreadsheet-border-color | Border color of the component |
| spreadsheet.border.radius | --p-spreadsheet-border-radius | Border radius of the component |
| spreadsheet.font.size | --p-spreadsheet-font-size | Font size of the component |
| spreadsheet.transition.duration | --p-spreadsheet-transition-duration | Transition duration of the component |
| spreadsheet.disabled.opacity | --p-spreadsheet-disabled-opacity | Opacity of the disabled component |
| spreadsheet.invalid.border.color | --p-spreadsheet-invalid-border-color | Border color of the invalid component |
| spreadsheet.focus.ring.width | --p-spreadsheet-focus-ring-width | Width of the focus ring of the component |
| spreadsheet.focus.ring.style | --p-spreadsheet-focus-ring-style | Style of the focus ring of the component |
| spreadsheet.focus.ring.color | --p-spreadsheet-focus-ring-color | Color of the focus ring of the component |
| spreadsheet.focus.ring.offset | --p-spreadsheet-focus-ring-offset | Offset of the focus ring of the component |
| spreadsheet.focus.ring.shadow | --p-spreadsheet-focus-ring-shadow | Shadow of the focus ring of the component |
| spreadsheet.sm.font.size | --p-spreadsheet-sm-font-size | Font size of the small size of the component |
| spreadsheet.lg.font.size | --p-spreadsheet-lg-font-size | Font size of the large size of the component |
| spreadsheet.toolbar.padding | --p-spreadsheet-toolbar-padding | Padding of the toolbar |
| spreadsheet.toolbar.gap | --p-spreadsheet-toolbar-gap | Gap between the items of the toolbar |
| spreadsheet.toolbar.label.color | --p-spreadsheet-toolbar-label-color | Color of the labels of the toolbar |
| spreadsheet.toolbar.button.size | --p-spreadsheet-toolbar-button-size | Size of the buttons of the toolbar |
| spreadsheet.toolbar.button.padding | --p-spreadsheet-toolbar-button-padding | Padding of the buttons of the toolbar |
| spreadsheet.toolbar.button.border.radius | --p-spreadsheet-toolbar-button-border-radius | Border radius of the buttons of the toolbar |
| spreadsheet.toolbar.button.color | --p-spreadsheet-toolbar-button-color | Color of the buttons of the toolbar |
| spreadsheet.toolbar.button.hover.color | --p-spreadsheet-toolbar-button-hover-color | Hover color of the buttons of the toolbar |
| spreadsheet.toolbar.button.pressed.color | --p-spreadsheet-toolbar-button-pressed-color | Pressed color of the buttons of the toolbar |
| spreadsheet.toolbar.button.hover.background | --p-spreadsheet-toolbar-button-hover-background | Hover background of the buttons of the toolbar |
| spreadsheet.toolbar.button.pressed.background | --p-spreadsheet-toolbar-button-pressed-background | Pressed background of the buttons of the toolbar |
| spreadsheet.toolbar.button.pressed.border.color | --p-spreadsheet-toolbar-button-pressed-border-color | Pressed border color of the buttons of the toolbar |
| spreadsheet.toolbar.background | --p-spreadsheet-toolbar-background | Background of the toolbar |
| spreadsheet.toolbar.border.color | --p-spreadsheet-toolbar-border-color | Border color of the toolbar |
| spreadsheet.toolbar.select.background | --p-spreadsheet-toolbar-select-background | Background of the format select |
| spreadsheet.toolbar.select.border.color | --p-spreadsheet-toolbar-select-border-color | Border color of the format select |
| spreadsheet.formula.bar.height | --p-spreadsheet-formula-bar-height | Height of the formula bar |
| spreadsheet.formula.bar.font.family | --p-spreadsheet-formula-bar-font-family | Font family of the name box and the formulas |
| spreadsheet.formula.bar.name.box.width | --p-spreadsheet-formula-bar-name-box-width | Width of the name box |
| spreadsheet.formula.bar.label.color | --p-spreadsheet-formula-bar-label-color | Color of the fx label |
| spreadsheet.formula.bar.background | --p-spreadsheet-formula-bar-background | Background of the formula bar |
| spreadsheet.formula.bar.border.color | --p-spreadsheet-formula-bar-border-color | Border color of the formula bar |
| spreadsheet.header.font.size | --p-spreadsheet-header-font-size | Font size of the column and row headers |
| spreadsheet.header.caption.font.weight | --p-spreadsheet-header-caption-font-weight | Font weight of the column captions |
| spreadsheet.header.background | --p-spreadsheet-header-background | Background of the column and row headers |
| spreadsheet.header.color | --p-spreadsheet-header-color | Text color of the column and row headers |
| spreadsheet.header.border.color | --p-spreadsheet-header-border-color | Border color of the column and row headers |
| spreadsheet.header.caption.color | --p-spreadsheet-header-caption-color | Color of the column captions |
| spreadsheet.header.selected.background | --p-spreadsheet-header-selected-background | Background of the headers of the selection |
| spreadsheet.header.selected.color | --p-spreadsheet-header-selected-color | Text color of the headers of the selection |
| spreadsheet.cell.background | --p-spreadsheet-cell-background | Background of the cells |
| spreadsheet.cell.padding | --p-spreadsheet-cell-padding | Padding of the cells |
| spreadsheet.cell.error.color | --p-spreadsheet-cell-error-color | Text color of the cells with an error |
| spreadsheet.cell.invalid.color | --p-spreadsheet-cell-invalid-color | Text color of the invalid cells |
| spreadsheet.cell.readonly.color | --p-spreadsheet-cell-readonly-color | Text color of the read-only cells |
| spreadsheet.gridline.color | --p-spreadsheet-gridline-color | Color of the lines between the cells |
| spreadsheet.frozen.divider.width | --p-spreadsheet-frozen-divider-width | Width of the line after the frozen rows and columns |
| spreadsheet.frozen.divider.color | --p-spreadsheet-frozen-divider-color | Color of the line after the frozen rows and columns |
| spreadsheet.active.cell.outline.color | --p-spreadsheet-active-cell-outline-color | Outline color of the active cell |
| spreadsheet.active.cell.outline.width | --p-spreadsheet-active-cell-outline-width | Outline width of the active cell |
| spreadsheet.selection.background | --p-spreadsheet-selection-background | Background of the selected cells |
| spreadsheet.fill.handle.size | --p-spreadsheet-fill-handle-size | Size of the fill handle |
| spreadsheet.fill.handle.background | --p-spreadsheet-fill-handle-background | Background of the fill handle |
| spreadsheet.fill.handle.border.color | --p-spreadsheet-fill-handle-border-color | Border color of the fill handle |
| spreadsheet.editor.background | --p-spreadsheet-editor-background | Background of the cell editor |
| spreadsheet.editor.color | --p-spreadsheet-editor-color | Text color of the cell editor |
| spreadsheet.editor.shadow | --p-spreadsheet-editor-shadow | Shadow of the cell editor |
| spreadsheet.reference.color1 | --p-spreadsheet-reference-color1 | First color of the references of a formula |
| spreadsheet.reference.color2 | --p-spreadsheet-reference-color2 | Second color of the references of a formula |
| spreadsheet.reference.color3 | --p-spreadsheet-reference-color3 | Third color of the references of a formula |
| spreadsheet.reference.color4 | --p-spreadsheet-reference-color4 | Fourth color of the references of a formula |
| spreadsheet.reference.color5 | --p-spreadsheet-reference-color5 | Fifth color of the references of a formula |
| spreadsheet.suggestions.background | --p-spreadsheet-suggestions-background | Background of the function suggestions and the signature hint |
| spreadsheet.suggestions.border.color | --p-spreadsheet-suggestions-border-color | Border color of the function suggestions |
| spreadsheet.suggestions.color | --p-spreadsheet-suggestions-color | Text color of the function suggestions |
| spreadsheet.suggestions.border.radius | --p-spreadsheet-suggestions-border-radius | Border radius of the function suggestions |
| spreadsheet.suggestions.shadow | --p-spreadsheet-suggestions-shadow | Shadow of the function suggestions |
| spreadsheet.suggestions.padding | --p-spreadsheet-suggestions-padding | Padding of the function suggestions |
| spreadsheet.suggestions.description.color | --p-spreadsheet-suggestions-description-color | Color of the descriptions of the functions |
| spreadsheet.suggestions.option.padding | --p-spreadsheet-suggestions-option-padding | Padding of the options of the function suggestions |
| spreadsheet.suggestions.option.border.radius | --p-spreadsheet-suggestions-option-border-radius | Border radius of the options of the function suggestions |
| spreadsheet.suggestions.option.active.background | --p-spreadsheet-suggestions-option-active-background | Active background of the options of the function suggestions |
| spreadsheet.suggestions.option.active.color | --p-spreadsheet-suggestions-option-active-color | Active color of the options of the function suggestions |
| spreadsheet.status.bar.padding | --p-spreadsheet-status-bar-padding | Padding of the status bar |
| spreadsheet.status.bar.gap | --p-spreadsheet-status-bar-gap | Gap between the items of the status bar |
| spreadsheet.status.bar.font.size | --p-spreadsheet-status-bar-font-size | Font size of the status bar |
| spreadsheet.status.bar.color | --p-spreadsheet-status-bar-color | Text color of the status bar |
| spreadsheet.status.bar.value.color | --p-spreadsheet-status-bar-value-color | Color of the values of the status bar |
| spreadsheet.status.bar.background | --p-spreadsheet-status-bar-background | Background of the status bar |
| spreadsheet.status.bar.border.color | --p-spreadsheet-status-bar-border-color | Border color of the status bar |

