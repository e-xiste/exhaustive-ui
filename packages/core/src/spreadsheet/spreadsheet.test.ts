import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { provideExhaustive } from '@exhaustive-ui/core/config';
import type {
    SpreadsheetCellChangeEvent,
    SpreadsheetCellEditEndEvent,
    SpreadsheetCellEditStartEvent,
    SpreadsheetColumn,
    SpreadsheetData,
    SpreadsheetFormats,
    SpreadsheetLabels,
    SpreadsheetPassThrough,
    SpreadsheetPivotRequestEvent,
    SpreadsheetSelectionChangeEvent
} from '@exhaustive-ui/core/types/spreadsheet';
import { createXlsx, readXlsx } from '@exhaustive-ui/core/xlsx';
import Aura from '@exhaustive-ui/themes/aura';
import Lara from '@exhaustive-ui/themes/lara';
import Material from '@exhaustive-ui/themes/material';
import Nora from '@exhaustive-ui/themes/nora';
import { SpreadsheetError } from './formula/values';
import { provideSpreadsheetFunctions, Spreadsheet, SPREADSHEET_DEFAULT_LABELS } from './spreadsheet';
import { parseCsv, parseHtmlTable, parseTsv, toCsv, toHtmlTable, toTsv } from './spreadsheet.text';

const flush = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

const BUDGET: SpreadsheetData = [
    ['Search', 12400, 0.25, '=B1*(1+C1)'],
    ['Social', 8000, 0.1, '=B2*(1+C2)'],
    ['Email', 2500, 0.5, '=B3*(1+C3)'],
    ['Total', '=SUM(B1:B3)', null, '=SUM(D1:D3)']
];

const COLUMNS: SpreadsheetColumn[] = [
    { header: 'Channel', width: 168 },
    { header: 'Q1', type: 'currency', currency: 'USD' },
    { header: 'Growth', type: 'percent' },
    { header: 'Q2', type: 'currency' }
];

@Component({
    standalone: true,
    imports: [Spreadsheet],
    template: `
        <div [attr.dir]="dir()">
            <p-spreadsheet
                [(data)]="data"
                [columns]="columns()"
                [rowCount]="rowCount()"
                [colCount]="colCount()"
                [(formats)]="formats"
                [(frozenRows)]="frozenRows"
                [(frozenColumns)]="frozenColumns"
                [readonly]="readonly()"
                [disabled]="disabled()"
                [size]="size()"
                [locale]="locale()"
                [labels]="labels()"
                [pt]="pt()"
                [unstyled]="unstyled()"
                [showToolbar]="showToolbar()"
                [showFormulaBar]="showFormulaBar()"
                [showStatusBar]="showStatusBar()"
                [showHeaders]="showHeaders()"
                [showGridlines]="showGridlines()"
                [scrollHeight]="scrollHeight()"
                [showPivotAction]="showPivot()"
                (pivotRequest)="pivots.push($event)"
                (cellChange)="changes.push($event)"
                (selectionChange)="selections.push($event)"
                (cellEditStart)="onEditStart($event)"
                (cellEditEnd)="onEditEnd($event)"
            >
                <ng-template #toolbarStart><span class="custom-start">Budget</span></ng-template>
                <ng-template #toolbarEnd><button type="button" class="custom-end">Share</button></ng-template>
            </p-spreadsheet>
        </div>
    `
})
class TestHost {
    data = signal<SpreadsheetData>(BUDGET.map((row) => [...row]));
    columns = signal<SpreadsheetColumn[] | undefined>(COLUMNS);
    rowCount = signal(20);
    colCount = signal(8);
    formats = signal<SpreadsheetFormats>({});
    frozenRows = signal(0);
    frozenColumns = signal(0);
    readonly = signal(false);
    disabled = signal(false);
    size = signal<'small' | 'large' | undefined>(undefined);
    locale = signal<string | undefined>('en-US');
    labels = signal<Partial<SpreadsheetLabels> | undefined>(undefined);
    pt = signal<SpreadsheetPassThrough | undefined>(undefined);
    unstyled = signal<boolean | undefined>(undefined);
    showToolbar = signal(true);
    showFormulaBar = signal(true);
    showStatusBar = signal(true);
    showHeaders = signal(true);
    showGridlines = signal(true);
    scrollHeight = signal('24rem');
    showPivot = signal(false);
    pivots: SpreadsheetPivotRequestEvent[] = [];
    dir = signal<'ltr' | 'rtl'>('ltr');
    changes: SpreadsheetCellChangeEvent[] = [];
    selections: SpreadsheetSelectionChangeEvent[] = [];
    edits: string[] = [];
    preventStart = false;
    preventEnd = false;
    onEditStart(event: SpreadsheetCellEditStartEvent) {
        this.edits.push(`start ${event.ref}`);
        if (this.preventStart) event.preventDefault();
    }
    onEditEnd(event: SpreadsheetCellEditEndEvent) {
        this.edits.push(`end ${event.ref}${event.cancelled ? ' cancelled' : ''}`);
        if (this.preventEnd) event.preventDefault();
    }
}

describe('Spreadsheet', () => {
    let fixture: ComponentFixture<TestHost>;
    let host: TestHost;
    let el: HTMLElement;
    let sheet: Spreadsheet;

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        fixture.detectChanges();
    };
    const q = <T extends Element = HTMLElement>(selector: string) => el.querySelector(selector) as T | null;
    const qa = <T extends Element = HTMLElement>(selector: string) => Array.from(el.querySelectorAll(selector)) as T[];
    const grid = () => q('[role="grid"]')!;
    const key = async (key: string, init: KeyboardEventInit = {}, target: Element = grid()) => {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
        target.dispatchEvent(event);
        await render();
        return event;
    };
    const activeRef = () => sheet.nameBoxText();
    const cell = (ref: string) => {
        const match = /^([A-Z]+)(\d+)$/.exec(ref)!;
        const col = match[1].charCodeAt(0) - 65;
        return el.querySelector(`#${sheet.uid}_r${Number(match[2]) - 1}c${col}`) as HTMLElement | null;
    };
    const editor = () => q<HTMLInputElement>('.p-spreadsheet-cell-editor');
    const type = async (text: string, input: HTMLInputElement = editor()!) => {
        input.value = text;
        input.setSelectionRange(text.length, text.length);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await render();
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        fixture = TestBed.createComponent(TestHost);
        host = fixture.componentInstance;
        el = fixture.nativeElement.querySelector('p-spreadsheet');
        await render();
        sheet = fixture.debugElement.query((debug) => debug.componentInstance instanceof Spreadsheet).componentInstance as Spreadsheet;
        grid().focus();
    });

    afterEach(() => fixture.destroy());

    describe('rendering', () => {
        it('renders the toolbar, the formula bar, the grid and the status bar', () => {
            expect(el.classList).toContain('p-spreadsheet');
            expect(q('[role="toolbar"]')).not.toBeNull();
            expect(q('.p-spreadsheet-formula-bar')).not.toBeNull();
            expect(q('.p-spreadsheet-status-bar')?.textContent).toContain('Ready');
            expect(q('.custom-start')?.textContent).toBe('Budget');
            expect(q('.custom-end')).not.toBeNull();
        });

        it('shows column letters, captions and formatted values', () => {
            const headers = qa('[role="columnheader"]').map((header) => `${header.querySelector('.p-spreadsheet-column-letter')!.textContent} ${header.querySelector('.p-spreadsheet-column-caption')?.textContent ?? ''}`.trim());
            expect(headers.slice(0, 5)).toEqual(['A Channel', 'B Q1', 'C Growth', 'D Q2', 'E']);
            expect(cell('A1')!.textContent).toContain('Search');
            expect(cell('B1')!.textContent).toContain('$12,400.00');
            expect(cell('C1')!.textContent).toContain('25%');
            expect(cell('D1')!.textContent).toContain('$15,500.00');
            expect(cell('B4')!.textContent).toContain('$22,900.00');
        });

        it('exposes the grid structure to assistive technologies', () => {
            const g = grid();
            expect(g.getAttribute('aria-rowcount')).toBe('21');
            expect(g.getAttribute('aria-colcount')).toBe('9');
            expect(g.getAttribute('aria-multiselectable')).toBe('true');
            expect(g.getAttribute('aria-activedescendant')).toBe(cell('A1')!.id);
            expect(cell('A1')!.getAttribute('aria-colindex')).toBe('2');
            expect(cell('A1')!.closest('[role="row"]')!.getAttribute('aria-rowindex')).toBe('2');
            expect(cell('A1')!.getAttribute('aria-selected')).toBe('true');
            expect(cell('B1')!.getAttribute('aria-selected')).toBe('false');
            expect(q('[role="rowheader"]')!.textContent?.trim()).toBe('1');
        });

        it('names the active cell with its reference, its caption and its spoken value, and describes its formula', async () => {
            await key('ArrowRight');
            expect(cell('B1')!.textContent).toContain('B1, Q1, 12,400.00 US dollars');
            await key('ArrowRight');
            await key('ArrowRight');
            expect(cell('D1')!.getAttribute('aria-describedby')).toBe(sheet.descriptionId);
            expect(document.getElementById(sheet.descriptionId)!.textContent).toBe('Formula =B1*(1+C1)');
        });

        it('uses rows of 26px when small and 32px by default', async () => {
            expect(cell('A1')!.closest<HTMLElement>('[role="row"]')!.style.height).toBe('32px');
            host.size.set('small');
            await render();
            expect(cell('A1')!.closest<HTMLElement>('[role="row"]')!.style.height).toBe('26px');
            expect(el.classList).toContain('p-spreadsheet-sm');
        });

        it('hides the optional parts', async () => {
            host.showToolbar.set(false);
            host.showFormulaBar.set(false);
            host.showStatusBar.set(false);
            host.showHeaders.set(false);
            await render();
            expect(q('[role="toolbar"]')).toBeNull();
            expect(q('.p-spreadsheet-formula-bar')).toBeNull();
            expect(q('.p-spreadsheet-status-bar')).toBeNull();
            expect(q('[role="columnheader"]')).toBeNull();
            expect(grid().getAttribute('aria-rowcount')).toBe('20');
            expect(cell('A1')!.getAttribute('aria-colindex')).toBe('1');
        });

        it('shows errors with their message', async () => {
            sheet.setCell('A6', '=1/0');
            sheet.setCell('A7', '=FOO(1)');
            await render();
            expect(cell('A6')!.textContent).toContain('#DIV/0!');
            expect(cell('A6')!.classList).toContain('p-spreadsheet-cell-error');
            expect(cell('A6')!.getAttribute('title')).toBe('Division by zero');
            expect(cell('A7')!.textContent).toContain('#NAME?');
        });
    });

    describe('virtualization', () => {
        it('renders a bounded number of cells for 100,000 rows and 50 columns, and scrolls', async () => {
            const big: number[][] = Array.from({ length: 100_000 }, (_, r) => Array.from({ length: 50 }, (_, c) => r * 50 + c));
            const start = performance.now();
            host.data.set(big);
            await render();
            const elapsed = performance.now() - start;
            console.info(`[spreadsheet] first render of 100,000 x 50: ${elapsed.toFixed(1)} ms`);
            expect(grid().getAttribute('aria-rowcount')).toBe('100001');
            expect(grid().getAttribute('aria-colcount')).toBe('51');
            const count = qa('[role="gridcell"]').length;
            expect(count).toBeGreaterThan(20);
            expect(count).toBeLessThan(1500);

            const g = grid();
            g.scrollTop = 32 * 50_000;
            g.dispatchEvent(new Event('scroll'));
            await render();
            const indexes = qa('[role="row"]').map((row) => Number(row.getAttribute('aria-rowindex')));
            expect(indexes.some((index) => index > 50_000 && index < 50_020)).toBe(true);
            expect(qa('[role="gridcell"]').length).toBeLessThan(1500);
        });

        it('moves the active cell within the frame budget on a large sheet', async () => {
            host.data.set(Array.from({ length: 100_000 }, (_, r) => Array.from({ length: 50 }, (_, c) => r + c)));
            await render();
            const times: number[] = [];
            for (let i = 0; i < 20; i++) {
                const start = performance.now();
                grid().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
                fixture.detectChanges();
                times.push(performance.now() - start);
            }
            times.sort((a, b) => a - b);
            const median = times[Math.floor(times.length / 2)];
            console.info(`[spreadsheet] arrow move median: ${median.toFixed(2)} ms`);
            expect(median).toBeLessThan(16);
            expect(activeRef()).toBe('A21');
        });

        it('points aria-activedescendant only to a rendered cell', async () => {
            host.data.set(Array.from({ length: 500 }, (_, r) => [r]));
            await render();
            expect(grid().getAttribute('aria-activedescendant')).toBe(cell('A1')!.id);
            grid().scrollTop = 32 * 300;
            grid().dispatchEvent(new Event('scroll'));
            await render();
            expect(cell('A1')).toBeNull();
            expect(grid().getAttribute('aria-activedescendant')).toBeNull();
            await key('ArrowDown');
            expect(grid().getAttribute('aria-activedescendant')).toBe(cell('A2')!.id);
        });

        it('stops resizing a column on pointercancel, putting the width back', async () => {
            const resizer = q('[data-p-resize-col="1"]')!;
            const before = sheet.columnOffsets()[2] - sheet.columnOffsets()[1];
            resizer.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, clientX: 300 }));
            document.dispatchEvent(new PointerEvent('pointermove', { clientX: 360 }));
            await render();
            expect(sheet.columnOffsets()[2] - sheet.columnOffsets()[1]).toBe(before + 60);
            document.dispatchEvent(new PointerEvent('pointercancel'));
            await render();
            expect(sheet.columnOffsets()[2] - sheet.columnOffsets()[1]).toBe(before);
            document.dispatchEvent(new PointerEvent('pointermove', { clientX: 400 }));
            await render();
            expect(sheet.columnOffsets()[2] - sheet.columnOffsets()[1]).toBe(before);
        });

        it('keeps frozen rows and columns rendered when scrolling', async () => {
            host.data.set(Array.from({ length: 500 }, (_, r) => Array.from({ length: 30 }, (_, c) => `${r}:${c}`)));
            host.frozenRows.set(1);
            host.frozenColumns.set(1);
            await render();
            const g = grid();
            g.scrollTop = 32 * 300;
            g.scrollLeft = 104 * 20;
            g.dispatchEvent(new Event('scroll'));
            await render();
            expect(cell('A1')).not.toBeNull();
            expect(cell('A1')!.classList).toContain('p-spreadsheet-frozen');
            expect(cell('A1')!.classList).toContain('p-spreadsheet-frozen-column-end');
            expect(cell('B1')).toBeNull();
            expect(q('[aria-rowindex="2"]')).not.toBeNull();
            expect(getComputedStyle(cell('A1')!).position).toBe('sticky');
        });
    });

    describe('keyboard', () => {
        it('moves with the arrows, Home, End and Ctrl+Home', async () => {
            await key('ArrowDown');
            await key('ArrowRight');
            expect(activeRef()).toBe('B2');
            await key('Home');
            expect(activeRef()).toBe('A2');
            await key('End');
            expect(activeRef()).toBe('D2');
            await key('End', { ctrlKey: true });
            expect(activeRef()).toBe('D4');
            await key('Home', { ctrlKey: true });
            expect(activeRef()).toBe('A1');
            await key('ArrowUp');
            expect(activeRef()).toBe('A1');
            expect(grid().getAttribute('aria-activedescendant')).toBe(cell('A1')!.id);
        });

        it('jumps to the edges of the data with Ctrl and the arrows', async () => {
            await key('ArrowDown', { ctrlKey: true });
            expect(activeRef()).toBe('A4');
            await key('ArrowDown', { ctrlKey: true });
            expect(activeRef()).toBe('A20');
            await key('ArrowUp', { ctrlKey: true });
            expect(activeRef()).toBe('A4');
            await key('ArrowRight', { ctrlKey: true });
            expect(activeRef()).toBe('B4');
        });

        it('extends the selection with Shift and selects rows, columns and everything', async () => {
            await key('ArrowRight', { shiftKey: true });
            await key('ArrowDown', { shiftKey: true });
            expect(sheet.nameBoxText()).toBe('A1:B2');
            expect(cell('B2')!.getAttribute('aria-selected')).toBe('true');
            expect(cell('B2')!.classList).toContain('p-spreadsheet-cell-selected');
            expect(qa('.p-spreadsheet-header-selected').length).toBeGreaterThanOrEqual(4);
            expect(q('.p-spreadsheet-status-bar')!.textContent).toContain('Sum');
            await key(' ', { shiftKey: true });
            expect(sheet.nameBoxText()).toBe('A1:H1');
            await key(' ', { ctrlKey: true });
            expect(sheet.nameBoxText()).toBe('A1:A20');
            await key('a', { ctrlKey: true });
            expect(sheet.nameBoxText()).toBe('A1:H20');
        });

        it('moves Enter and Tab inside the selection', async () => {
            sheet.select('A1:B2');
            await render();
            await key('Enter');
            expect(sheet.active()).toEqual({ row: 1, col: 0 });
            await key('Enter');
            expect(sheet.active()).toEqual({ row: 0, col: 1 });
            await key('Tab');
            expect(sheet.active()).toEqual({ row: 1, col: 0 });
            expect(sheet.nameBoxText()).toBe('A1:B2');
        });

        it('lets Tab leave the grid at its last column', async () => {
            sheet.select('H1');
            await render();
            const event = await key('Tab');
            expect(event.defaultPrevented).toBe(false);
        });

        it('pages down and up', async () => {
            await key('PageDown');
            expect(sheet.active().row).toBeGreaterThan(3);
            await key('PageUp');
            expect(sheet.active().row).toBe(0);
        });

        it('swaps the horizontal arrows from right to left', async () => {
            host.dir.set('rtl');
            await render();
            await key('ArrowLeft');
            expect(activeRef()).toBe('B1');
            await key('ArrowRight');
            expect(activeRef()).toBe('A1');
        });

        it('clears with Delete and undoes and redoes', async () => {
            sheet.select('A1:B1');
            await render();
            await key('Delete');
            expect(sheet.getCell('A1')).toBeNull();
            expect(sheet.getValue('B4')).toBe(10500);
            await key('z', { ctrlKey: true });
            expect(sheet.getCell('A1')).toBe('Search');
            expect(sheet.getValue('B4')).toBe(22900);
            await key('y', { ctrlKey: true });
            expect(sheet.getCell('A1')).toBeNull();
            await key('z', { ctrlKey: true, shiftKey: true });
            expect(sheet.getCell('A1')).toBeNull();
            await key('z', { ctrlKey: true });
            expect(sheet.getCell('A1')).toBe('Search');
        });

        it('fills down and right with Ctrl+D and Ctrl+R, shifting the references', async () => {
            sheet.select('D1:D3');
            await render();
            await key('d', { ctrlKey: true });
            expect(sheet.getCell('D2')).toBe('=B2*(1+C2)');
            sheet.select('E1');
            sheet.setCell('E1', '=D1*2');
            sheet.select('E1:F1');
            await render();
            await key('r', { ctrlKey: true });
            expect(sheet.getCell('F1')).toBe('=E1*2');
            expect(sheet.getValue('F1')).toBe(62000);
        });

        it('keeps at least 100 steps of undo', async () => {
            for (let i = 0; i < 120; i++) sheet.setCell('F1', i);
            for (let i = 0; i < 100; i++) sheet.undo();
            expect(sheet.getCell('F1')).toBe(19);
        });
    });

    describe('editing', () => {
        it('starts editing by typing, commits with Enter and moves down', async () => {
            sheet.select('A6');
            await render();
            await key('h');
            expect(editor()).not.toBeNull();
            expect(editor()!.getAttribute('role')).toBe('combobox');
            expect(editor()!.getAttribute('aria-label')).toBe('Edit A6');
            expect(q('.p-spreadsheet-status-bar')!.textContent).toContain('Edit');
            await type('hello');
            await key('Enter', {}, editor()!);
            expect(sheet.getCell('A6')).toBe('hello');
            expect(activeRef()).toBe('A7');
            expect(host.data()[5][0]).toBe('hello');
            expect(host.changes.at(-1)).toMatchObject({ ref: 'A6', oldValue: null, newValue: 'hello' });
            expect(host.edits).toEqual(['start A6', 'end A6']);
        });

        it('keeps the keys typed before the cell editor has the focus', async () => {
            sheet.select('A6');
            await render();
            // a fast typist: every key reaches the grid before the editor is rendered and focused
            for (const k of ['=', '1', '+', '2']) grid().dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
            await render();
            expect(sheet.editValue()).toBe('=1+2');
            await key('Enter');
            expect(sheet.getCell('A6')).toBe('=1+2');
            expect(sheet.getValue('A6')).toBe(3);
            expect(activeRef()).toBe('A7');
        });

        it('edits with F2, reads numbers with the locale and cancels with Escape', async () => {
            sheet.select('B2');
            await render();
            await key('F2');
            expect(editor()!.value).toBe('8000');
            await type('9000');
            await key('Escape', {}, editor()!);
            expect(editor()).toBeNull();
            expect(sheet.getCell('B2')).toBe(8000);
            expect(host.edits.at(-1)).toBe('end B2 cancelled');
            await key('F2');
            await type('1,234.5');
            await key('Tab', {}, editor()!);
            expect(sheet.getCell('B2')).toBe(1234.5);
            expect(activeRef()).toBe('C2');
        });

        it('lets the cellEditStart and cellEditEnd listeners refuse', async () => {
            host.preventStart = true;
            await key('F2');
            expect(editor()).toBeNull();
            host.preventStart = false;
            host.preventEnd = true;
            await key('F2');
            await type('x');
            await key('Enter', {}, editor()!);
            expect(editor()).not.toBeNull();
            expect(sheet.getCell('A1')).toBe('Search');
            host.preventEnd = false;
            await key('Escape', {}, editor()!);
        });

        it('commits the arrows in enter mode and moves the caret in edit mode', async () => {
            sheet.select('A6');
            await render();
            await key('x');
            await key('ArrowRight', {}, editor()!);
            expect(sheet.getCell('A6')).toBe('x');
            expect(activeRef()).toBe('B6');
            await key('F2');
            const event = await key('ArrowLeft', {}, editor()!);
            expect(event.defaultPrevented).toBe(false);
            expect(editor()).not.toBeNull();
        });

        it('suggests functions, inserts one with Tab and shows its signature', async () => {
            sheet.select('A6');
            await render();
            await key('=');
            await type('=SU');
            const listbox = q('[role="listbox"]')!;
            expect(listbox).not.toBeNull();
            expect(editor()!.getAttribute('aria-expanded')).toBe('true');
            expect(editor()!.getAttribute('aria-controls')).toBe(listbox.id);
            const options = qa('[role="option"]');
            expect(options[0].textContent).toContain('SUM(number1, [number2], …)');
            expect(options[0].textContent).toContain('Adds numbers and ranges');
            expect(editor()!.getAttribute('aria-activedescendant')).toBe(options[0].id);
            await key('ArrowDown', {}, editor()!);
            expect(editor()!.getAttribute('aria-activedescendant')).toBe(options[1].id);
            await key('ArrowUp', {}, editor()!);
            await key('Tab', {}, editor()!);
            expect(editor()!.value).toBe('=SUM(');
            expect(q('[role="listbox"]')).toBeNull();
            expect(q('.p-spreadsheet-signature-hint')!.textContent).toContain('SUM(');
            expect(q('.p-spreadsheet-signature-param-active')!.textContent).toBe('number1');
            expect(q('.p-spreadsheet-status-bar')!.textContent).toContain('Formula');
        });

        it('points at cells with the arrows, outlines the references and cycles $ with F4', async () => {
            sheet.select('A6');
            await render();
            await key('=');
            await type('=');
            await key('ArrowUp', {}, editor()!);
            await key('ArrowUp', {}, editor()!);
            expect(editor()!.value).toBe('=A4');
            await key('ArrowUp', { shiftKey: true }, editor()!);
            expect(editor()!.value).toBe('=A3:A4');
            await type('=A3+B1');
            expect(qa('.p-spreadsheet-marks').length).toBeGreaterThanOrEqual(2);
            expect(cell('B1')!.querySelector('.p-spreadsheet-marks')!.getAttribute('style')).toContain('--p-spreadsheet-ref-2');
            editor()!.setSelectionRange(6, 6);
            await key('F4', {}, editor()!);
            expect(editor()!.value).toBe('=A3+$B$1');
            await key('F4', {}, editor()!);
            expect(editor()!.value).toBe('=A3+B$1');
            await key('Enter', {}, editor()!);
            expect(sheet.getCell('A6')).toBe('=A3+B$1');
        });

        it('inserts a reference with a click and a range with Shift+click while editing a formula', async () => {
            sheet.select('A6');
            await render();
            await key('=');
            await type('=SUM(');
            const b1 = cell('B1')!.getBoundingClientRect();
            const b3 = cell('B3')!.getBoundingClientRect();
            grid().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, clientX: b1.left + 5, clientY: b1.top + 5 }));
            await render();
            expect(editor()!.value).toBe('=SUM(B1');
            grid().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, shiftKey: true, clientX: b3.left + 5, clientY: b3.top + 5 }));
            await render();
            expect(editor()!.value).toBe('=SUM(B1:B3');
            await key('Enter', {}, editor()!);
            expect(sheet.getValue('A6')).toBe(22900);
        });

        it('edits from the formula bar', async () => {
            sheet.select('A6');
            await render();
            const input = q<HTMLInputElement>('.p-spreadsheet-formula-input')!;
            input.focus();
            await render();
            expect(sheet.editing()?.source).toBe('bar');
            expect(input.getAttribute('role')).toBe('combobox');
            await type('=2*3', input);
            await key('Enter', {}, input);
            expect(sheet.getValue('A6')).toBe(6);
        });

        it('goes to a reference typed in the name box', async () => {
            const box = q<HTMLInputElement>('.p-spreadsheet-name-box')!;
            box.value = 'c3:d4';
            await key('Enter', {}, box);
            expect(sheet.nameBoxText()).toBe('C3:D4');
            expect(document.activeElement).toBe(grid());
        });

        it('stores typed dates, percentages and booleans with their types', async () => {
            sheet.select('F1');
            await render();
            await key('1');
            await type('2026-12-10');
            await key('Enter', {}, editor()!);
            expect(sheet.getCell('F1')).toBeInstanceOf(Date);
            expect(cell('F1')!.textContent).toContain('12/10/2026');
            await key('5');
            await type('15%');
            await key('Enter', {}, editor()!);
            expect(sheet.getValue('F2')).toBe(0.15);
            expect(cell('F2')!.textContent).toContain('15%');
            await key('t');
            await type('true');
            await key('Enter', {}, editor()!);
            expect(sheet.getValue('F3')).toBe(true);
        });

        it('keeps a text that starts with = as a text, and gives back the apostrophe to edit it', async () => {
            sheet.select('F1');
            await render();
            await key("'");
            await type("'=1+1");
            await key('Enter', {}, editor()!);
            expect(sheet.getCell('F1')).toBe("'=1+1");
            expect(sheet.getValue('F1')).toBe('=1+1');
            expect(cell('F1')!.textContent).toContain('=1+1');
            sheet.select('F1');
            await render();
            await key('F2');
            expect(editor()!.value).toBe("'=1+1");
            await key('Escape', {}, editor()!);
        });

        it('adds the apostrophe to the texts that typing would read otherwise, with the locale', async () => {
            const editText = async (ref: string) => {
                sheet.select(ref);
                await render();
                await key('F2');
                const text = editor()!.value;
                await key('Escape', {}, editor()!);
                return text;
            };
            sheet.setCell('F1', '1,234');
            sheet.setCell('F2', '2026-12-10');
            sheet.setCell('F3', 'hello');
            sheet.setCell('F4', 'TRUE');
            expect(await editText('F1')).toBe("'1,234");
            expect(await editText('F2')).toBe("'2026-12-10");
            expect(await editText('F3')).toBe('hello');
            expect(await editText('F4')).toBe("'TRUE");
            host.locale.set('fr-FR');
            await render();
            sheet.setCell('F1', '1,5');
            sheet.setCell('F2', '1 234');
            sheet.setCell('F3', '1,234');
            sheet.setCell('F4', 'true');
            expect(await editText('F1')).toBe("'1,5");
            expect(await editText('F2')).toBe("'1 234");
            expect(await editText('F3')).toBe("'1,234");
            expect(await editText('F4')).toBe("'true");
        });

        it('keeps anything typed in a text cell as a text', async () => {
            host.columns.set([...COLUMNS, { header: 'Code', type: 'text' }]);
            await render();
            sheet.select('E1');
            await render();
            await key('0');
            await type('00123');
            await key('Enter', {}, editor()!);
            expect(sheet.getCell('E1')).toBe('00123');
            await key('=');
            await type('=1+1');
            await key('Enter', {}, editor()!);
            expect(sheet.getCell('E2')).toBe("'=1+1");
            expect(sheet.getValue('E2')).toBe('=1+1');
        });

        it('refuses to edit read-only cells and read-only sheets', async () => {
            host.columns.set([{ header: 'Channel', readonly: true }, ...COLUMNS.slice(1)]);
            await render();
            await key('F2');
            expect(editor()).toBeNull();
            expect(cell('A1')!.getAttribute('aria-readonly')).toBe('true');
            host.readonly.set(true);
            await render();
            sheet.select('B1');
            await render();
            await key('Delete');
            expect(sheet.getCell('B1')).toBe(12400);
            expect(grid().getAttribute('aria-readonly')).toBe('true');
        });

        it('marks values that fail the validator or the column type', async () => {
            host.columns.set([{ header: 'Channel' }, { header: 'Q1', type: 'currency', validator: (value) => (typeof value === 'number' && value > 10000 ? 'Over target' : true) }]);
            await render();
            expect(cell('B1')!.getAttribute('aria-invalid')).toBe('true');
            expect(cell('B1')!.getAttribute('title')).toBe('Over target');
            sheet.setCell('B2', 'abc');
            await render();
            expect(cell('B2')!.getAttribute('aria-invalid')).toBe('true');
            expect(cell('B2')!.getAttribute('title')).toBe('The value is not of the type Currency');
        });
    });

    describe('toolbar', () => {
        it('applies a number format with undo and freezes the panes', async () => {
            sheet.select('B1:B2');
            await render();
            const select = q<HTMLSelectElement>('.p-spreadsheet-format-select')!;
            select.value = 'number';
            select.dispatchEvent(new Event('change'));
            await render();
            expect(host.formats()['B1']).toEqual({ type: 'number' });
            expect(cell('B1')!.textContent).toContain('12,400');
            sheet.undo();
            await render();
            expect(host.formats()['B1']).toBeUndefined();

            sheet.select('B2');
            await render();
            const freeze = qa<HTMLButtonElement>('.p-spreadsheet-toolbar-button').find((button) => button.textContent?.includes('Freeze'))!;
            expect(freeze.getAttribute('aria-pressed')).toBe('false');
            freeze.click();
            await render();
            expect(host.frozenRows()).toBe(1);
            expect(host.frozenColumns()).toBe(1);
            expect(freeze.getAttribute('aria-pressed')).toBe('true');
            freeze.click();
            await render();
            expect(host.frozenRows()).toBe(0);
        });

        it('disables undo and redo when there is nothing to undo', async () => {
            const [undo, redo] = qa<HTMLButtonElement>('.p-spreadsheet-toolbar-button');
            expect(undo.disabled).toBe(true);
            sheet.setCell('A6', 1);
            await render();
            expect(undo.disabled).toBe(false);
            undo.click();
            await render();
            expect(redo.disabled).toBe(false);
        });
    });

    describe('structure', () => {
        it('inserts and deletes rows and columns, rewriting the formulas and moving the formats', async () => {
            host.formats.set({ B2: { type: 'number' } });
            await render();
            sheet.insertRows(1, 1);
            expect(sheet.getCell('B5')).toBe('=SUM(B1:B4)');
            expect(host.formats()['B3']).toEqual({ type: 'number' });
            sheet.deleteRows(1, 1);
            expect(sheet.getCell('B4')).toBe('=SUM(B1:B3)');
            sheet.insertColumns(0, 1);
            expect(sheet.getCell('E1')).toBe('=C1*(1+D1)');
            sheet.deleteColumns(2, 1);
            expect(sheet.getValue('D1')).toEqual(SpreadsheetError.REF);
            sheet.undo();
            expect(sheet.getCell('E1')).toBe('=C1*(1+D1)');
        });

        it('offers the context menu with the keyboard', async () => {
            await key('F10', { shiftKey: true });
            await flush(50);
            const items = sheet.menuItems().map((item) => item.id ?? '-');
            expect(items).toContain('insertRowAbove');
            expect(items).toContain('deleteColumns');
            expect(sheet.menuItems().find((item) => item.id === 'deleteRows')!.label).toBe('Delete row');
            sheet.select('A1:A3');
            expect(sheet.buildMenu().find((item) => item.id === 'deleteRows')!.label).toBe('Delete 3 rows');
            sheet.contextMenu()?.hide();
        });
    });

    describe('pivot table', () => {
        const SALES: SpreadsheetData = [
            ['Region', 'Product', 'Amount', 'Date', null, 'Other'],
            ['North', 'Tea', 120, new Date(2026, 0, 15), null, 1],
            ['South', 'Coffee', '=C2*2', new Date(2026, 1, 3)],
            ['North', 'Coffee', '=1/0', new Date(2026, 2, 9)],
            ['East', 'Tea', 80, new Date(2026, 3, 1)]
        ];

        beforeEach(async () => {
            host.columns.set(undefined);
            host.data.set(SALES.map((row) => [...row]));
            host.formats.set({ C2: { type: 'currency', currency: 'EUR' }, C3: { type: 'currency', currency: 'EUR' }, C4: { type: 'currency', currency: 'EUR' }, C5: { type: 'currency', currency: 'EUR' } });
            await render();
        });

        it('reads the current region around the active cell, with computed values, ISO dates and the uniform format', async () => {
            sheet.select('B2');
            const source = sheet.toPivotSource();
            expect(source.ref).toBe('A1:D5');
            expect(source.range).toEqual({ top: 0, left: 0, bottom: 4, right: 3 });
            expect(source.fields).toEqual([
                { name: 'region', header: 'Region', type: 'string' },
                { name: 'product', header: 'Product', type: 'string' },
                { name: 'amount', header: 'Amount', type: 'number', format: { style: 'currency', currency: 'EUR' } },
                { name: 'date', header: 'Date', type: 'date' }
            ]);
            expect(source.data).toEqual([
                { region: 'North', product: 'Tea', amount: 120, date: '2026-01-15' },
                { region: 'South', product: 'Coffee', amount: 240, date: '2026-02-03' },
                { region: 'North', product: 'Coffee', amount: null, date: '2026-03-09' },
                { region: 'East', product: 'Tea', amount: 80, date: '2026-04-01' }
            ]);
            expect(source.skipped).toBe(1);
        });

        it('reads the selection when it spans two rows, or a range given, and names the columns without a header row', async () => {
            sheet.select('A1:C3');
            expect(sheet.toPivotSource().ref).toBe('A1:C3');
            expect(sheet.toPivotSource().data.length).toBe(2);
            const plain = sheet.toPivotSource('B2:C3', { headerRow: false });
            expect(plain.fields.map((field) => [field.name, field.header, field.type])).toEqual([
                ['colB', 'Column B', 'string'],
                ['colC', 'Column C', 'number']
            ]);
            expect(sheet.toPivotSource({ top: 0, left: 5, bottom: 30, right: 9 }).ref).toBe('F1:F5');
            host.data.set([...SALES.map((row) => [...row]), [null, null, null, null], ['West', 'Tea', 5, new Date(2026, 4, 1)]]);
            await render();
            const gap = sheet.toPivotSource('A1:D7');
            expect(gap.data.length).toBe(5);
            expect(gap.data[4]).toEqual({ region: 'West', product: 'Tea', amount: 5, date: '2026-05-01' });
            sheet.select('A2');
            expect(sheet.toPivotSource().ref).toBe('A1:D5');
            expect(sheet.toPivotSource('Z50:Z60')).toEqual({ data: [], fields: [], skipped: 0, range: { top: 49, left: 25, bottom: 59, right: 25 }, ref: 'Z50:Z60' });
        });

        it('writes a block of cells with formats as one undo step with setCells', async () => {
            sheet.setCells(
                'G1',
                [
                    ['Channel', 'Total'],
                    ['Tea', 200],
                    ['Share', 0.25]
                ],
                [
                    [null, null],
                    [null, { type: 'currency', currency: 'EUR' }],
                    [null, { type: 'percent' }]
                ]
            );
            await render();
            expect(sheet.getValue('G1')).toBe('Channel');
            expect(sheet.getValue('H2')).toBe(200);
            expect(host.formats()['H2']).toEqual({ type: 'currency', currency: 'EUR' });
            expect(host.formats()['H3']).toEqual({ type: 'percent' });
            expect((sheet as any).displayText(2, 7)).toBe('25%');
            sheet.undo();
            await render();
            expect(sheet.getValue('G1')).toBeNull();
            expect(sheet.getValue('H2')).toBeNull();
            expect(host.formats()['H2']).toBeUndefined();
            sheet.setCells({ row: 0, col: 0 }, [['x']]);
            expect(sheet.getValue('A1')).toBe('x');
        });

        it('names a column without a header after its letter in the sheet', async () => {
            const source = sheet.toPivotSource('E1:F2');
            expect(source.fields.map((field) => [field.name, field.header])).toEqual([
                ['colE', 'Column E'],
                ['other', 'Other']
            ]);
        });

        it('leaves empty the date serials that are not real days', async () => {
            host.data.set([['When'], [0], [60], [61], [0.5]]);
            host.formats.set({ A2: { type: 'date' }, A3: { type: 'date' }, A4: { type: 'date' }, A5: { type: 'date' } });
            await render();
            const source = sheet.toPivotSource('A1:A5');
            expect(source.data.map((record) => record['when'])).toEqual(['1900-03-01']);
            expect(source.fields[0].type).toBe('date');
        });

        it('keeps no format when the cells of a column differ', async () => {
            host.formats.set({ C2: { type: 'currency', currency: 'EUR' }, C3: { type: 'percent' } });
            await render();
            sheet.select('A1');
            expect(sheet.toPivotSource().fields[2].format).toBeUndefined();
        });

        it('offers "Summarize in a pivot table" with showPivotAction, and emits pivotRequest', async () => {
            sheet.select('B3');
            expect(sheet.buildMenu().some((item) => item.id === 'pivot')).toBe(false);
            host.showPivot.set(true);
            await render();
            const items = sheet.buildMenu();
            const index = items.findIndex((item) => item.id === 'pivot');
            expect(items[index - 1].separator).toBe(true);
            expect(items[index - 2].id).toBe('format');
            expect(items[index + 1].separator).toBe(true);
            const pivot = items[index];
            expect(pivot.label).toBe('Summarize in a pivot table');
            expect(pivot.disabled).toBe(false);
            pivot.command!({} as any);
            expect(host.pivots.length).toBe(1);
            expect(host.pivots[0].ref).toBe('A1:D5');
            expect(host.pivots[0].source.fields.length).toBe(4);
            expect(host.pivots[0].range).toEqual(host.pivots[0].source.range);
        });

        it('disables the item without a header and a data row', async () => {
            host.showPivot.set(true);
            await render();
            sheet.select('H12');
            expect(sheet.buildMenu().find((item) => item.id === 'pivot')!.disabled).toBe(true);
            sheet.select('F1:F1');
            expect(sheet.buildMenu().find((item) => item.id === 'pivot')!.disabled).toBe(false);
            host.data.set([['Only', 'Header']]);
            await render();
            sheet.select('A1');
            expect(sheet.buildMenu().find((item) => item.id === 'pivot')!.disabled).toBe(true);
        });

        it('opens the menu with Shift+F10 and translates the item', async () => {
            host.showPivot.set(true);
            host.labels.set({ summarizeInPivot: 'Tableau croisé' });
            await render();
            sheet.select('A2');
            await key('F10', { shiftKey: true });
            await flush(50);
            expect(sheet.menuItems().find((item) => item.id === 'pivot')!.label).toBe('Tableau croisé');
            sheet.contextMenu()?.hide();
        });
    });

    describe('clipboard', () => {
        const clipboardEvent = (kind: 'copy' | 'cut' | 'paste', data = new DataTransfer()) => {
            const event = new ClipboardEvent(kind, { bubbles: true, cancelable: true, clipboardData: data });
            document.dispatchEvent(event);
            return { event, data };
        };

        it('copies the displayed values as text and an HTML table', async () => {
            sheet.select('A1:B2');
            await render();
            const { event, data } = clipboardEvent('copy');
            expect(event.defaultPrevented).toBe(true);
            expect(data.getData('text/plain')).toBe('Search\t$12,400.00\r\nSocial\t$8,000.00');
            expect(data.getData('text/html')).toContain('<td>Search</td>');
        });

        it('pastes a copy made here with its formulas shifted, as one undo step', async () => {
            sheet.select('D1:D2');
            await render();
            const { data } = clipboardEvent('copy');
            sheet.select('E5');
            await render();
            clipboardEvent('paste', data);
            await render();
            expect(sheet.getCell('E5')).toBe('=C5*(1+D5)');
            expect(sheet.getCell('E6')).toBe('=C6*(1+D6)');
            expect(sheet.nameBoxText()).toBe('E5:E6');
            sheet.undo();
            expect(sheet.getCell('E5')).toBeNull();
            expect(sheet.getCell('E6')).toBeNull();
        });

        it('moves the cells on a cut and paste, keeping the references to them', async () => {
            sheet.select('B1');
            await render();
            const { data } = clipboardEvent('cut');
            sheet.select('F1');
            await render();
            clipboardEvent('paste', data);
            await render();
            expect(sheet.getCell('B1')).toBeNull();
            expect(sheet.getCell('F1')).toBe(12400);
            expect(sheet.getCell('D1')).toBe('=F1*(1+C1)');
            expect(sheet.getCell('B4')).toBe('=SUM(B1:B3)');
        });

        it('refuses a cut and paste that would change a read-only cell or leave the sheet', async () => {
            host.columns.set([{ header: 'Channel', readonly: true }, { header: 'Q1' }]);
            await render();
            // the target is read-only
            sheet.select('B1');
            await render();
            let { data } = clipboardEvent('cut');
            sheet.select('A1');
            await render();
            clipboardEvent('paste', data);
            await render();
            expect(sheet.getCell('A1')).toBe('Search');
            expect(sheet.getCell('B1')).toBe(12400);
            // the source is read-only
            sheet.select('A2');
            await render();
            ({ data } = clipboardEvent('cut'));
            sheet.select('F2');
            await render();
            clipboardEvent('paste', data);
            await render();
            expect(sheet.getCell('A2')).toBe('Social');
            expect(sheet.getCell('F2')).toBeNull();
            // past the last row
            const before = sheet.canUndo();
            sheet.select('B1:B3');
            await render();
            ({ data } = clipboardEvent('cut'));
            sheet.select(`F${sheet.maxRows() - 1}`);
            await render();
            clipboardEvent('paste', data);
            await render();
            expect(sheet.getCell('B1')).toBe(12400);
            expect(sheet.canUndo()).toBe(before);
        });

        it('does nothing for a cut pasted in place, and forgets a cut when the data changes', async () => {
            sheet.select('B1');
            await render();
            let { data } = clipboardEvent('cut');
            clipboardEvent('paste', data);
            await render();
            expect(sheet.getCell('B1')).toBe(12400);
            expect(sheet.canUndo()).toBe(false);
            ({ data } = clipboardEvent('cut'));
            host.data.set([['New', 1]]);
            await render();
            sheet.select('F1');
            await render();
            clipboardEvent('paste', data);
            await render();
            // the new data is not moved: the text of the clip is pasted as a copy
            expect(sheet.getCell('B1')).toBe(1);
            expect(sheet.getCell('A1')).toBe('New');
        });

        it('cuts a paste to the size of the sheet', async () => {
            const rows = sheet.maxRows();
            sheet.select(`A${rows}`);
            await render();
            const data = new DataTransfer();
            data.setData('text/plain', 'a\r\nb\r\nc');
            clipboardEvent('paste', data);
            await render();
            expect(sheet.getCell(rows - 1, 0)).toBe('a');
            expect(sheet.nameBoxText()).toBe(`A${rows}`);
        });

        it('pastes text from other applications, read with the locale', async () => {
            sheet.select('F1');
            await render();
            const data = new DataTransfer();
            data.setData('text/plain', '1,500.5\t10%\r\n=F1*2\tyes\r\n');
            clipboardEvent('paste', data);
            await render();
            expect(sheet.getValue('F1')).toBe(1500.5);
            expect(sheet.getValue('G1')).toBe(0.1);
            expect(sheet.getValue('F2')).toBe(3001);
            expect(sheet.getValue('G2')).toBe('yes');
        });

        it('ignores clipboard events when the grid does not have the focus', () => {
            const outside = document.createElement('input');
            document.body.appendChild(outside);
            outside.focus();
            const { event } = clipboardEvent('copy');
            expect(event.defaultPrevented).toBe(false);
            outside.remove();
        });
    });

    describe('fill handle', () => {
        it('fills by dragging the handle, continuing number series', async () => {
            sheet.setCell('F1', 1);
            sheet.setCell('F2', 2);
            sheet.select('F1:F2');
            await render();
            expect(q('[data-p-fill]')).not.toBeNull();
            sheet.fillPreview.set({ top: 0, left: 5, bottom: 4, right: 5 });
            (sheet as any).finishFill();
            await render();
            expect([sheet.getValue('F3'), sheet.getValue('F4'), sheet.getValue('F5')]).toEqual([3, 4, 5]);
            expect(sheet.nameBoxText()).toBe('F1:F5');
        });
    });

    describe('files', () => {
        it('exports and imports xlsx with formulas, formats and frozen panes', async () => {
            host.formats.set({ A1: { bold: true } });
            host.frozenRows.set(1);
            await render();
            const blob = await createXlsx({ sheets: [sheet.toXlsxSheet()] });
            sheet.clear('A1:D4');
            host.frozenRows.set(0);
            await render();
            await sheet.importXlsx(blob);
            await render();
            expect(sheet.getCell('D1')).toBe('=B1*(1+C1)');
            expect(sheet.getValue('B4')).toBe(22900);
            expect(host.formats()['A1']).toEqual({ bold: true });
            expect(host.formats()['B1']).toMatchObject({ type: 'currency' });
            expect(host.formats()['C1']).toEqual({ type: 'percent' });
            expect(host.frozenRows()).toBe(1);
            sheet.undo();
            expect(sheet.getCell('A1')).toBeNull();
        });

        it('keeps unknown functions with #NAME? and exports their cached result', async () => {
            const blob = await createXlsx({ sheets: [{ rows: [[2, { value: 42, formula: 'CUSTOMFN(A1)' }]] }] });
            await sheet.importXlsx(blob);
            expect(sheet.getValue('B1')).toEqual(SpreadsheetError.NAME);
            const exported = sheet.toXlsxSheet();
            expect(exported.rows[0][1]).toMatchObject({ value: 42, formula: 'CUSTOMFN(A1)' });
        });

        it('imports texts that start with =, error values and formulas it can not read, and exports them back', async () => {
            const blob = await createXlsx({
                sheets: [
                    {
                        rows: [
                            ['=not a formula', { value: null, error: '#N/A' }, { value: null, formula: 'B1+1' }, { value: 7, formula: 'Sheet2!A1' }, { value: 'ab', formula: 'CONCAT("a","b")' }],
                            [
                                { value: 46366, numFmt: '[$-F800]dddd, mmmm dd, yyyy' },
                                { value: 46366.5, numFmt: '[$-409]m/d/yyyy h:mm' },
                                { value: 0.5, numFmt: '[$-F400]h:mm:ss AM/PM' },
                                { value: 3, numFmt: '[$€-407]#,##0.00' }
                            ]
                        ]
                    }
                ]
            });
            await sheet.importXlsx(blob);
            await render();
            expect(sheet.getValue('A1')).toBe('=not a formula');
            expect(sheet.getValue('B1')).toEqual(SpreadsheetError.NA);
            expect(sheet.getValue('C1')).toEqual(SpreadsheetError.NA);
            expect(sheet.getCell('E1')).toBe('=CONCAT("a","b")');
            expect(sheet.getValue('E1')).toBe('ab');
            expect(host.formats()['A2']).toEqual({ type: 'date' });
            expect(host.formats()['B2']).toEqual({ type: 'datetime' });
            expect(host.formats()['C2']).toEqual({ type: 'datetime' });
            expect(host.formats()['D2']).toEqual({ type: 'currency', currency: 'EUR' });
            const exported = sheet.toXlsxSheet();
            expect(exported.rows[0][0]).toMatchObject({ value: '=not a formula', type: 'string' });
            expect(exported.rows[0][1]).toMatchObject({ value: null, error: '#N/A' });
            expect((exported.rows[0][1] as { formula?: string }).formula).toBeUndefined();
            expect(exported.rows[0][3]).toMatchObject({ value: 7, formula: 'Sheet2!A1' });
            // the cached results come back with an undo and a redo of the import
            sheet.undo();
            sheet.redo();
            expect(sheet.toXlsxSheet().rows[0][3]).toMatchObject({ value: 7, formula: 'Sheet2!A1' });
        });

        it('keeps the column widths through xlsx round trips', async () => {
            for (let i = 0; i < 3; i++) {
                const blob = await createXlsx({ sheets: [sheet.toXlsxSheet()] });
                await sheet.importXlsx(blob);
                await render();
            }
            const workbook = await readXlsx(await createXlsx({ sheets: [sheet.toXlsxSheet()] }));
            expect(workbook.sheets[0].columnWidths[0]).toBe(23.29);
            expect(sheet.toXlsxSheet().columns![0].width).toBe(23.29);
        });

        it('writes and reads CSV with the locale separator', async () => {
            const csv = sheet.toCsv();
            expect(csv.split('\r\n')[0]).toBe('Search,"$12,400.00",25%,"$15,500.00"');
            await sheet.importCsv('a;b\r\n"1,500.5";=A2*2', ';');
            expect(sheet.getCell('A1')).toBe('a');
            expect(sheet.getValue('A2')).toBe(1500.5);
            expect(sheet.getValue('B2')).toBe(3001);
        });
    });

    describe('values and events', () => {
        it('emits a new immutable matrix and the selection', async () => {
            const before = host.data();
            sheet.setCell('A6', 'new');
            await render();
            expect(host.data()).not.toBe(before);
            expect(host.data()[0]).toBe(sheet.getCell('A1') === 'Search' ? host.data()[0] : null);
            expect(before[5]).toBeUndefined();
            sheet.select('B2:C3');
            expect(host.selections.at(-1)).toMatchObject({ ref: 'B2:C3', range: { top: 1, left: 1, bottom: 2, right: 2 } });
        });

        it('reloads when the data input changes and clears the history', async () => {
            sheet.setCell('A1', 'changed');
            host.data.set([[1, 2, '=A1+B1']]);
            await render();
            expect(sheet.getValue('C1')).toBe(3);
            expect(sheet.canUndo()).toBe(false);
        });
    });

    describe('i18n', () => {
        it('uses the labels input', async () => {
            host.labels.set({ ready: 'Prêt', freeze: 'Figer' });
            await render();
            expect(q('.p-spreadsheet-status-bar')!.textContent).toContain('Prêt');
            expect(q('[role="toolbar"]')!.textContent).toContain('Figer');
        });

        it('formats numbers and formulas with the locale', async () => {
            host.locale.set('fr-FR');
            await render();
            expect(cell('C1')!.textContent).toMatch(/25\s?%/);
            sheet.select('D1');
            await render();
            expect(q<HTMLInputElement>('.p-spreadsheet-formula-input')!.value).toBe('=B1*(1+C1)');
            sheet.setCell('E1', '=ROUND(1.25,1)');
            sheet.select('E1');
            await render();
            expect(q<HTMLInputElement>('.p-spreadsheet-formula-input')!.value).toBe('=ROUND(1,25;1)');
            await key('F2');
            await type('=ROUND(2,25;1)');
            await key('Enter', {}, editor()!);
            expect(sheet.getCell('E1')).toBe('=ROUND(2.25,1)');
        });

        it('has a default text for every key of the labels', () => {
            const keys = Object.keys(SPREADSHEET_DEFAULT_LABELS);
            expect(keys.length).toBeGreaterThan(70);
            for (const key of keys) expect((SPREADSHEET_DEFAULT_LABELS as any)[key], key).toBeTruthy();
        });
    });

    describe('pass through and unstyled', () => {
        it('applies the pass through options', async () => {
            host.pt.set({ root: { class: 'my-root' }, cell: { class: 'my-cell' }, toolbar: { 'data-x': 'tb' } as any, statusBar: { class: 'my-status' } });
            await render();
            expect(el.classList).toContain('my-root');
            expect(cell('A1')!.classList).toContain('my-cell');
            expect(q('[role="toolbar"]')!.getAttribute('data-x')).toBe('tb');
            expect(q('.my-status')).not.toBeNull();
        });

        it('drops its classes when unstyled', async () => {
            host.unstyled.set(true);
            await render();
            expect(el.classList).not.toContain('p-spreadsheet');
            expect(cell('A1')!.className).toBe('');
            expect(q('[role="grid"]')!.className).toBe('');
        });
    });

    describe('disabled', () => {
        it('takes the grid out of the tab order and ignores the keyboard', async () => {
            host.disabled.set(true);
            await render();
            expect(grid().getAttribute('tabindex')).toBe('-1');
            expect(grid().getAttribute('aria-disabled')).toBe('true');
            await key('ArrowDown');
            expect(activeRef()).toBe('A1');
        });
    });
});

@Component({
    standalone: true,
    imports: [Spreadsheet, FormsModule, ReactiveFormsModule, FormField],
    template: `
        <p-spreadsheet class="ng-model" [(ngModel)]="model" [rowCount]="5" [colCount]="3" />
        <p-spreadsheet class="reactive" [formControl]="control" [rowCount]="5" [colCount]="3" />
        <p-spreadsheet class="signal" [formField]="f.sheet" [rowCount]="5" [colCount]="3" />
    `
})
class FormsHost {
    model: SpreadsheetData = [[1, 2, '=A1+B1']];
    control = new FormControl<SpreadsheetData>([[5]]);
    value = signal({ sheet: [[7, '=A1*2']] as SpreadsheetData });
    f = form(this.value);
}

describe('Spreadsheet forms', () => {
    it('works with ngModel, reactive forms and Signal Forms', async () => {
        TestBed.configureTestingModule({ imports: [FormsHost], providers: [provideZonelessChangeDetection()] });
        const fixture = TestBed.createComponent(FormsHost);
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        fixture.detectChanges();
        const find = (selector: string) => fixture.debugElement.query((debug) => debug.nativeElement?.matches?.(selector) && debug.componentInstance instanceof Spreadsheet).componentInstance as Spreadsheet;
        const [ngModel, reactive, signalForm] = [find('.ng-model'), find('.reactive'), find('.signal')];
        expect(ngModel.getValue('C1')).toBe(3);
        expect(reactive.getValue('A1')).toBe(5);
        expect(signalForm.getValue('B1')).toBe(14);

        ngModel.setCell('A1', 10);
        reactive.setCell('B1', 6);
        signalForm.setCell('A1', 8);
        await fixture.whenStable();
        expect(fixture.componentInstance.model[0][0]).toBe(10);
        expect(fixture.componentInstance.control.value![0][1]).toBe(6);
        expect(fixture.componentInstance.value().sheet[0][0]).toBe(8);

        fixture.componentInstance.control.setValue([[1, '=A1+1']]);
        expect(reactive.getValue('B1')).toBe(2);
        fixture.componentInstance.control.disable();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.reactive [role="grid"]').getAttribute('aria-disabled')).toBe('true');
        fixture.destroy();
    });
});

@Component({
    standalone: true,
    imports: [Spreadsheet],
    template: `<p-spreadsheet [data]="data" [functions]="functions" [rowCount]="3" [colCount]="3" />`
})
class FunctionsHost {
    data: SpreadsheetData = [[100, '=TAX(A1)', '=DOUBLE(A1)']];
    functions = { DOUBLE: { evaluate: (value: number) => value * 2, params: ['value'], description: 'Twice a value' } };
}

describe('Spreadsheet custom functions', () => {
    it('merges provided and input functions, and suggests them', async () => {
        TestBed.configureTestingModule({
            imports: [FunctionsHost],
            providers: [provideZonelessChangeDetection(), provideSpreadsheetFunctions({ TAX: { evaluate: (amount: number) => amount * 0.2, params: ['amount'] } })]
        });
        const fixture = TestBed.createComponent(FunctionsHost);
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        const sheet = fixture.debugElement.query((debug) => debug.componentInstance instanceof Spreadsheet).componentInstance as Spreadsheet;
        expect(sheet.getValue('B1')).toBe(20);
        expect(sheet.getValue('C1')).toBe(200);
        fixture.destroy();
    });
});

describe('Spreadsheet text formats', () => {
    it('round-trips CSV with quotes, separators and line breaks', () => {
        const rows = [
            ['a', 'b,c', 'say "hi"'],
            ['line\nbreak', ' padded ', '']
        ];
        const csv = toCsv(rows);
        expect(csv).toBe('a,"b,c","say ""hi"""\r\n"line\nbreak"," padded ",');
        expect(parseCsv(csv)).toEqual(rows);
        expect(parseCsv('x;y\n1;2')).toEqual([
            ['x', 'y'],
            ['1', '2']
        ]);
        expect(parseCsv('﻿a\tb')).toEqual([['a', 'b']]);
    });

    it('round-trips TSV and HTML tables, spreading merged cells', () => {
        const rows = [
            ['1', 'two\tthree'],
            ['4', '']
        ];
        expect(parseTsv(toTsv(rows) + '\r\n')).toEqual(rows);
        const html = toHtmlTable(rows, 'id1');
        expect(parseHtmlTable(html)).toEqual({ rows, id: 'id1' });
        expect(parseHtmlTable('<table><tr><td colspan="2">a</td></tr><tr><td>b</td><td>c</td></tr></table>')!.rows).toEqual([
            ['a', ''],
            ['b', 'c']
        ]);
        expect(parseHtmlTable('<p>no table</p>')).toBeNull();
    });

    it('quotes a TSV field only when its quote is closed at the end of the field', () => {
        expect(parseTsv('"abc\tdef\r\nghi\tjkl')).toEqual([
            ['"abc', 'def'],
            ['ghi', 'jkl']
        ]);
        expect(parseTsv('"a""b"\t"x\ny"\t"c"d')).toEqual([['a"b', 'x\ny', '"c"d']]);
        expect(parseTsv('a\t\tb')).toEqual([['a', '', 'b']]);
    });

    it('caps the spans of merged cells and the size of an HTML table', () => {
        expect(parseHtmlTable('<table><tr><td rowspan="100000">a</td></tr></table>')!.rows.length).toBe(65534);
        expect(parseHtmlTable('<table><tr><td colspan="100000">a</td></tr></table>')!.rows[0].length).toBe(1000);
        expect(parseHtmlTable('<table><tr><td colspan="9">a</td><td>b</td></tr><tr><td>c</td></tr><tr><td>d</td></tr></table>', { rows: 2, cols: 3 })!.rows).toEqual([['a', '', ''], ['c']]);
    });
});

@Component({
    standalone: true,
    imports: [Spreadsheet],
    template: `<p-spreadsheet [data]="data" [rowCount]="4" [colCount]="3" /><p-spreadsheet class="disabled-sheet" disabled [rowCount]="2" [colCount]="2" />`
})
class ContrastHost {
    data: SpreadsheetData = [
        ['x', '=1/0'],
        [1, 2]
    ];
}

@Component({
    standalone: true,
    imports: [Spreadsheet],
    template: `<div dir="rtl"><p-spreadsheet [rowCount]="200" [colCount]="6" scrollHeight="12rem" [showToolbar]="false" /></div>`
})
class RtlHost {}

describe('Spreadsheet pointer', () => {
    it('finds the cell under the pointer from right to left, with the scrollbar on the left', async () => {
        TestBed.configureTestingModule({ imports: [RtlHost], providers: [provideZonelessChangeDetection(), provideExhaustive({ theme: { preset: Aura } })] });
        const fixture = TestBed.createComponent(RtlHost);
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        fixture.detectChanges();
        const sheet = fixture.debugElement.query((debug) => debug.componentInstance instanceof Spreadsheet).componentInstance as Spreadsheet;
        const grid = fixture.nativeElement.querySelector('[role="grid"]') as HTMLElement;
        // the browser of the tests hides its scrollbars: a classic scrollbar of 16 pixels, on the left as right to left puts it, is simulated
        const width = grid.clientWidth;
        Object.defineProperty(grid, 'clientLeft', { configurable: true, get: () => 16 });
        Object.defineProperty(grid, 'clientWidth', { configurable: true, get: () => width - 16 });
        for (const [row, col, ref] of [
            [2, 2, 'C3'],
            [0, 0, 'A1'],
            [4, 5, 'F5']
        ] as const) {
            const target = fixture.nativeElement.querySelector(`#${sheet.uid}_r${row}c${col}`) as HTMLElement;
            const box = target.getBoundingClientRect();
            grid.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, clientX: box.right - 6, clientY: box.top + box.height / 2 }));
            document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
            fixture.detectChanges();
            await flush();
            expect(sheet.nameBoxText()).toBe(ref);
        }
        fixture.destroy();
    });
});

describe('Spreadsheet contrast', () => {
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

    afterEach(() => document.documentElement.classList.remove('ss-dark'));

    for (const [name, preset] of Object.entries(presets)) {
        for (const mode of ['light', 'dark']) {
            it(`keeps the texts at 4.5:1 in ${name} ${mode}`, async () => {
                TestBed.resetTestingModule();
                TestBed.configureTestingModule({
                    imports: [ContrastHost],
                    providers: [provideZonelessChangeDetection(), provideExhaustive({ theme: { preset, options: { darkModeSelector: '.ss-dark' } } })]
                });
                document.documentElement.classList.toggle('ss-dark', mode === 'dark');
                const fixture = TestBed.createComponent(ContrastHost);
                fixture.detectChanges();
                await fixture.whenStable();
                await flush();
                fixture.detectChanges();
                const root = fixture.nativeElement.querySelector('.p-spreadsheet') as HTMLElement;
                const sheet = fixture.debugElement.query((debug) => debug.componentInstance instanceof Spreadsheet).componentInstance as Spreadsheet;
                sheet.select('A1:B2');
                fixture.detectChanges();
                const page = mode === 'dark' ? '#000000' : '#ffffff';
                const check = (element: Element | null, label: string) => {
                    expect(element, label).not.toBeNull();
                    const backgrounds: string[] = [];
                    for (let node: Element | null = element; node && node !== document.documentElement; node = node.parentElement) backgrounds.unshift(getComputedStyle(node).backgroundColor);
                    const background = composite(page, ...backgrounds);
                    const text = composite(page, ...backgrounds, getComputedStyle(element!).color);
                    expect(contrast(text, background), `${label} ${getComputedStyle(element!).color} on ${backgrounds.join(' / ')}`).toBeGreaterThanOrEqual(4.5);
                };
                check(root.querySelector('.p-spreadsheet-cell-error'), 'error cell');
                check(root.querySelector('.p-spreadsheet-column-header.p-spreadsheet-header-selected'), 'selected header');
                check(root.querySelector('.p-spreadsheet-column-header:not(.p-spreadsheet-header-selected)'), 'header');
                check(root.querySelector('.p-spreadsheet-cell-selected:not(.p-spreadsheet-cell-error)'), 'selected cell');
                check(root.querySelector('.p-spreadsheet-status-bar'), 'status bar');
                check(root.querySelector('.p-spreadsheet-formula-label'), 'fx label');
                // a disabled sheet dims its controls, but its labels and status bar stay readable
                const disabled = fixture.nativeElement.querySelector('.disabled-sheet.p-spreadsheet, .disabled-sheet .p-spreadsheet') as HTMLElement;
                const opacity = (element: Element) => {
                    let value = 1;
                    for (let node: Element | null = element; node && node !== document.body; node = node.parentElement) value *= Number(getComputedStyle(node).opacity);
                    return value;
                };
                expect(opacity(disabled.querySelector('.p-spreadsheet-grid')!)).toBeLessThan(1);
                expect(opacity(disabled.querySelector('.p-spreadsheet-formula-label')!)).toBe(1);
                expect(opacity(disabled.querySelector('.p-spreadsheet-status-bar')!)).toBe(1);
                check(disabled.querySelector('.p-spreadsheet-status-bar'), 'disabled status bar');
                fixture.destroy();
            });
        }
    }
});
