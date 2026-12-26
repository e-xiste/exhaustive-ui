import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideExhaustive } from '@exhaustive-ui/core/config';
import type { PivotCellEvent, PivotDrillDownEvent, PivotExpandedChangeEvent, PivotField, PivotGridLabels, PivotGridPassThrough, PivotLayout } from '@exhaustive-ui/core/types/pivotgrid';
import { readXlsx } from '@exhaustive-ui/core/xlsx';
import Aura from '@exhaustive-ui/themes/aura';
import Lara from '@exhaustive-ui/themes/lara';
import Material from '@exhaustive-ui/themes/material';
import Nora from '@exhaustive-ui/themes/nora';
import { computePivot } from './engine/compute';
import { PivotGrid, PIVOTGRID_DEFAULT_LABELS } from './pivotgrid';

const flush = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

interface Sale {
    region: string;
    country: string;
    category: string;
    quarter: number;
    channel: string;
    date: string;
    revenue: number;
    units: number;
}

/** The sales of the mockup: 3 regions of 3 countries, 3 categories, 4 quarters, 2 channels. */
function sales(): Sale[] {
    const regions = [
        { id: 'Europe', countries: ['France', 'Germany', 'Spain'] },
        { id: 'Americas', countries: ['United States', 'Canada', 'Brazil'] },
        { id: 'Asia Pacific', countries: ['Japan', 'Australia', 'India'] }
    ];
    const out: Sale[] = [];
    let seed = 7;
    const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };
    for (const r of regions)
        r.countries.forEach((c, ci) =>
            ['Hardware', 'Software', 'Services'].forEach((k, ki) =>
                [1, 2, 3, 4].forEach((q) =>
                    ['Online', 'Partner'].forEach((h, hi) => {
                        const base = [90, 60, 40][ki] * 1000 * (1 + ci * 0.15) * (1 + q * 0.06) * (hi ? 0.7 : 1);
                        const revenue = Math.round((base * (0.75 + rnd() * 0.5)) / 100) * 100;
                        out.push({ region: r.id, country: c, category: k, quarter: q, channel: h, date: `2026-${String(q * 3 - 1).padStart(2, '0')}-15`, revenue, units: Math.round(revenue / [1200, 300, 800][ki]) });
                    })
                )
            )
        );
    return out;
}

const FIELDS: PivotField[] = [
    { name: 'region', header: 'Region' },
    { name: 'country', header: 'Country' },
    { name: 'category', header: 'Category' },
    { name: 'quarter', header: 'Quarter', type: 'number', format: (value) => `Q${value}` },
    { name: 'channel', header: 'Channel' },
    { name: 'date', header: 'Date', type: 'date' },
    { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
    { name: 'units', header: 'Units', type: 'number' }
];

function mockupLayout(): PivotLayout {
    return {
        rows: ['region', 'country'],
        columns: ['quarter'],
        values: [{ field: 'revenue', aggregate: 'sum', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } }]
    };
}

@Component({
    standalone: true,
    imports: [PivotGrid],
    template: `
        <div [attr.dir]="dir()" style="width: 1100px">
            <p-pivot-grid
                [data]="data()"
                [fields]="fields()"
                [(layout)]="layout"
                [(heatmap)]="heatmap"
                [(showFieldPanel)]="panel"
                [readonly]="readonly()"
                [disabled]="disabled()"
                [size]="size()"
                [locale]="locale()"
                [labels]="labels()"
                [pt]="pt()"
                [unstyled]="unstyled()"
                [showSubtotals]="subtotals()"
                [showRowTotals]="rowTotals()"
                [showColumnTotals]="columnTotals()"
                [emptyCellText]="emptyText()"
                [scrollHeight]="scrollHeight()"
                (cellClick)="clicks.push($event)"
                (cellSelect)="selects.push($event)"
                (drillDown)="onDrill($event)"
                (expandedChange)="expansions.push($event)"
            >
                <ng-template #toolbarStart><span class="custom-start">Sales</span></ng-template>
                <ng-template #toolbarEnd><button type="button" class="custom-end">Share</button></ng-template>
            </p-pivot-grid>
        </div>
    `
})
class TestHost {
    data = signal<Sale[]>(sales());
    fields = signal<PivotField[]>(FIELDS);
    layout = signal<PivotLayout>(mockupLayout());
    heatmap = signal(false);
    panel = signal(true);
    readonly = signal(false);
    disabled = signal(false);
    size = signal<'small' | 'large' | undefined>(undefined);
    locale = signal<string | undefined>('en-US');
    labels = signal<Partial<PivotGridLabels> | undefined>(undefined);
    pt = signal<PivotGridPassThrough | undefined>(undefined);
    unstyled = signal<boolean | undefined>(undefined);
    subtotals = signal(true);
    rowTotals = signal(true);
    columnTotals = signal(true);
    emptyText = signal('');
    scrollHeight = signal('32rem');
    dir = signal<'ltr' | 'rtl'>('ltr');
    clicks: PivotCellEvent[] = [];
    selects: PivotCellEvent[] = [];
    drills: PivotDrillDownEvent[] = [];
    expansions: PivotExpandedChangeEvent[] = [];
    preventDrill = false;
    onDrill(event: PivotDrillDownEvent) {
        this.drills.push(event);
        if (this.preventDrill) event.preventDefault();
    }
}

describe('PivotGrid', () => {
    let fixture: ComponentFixture<TestHost>;
    let host: TestHost;
    let el: HTMLElement;
    let pivot: PivotGrid;

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        fixture.detectChanges();
    };
    const q = <T extends Element = HTMLElement>(selector: string) => el.querySelector(selector) as T | null;
    const qa = <T extends Element = HTMLElement>(selector: string) => Array.from(el.querySelectorAll(selector)) as T[];
    const grid = () => q('[role="treegrid"]')!;
    const key = async (key: string, init: KeyboardEventInit = {}, target: Element = grid()) => {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
        target.dispatchEvent(event);
        await render();
        return event;
    };
    const rowHeader = (label: string) => qa('[role="rowheader"]').find((cell) => cell.textContent!.trim() === label) ?? null;
    const rowOf = (label: string) => (rowHeader(label)?.closest('[role="row"]') ?? null) as HTMLElement | null;
    const active = () => (grid().getAttribute('aria-activedescendant') ? document.getElementById(grid().getAttribute('aria-activedescendant')!) : null);
    const button = (text: string) => qa('button').find((b) => b.textContent!.trim() === text || b.getAttribute('aria-label') === text) ?? null;
    const total = (filter: (sale: Sale) => boolean) =>
        host
            .data()
            .filter(filter)
            .reduce((sum, sale) => sum + sale.revenue, 0);
    const usd = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
    const pointer = (type: string, target: EventTarget, x: number, y: number, init: PointerEventInit = {}) => {
        const event = new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerId: 1, isPrimary: true, ...init });
        target.dispatchEvent(event);
        return event;
    };
    const center = (element: Element) => {
        const rect = element.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    };
    const captureDownload = async (run: () => Promise<void>) => {
        const original = URL.createObjectURL;
        const revoke = URL.revokeObjectURL;
        const click = HTMLAnchorElement.prototype.click;
        let blob: Blob | null = null;
        URL.createObjectURL = (b: Blob) => {
            blob = b;
            return 'blob:test';
        };
        URL.revokeObjectURL = () => {};
        HTMLAnchorElement.prototype.click = () => {};
        try {
            await run();
        } finally {
            URL.createObjectURL = original;
            HTMLAnchorElement.prototype.click = click;
            setTimeout(() => (URL.revokeObjectURL = revoke), 1100);
        }
        return blob as Blob | null;
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        fixture = TestBed.createComponent(TestHost);
        host = fixture.componentInstance;
        el = fixture.nativeElement.querySelector('p-pivot-grid');
        await render();
        pivot = fixture.debugElement.query((debug) => debug.componentInstance instanceof PivotGrid).componentInstance as PivotGrid;
        await render();
    });

    afterEach(() => fixture.destroy());

    describe('rendering', () => {
        it('renders the toolbar, the field panel, the treegrid and the status bar', () => {
            expect(el.classList).toContain('p-pivotgrid');
            expect(q('[role="toolbar"]')).not.toBeNull();
            expect(q('.custom-start')).not.toBeNull();
            expect(q('.custom-end')).not.toBeNull();
            expect(q('.p-pivotgrid-field-panel')).not.toBeNull();
            expect(grid()).not.toBeNull();
            expect(q('.p-pivotgrid-status-bar')!.textContent).toContain('216 records');
            const buttons = qa('.p-pivotgrid-toolbar-button').map((b) => b.textContent!.trim());
            expect(buttons).toEqual(['Fields', 'Swap axes', 'Expand all', 'Collapse all', 'Heat map', 'Export']);
        });

        it('renders the column headers with the grand total and the corner', () => {
            const headers = qa('[role="columnheader"]').map((h) => h.textContent!.trim());
            expect(headers).toEqual(['Region / Country', 'Q1', 'Q2', 'Q3', 'Q4', 'Grand total']);
            expect(grid().getAttribute('aria-colcount')).toBe('6');
        });

        it('renders the groups with their subtotals, the members and the grand total row', () => {
            const rows = qa('[role="row"][data-p-row]');
            expect(rows.length).toBe(13);
            expect(grid().getAttribute('aria-rowcount')).toBe('14');
            const europe = rowOf('Europe')!;
            expect(europe.getAttribute('aria-level')).toBe('1');
            expect(europe.getAttribute('aria-expanded')).toBe('true');
            expect(europe.getAttribute('aria-posinset')).toBe('3');
            expect(europe.getAttribute('aria-setsize')).toBe('3');
            const france = rowOf('France')!;
            expect(france.getAttribute('aria-level')).toBe('2');
            expect(france.hasAttribute('aria-expanded')).toBe(false);
            const cells = Array.from(europe.querySelectorAll('[role="gridcell"]')).map((c) => c.textContent!.trim());
            expect(cells[0]).toBe(usd(total((s) => s.region === 'Europe' && s.quarter === 1)));
            expect(cells[4]).toBe(usd(total((s) => s.region === 'Europe')));
            const grand = rowOf('Grand total')!;
            expect(grand.classList).toContain('p-pivotgrid-row-grand');
            expect(grand.querySelectorAll('[role="gridcell"]')[4].textContent!.trim()).toBe(usd(total(() => true)));
        });

        it('names each value cell with its row path, its column, its value field and its text', () => {
            const cell = rowOf('France')!.querySelector('[role="gridcell"]')!;
            const text = cell.textContent!.trim();
            expect(cell.getAttribute('aria-label')).toBe(`Europe, France, Q1, Revenue (Sum): ${text}`);
            expect(cell.getAttribute('aria-colindex')).toBe('2');
            expect(rowHeader('France')!.getAttribute('aria-colindex')).toBe('1');
        });

        it('uses the field headers in the value header', async () => {
            host.layout.set({ ...mockupLayout(), values: [{ field: 'revenue' }, { field: 'units', aggregate: 'avg' }] });
            await render();
            const headers = qa('[role="columnheader"]').map((h) => h.textContent!.trim());
            expect(headers).toContain('Revenue (Sum)');
            expect(headers).toContain('Units (Average)');
            const value = qa('[role="columnheader"]').find((h) => h.textContent!.trim() === 'Units (Average)')!;
            expect(value.getAttribute('aria-colindex')).toBe('3');
            const quarter = qa('[role="columnheader"]').find((h) => h.textContent!.trim() === 'Q1')!;
            expect(quarter.getAttribute('aria-colspan')).toBe('2');
            expect(grid().getAttribute('aria-colcount')).toBe('11');
        });

        it('hides the subtotals, the totals and shows the empty text', async () => {
            host.subtotals.set(false);
            host.columnTotals.set(false);
            host.rowTotals.set(false);
            host.emptyText.set('–');
            await render();
            expect(rowOf('Grand total')).toBeNull();
            expect(qa('[role="columnheader"]').map((h) => h.textContent!.trim())).not.toContain('Grand total');
            const europe = rowOf('Europe')!.querySelector('[role="gridcell"]')!;
            expect(europe.textContent!.trim()).toBe('–');
        });

        it('shows the values as shares', async () => {
            host.layout.set({ ...mockupLayout(), showAs: 'percentOfGrandTotal' });
            await render();
            const cell = rowOf('Grand total')!.querySelectorAll('[role="gridcell"]')[4];
            expect(cell.textContent!.trim()).toBe('100.0%');
            pivot.setShowAs('percentOfRowTotal');
            await render();
            expect(host.layout().showAs).toBe('percentOfRowTotal');
            expect(rowOf('France')!.querySelectorAll('[role="gridcell"]')[4].textContent!.trim()).toBe('100.0%');
        });

        it('groups dates by quarter and month in the locale', async () => {
            host.locale.set('fr-FR');
            host.layout.set({
                rows: [
                    { field: 'date', dateGroup: 'quarter' },
                    { field: 'date', dateGroup: 'month' }
                ],
                columns: [],
                values: [{ field: 'revenue' }]
            });
            await render();
            expect(rowHeader('Q1 2026')).not.toBeNull();
            expect(rowHeader('février')).not.toBeNull();
            expect(q('[data-p-corner]')!.textContent!.trim()).toBe('Date (Quarter) / Date (Month)');
        });

        it('shows an empty state without data', async () => {
            host.data.set([]);
            await render();
            expect(q('.p-pivotgrid-empty')!.textContent!.trim()).toBe('No data');
        });

        it('applies the size, the readonly and the disabled states', async () => {
            host.size.set('small');
            host.readonly.set(true);
            await render();
            expect(el.classList).toContain('p-pivotgrid-sm');
            expect(el.classList).toContain('p-pivotgrid-readonly');
            expect(rowOf('Europe')!.style.height).toBe('30px');
            expect(button('Swap axes')!.hasAttribute('disabled')).toBe(true);
            expect(button('Expand all')!.hasAttribute('disabled')).toBe(false);
            host.disabled.set(true);
            await render();
            expect(el.classList).toContain('p-pivotgrid-disabled');
            expect(grid().getAttribute('tabindex')).toBe('-1');
            expect(grid().getAttribute('aria-disabled')).toBe('true');
        });
    });

    describe('virtualization', () => {
        it('renders a bounded number of rows and cells for 10,000 rows and 50 columns, and fast', async () => {
            const data: { id: number; col: number; value: number }[] = [];
            for (let i = 0; i < 10000; i++) for (let c = 0; c < 50; c += 7) data.push({ id: i, col: (c + i) % 50, value: i + c });
            const layout: PivotLayout = { rows: ['id'], columns: ['col'], values: [{ field: 'value' }] };
            host.fields.set([]);
            host.data.set(data as any);
            const start = performance.now();
            host.layout.set(layout);
            await render();
            const elapsed = performance.now() - start;
            expect(pivot.visibleRows().count).toBe(10001);
            expect(pivot.columnLayout().columns.length).toBe(51);
            const rows = qa('[role="row"][data-p-row]').length;
            const cells = qa('[role="gridcell"]').length;
            expect(rows).toBeLessThan(40);
            expect(cells).toBeLessThan(40 * 16);
            expect(elapsed).toBeLessThan(1500);
            const t0 = performance.now();
            computePivot(data, [], layout);
            const aggregation = performance.now() - t0;
            console.info(`[pivotgrid] first render 10k x 50: ${elapsed.toFixed(1)}ms in all, of which ${aggregation.toFixed(1)}ms of aggregation, ${rows} rows, ${cells} cells in the DOM`);

            const viewport = grid() as HTMLElement;
            viewport.scrollTop = 36 * 5000;
            viewport.dispatchEvent(new Event('scroll'));
            await render();
            const indexes = qa('[role="row"][data-p-row]').map((r) => Number(r.getAttribute('data-p-row')));
            expect(Math.min(...indexes)).toBeGreaterThan(4900);
            expect(qa('[role="row"][data-p-row]').length).toBeLessThan(40);

            // keyboard and expansion stay within a frame
            viewport.focus();
            await key('ArrowDown');
            let t = performance.now();
            await key('ArrowDown');
            const arrow = performance.now() - t;
            expect(arrow).toBeLessThan(100);
            console.info(`[pivotgrid] arrow key on 10k rows: ${arrow.toFixed(1)}ms`);
            t = performance.now();
            viewport.scrollLeft = 124 * 30;
            viewport.dispatchEvent(new Event('scroll'));
            await render();
            const scroll = performance.now() - t;
            console.info(`[pivotgrid] horizontal scroll on 10k rows: ${scroll.toFixed(1)}ms`);
            const columns = qa('[role="gridcell"]').map((c) => Number(c.getAttribute('aria-colindex')));
            expect(Math.min(...columns)).toBeGreaterThan(20);
        });

        it('expands and collapses within a frame on a large pivot, keeping the focused row in view', async () => {
            const data: { group: number; item: number; value: number }[] = [];
            for (let i = 0; i < 20000; i++) data.push({ group: i % 200, item: i, value: i % 97 });
            host.fields.set([]);
            host.data.set(data as any);
            host.layout.set({ rows: ['group', 'item'], columns: [], values: [{ field: 'value' }] });
            await render();
            const viewport = grid() as HTMLElement;
            viewport.focus();
            pivot.focus.set({ header: false, headerRow: 0, node: pivot.visibleRows().rows[5000], column: -1 });
            await render();
            await key('ArrowLeft'); // to the parent group
            const t = performance.now();
            await key('ArrowLeft'); // collapse it
            const collapse = performance.now() - t;
            console.info(`[pivotgrid] collapse on 20k rows: ${collapse.toFixed(1)}ms`);
            expect(collapse).toBeLessThan(100);
            expect(active()!.getAttribute('role')).toBe('rowheader');
            const rect = active()!.getBoundingClientRect();
            const view = viewport.getBoundingClientRect();
            expect(rect.top).toBeGreaterThanOrEqual(view.top);
            expect(rect.bottom).toBeLessThanOrEqual(view.bottom + 1);
        });
    });

    describe('expand and collapse', () => {
        it('toggles a group from its chevron and reports it', async () => {
            const toggler = rowHeader('Europe')!.querySelector('[data-p-toggler]') as HTMLElement;
            toggler.click();
            await render();
            expect(rowOf('France')).toBeNull();
            expect(rowOf('Europe')!.getAttribute('aria-expanded')).toBe('false');
            expect(host.layout().collapsed).toEqual(['Europe']);
            expect(host.expansions).toEqual([{ axis: 'rows', path: ['Europe'], expanded: false }]);
            expect(q('[aria-live="polite"]')!.textContent).toContain('Europe collapsed');
            (rowHeader('Europe')!.querySelector('[data-p-toggler]') as HTMLElement).click();
            await render();
            expect(rowOf('France')).not.toBeNull();
        });

        it('collapses and expands everything', async () => {
            button('Collapse all')!.click();
            await render();
            expect(qa('[role="row"][data-p-row]').length).toBe(4);
            button('Expand all')!.click();
            await render();
            expect(qa('[role="row"][data-p-row]').length).toBe(13);
        });

        it('collapses column groups from their header', async () => {
            host.layout.set({ ...mockupLayout(), columns: ['category', 'channel'] });
            await render();
            const hardware = qa('[role="columnheader"]').find((h) => h.textContent!.trim() === 'Hardware')!;
            expect(hardware.getAttribute('aria-expanded')).toBe('true');
            expect(qa('[role="columnheader"]').map((h) => h.textContent!.trim())).toContain('Hardware total');
            (hardware.querySelector('[data-p-toggler]') as HTMLElement).click();
            await render();
            expect(host.layout().collapsedColumns).toEqual(['Hardware']);
            expect(host.expansions.at(-1)).toEqual({ axis: 'columns', path: ['Hardware'], expanded: false });
            expect(qa('[role="columnheader"]').map((h) => h.textContent!.trim())).not.toContain('Hardware total');
        });
    });

    describe('sorting', () => {
        it('sorts the rows by a column: descending, ascending, then off', async () => {
            const header = () => qa('[role="columnheader"]').find((h) => h.textContent!.trim() === 'Grand total')!;
            header().click();
            await render();
            expect(header().getAttribute('aria-sort')).toBe('descending');
            const order = () => qa('[role="row"][data-p-row][aria-level="1"]').map((r) => r.querySelector('[role="rowheader"]')!.textContent!.trim());
            const byTotal = ['Europe', 'Americas', 'Asia Pacific'].sort((a, b) => total((s) => s.region === b) - total((s) => s.region === a));
            expect(order().filter((name) => name !== 'Grand total')).toEqual(byTotal);
            expect(host.layout().sort!.column).toEqual({ path: [], valueIndex: 0, direction: 'desc' });
            header().click();
            await render();
            expect(header().getAttribute('aria-sort')).toBe('ascending');
            expect(order().filter((name) => name !== 'Grand total')).toEqual([...byTotal].reverse());
            header().click();
            await render();
            expect(header().hasAttribute('aria-sort')).toBe(false);
            expect(order().filter((name) => name !== 'Grand total')).toEqual(['Americas', 'Asia Pacific', 'Europe']);
        });

        it('sorts the members of a level from the context menu', async () => {
            pivot.sortLevel('region', 'desc');
            await render();
            const order = qa('[role="row"][data-p-row][aria-level="1"]').map((r) => r.querySelector('[role="rowheader"]')!.textContent!.trim());
            expect(order.slice(0, 3)).toEqual(['Europe', 'Asia Pacific', 'Americas']);
        });
    });

    describe('keyboard', () => {
        it('moves with the arrows, Home, End and Ctrl+Home', async () => {
            grid().focus();
            await render();
            expect(active()!.textContent!.trim()).toBe('Americas');
            await key('ArrowRight');
            expect(active()!.textContent!.trim()).toBe('Brazil');
            await key('ArrowRight');
            expect(active()!.getAttribute('role')).toBe('gridcell');
            expect(active()!.getAttribute('aria-colindex')).toBe('2');
            await key('End');
            expect(active()!.getAttribute('aria-colindex')).toBe('6');
            await key('Home');
            expect(active()!.getAttribute('role')).toBe('rowheader');
            await key('Home', { ctrlKey: true });
            expect(active()!.id).toContain('_corner');
            await key('ArrowRight');
            expect(active()!.textContent!.trim()).toBe('Q1');
            await key('ArrowDown');
            expect(active()!.getAttribute('role')).toBe('gridcell');
            await key('End', { ctrlKey: true });
            expect(active()!.closest('[role="row"]')!.textContent).toContain('Grand total');
            await key('PageUp');
            expect(active()!.closest('[role="row"]')!.getAttribute('aria-rowindex')).toBe('2');
        });

        it('collapses, expands and moves to the parent with Left and Right on a row header', async () => {
            grid().focus();
            await render();
            expect(active()!.textContent!.trim()).toBe('Americas');
            await key('ArrowLeft');
            expect(rowOf('Americas')!.getAttribute('aria-expanded')).toBe('false');
            expect(active()!.textContent!.trim()).toBe('Americas');
            await key('ArrowRight');
            expect(rowOf('Americas')!.getAttribute('aria-expanded')).toBe('true');
            await key('ArrowRight');
            expect(active()!.textContent!.trim()).toBe('Brazil');
            await key('ArrowLeft');
            expect(active()!.textContent!.trim()).toBe('Americas');
        });

        it('mirrors Left and Right in RTL', async () => {
            host.dir.set('rtl');
            await render();
            grid().focus();
            await render();
            await key('ArrowRight');
            expect(rowOf('Americas')!.getAttribute('aria-expanded')).toBe('false');
            await key('ArrowLeft');
            expect(rowOf('Americas')!.getAttribute('aria-expanded')).toBe('true');
        });

        it('selects with Space, extends with Shift, copies with Ctrl+C and shows the records with Enter', async () => {
            const writes: string[] = [];
            const descriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
            Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (text: string) => (writes.push(text), Promise.resolve()) } });
            try {
                grid().focus();
                await render();
                await key('ArrowDown');
                await key('ArrowRight');
                await key(' ');
                expect(host.selects.length).toBe(1);
                expect(host.selects[0].rowPath).toEqual(['Americas', 'Brazil']);
                expect(host.selects[0].columnPath).toEqual(['1']);
                expect(active()!.getAttribute('aria-selected')).toBe('true');
                expect(q('.p-pivotgrid-status-bar')!.textContent).toContain('Americas, Brazil, Q1: 6 records');
                await key('ArrowRight', { shiftKey: true });
                await key('ArrowDown', { shiftKey: true });
                expect(qa('[role="gridcell"][aria-selected="true"]').length).toBe(4);
                await key('c', { ctrlKey: true });
                expect(writes.length).toBe(1);
                expect(writes[0].split('\n').length).toBe(2);
                expect(writes[0].split('\n')[0].split('\t').length).toBe(2);
                expect(q('[aria-live="polite"]')!.textContent).toContain('4 cells copied');
                await key('Enter');
                expect(host.drills.length).toBe(1);
                expect(host.drills[0].records.length).toBe(6);
                await render();
                expect(document.querySelector('.p-dialog')!.textContent).toContain('Americas, Canada, Q2: 6 records');
                pivot.closeRecords();
                await render();
            } finally {
                if (descriptor) Object.defineProperty(navigator, 'clipboard', descriptor);
                else delete (navigator as any).clipboard;
            }
        });

        it('keeps the dialog closed when the drill-down is prevented, and sorts from a header with Enter', async () => {
            host.preventDrill = true;
            pivot.drillDownCell(pivot.visibleRows().rows[1], 0);
            await render();
            expect(host.drills.length).toBe(1);
            expect(host.drills[0].defaultPrevented).toBe(true);
            expect(pivot.recordsDialog()).toBeNull();
            grid().focus();
            await key('Home', { ctrlKey: true });
            await key('End');
            expect(active()!.textContent!.trim()).toBe('Grand total');
            await key('Enter');
            expect(active()!.getAttribute('aria-sort')).toBe('descending');
        });

        it('opens the context menu with Shift+F10', async () => {
            grid().focus();
            await render();
            await key('F10', { shiftKey: true });
            await flush(50);
            await render();
            const labels = pivot.menuItems().map((item) => item.label);
            expect(labels).toContain('Collapse');
            expect(labels).toContain('Show as');
            expect(labels).toContain('Move Region to columns');
            pivot.contextMenu()!.hide();
            await render();
        });

        it('builds the menu of a value cell with the records and the sort', async () => {
            pivot.focus.set({ header: false, headerRow: 0, node: pivot.visibleRows().rows[1], column: 0 });
            const labels = pivot.buildMenu().map((item) => item.label);
            expect(labels).toEqual(expect.arrayContaining(['Show records', 'Copy', 'Sort descending', 'Sort ascending', 'Show as']));
        });
    });

    describe('field panel', () => {
        it('lists the available fields, the rows, the columns and the values', () => {
            const zones = qa('[data-p-zone]').map((zone) => zone.getAttribute('data-p-zone'));
            expect(zones).toEqual(['available', 'rows', 'columns', 'values']);
            const available = qa('[data-p-zone="available"] [data-p-chip]').map((chip) => chip.textContent!.trim());
            expect(available).toEqual(['Category', 'Channel', 'Date', 'Revenue', 'Units']);
            expect(qa('[data-p-zone="rows"] [data-p-chip]').map((chip) => chip.textContent!.trim())).toEqual(['Region', 'Country']);
            expect(q('[data-p-zone="values"]')!.textContent).toContain('Revenue');
        });

        it('adds, moves and removes fields with the buttons and announces it', async () => {
            button('Add Channel to columns')!.click();
            await render();
            expect(host.layout().columns).toEqual(['quarter', 'channel']);
            expect(q('[aria-live="polite"]')!.textContent).toContain('Channel added to Columns');
            button('Move Country to columns')!.click();
            await render();
            expect(host.layout().rows).toEqual(['region']);
            expect(host.layout().columns).toEqual(['quarter', 'channel', 'country']);
            button('Remove Channel')!.click();
            await render();
            expect(host.layout().columns).toEqual(['quarter', 'country']);
            expect(q('[aria-live="polite"]')!.textContent).toContain('Channel removed');
            button('Add Units to values')!.click();
            await render();
            expect(host.layout().values.map((v) => v.field)).toEqual(['revenue', 'units']);
            button('Add Date to rows')!.click();
            await render();
            expect(host.layout().rows.at(-1)).toEqual({ field: 'date', dateGroup: 'year' });
            button('Add Date to rows')!.click();
            await render();
            expect(host.layout().rows.at(-1)).toEqual({ field: 'date', dateGroup: 'quarter' });
        });

        it('reorders with Alt+Arrow on the grip and changes the aggregation', async () => {
            const grip = q('[data-p-zone="rows"] [data-p-grip]')!;
            grip.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, cancelable: true }));
            await render();
            expect(host.layout().rows).toEqual(['country', 'region']);
            expect(q('[aria-live="polite"]')!.textContent).toContain('Region moved to position 2 of Rows');
            pivot.setAggregate(0, 'avg');
            await render();
            expect(host.layout().values[0].aggregate).toBe('avg');
        });

        it('opens the field menu with move, group and remove actions', async () => {
            host.layout.set({ ...mockupLayout(), columns: [{ field: 'date', dateGroup: 'quarter' }] });
            await render();
            const grip = q('[data-p-zone="columns"] [data-p-grip]') as HTMLElement;
            grip.click();
            await render();
            const items = pivot.fieldMenuItems();
            expect(items.map((item) => item.label)).toEqual(expect.arrayContaining(['Move up', 'Move down', 'Move Date (Quarter) to rows', 'Group by', 'Remove Date (Quarter)']));
            const groupBy = items.find((item) => item.label === 'Group by')!;
            groupBy.items!.find((item) => item.label === 'Month')!.command!({} as any);
            await render();
            expect(host.layout().columns).toEqual([{ field: 'date', dateGroup: 'month' }]);
            pivot.fieldMenu()!.hide();
        });

        it('moves fields by dragging them between and within the zones', async () => {
            const chip = qa('[data-p-zone="available"] [data-p-chip]').find((c) => c.textContent!.trim() === 'Channel')!;
            const target = q('[data-p-zone="columns"]')!;
            const from = center(chip);
            const to = center(target);
            pointer('pointerdown', chip, from.x, from.y);
            pointer('pointermove', window, from.x + 10, from.y + 10);
            await render();
            pointer('pointermove', window, to.x, to.y + 6);
            await render();
            expect(target.classList).toContain('p-pivotgrid-zone-over');
            expect(q('.p-pivotgrid-drag-ghost')!.textContent!.trim()).toBe('Channel');
            pointer('pointerup', window, to.x, to.y + 6);
            await render();
            expect(host.layout().columns).toEqual(['quarter', 'channel']);
            expect(q('.p-pivotgrid-drag-ghost')).toBeNull();

            // within the rows: drag Region below Country
            const region = qa('[data-p-zone="rows"] [data-p-chip]')[0];
            const country = qa('[data-p-zone="rows"] [data-p-chip]')[1];
            const a = center(region);
            const rect = country.getBoundingClientRect();
            pointer('pointerdown', region.querySelector('.p-pivotgrid-chip-label')!, a.x, a.y);
            pointer('pointermove', window, a.x, a.y + 10);
            pointer('pointermove', window, a.x, rect.bottom - 2);
            await render();
            expect(q('[data-p-zone="rows"] .p-pivotgrid-drop-indicator')).not.toBeNull();
            pointer('pointerup', window, a.x, rect.bottom - 2);
            await render();
            expect(host.layout().rows).toEqual(['country', 'region']);

            // Escape cancels
            const units = qa('[data-p-zone="available"] [data-p-chip]').find((c) => c.textContent!.trim() === 'Units')!;
            const u = center(units);
            const values = center(q('[data-p-zone="values"]')!);
            pointer('pointerdown', units, u.x, u.y);
            pointer('pointermove', window, values.x, values.y);
            window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            pointer('pointerup', window, values.x, values.y);
            await render();
            expect(host.layout().values.length).toBe(1);

            // dropping on the values adds a value
            pointer('pointerdown', units, u.x, u.y);
            pointer('pointermove', window, values.x, values.y);
            pointer('pointerup', window, values.x, values.y);
            await render();
            expect(host.layout().values.map((v) => v.field)).toEqual(['revenue', 'units']);
        });

        it('filters a field from its popover', async () => {
            const filter = button('Filter Region')!;
            filter.click();
            await render();
            const state = pivot.filterState()!;
            expect(state.options.map((o) => o.label)).toEqual(['Americas', 'Asia Pacific', 'Europe']);
            expect(state.selected.length).toBe(3);
            pivot.patchFilter({ selected: ['Europe', 'Americas'] });
            pivot.applyFilter();
            await render();
            expect(host.layout().filters).toEqual({ region: { exclude: ['Asia Pacific'] } });
            expect(rowOf('Asia Pacific')).toBeNull();
            expect(q('[aria-live="polite"]')!.textContent).toContain('Region filtered: 2 of 3 values shown');
            expect(button('Filter Region')!.getAttribute('aria-pressed')).toBe('true');
            button('Filter Region')!.click();
            await render();
            expect(pivot.filterState()!.selected).toEqual(['Americas', 'Europe']);
            pivot.patchFilter({ operator: 'startsWith', text: 'Eu' });
            pivot.applyFilter();
            await render();
            expect(host.layout().filters!['region'].label).toEqual({ operator: 'startsWith', value: 'Eu' });
            expect(rowOf('Americas')).toBeNull();
            button('Filter Region')!.click();
            await render();
            pivot.clearFilter();
            await render();
            expect(host.layout().filters).toEqual({});
            expect(rowOf('Asia Pacific')).not.toBeNull();
        });

        it('locks the panel when readonly and hides it from the toolbar', async () => {
            host.readonly.set(true);
            await render();
            expect(button('Add Channel to rows')!.hasAttribute('disabled')).toBe(true);
            pivot.swapAxes();
            expect(host.layout().rows).toEqual(['region', 'country']);
            button('Fields')!.click();
            await render();
            expect(host.panel()).toBe(false);
            expect(q('.p-pivotgrid-field-panel')).toBeNull();
        });
    });

    describe('toolbar and methods', () => {
        it('swaps the axes', async () => {
            button('Swap axes')!.click();
            await render();
            expect(host.layout().rows).toEqual(['quarter']);
            expect(host.layout().columns).toEqual(['region', 'country']);
            expect(q('[aria-live="polite"]')!.textContent).toContain('Rows and columns swapped');
        });

        it('turns the heat map on, tinting the cells of the last level only', async () => {
            button('Heat map')!.click();
            await render();
            expect(host.heatmap()).toBe(true);
            expect(el.classList).toContain('p-pivotgrid-heatmap');
            const france = rowOf('France')!.querySelector('[role="gridcell"]') as HTMLElement;
            expect(france.style.background).toContain('color-mix');
            const europe = rowOf('Europe')!.querySelector('[role="gridcell"]') as HTMLElement;
            expect(europe.style.background).toBe('');
        });

        it('returns the records of a cell and refreshes after a change in place', async () => {
            expect(pivot.getRecords(['Europe', 'France'], ['1']).length).toBe(6);
            expect(pivot.getRecords([], []).length).toBe(216);
            expect(pivot.getRecords(['Nowhere'], []).length).toBe(0);
            host.data().push({ ...host.data()[0], revenue: 1 });
            pivot.refresh();
            await render();
            expect(pivot.getRecords([], []).length).toBe(217);
        });

        it('exports the pivot as shown with merged headers, bold totals and number formats', async () => {
            host.layout.set({ ...mockupLayout(), columns: ['category', 'channel'] });
            await render();
            const blob = await captureDownload(() => pivot.exportXlsx('sales'));
            expect(blob).not.toBeNull();
            const workbook = await readXlsx(blob!);
            const sheet = workbook.sheets[0];
            const rows = sheet.rows as any[][];
            const text = (cell: any) => cell?.value ?? cell;
            expect(text(rows[0][0])).toBe('Region / Country');
            expect(text(rows[0][1])).toBe('Hardware');
            expect(text(rows[1][1])).toBe('Online');
            expect(text(rows[2][0]).trim()).toBe('Americas');
            expect(text(rows[3][0])).toBe('    Brazil');
            expect(sheet.frozenRows).toBe(2);
            expect(sheet.frozenColumns).toBe(1);
            expect(q('[aria-live="polite"]')!.textContent).toContain('sales.xlsx exported');
            const xml = pivot.toXlsxSheet({});
            expect(xml.merges).toContain('A1:A2');
            expect(xml.merges).toContain('B1:C1');
            expect(xml.merges).toContain('D1:D2');
            expect((xml.rows[2][1] as any).bold).toBe(true);
            expect((xml.rows[3][1] as any).bold).toBe(false);
            expect((xml.rows[3][1] as any).numFmt).toBe('"$"#,##0');
        });

        it('exports collapsed groups expanded on demand', async () => {
            pivot.collapseAll();
            await render();
            expect(pivot.toXlsxSheet({}).rows.length).toBe(1 + 4);
            expect(pivot.toXlsxSheet({ expandAll: true }).rows.length).toBe(1 + 13);
        });

        it('gives the pivot as shown as rows of plain cells, the matrix of the export', async () => {
            const cells = pivot.toCells();
            const sheet = pivot.toXlsxSheet({});
            expect(cells.length).toBe(sheet.rows.length);
            expect(cells[0][0]).toBe((sheet.rows[0][0] as any).value);
            expect(cells.every((row) => row.every((cell) => cell === null || typeof cell === 'string' || typeof cell === 'number'))).toBe(true);
            const grand = cells[cells.length - 1];
            expect(grand[0]).toBe('Grand total');
            expect(grand[grand.length - 1]).toBe(pivot.result().value(0, 0, 0));
            expect(cells.some((row) => typeof row[0] === 'string' && row[0].startsWith('    '))).toBe(true);
            pivot.collapseAll();
            await render();
            expect(pivot.toCells().length).toBe(1 + 4);
            expect(pivot.toCells({ expandAll: true }).length).toBe(1 + 13);
        });

        it('gives the number formats of the cells with withFormats, percentages as fractions', async () => {
            const { cells, formats } = pivot.toCells({ withFormats: true });
            expect(formats.length).toBe(cells.length);
            expect(formats[0].every((format) => format === null)).toBe(true);
            const last = cells.length - 1;
            expect(formats[last][0]).toBeNull();
            expect(formats[last][1]).toEqual({ style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
            host.layout.set({ ...mockupLayout(), showAs: 'percentOfGrandTotal' });
            await render();
            const shares = pivot.toCells({ withFormats: true });
            const grand = shares.cells[shares.cells.length - 1];
            expect(grand[grand.length - 1]).toBeCloseTo(1);
            expect(shares.formats[shares.cells.length - 1][1]).toEqual({ style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
        });
    });

    describe('regressions', () => {
        const rowText = (cell: Element | null) => cell?.closest('[role="row"]')?.querySelector('[role="rowheader"]')?.textContent?.trim();

        it('drops the filter of a field that leaves the rows or columns, and shows the filters of fields outside them', async () => {
            host.layout.set({ ...mockupLayout(), filters: { region: { exclude: ['Asia Pacific'] }, channel: { exclude: ['Partner'] } } });
            await render();
            pivot.removeChip(pivot.zoneChips().rows[0]);
            await render();
            expect(host.layout().filters).toEqual({ channel: { exclude: ['Partner'] } });
            expect(pivot.result().value(0, 0, 0)).toBe(total((s) => s.channel !== 'Partner'));
            // the filter of Channel, which is in no zone, shows on its field and can be cleared
            const filterChannel = button('Filter Channel')!;
            expect(filterChannel.closest('[data-p-zone="available"]')).not.toBeNull();
            filterChannel.click();
            await render();
            pivot.clearFilter();
            await render();
            expect(host.layout().filters?.['channel']).toBeUndefined();
            expect(button('Filter Channel')).toBeNull();

            host.layout.set({ rows: [{ field: 'date', dateGroup: 'quarter' }], columns: [], values: [{ field: 'revenue' }, { field: 'units' }], filters: { 'date:quarter': { include: ['2026-Q1'] } } });
            await render();
            pivot.setDateGroup(pivot.zoneChips().rows[0], 'month');
            await render();
            expect(host.layout().filters).toEqual({});
            expect(pivot.result().recordCount).toBe(216);
        });

        it('sorts by a column in the order of the values as shown', async () => {
            host.layout.set({ rows: ['country'], columns: ['channel'], values: [{ field: 'revenue' }], showAs: 'percentOfRowTotal' });
            await render();
            const columns = pivot.columnLayout().columns;
            const online = columns.find((column) => column.kind === 'leaf' && pivot.result().columns.key[column.node] === 'Online')!;
            pivot.sortByColumn(online.node, 0, 'desc');
            await render();
            const share = (country: string) => total((s) => s.country === country && s.channel === 'Online') / total((s) => s.country === country);
            const expected = [...new Set(host.data().map((s) => s.country))].sort((a, b) => share(b) - share(a));
            const shown = pivot.visibleRows();
            const order = Array.from(shown.rows.subarray(0, shown.count))
                .filter((node) => node > 0)
                .map((node) => pivot.sortedRows().label[node]);
            expect(order).toEqual(expected);
        });

        it('exports collapsed column groups expanded when asked', async () => {
            host.layout.set({ ...mockupLayout(), columns: ['category', 'channel'] });
            await render();
            pivot.collapseAll(true);
            await render();
            expect(pivot.toXlsxSheet({}).rows[0].length).toBe(1 + 3 + 1);
            const expanded = pivot.toXlsxSheet({ expandAll: true });
            expect(expanded.rows[0].length).toBe(1 + 3 * 3 + 1);
            expect((expanded.rows[1][1] as any).value).toBe('Online');
        });

        it('keeps a currency in Latin letters together in a right-to-left locale, and isolates every cell text', async () => {
            host.locale.set('ar');
            host.dir.set('rtl');
            await render();
            const text = pivot.formatters()[0](1960500);
            expect(text).toContain('\u2066US$\u2069');
            const cell = q('[role="gridcell"]')!;
            expect(cell.querySelector('bdi')!.textContent).toContain('US$');
            host.locale.set('en-US');
            await render();
            expect(pivot.formatters()[0](1960500)).toBe('$1,960,500');
        });

        it('copies the values without the marks that isolate them', async () => {
            host.locale.set('ar');
            await render();
            const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
            let copied = '';
            Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (text: string) => ((copied = text), Promise.resolve()) } });
            try {
                pivot.selectCell(pivot.visibleRows().rows[0], 0);
                pivot.copySelection();
            } finally {
                if (original) Object.defineProperty(navigator, 'clipboard', original);
                else delete (navigator as any).clipboard;
            }
            expect(copied).toContain('US$');
            expect(copied).not.toMatch(/[\u2066-\u2069]/);
        });

        it('keeps the focus on the same row when a filter numbers the nodes again', async () => {
            grid().focus();
            await render();
            pivot.focus.set({ header: false, headerRow: 0, node: pivot.result().rows.nodeOf.get('Asia Pacific/Japan')!, column: 0 });
            await render();
            expect(rowText(active())).toBe('Japan');
            host.layout.set({ ...mockupLayout(), filters: { region: { exclude: ['Europe'] } } });
            await render();
            expect(rowText(active())).toBe('Japan');
            expect(active()!.getAttribute('aria-colindex')).toBe('2');
        });

        it('keeps the focused column in the grid when the columns change', async () => {
            host.layout.set({ ...mockupLayout(), columns: ['category', 'channel'] });
            await render();
            grid().focus();
            await render();
            const last = pivot.columnLayout().columns.length - 1;
            pivot.focus.set({ header: false, headerRow: 0, node: pivot.visibleRows().rows[0], column: last });
            await render();
            pivot.collapseAll(true);
            await render();
            expect(pivot.focus().column).toBe(pivot.columnLayout().columns.length - 1);
            expect(active()).not.toBeNull();
            host.layout.set({ ...host.layout(), columns: [] });
            await render();
            expect(pivot.focus().column).toBe(0);
            expect(active()).not.toBeNull();
        });

        it('keeps PageUp in the header', async () => {
            grid().focus();
            await render();
            await key('Home', { ctrlKey: true });
            await key('ArrowRight');
            await key('PageUp');
            expect(active()!.getAttribute('role')).toBe('columnheader');
        });

        it('keeps the mode of a filter and the member keys of the engine', async () => {
            host.layout.set({ rows: ['quarter'], columns: [], values: [{ field: 'revenue' }], filters: { quarter: { include: [1, 2] } } });
            await render();
            button('Filter Quarter')!.click();
            await render();
            expect(pivot.filterState()!.selected).toEqual(['1', '2']);
            pivot.patchFilter({ selected: ['1'] });
            pivot.applyFilter();
            await render();
            expect(host.layout().filters).toEqual({ quarter: { include: [1] } });
            expect(pivot.result().recordCount).toBe(54);
        });

        it('does not put a value field in the rows or columns when it is already there', async () => {
            host.layout.set({ ...mockupLayout(), values: [{ field: 'revenue' }, { field: 'country', aggregate: 'count' }] });
            await render();
            const chip = pivot.zoneChips().values[1];
            pivot.moveChip(chip, 'rows');
            await render();
            expect(host.layout().rows).toEqual(['region', 'country']);
            expect(host.layout().values.length).toBe(2);
            (qa('[data-p-grip]').filter((grip) => grip.closest('[data-p-zone="values"]'))[1] as HTMLElement).click();
            await render();
            const labels = pivot.fieldMenuItems().map((item) => item.label);
            expect(labels).not.toContain('Move Country to rows');
            expect(labels).not.toContain('Move Country to columns');
            expect(labels).toContain('Remove Country');
        });
    });

    describe('labels, pass through and unstyled', () => {
        it('uses the labels input and the default texts', async () => {
            expect(Object.keys(PIVOTGRID_DEFAULT_LABELS).length).toBeGreaterThan(80);
            host.labels.set({ grandTotal: 'Total général', fields: 'Champs' });
            await render();
            expect(rowOf('Total général')).not.toBeNull();
            expect(button('Champs')).not.toBeNull();
        });

        it('passes attributes through and renders without classes when unstyled', async () => {
            host.pt.set({ root: { 'data-test': 'root' } as any, cell: { 'data-cell': 'yes' } as any, toolbar: { class: 'my-toolbar' } });
            await render();
            expect(el.getAttribute('data-test')).toBe('root');
            expect(q('[role="gridcell"]')!.getAttribute('data-cell')).toBe('yes');
            expect(q('[role="toolbar"]')!.classList).toContain('my-toolbar');
            host.unstyled.set(true);
            await render();
            expect(el.classList).not.toContain('p-pivotgrid');
            expect(q('[role="gridcell"]')!.classList).not.toContain('p-pivotgrid-cell');
        });
    });
});

@Component({
    standalone: true,
    imports: [PivotGrid],
    template: `<p-pivot-grid [data]="data" [fields]="fields" [layout]="layout" [heatmap]="true" locale="en-US" style="width: 1100px" />`
})
class ContrastHost {
    data = sales();
    fields = FIELDS;
    layout: PivotLayout = { rows: ['region', 'country'], columns: ['quarter'], values: [{ field: 'revenue' }] };
}

describe('PivotGrid contrast', () => {
    const presets = { Aura, Lara, Nora, Material };
    const composite = (...colors: string[]) => {
        const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
        context.canvas.width = context.canvas.height = 1;
        for (const color of colors) {
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);
        }
        return Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3));
    };
    const luminance = (rgb: number[]) => {
        const [r, g, b] = rgb.map((value) => {
            const channel = value / 255;
            return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: number[], b: number[]) => {
        const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
        return (high + 0.05) / (low + 0.05);
    };
    /** The color of a background, with a color-mix() resolved by the canvas. */
    const resolve = (color: string) => {
        const probe = document.createElement('div');
        probe.style.color = color;
        document.body.appendChild(probe);
        const value = getComputedStyle(probe).color;
        probe.remove();
        return value;
    };

    afterEach(() => document.documentElement.classList.remove('pivot-dark'));

    for (const [name, preset] of Object.entries(presets)) {
        for (const mode of ['light', 'dark']) {
            it(`keeps the texts at 4.5:1 in ${name} ${mode}, heat map included`, async () => {
                TestBed.resetTestingModule();
                TestBed.configureTestingModule({
                    imports: [ContrastHost],
                    providers: [provideZonelessChangeDetection(), provideExhaustive({ theme: { preset, options: { darkModeSelector: '.pivot-dark' } } })]
                });
                document.documentElement.classList.toggle('pivot-dark', mode === 'dark');
                const fixture = TestBed.createComponent(ContrastHost);
                fixture.detectChanges();
                await fixture.whenStable();
                await flush();
                fixture.detectChanges();
                const root = fixture.nativeElement.querySelector('.p-pivotgrid') as HTMLElement;
                const pivot = fixture.debugElement.query((debug) => debug.componentInstance instanceof PivotGrid).componentInstance as PivotGrid;
                pivot.selectCell(pivot.visibleRows().rows[2], 1);
                fixture.detectChanges();
                await flush();
                fixture.detectChanges();
                const page = mode === 'dark' ? '#000000' : '#ffffff';
                const backgroundsOf = (element: Element) => {
                    const backgrounds: string[] = [];
                    for (let node: Element | null = element; node && node !== document.documentElement; node = node.parentElement) {
                        const style = getComputedStyle(node);
                        backgrounds.unshift(style.backgroundColor);
                        if (style.backgroundImage && style.backgroundImage !== 'none') continue;
                    }
                    return backgrounds;
                };
                const check = (element: Element | null, label: string, ratio = 4.5) => {
                    expect(element, label).not.toBeNull();
                    const backgrounds = backgroundsOf(element!).map(resolve);
                    const background = composite(page, ...backgrounds);
                    const text = composite(page, ...backgrounds, getComputedStyle(element!).color);
                    expect(contrast(text, background), `${label} ${getComputedStyle(element!).color} on ${backgrounds.join(' / ')}`).toBeGreaterThanOrEqual(ratio);
                };
                const leafCells = Array.from(root.querySelectorAll('.p-pivotgrid-row:not(.p-pivotgrid-row-group):not(.p-pivotgrid-row-grand) .p-pivotgrid-cell:not(.p-pivotgrid-cell-total-column)')) as HTMLElement[];
                const hottest = leafCells.reduce((best, cell) => (Number(/(\d+)%/.exec(cell.style.background)?.[1] ?? 0) > Number(/(\d+)%/.exec(best.style.background)?.[1] ?? 0) ? cell : best), leafCells[0]);
                check(hottest, 'hottest heat map cell');
                check(root.querySelector('.p-pivotgrid-row-group .p-pivotgrid-cell'), 'group cell');
                check(root.querySelector('.p-pivotgrid-row-grand .p-pivotgrid-cell'), 'grand total');
                check(root.querySelector('.p-pivotgrid-row-header'), 'row header');
                check(root.querySelector('.p-pivotgrid-column-header'), 'column header');
                check(root.querySelector('.p-pivotgrid-cell[data-p-selected]'), 'selected cell');
                check(root.querySelector('.p-pivotgrid-zone-title'), 'zone title');
                check(root.querySelector('.p-pivotgrid-zone-empty') ?? root.querySelector('.p-pivotgrid-chip'), 'chip');
                check(root.querySelector('.p-pivotgrid-status-text'), 'status text');
                check(root.querySelector('.p-pivotgrid-toolbar-button'), 'toolbar button');
                check(root.querySelector('.p-pivotgrid-toolbar-button[aria-pressed="true"]'), 'pressed toolbar button');
                fixture.destroy();
            });
        }
    }
});
