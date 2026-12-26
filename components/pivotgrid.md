# Angular Pivot Table Component

PivotGrid summarizes flat records in a cross table: fields in the rows and the columns, sums, averages, counts or your own aggregates in the cells, subtotals and grand totals, date grouping, filters, sorting by value, drill-down to the records, a heat map, a field panel with drag and drop and keyboard equivalents, 100,000 records aggregated in a fraction of a second, virtualized rows and columns, and an Excel export. It has no dependency.

## Basic

PivotGrid summarizes flat records in a cross table. data holds the records, fields describes their fields, and layout places the fields: rows and columns group the records by their values, and values aggregates a field in every cell, with a subtotal on every group row and the grand totals at the end. Drag the fields of the panel between the zones, or use their buttons, to change the view; [(layout)] receives a new layout at each change. Click a chevron to collapse a group, a column header to sort the rows by its values, and double click a cell, or press Enter on it, to see the records behind it.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" ariaLabel="Revenue by region and quarter" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridBasicDemo {
    data = sales();

    fields = FIELDS;

    layout = signal<PivotLayout>({
        rows: ['region', 'country'],
        columns: ['quarter'],
        values: [{ field: 'revenue', aggregate: 'sum' }]
    });
}
```

## Fields and Layout

A field has a name , the key of the records, and optionally a header , a type ( string , number , date or boolean , read from the data when absent), a format (number or date options of Intl , or a function), a sort comparer for the order of its members, a default dateGroup , and hidden to keep it out of the panel. Here the regions keep their business order and the quarters read "Q1" to "Q4". The layout is plain data: an item of rows or columns is a field name or an object with field , dateGroup and header ; collapsed and collapsedColumns list the groups that are collapsed by their path, such as Americas . Here the columns nest the channels in the categories, and the subtotal column of each category follows its channels.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" [showFieldPanel]="false" ariaLabel="Revenue by country, category and channel" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridFieldsDemo {
    data = sales();

    fields = FIELDS;

    layout = signal<PivotLayout>({
        rows: ['region', 'country'],
        columns: ['category', 'channel'],
        values: [{ field: 'revenue' }],
        collapsed: ['Americas', 'Asia-Pacific']
    });
}
```

## From a Table or a Spreadsheet

A Table gives its rows with toPivotSource() , as filtered and sorted, and a Spreadsheet gives a range with toPivotSource() or the "Summarize in a pivot table" item of its context menu: both return data and fields to bind here, with the headers of the columns and a type read from the values. Neither loads the PivotGrid. For other sources, pivotSourceFromRows(rows, columns?) converts records, reading nested fields such as customer.name , and pivotSourceFromCells(cells) converts rows of cells whose first row holds the headers, as here: duplicate headers are numbered, empty rows are skipped, and a field is a number, a date or a boolean only when all its values are. toCells() goes the other way and gives the pivot as shown, as rows of cells.

```typescript
import { Component, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { PivotGridModule, PivotLayout, pivotSourceFromCells } from '@exhaustive-ui/core/pivotgrid';

/** Cells pasted from a sheet: a header row, then one row per sale. */
const CELLS: (string | number | null)[][] = [
    ['Region', 'Product', 'Quarter', 'Revenue'],
    ['North', 'Tea', 'Q1', 12400],
    ['North', 'Coffee', 'Q1', 8300],
    ['South', 'Tea', 'Q1', 6100],
    ['South', 'Coffee', 'Q1', 9900],
    ['North', 'Tea', 'Q2', 13800],
    ['North', 'Coffee', 'Q2', 7600],
    ['South', 'Tea', 'Q2', 6900],
    ['South', 'Coffee', 'Q2', 11200],
    [null, null, null, null],
    ['East', 'Tea', 'Q2', 4300]
];

@Component({
    template: `
        <div class="card">
            <p-pivot-grid [data]="source.data" [fields]="source.fields" [(layout)]="layout" [showFieldPanel]="false" ariaLabel="Revenue by region and quarter" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule, RouterModule]
})
export class PivotgridSourcesDemo {
    source = pivotSourceFromCells(CELLS, { formats: [undefined, undefined, undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }] });

    layout = signal<PivotLayout>({ rows: ['region', 'product'], columns: ['quarter'], values: [{ field: 'revenue' }] });
}
```

## Aggregations

The aggregate of a value is sum (the default), avg , count , distinctCount , min , max , or a function that receives the values of the cell and its records and returns a number. The sums are compensated, so that thousands of decimal amounts add up to the cent, and the records without a value are left out, except by count . A custom aggregate gives what the built-in ones cannot: here the average price, the revenue divided by the units of the same records, is right in every subtotal, where an average of averages would not be. The aggregation select of the field panel changes the built-in aggregates.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" ariaLabel="Average price by category" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridAggregationsDemo {
    data = sales();

    fields = FIELDS;

    /** Revenue divided by units over the records of the cell. */
    averagePrice = (values: unknown[], records: Sale[]) => {
        const revenue = records.reduce((sum, record) => sum + record.revenue, 0);
        const units = records.reduce((sum, record) => sum + record.units, 0);
        return units ? revenue / units : null;
    };

    layout = signal<PivotLayout>({
        rows: ['category', 'region'],
        columns: ['channel'],
        values: [
            { field: 'units', aggregate: 'sum', header: 'Units sold' },
            { field: 'revenue', aggregate: this.averagePrice, header: 'Average price', format: { style: 'currency', currency: 'USD' } }
        ],
        collapsed: ['Software', 'Services']
    });
}
```

## Several Values

Several values show side by side under every column: the header gains a row with the name of each value, and the totals and the subtotals carry all of them. A value has its own header , format and showAs ; drag a field to the Values zone, or use its Σ button, to add one.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" ariaLabel="Revenue and units by region and channel" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridValuesDemo {
    data = sales();

    fields = FIELDS;

    layout = signal<PivotLayout>({
        rows: ['region'],
        columns: ['channel'],
        values: [
            { field: 'revenue', aggregate: 'sum' },
            { field: 'units', aggregate: 'sum' },
            { field: 'revenue', aggregate: 'max', header: 'Largest sale' }
        ]
    });
}
```

## Show As

The Show as select of the toolbar, and the showAs property of the layout, show every value as a share: of the grand total, of its column total or of its row total. A value with its own showAs keeps it, so a table can show the amounts and their share side by side, as here.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" ariaLabel="Share of revenue by region" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridShowasDemo {
    data = sales();

    fields = FIELDS;

    layout = signal<PivotLayout>({
        rows: ['region', 'country'],
        columns: ['category'],
        values: [{ field: 'revenue' }, { field: 'revenue', header: 'Share of the category', showAs: 'percentOfColumnTotal' }],
        collapsed: ['Europe', 'Americas', 'Asia-Pacific']
    });
}
```

## Sorting

Click a column header, or press Enter on it, to sort the rows by its values: descending first, then ascending, then back to the order of the members. The groups are sorted within their parent, the grand total stays last, and the header carries aria-sort . The context menu sorts the members of a level by their labels, in the order of the locale, with numbers in their numeric order. Both are kept in layout.sort : fields gives the direction of the members of a level, and column the path of the column and the value that order the rows. Here the countries are sorted by their total revenue, largest first.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" ariaLabel="Countries by revenue" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridSortingDemo {
    data = sales();

    fields = FIELDS;

    layout = signal<PivotLayout>({
        rows: ['country'],
        columns: ['quarter'],
        values: [{ field: 'revenue' }],
        sort: { column: { path: [], valueIndex: 0, direction: 'desc' } }
    });
}
```

## Filtering

The filter button of a field in the panel opens a dialog with the list of its values, a search, and a condition on their labels. A filtered field is marked, and the totals only count the records that remain. layout.filters holds the filters by field: include or exclude list the values, label is a condition on the labels as the grid shows them (a month under its year reads January ), value keeps the members whose total meets a condition ( greaterThan , between …) and top keeps the first or last members by total. Filters apply in the order of the rows, then of the columns, then of the other fields by name, each over the records the ones before it left. A filter can apply to a field that is not in the rows or the columns: here the Partners channel is left out, and only the five countries with the largest revenue remain. Such a filter shows on its field in the list of available fields, where its button changes or clears it. Removing a field from the rows or columns, or grouping a date another way, drops its filter.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" ariaLabel="Top five countries, online sales" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridFilteringDemo {
    data = sales();

    fields = FIELDS;

    layout = signal<PivotLayout>({
        rows: ['country'],
        columns: ['category'],
        values: [{ field: 'revenue' }],
        filters: {
            channel: { exclude: ['Partners'] },
            country: { top: { count: 5, direction: 'top' } }
        }
    });
}
```

## Date Grouping

A date field groups its records by year , quarter , month , week or day , given by the dateGroup of the layout item or of the field; the same field can be used at several levels, such as the quarters and their months. The dates are read by the DateAdapter of the application, the labels are written in the locale, and the weeks start on the first day of the week of the locale. Here in French, with the labels of the French translation, the quarters read "T1" and the months "janvier"; adding the date field again from the panel adds the next grouping.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotGridLabels, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" locale="fr-FR" [labels]="labels()" ariaLabel="Chiffre d'affaires par trimestre et par mois" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridDatesDemo {
    data = sales();

    fields: PivotField[] = [
        { name: 'date', header: 'Date', type: 'date' },
        { name: 'category', header: 'Catégorie' },
        { name: 'revenue', header: "Chiffre d'affaires", type: 'number', format: { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } }
    ];

    /** The French texts of the table, loaded with the page; an application usually sets the whole translation with provideExhaustive. */
    labels = signal<Partial<PivotGridLabels> | undefined>(undefined);

    layout = signal<PivotLayout>({
        rows: [
            { field: 'date', dateGroup: 'quarter' },
            { field: 'date', dateGroup: 'month' }
        ],
        columns: ['category'],
        values: [{ field: 'revenue' }],
        collapsed: ['2026-Q3', '2026-Q4']
    });

    constructor() {
        import('@exhaustive-ui/locale/fr.json').then((file) => this.labels.set(file.default.fr.pivotGrid as Partial<PivotGridLabels>));
    }
}
```

## Totals and Subtotals

showRowTotals adds the grand total row, showColumnTotals the grand total column, and showSubtotals the values of the group rows and a total column after the members of each column group. Collapsed groups always show their totals. emptyCellText is written in the cells without records.

```typescript
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';
import { CheckboxModule } from '@exhaustive-ui/core/checkbox';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap gap-4">
                <label class="flex items-center gap-2"><p-checkbox [(ngModel)]="rowTotals" [binary]="true" />Grand total row</label>
                <label class="flex items-center gap-2"><p-checkbox [(ngModel)]="columnTotals" [binary]="true" />Grand total column</label>
                <label class="flex items-center gap-2"><p-checkbox [(ngModel)]="subtotals" [binary]="true" />Subtotals</label>
            </div>
            <p-pivot-grid
                [data]="data"
                [fields]="fields"
                [(layout)]="layout"
                [showRowTotals]="rowTotals"
                [showColumnTotals]="columnTotals"
                [showSubtotals]="subtotals"
                [showFieldPanel]="false"
                emptyCellText="–"
                ariaLabel="Revenue by region, category and channel"
            />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule, FormsModule, CheckboxModule]
})
export class PivotgridTotalsDemo {
    data = sales().filter((sale) => !(sale.region === 'Asia-Pacific' && sale.channel === 'Partners'));

    fields = FIELDS;

    rowTotals = true;

    columnTotals = true;

    subtotals = true;

    layout = signal<PivotLayout>({
        rows: ['region', 'country'],
        columns: ['category', 'channel'],
        values: [{ field: 'revenue' }]
    });
}
```

## Heat Map

The heat map tints the cells of the last level by their value, from light to strong, so that the large and the small values stand out; the totals are not tinted. The color is the pivotgrid.heatmap.color token, mixed with the background so that the text keeps its contrast in light and dark modes. [(heatmap)] follows the Heat map button of the toolbar.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" [(heatmap)]="heatmap" ariaLabel="Revenue by country and quarter" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridHeatmapDemo {
    data = sales();

    fields = FIELDS;

    heatmap = signal(true);

    layout = signal<PivotLayout>({
        rows: ['region', 'country'],
        columns: ['quarter'],
        values: [{ field: 'revenue' }]
    });
}
```

## Field Panel

The field panel lists the available fields and the Rows, Columns and Values zones. Drag a field with the mouse, a pen or a finger to a zone, or within a zone to change its place; Escape cancels the drag. Every drag has a keyboard and pointer equivalent: the buttons of an available field add it to the rows, the columns or the values; the buttons of a placed field filter it, move it to the other axis or remove it; its grip opens a menu that moves it up, down or to another zone, and changes the grouping of a date. Alt with the up and down arrows on the grip moves it within its zone. Every move is announced. The Fields button of the toolbar hides the panel, and [(showFieldPanel)] follows it. A date field stays available until all its groupings are used.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" [(showFieldPanel)]="panel" ariaLabel="Sales" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridFieldpanelDemo {
    data = sales();

    fields = FIELDS;

    panel = signal(true);

    layout = signal<PivotLayout>({
        rows: ['category'],
        columns: [],
        values: [{ field: 'units' }]
    });
}
```

## Drill-down

Double click a value cell, press Enter on it, or use "Show records" in the status bar or the context menu to open a dialog with the records behind it. drillDown is emitted first with the paths of the cell, its value and its records: call preventDefault() to show them your own way, as this example does with a list under the table. cellClick and cellSelect report the clicks and the selection, and getRecords(rowPath, columnPath) returns the records of any cell.

```typescript
import { Component, signal } from '@angular/core';
import { PivotDrillDownEvent, PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" (drillDown)="onDrillDown($event)" ariaLabel="Revenue by region and channel" />
            @if (details(); as d) {
                <p class="m-0">{{ d }}</p>
            }
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridDrilldownDemo {
    data = sales();

    fields = FIELDS;

    details = signal('');

    layout = signal<PivotLayout>({
        rows: ['region'],
        columns: ['channel'],
        values: [{ field: 'revenue' }]
    });

    onDrillDown(event: PivotDrillDownEvent<Sale>) {
        event.preventDefault();
        const where = [...event.rowLabels, ...event.columnLabels].join(', ') || 'All sales';
        const countries = [...new Set(event.records.map((record) => record.country))].join(', ');
        this.details.set(`${where}: ${event.records.length} records from ${countries}`);
    }
}
```

## Saving the Layout

The layout is plain data that can be saved and restored: the fields of the rows, the columns and the values, the filters, the sort, the collapsed groups and the Show as mode. Change the view, save it, change it again, then restore it. Custom aggregates and formats are functions: keep them in the code and save their name.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';
import { ButtonModule } from '@exhaustive-ui/core/button';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <div class="flex gap-2">
                <p-button label="Save" icon="pi pi-save" severity="secondary" size="small" (onClick)="save()" />
                <p-button label="Restore" icon="pi pi-undo" severity="secondary" size="small" [disabled]="!saved()" (onClick)="restore()" />
            </div>
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" ariaLabel="Sales with a saved layout" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule, ButtonModule]
})
export class PivotgridStateDemo {
    data = sales();

    fields = FIELDS;

    saved = signal<string | null>(null);

    layout = signal<PivotLayout>({
        rows: ['region'],
        columns: ['quarter'],
        values: [{ field: 'revenue' }]
    });

    save() {
        // localStorage.setItem('sales-view', JSON.stringify(this.layout()));
        this.saved.set(JSON.stringify(this.layout()));
    }

    restore() {
        const saved = this.saved();
        if (saved) this.layout.set(JSON.parse(saved));
    }
}
```

## Templates

The cell template renders the value cells, with the formatted text as $implicit , the value shown, the rawValue , the rowPath , the columnPath , the valueIndex and total . The rowHeader and columnHeader templates render the headers, and toolbarStart and toolbarEnd add content to the toolbar. The accessible name of a cell still gives its row, its column, its value field and its text.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" ariaLabel="Revenue against the target">
                <ng-template #toolbarStart>
                    <strong class="px-2">Target: {{ target.toLocaleString('en-US') }} per cell</strong>
                </ng-template>
                <ng-template #cell let-text let-value="value" let-total="total">
                    <span [style.font-weight]="total ? 600 : null">{{ text }}</span>
                    @if (!total && value !== null) {
                        <i
                            [class]="value >= target ? 'pi pi-arrow-up' : 'pi pi-arrow-down'"
                            [style.color]="value >= target ? 'var(--p-primary-color)' : 'var(--p-text-muted-color)'"
                            style="font-size: 0.75rem; margin-inline-start: 0.375rem"
                            aria-hidden="true"
                        ></i>
                    }
                </ng-template>
            </p-pivot-grid>
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridTemplateDemo {
    data = sales();

    fields = FIELDS;

    target = 60000;

    layout = signal<PivotLayout>({
        rows: ['region', 'country'],
        columns: ['quarter'],
        values: [{ field: 'revenue' }],
        collapsed: ['Americas', 'Asia-Pacific']
    });
}
```

## Export to Excel

The Export button of the toolbar, and exportXlsx(fileName) , download the table as shown in an Excel workbook: the column header with its merged cells, the row headers indented by level, the totals in bold, the number formats of the values (currencies and percentages included), the header and the row headers frozen, and the sheet mirrored in a right-to-left page. Collapsed groups are written collapsed; exportXlsx(fileName, { expandAll: true }) writes every group expanded. toXlsxSheet() returns the sheet for a workbook of your own.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';
import { ButtonModule } from '@exhaustive-ui/core/button';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <div class="flex gap-2">
                <p-button label="As shown" icon="pi pi-file-excel" severity="secondary" size="small" (onClick)="pivot.exportXlsx('sales')" />
                <p-button label="All groups expanded" icon="pi pi-file-excel" severity="secondary" size="small" (onClick)="pivot.exportXlsx('sales-expanded', { expandAll: true })" />
            </div>
            <p-pivot-grid #pivot [data]="data" [fields]="fields" [(layout)]="layout" [showFieldPanel]="false" fileName="sales" ariaLabel="Revenue by region, category and channel" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule, ButtonModule]
})
export class PivotgridExportDemo {
    data = sales();

    fields = FIELDS;

    layout = signal<PivotLayout>({
        rows: ['region', 'country'],
        columns: ['category', 'channel'],
        values: [{ field: 'revenue' }],
        collapsed: ['Asia-Pacific']
    });
}
```

## Large Data

The aggregation runs on typed arrays in two passes over the records, and the grid renders only the rows and the columns in view. Here 100,000 orders are grouped by 500 customers and their products, by 52 weeks, with a sum and a count: the time of the aggregation is shown under the table. Scroll, expand all and sort: the number of elements in the page stays the same. The engine is a pure function, computePivot , so a very large data set can also be aggregated in a web worker or on the server.

```typescript
import { Component, signal } from '@angular/core';
import { computePivot, PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

@Component({
    template: `
        <div class="card flex flex-col gap-2">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" scrollHeight="28rem" ariaLabel="100,000 orders" />
            <small>{{ data.length.toLocaleString('en-US') }} records aggregated in {{ elapsed }} ms</small>
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridLargedataDemo {
    fields: PivotField[] = [
        { name: 'customer', header: 'Customer' },
        { name: 'product', header: 'Product' },
        { name: 'week', header: 'Week', type: 'number', format: (week) => `W${week}` },
        { name: 'amount', header: 'Amount', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } }
    ];

    data = this.orders(100000);

    elapsed = 0;

    layout = signal<PivotLayout>({
        rows: ['customer', 'product'],
        columns: ['week'],
        values: [{ field: 'amount' }, { field: 'amount', aggregate: 'count', header: 'Orders' }]
    });

    constructor() {
        const start = performance.now();
        computePivot(this.data, this.fields, this.layout());
        this.elapsed = Math.round(performance.now() - start);
    }

    private orders(count: number) {
        let seed = 11;
        const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const products = ['Laptop', 'Monitor', 'Keyboard', 'Mouse', 'Dock', 'Headset'];
        return Array.from({ length: count }, () => ({
            customer: `Customer ${String(1 + Math.floor(random() * 500)).padStart(3, '0')}`,
            product: products[Math.floor(random() * products.length)],
            week: 1 + Math.floor(random() * 52),
            amount: Math.round(20 + random() * 980)
        }));
    }
}
```

## Readonly and Disabled

With readonly the fields, the values, the aggregations and the filters can not be changed, and the axes can not be swapped; sorting, expanding, Show as, the heat map, the records and the export still work, so that a report can be explored without being redesigned. disabled turns the whole component off.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" readonly scrollHeight="16rem" ariaLabel="Readonly report" />
            <p-pivot-grid [data]="data" [fields]="fields" [layout]="layout()" disabled [showFieldPanel]="false" scrollHeight="10rem" ariaLabel="Disabled report" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridReadonlyDemo {
    data = sales();

    fields = FIELDS;

    layout = signal<PivotLayout>({
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue' }]
    });
}
```

## Size

size sets rows of 30 pixels with small , 36 by default and 42 with large , with the font size to match. columnWidth and rowHeaderWidth set the widths of the value columns and of the row headers in pixels.

```typescript
import { Component } from '@angular/core';
import { PivotField, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region', sort: (a, b) => ['Europe', 'Americas', 'Asia-Pacific'].indexOf(a) - ['Europe', 'Americas', 'Asia-Pacific'].indexOf(b) },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'channel', header: 'Channel' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card flex flex-col gap-6">
            <p-pivot-grid [data]="data" [fields]="fields" [layout]="layout" size="small" [showFieldPanel]="false" [columnWidth]="104" [rowHeaderWidth]="180" ariaLabel="Small" />
            <p-pivot-grid [data]="data" [fields]="fields" [layout]="layout" [showFieldPanel]="false" ariaLabel="Normal" />
            <p-pivot-grid [data]="data" [fields]="fields" [layout]="layout" size="large" [showFieldPanel]="false" ariaLabel="Large" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridSizeDemo {
    data = sales();

    fields = FIELDS;

    layout: PivotLayout = {
        rows: ['region'],
        columns: ['channel'],
        values: [{ field: 'revenue' }]
    };
}
```

## Right to Left

In a right-to-left page the field panel and the row headers are on the right, the columns run from right to left, the chevrons are mirrored, and the left and right arrow keys swap, so that the left arrow expands a group and the right arrow collapses it. The numbers are formatted in the locale, here Arabic, the texts come from the Arabic translation of @exhaustive-ui/locale given to labels , and the Excel export writes a right-to-left sheet.

```typescript
import { Component, signal } from '@angular/core';
import { PivotField, PivotGridLabels, PivotLayout, PivotGridModule } from '@exhaustive-ui/core/pivotgrid';

interface Sale {
    region: string;
    country: string;
    category: string;
    channel: string;
    quarter: number;
    date: string;
    revenue: number;
    units: number;
}

/** Sales of 3 regions, 9 countries, 3 categories and 2 channels over the 4 quarters of 2026: 216 records. */
function sales(): Sale[] {
    const regions: Record<string, string[]> = { Europe: ['France', 'Germany', 'Spain'], Americas: ['United States', 'Canada', 'Brazil'], 'Asia-Pacific': ['Japan', 'Australia', 'India'] };
    const out: Sale[] = [];
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [region, countries] of Object.entries(regions)) {
        countries.forEach((country, c) =>
            ['Hardware', 'Software', 'Services'].forEach((category, k) =>
                [1, 2, 3, 4].forEach((quarter) =>
                    ['Online', 'Partners'].forEach((channel, h) => {
                        const base = [90, 60, 40][k] * 1000 * (1 + c * 0.15) * (region === 'Americas' ? 1.3 : region === 'Asia-Pacific' ? 0.9 : 1) * (1 + quarter * 0.06) * (h ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + random() * 0.5)) / 100) * 100;
                        const month = quarter * 3 - 2 + (c % 3);
                        out.push({ region, country, category, channel, quarter, date: `2026-${String(month).padStart(2, '0')}-${String(5 + k * 9).padStart(2, '0')}`, revenue, units: Math.round(revenue / [1200, 300, 800][k]) });
                    })
                )
            )
        );
    }
    return out;
}

@Component({
    template: `
        <div class="card" dir="rtl">
            <p-pivot-grid [data]="data" [fields]="fields" [(layout)]="layout" locale="ar" [labels]="labels()" [heatmap]="true" ariaLabel="الإيرادات حسب الفئة والربع" />
        </div>
    `,
    standalone: true,
    imports: [PivotGridModule]
})
export class PivotgridRtlDemo {
    /** The Arabic texts of the table, loaded with the page; an application usually sets the whole translation with provideExhaustive. */
    labels = signal<Partial<PivotGridLabels> | undefined>(undefined);

    private names: Record<string, string> = { Hardware: 'الأجهزة', Software: 'البرمجيات', Services: 'الخدمات', Online: 'عبر الإنترنت', Partners: 'الشركاء' };

    data = sales().map((sale) => ({ ...sale, category: this.names[sale.category], channel: this.names[sale.channel] }));

    fields: PivotField[] = [
        { name: 'category', header: 'الفئة' },
        { name: 'channel', header: 'القناة' },
        { name: 'quarter', header: 'الربع', type: 'number', format: (quarter) => `الربع ${quarter}` },
        { name: 'revenue', header: 'الإيرادات', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } }
    ];

    layout = signal<PivotLayout>({
        rows: ['category', 'channel'],
        columns: ['quarter'],
        values: [{ field: 'revenue' }]
    });

    constructor() {
        import('@exhaustive-ui/locale/ar.json').then((file) => this.labels.set(file.default.ar.pivotGrid as Partial<PivotGridLabels>));
    }
}
```

## Accessibility

Screen Reader The table follows the treegrid pattern of the ARIA Authoring Practices. The scrollable area has the treegrid role, is named by ariaLabel , ariaLabelledBy or "Pivot table", described by a summary of its keyboard shortcuts, and keeps the focus while aria-activedescendant points to the focused cell, so the focus survives the virtualization of the rows and the columns. aria-rowcount and aria-colcount give the size of the whole table, and every row and cell carries its aria-rowindex and aria-colindex . The group rows have aria-level , aria-posinset , aria-setsize and aria-expanded ; the column headers that span several columns or rows have aria-colspan and aria-rowspan , the sorted one aria-sort , and the row headers the rowheader role. The accessible name of a value cell gives its row path, its column, its value field and its text, such as "Europe, France, Q1, Revenue (Sum): $96,400", so a cell read alone is still understood; the selected cells have aria-selected . A polite live region announces the changes: the fields added, moved or removed, the sort, the groups expanded and collapsed, the filters, the copies and the exports. Every action of the mouse has a keyboard equivalent. In the field panel, the buttons of a field add it to a zone, move it to the other axis, filter it or remove it, its grip opens a menu with all the moves, and Alt with the up and down arrows moves it within its zone. The filter is a dialog with a list of checkboxes and a search, and the toolbar buttons that switch a mode are toggle buttons with aria-pressed . The heat map does not carry information that the text does not: the values are always written. Every text comes from the labels, or for the whole application from the pivotGrid section of the translation ; the counts are ICU plural messages.

```typescript
provideExhaustive({
    translation: {
        pivotGrid: {
            grandTotal: 'Total général',
            showAs: 'Afficher',
            records: '{count, plural, one {# enregistrement} other {# enregistrements}}'
        }
    }
});
```

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host element. |
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element. |
| toolbar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the toolbar. |
| toolbarButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the buttons of the toolbar. |
| toolbarIcon | PassThroughOption<SVGElement, I> | Used to pass attributes to the icons of the toolbar buttons. |
| toolbarSeparator | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the separators of the toolbar. |
| pcShowAs | SelectPassThrough | Used to pass attributes to the Select of the "Show as" option. |
| body | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the element around the field panel and the grid. |
| fieldPanel | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the field panel. |
| zone | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the zones of the field panel. |
| zoneTitle | PassThroughOption<HTMLElement, I> | Used to pass attributes to the titles of the zones. |
| chip | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the fields of the field panel. |
| chipButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the buttons of the fields. |
| pcValueSelect | SelectPassThrough | Used to pass attributes to the Select components of the values. |
| pcFieldMenu | MenuPassThrough | Used to pass attributes to the Menu of the actions of a field. |
| viewport | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the scrollable treegrid. |
| head | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the header of the grid. |
| corner | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the top left cell. |
| columnHeader | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the column headers. |
| row | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the rows. |
| rowHeader | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the row headers. |
| cell | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the value cells. |
| toggler | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the expand and collapse buttons. |
| statusBar | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the status bar. |
| pcContextMenu | ContextMenuPassThrough | Used to pass attributes to the ContextMenu of the grid. |
| pcFilterPopover | PopoverPassThrough | Used to pass attributes to the Popover of the field filter. |
| pcFilterList | ListBoxPassThrough | Used to pass attributes to the Listbox of the field filter. |
| pcFilterButton | ButtonPassThrough | Used to pass attributes to the Button components of the field filter. |
| pcRecordsDialog | DialogPassThrough | Used to pass attributes to the Dialog of the records. |
| pcRecordsTable | TablePassThrough | Used to pass attributes to the Table of the records. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-pivotgrid | Class name of the root element |
| p-pivotgrid-toolbar | Class name of the toolbar |
| p-pivotgrid-field-panel | Class name of the field panel |
| p-pivotgrid-zone | Class name of the zones of the field panel |
| p-pivotgrid-chip | Class name of the fields of the field panel |
| p-pivotgrid-viewport | Class name of the scrollable treegrid |
| p-pivotgrid-head | Class name of the column header |
| p-pivotgrid-column-header | Class name of the column header cells |
| p-pivotgrid-row | Class name of the rows |
| p-pivotgrid-row-header | Class name of the row headers |
| p-pivotgrid-cell | Class name of the value cells |
| p-pivotgrid-status-bar | Class name of the status bar |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| pivotgrid.background | --p-pivotgrid-background | Background of the component |
| pivotgrid.color | --p-pivotgrid-color | Text color of the component |
| pivotgrid.border.color | --p-pivotgrid-border-color | Border color of the component |
| pivotgrid.border.radius | --p-pivotgrid-border-radius | Border radius of the component |
| pivotgrid.font.size | --p-pivotgrid-font-size | Font size of the component |
| pivotgrid.transition.duration | --p-pivotgrid-transition-duration | Transition duration of the component |
| pivotgrid.disabled.opacity | --p-pivotgrid-disabled-opacity | Opacity of the disabled component |
| pivotgrid.focus.ring.width | --p-pivotgrid-focus-ring-width | Width of the focus ring of the component |
| pivotgrid.focus.ring.style | --p-pivotgrid-focus-ring-style | Style of the focus ring of the component |
| pivotgrid.focus.ring.color | --p-pivotgrid-focus-ring-color | Color of the focus ring of the component |
| pivotgrid.focus.ring.offset | --p-pivotgrid-focus-ring-offset | Offset of the focus ring of the component |
| pivotgrid.focus.ring.shadow | --p-pivotgrid-focus-ring-shadow | Shadow of the focus ring of the component |
| pivotgrid.sm.font.size | --p-pivotgrid-sm-font-size | Font size of the small component |
| pivotgrid.lg.font.size | --p-pivotgrid-lg-font-size | Font size of the large component |
| pivotgrid.toolbar.padding | --p-pivotgrid-toolbar-padding | Padding of the toolbar |
| pivotgrid.toolbar.gap | --p-pivotgrid-toolbar-gap | Gap between the items of the toolbar |
| pivotgrid.toolbar.button.size | --p-pivotgrid-toolbar-button-size | Size of the buttons of the toolbar |
| pivotgrid.toolbar.button.padding | --p-pivotgrid-toolbar-button-padding | Padding of the buttons of the toolbar |
| pivotgrid.toolbar.button.border.radius | --p-pivotgrid-toolbar-button-border-radius | Border radius of the buttons of the toolbar |
| pivotgrid.toolbar.button.color | --p-pivotgrid-toolbar-button-color | Text color of the buttons of the toolbar |
| pivotgrid.toolbar.button.hover.background | --p-pivotgrid-toolbar-button-hover-background | Background of the hovered buttons of the toolbar |
| pivotgrid.toolbar.button.pressed.background | --p-pivotgrid-toolbar-button-pressed-background | Background of the pressed buttons of the toolbar |
| pivotgrid.toolbar.button.pressed.color | --p-pivotgrid-toolbar-button-pressed-color | Text color of the pressed buttons of the toolbar |
| pivotgrid.toolbar.background | --p-pivotgrid-toolbar-background | Background of the toolbar |
| pivotgrid.toolbar.border.color | --p-pivotgrid-toolbar-border-color | Border color of the toolbar |
| pivotgrid.field.panel.width | --p-pivotgrid-field-panel-width | Width of the field panel |
| pivotgrid.field.panel.padding | --p-pivotgrid-field-panel-padding | Padding of the field panel |
| pivotgrid.field.panel.gap | --p-pivotgrid-field-panel-gap | Gap between the zones of the field panel |
| pivotgrid.field.panel.background | --p-pivotgrid-field-panel-background | Background of the field panel |
| pivotgrid.field.panel.border.color | --p-pivotgrid-field-panel-border-color | Border color of the field panel |
| pivotgrid.field.panel.title.color | --p-pivotgrid-field-panel-title-color | Text color of the titles of the zones |
| pivotgrid.zone.padding | --p-pivotgrid-zone-padding | Padding of the zones |
| pivotgrid.zone.gap | --p-pivotgrid-zone-gap | Gap between the fields of a zone |
| pivotgrid.zone.min.height | --p-pivotgrid-zone-min-height | Smallest height of the zones |
| pivotgrid.zone.border.radius | --p-pivotgrid-zone-border-radius | Border radius of the zones |
| pivotgrid.zone.border.color | --p-pivotgrid-zone-border-color | Border color of the zones |
| pivotgrid.zone.over.background | --p-pivotgrid-zone-over-background | Background of the zone under a dragged field |
| pivotgrid.zone.over.border.color | --p-pivotgrid-zone-over-border-color | Border color of the zone under a dragged field |
| pivotgrid.zone.empty.color | --p-pivotgrid-zone-empty-color | Text color of an empty zone |
| pivotgrid.zone.drop.color | --p-pivotgrid-zone-drop-color | Color of the place where a dragged field lands |
| pivotgrid.chip.height | --p-pivotgrid-chip-height | Height of the fields |
| pivotgrid.chip.gap | --p-pivotgrid-chip-gap | Gap between the parts of a field |
| pivotgrid.chip.border.radius | --p-pivotgrid-chip-border-radius | Border radius of the fields |
| pivotgrid.chip.button.size | --p-pivotgrid-chip-button-size | Size of the buttons of the fields |
| pivotgrid.chip.button.border.radius | --p-pivotgrid-chip-button-border-radius | Border radius of the buttons of the fields |
| pivotgrid.chip.button.color | --p-pivotgrid-chip-button-color | Color of the buttons of the fields |
| pivotgrid.chip.button.hover.background | --p-pivotgrid-chip-button-hover-background | Background of the hovered buttons of the fields |
| pivotgrid.chip.button.hover.color | --p-pivotgrid-chip-button-hover-color | Color of the hovered buttons of the fields |
| pivotgrid.chip.button.active.color | --p-pivotgrid-chip-button-active-color | Color of the filter button of a filtered field |
| pivotgrid.chip.background | --p-pivotgrid-chip-background | Background of the fields |
| pivotgrid.chip.border.color | --p-pivotgrid-chip-border-color | Border color of the fields |
| pivotgrid.chip.color | --p-pivotgrid-chip-color | Text color of the fields |
| pivotgrid.header.font.size | --p-pivotgrid-header-font-size | Font size of the column headers |
| pivotgrid.header.font.weight | --p-pivotgrid-header-font-weight | Font weight of the column headers |
| pivotgrid.header.background | --p-pivotgrid-header-background | Background of the column headers |
| pivotgrid.header.color | --p-pivotgrid-header-color | Text color of the column headers |
| pivotgrid.header.strong.color | --p-pivotgrid-header-strong-color | Text color of the group and total headers |
| pivotgrid.header.border.color | --p-pivotgrid-header-border-color | Border color of the column headers |
| pivotgrid.header.hover.background | --p-pivotgrid-header-hover-background | Background of the hovered sortable headers |
| pivotgrid.header.sorted.color | --p-pivotgrid-header-sorted-color | Color of the sort icon |
| pivotgrid.row.border.color | --p-pivotgrid-row-border-color | Border color of the cells |
| pivotgrid.row.hover.background | --p-pivotgrid-row-hover-background | Background of the hovered rows |
| pivotgrid.cell.padding | --p-pivotgrid-cell-padding | Padding of the cells |
| pivotgrid.cell.selected.background | --p-pivotgrid-cell-selected-background | Background of the selected cells |
| pivotgrid.cell.selected.color | --p-pivotgrid-cell-selected-color | Text color of the selected cells |
| pivotgrid.cell.empty.color | --p-pivotgrid-cell-empty-color | Text color of the empty cells and of the empty grid |
| pivotgrid.group.font.weight | --p-pivotgrid-group-font-weight | Font weight of the group rows and the totals |
| pivotgrid.total.background | --p-pivotgrid-total-background | Background of the total rows and columns |
| pivotgrid.focus.width | --p-pivotgrid-focus-width | Width of the outline of the focused cell |
| pivotgrid.focus.color | --p-pivotgrid-focus-color | Color of the outline of the focused cell |
| pivotgrid.heatmap.color | --p-pivotgrid-heatmap-color | Color of the heat map, mixed into the cells by their value |
| pivotgrid.status.bar.padding | --p-pivotgrid-status-bar-padding | Padding of the status bar |
| pivotgrid.status.bar.height | --p-pivotgrid-status-bar-height | Height of the status bar |
| pivotgrid.status.bar.gap | --p-pivotgrid-status-bar-gap | Gap between the items of the status bar |
| pivotgrid.status.bar.font.size | --p-pivotgrid-status-bar-font-size | Font size of the status bar |
| pivotgrid.status.bar.background | --p-pivotgrid-status-bar-background | Background of the status bar |
| pivotgrid.status.bar.border.color | --p-pivotgrid-status-bar-border-color | Border color of the status bar |
| pivotgrid.status.bar.color | --p-pivotgrid-status-bar-color | Text color of the status bar |
| pivotgrid.status.bar.value.color | --p-pivotgrid-status-bar-value-color | Text color of the values of the status bar |

