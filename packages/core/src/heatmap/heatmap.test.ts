import { Component, PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import type { HeatmapCellClickEvent, HeatmapScale } from '@exhaustive-ui/core/types/heatmap';
import { Heatmap, normalizeHeatmapData } from './heatmap';
import { createHeatmapScale, heatmapGridMove, heatmapLegend, heatmapLevel, heatmapLevelColor, heatmapLuminance, heatmapSteps, heatmapTextColor, heatmapTone } from './heatmapscale';

@Component({
    standalone: true,
    imports: [Heatmap],
    template: `
        <p-heatmap [data]="data" [xLabels]="['A', 'B']" [yLabels]="['One']">
            <ng-template #tooltip let-cell>
                <b class="custom-tooltip">{{ cell.yLabel }}/{{ cell.xLabel }}={{ cell.formattedValue }}</b>
            </ng-template>
        </p-heatmap>
    `
})
class TooltipTemplateHost {
    data = [[1, 2]];
}

const DAYS = ['Mon', 'Tue', 'Wed'];
const HOURS = ['9h', '10h', '11h', '12h'];
const MATRIX = [
    [0, 10, 20, 30],
    [40, null, 60, 70],
    [80, 90, 100, 50]
];

describe('Heatmap', () => {
    let fixture: ComponentFixture<Heatmap>;
    let component: Heatmap;
    let host: HTMLElement;

    const grid = () => host.querySelector('svg[role="grid"]') as SVGSVGElement;
    const cells = () => Array.from(host.querySelectorAll<SVGGElement>('[role="gridcell"]'));
    const cell = (row: number, col: number) => host.querySelector<SVGGElement>(`[data-p-cell="${row}-${col}"]`)!;
    const set = async (inputs: Record<string, unknown>) => {
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        await fixture.whenStable();
    };
    const key = async (name: string, init: KeyboardEventInit = {}) => {
        const target = (document.activeElement as Element) ?? grid();
        const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init });

        target.dispatchEvent(event);
        await fixture.whenStable();

        return event;
    };
    const resize = async (width: number) => {
        host.style.width = `${width}px`;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        await fixture.whenStable();
    };
    const focusCell = async (row: number, col: number) => {
        cell(row, col).focus();
        await fixture.whenStable();
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Heatmap, TooltipTemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(Heatmap);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        host.style.display = 'block';
        host.style.width = '600px';
        document.body.appendChild(host);
        fixture.componentRef.setInput('data', MATRIX);
        fixture.componentRef.setInput('xLabels', HOURS);
        fixture.componentRef.setInput('yLabels', DAYS);
        await fixture.whenStable();
    });

    afterEach(() => {
        host.remove();
    });

    describe('Scale', () => {
        it('takes the extent of the values, min and max, and zero when asked', () => {
            expect(createHeatmapScale([3, 9, 5])).toMatchObject({ type: 'sequential', steps: 5, min: 3, max: 9 });
            expect(createHeatmapScale([3, 9], { min: 0, max: 20, steps: 4 })).toMatchObject({ min: 0, max: 20, steps: 4 });
            expect(createHeatmapScale([3, 9], { includeZero: true })).toMatchObject({ min: 0, max: 9 });
            expect(createHeatmapScale([])).toMatchObject({ min: 0, max: 0 });
        });

        it('makes a diverging scale symmetric around its center', () => {
            expect(createHeatmapScale([-0.4, 0.9], { type: 'diverging' })).toMatchObject({ type: 'diverging', steps: 7, min: -0.9, max: 0.9, center: 0 });
            expect(createHeatmapScale([2, 8], { type: 'diverging', center: 5 })).toMatchObject({ min: 2, max: 8, center: 5 });
        });

        it('counts the levels from the colors, the steps or the default', () => {
            expect(heatmapSteps('sequential', undefined, null)).toBe(5);
            expect(heatmapSteps('diverging', undefined, null)).toBe(7);
            expect(heatmapSteps('sequential', 3, null)).toBe(3);
            expect(heatmapSteps('sequential', 3, ['red', 'blue'])).toBe(2);
            expect(heatmapSteps('sequential', 0, null)).toBe(5);
        });

        it('cuts a sequential scale into equal levels', () => {
            const scale = createHeatmapScale([0, 100]);

            expect([0, 19.9, 20, 50, 99, 100, 150, -5].map((value) => heatmapLevel(value, scale))).toEqual([0, 0, 1, 2, 4, 4, 4, 0]);
            expect(heatmapLevel(null, scale)).toBe(-1);
            expect(heatmapLevel(Number.NaN, scale)).toBe(-1);
        });

        it('puts flat data on the lowest level', () => {
            const scale = createHeatmapScale([4, 4]);

            expect(heatmapLevel(4, scale)).toBe(0);
        });

        it('puts the center in the middle level of a diverging scale', () => {
            const scale = createHeatmapScale([-1, 1], { type: 'diverging' });

            expect([-1, -0.5, 0, 0.5, 1].map((value) => heatmapLevel(value, scale))).toEqual([0, 2, 3, 5, 6]);

            const skewed: HeatmapScale = { type: 'diverging', steps: 5, min: 0, max: 100, center: 80 };

            expect([0, 40, 80, 90, 100].map((value) => heatmapLevel(value, skewed))).toEqual([0, 1, 2, 3, 4]);
        });

        it('gives each level a position, a side, an intensity and a tone', () => {
            const sequential = createHeatmapScale([0, 100]);

            expect(heatmapLevelColor(0, sequential)).toMatchObject({ position: 0, side: null, intensity: 0, tone: 'low' });
            expect(heatmapLevelColor(2, sequential)).toMatchObject({ position: 0.5, tone: 'medium' });
            expect(heatmapLevelColor(4, sequential)).toMatchObject({ position: 1, intensity: 1, tone: 'high' });
            expect(heatmapLevelColor(-1, sequential)).toMatchObject({ level: -1, tone: 'low' });

            const diverging = createHeatmapScale([-1, 1], { type: 'diverging' });

            expect(heatmapLevelColor(0, diverging)).toMatchObject({ side: 'negative', intensity: 1, tone: 'high' });
            expect(heatmapLevelColor(3, diverging)).toMatchObject({ side: 'middle', intensity: 0 });
            expect(heatmapLevelColor(5, diverging)).toMatchObject({ side: 'positive', intensity: 0.667, tone: 'medium' });
            expect(heatmapLevelColor(1, sequential, ['#111', '#222'])).toMatchObject({ color: '#222' });
            expect([0.2, 0.45, 0.75].map(heatmapTone)).toEqual(['low', 'medium', 'high']);
        });

        it('picks black or white text for custom colors', () => {
            expect(heatmapLuminance('#fff')).toBeCloseTo(1);
            expect(heatmapLuminance('#000000')).toBe(0);
            expect(heatmapLuminance('rgb(255, 0, 0)')).toBeCloseTo(0.2126);
            expect(heatmapLuminance('var(--x)')).toBeNull();
            expect(heatmapTextColor('#fef3c7')).toBe('#000000');
            expect(heatmapTextColor('#b45309')).toBe('#ffffff');
            expect(heatmapTextColor('rgba(30, 41, 59, 0.9)')).toBe('#ffffff');
            expect(heatmapTextColor('teal')).toBeUndefined();
        });

        it('builds a legend whose ranges follow each other', () => {
            const legend = heatmapLegend(createHeatmapScale([0, 100]));

            expect(legend.map((item) => [item.from, item.to])).toEqual([
                [0, 20],
                [20, 40],
                [40, 60],
                [60, 80],
                [80, 100]
            ]);

            const diverging = heatmapLegend(createHeatmapScale([-1, 1], { type: 'diverging', steps: 5 }));

            expect(diverging[0].from).toBe(-1);
            expect(diverging[2].from).toBeLessThan(0);
            expect(diverging[2].to).toBeGreaterThan(0);
            expect(diverging[4].to).toBe(1);
        });
    });

    describe('Grid navigation', () => {
        const all = () => true;

        it('moves with the arrows and stops at the edges', () => {
            expect(heatmapGridMove({ key: 'ArrowRight', ctrlKey: false, metaKey: false }, { row: 0, col: 0 }, 2, 3, all)).toEqual({ row: 0, col: 1 });
            expect(heatmapGridMove({ key: 'ArrowLeft', ctrlKey: false, metaKey: false }, { row: 0, col: 0 }, 2, 3, all)).toEqual({ row: 0, col: 0 });
            expect(heatmapGridMove({ key: 'ArrowDown', ctrlKey: false, metaKey: false }, { row: 1, col: 2 }, 2, 3, all)).toEqual({ row: 1, col: 2 });
            expect(heatmapGridMove({ key: 'ArrowUp', ctrlKey: false, metaKey: false }, { row: 1, col: 2 }, 2, 3, all)).toEqual({ row: 0, col: 2 });
            expect(heatmapGridMove({ key: 'Tab', ctrlKey: false, metaKey: false }, { row: 1, col: 2 }, 2, 3, all)).toBeNull();
        });

        it('swaps left and right in a right to left page', () => {
            expect(heatmapGridMove({ key: 'ArrowLeft', ctrlKey: false, metaKey: false }, { row: 0, col: 0 }, 2, 3, all, true)).toEqual({ row: 0, col: 1 });
        });

        it('skips the missing cells and goes to the ends', () => {
            const has = (row: number, col: number) => !(row === 0 && col === 0) && !(row === 1 && col === 2);

            expect(heatmapGridMove({ key: 'Home', ctrlKey: false, metaKey: false }, { row: 0, col: 2 }, 2, 3, has)).toEqual({ row: 0, col: 1 });
            expect(heatmapGridMove({ key: 'End', ctrlKey: false, metaKey: false }, { row: 1, col: 0 }, 2, 3, has)).toEqual({ row: 1, col: 1 });
            expect(heatmapGridMove({ key: 'Home', ctrlKey: true, metaKey: false }, { row: 1, col: 1 }, 2, 3, has)).toEqual({ row: 0, col: 1 });
            expect(heatmapGridMove({ key: 'Home', ctrlKey: true, metaKey: false }, { row: 1, col: 1 }, 2, 3, has, false, 'column')).toEqual({ row: 1, col: 0 });
            expect(heatmapGridMove({ key: 'End', ctrlKey: false, metaKey: true }, { row: 0, col: 1 }, 2, 3, has)).toEqual({ row: 1, col: 1 });
            expect(heatmapGridMove({ key: 'ArrowLeft', ctrlKey: false, metaKey: false }, { row: 0, col: 1 }, 2, 3, has)).toEqual({ row: 0, col: 1 });
        });
    });

    describe('Data', () => {
        it('reads a matrix and numbers the missing labels', () => {
            const matrix = normalizeHeatmapData(
                [
                    [1, '2'],
                    [3, null, 5]
                ] as never,
                ['A']
            );

            expect(matrix.xLabels).toEqual(['A', '2', '3']);
            expect(matrix.yLabels).toEqual(['1', '2']);
            expect(matrix.values).toEqual([
                [1, 2, null],
                [3, null, 5]
            ]);
        });

        it('reads a list of cells by label or index, adds new categories and sums repeated cells', () => {
            const matrix = normalizeHeatmapData(
                [
                    { x: 'B', y: 'Y', value: 2 },
                    { x: 0, y: 'Y', value: 1 },
                    { x: 'C', y: 'Z', value: 4 },
                    { x: 'B', y: 'Y', value: 3 },
                    { x: 'A', y: 'Z', value: null }
                ],
                ['A', 'B'],
                ['Y']
            );

            expect(matrix.xLabels).toEqual(['A', 'B', 'C']);
            expect(matrix.yLabels).toEqual(['Y', 'Z']);
            expect(matrix.values).toEqual([
                [1, 5, null],
                [null, null, 4]
            ]);
        });

        it('handles empty data', () => {
            expect(normalizeHeatmapData(null)).toEqual({ xLabels: [], yLabels: [], values: [] });
        });
    });

    describe('Rendering', () => {
        it('renders an SVG grid with headers and cells', () => {
            expect(host.classList).toContain('p-heatmap');
            expect(grid().getAttribute('aria-rowcount')).toBe('4');
            expect(grid().getAttribute('aria-colcount')).toBe('5');
            expect(host.querySelectorAll('[role="row"]').length).toBe(4);
            expect(Array.from(host.querySelectorAll('[role="columnheader"]')).map((element) => element.textContent?.trim())).toEqual(HOURS);
            expect(Array.from(host.querySelectorAll('[role="rowheader"]')).map((element) => element.textContent?.trim())).toEqual(DAYS);
            expect(cells().length).toBe(12);
            expect(cell(0, 1).getAttribute('aria-colindex')).toBe('3');
        });

        it('names each cell with its labels and its value', () => {
            expect(cell(0, 1).getAttribute('aria-label')).toBe('Mon, 10h: 10');
            expect(cell(1, 1).getAttribute('aria-label')).toBe('Tue, 10h: no data');
        });

        it('styles the empty cells', () => {
            expect(cell(1, 1).classList).toContain('p-heatmap-cell-empty');
            expect(cell(1, 1).hasAttribute('data-p-empty')).toBe(true);
            expect(cell(0, 1).classList).not.toContain('p-heatmap-cell-empty');
        });

        it('passes the intensity of the level to the styles', () => {
            expect(cell(0, 0).style.getPropertyValue('--p-heatmap-intensity')).toBe('0');
            expect(cell(2, 2).style.getPropertyValue('--p-heatmap-intensity')).toBe('1');
            expect(cell(1, 1).style.getPropertyValue('--p-heatmap-intensity')).toBe('0');
        });

        it('shows the values with a tone per level', async () => {
            expect(host.querySelector('.p-heatmap-cell-label')).toBeNull();
            await set({ showValues: true });
            expect(host.querySelectorAll('.p-heatmap-cell-label').length).toBe(11);
            expect(cell(0, 0).getAttribute('data-p-tone')).toBe('low');
            expect(cell(2, 2).getAttribute('data-p-tone')).toBe('high');
            expect(cell(2, 2).querySelector('text')!.getAttribute('aria-hidden')).toBe('true');
        });

        it('formats the values', async () => {
            await set({ showValues: true, valueFormatter: (value: number) => `${value}%` });
            expect(cell(0, 1).querySelector('text')!.textContent?.trim()).toBe('10%');
            expect(cell(0, 1).getAttribute('aria-label')).toBe('Mon, 10h: 10%');
        });

        it('formats the values with the locale', async () => {
            await set({ data: [[1234.5]], xLabels: ['A'], yLabels: ['B'], locale: 'fr-FR' });
            expect(cell(0, 0).getAttribute('aria-label')).toMatch(/^B, A: 1\s234,5$/);
        });

        it('renders a legend with the ends of the scale', () => {
            const legend = host.querySelector('.p-heatmap-legend')!;

            expect(legend.getAttribute('aria-hidden')).toBe('true');
            expect(legend.querySelectorAll('.p-heatmap-legend-swatch').length).toBe(5);
            expect(Array.from(legend.querySelectorAll('.p-heatmap-legend-label')).map((element) => element.textContent?.trim())).toEqual(['0', '100']);
        });

        it('hides the legend', async () => {
            await set({ legend: false });
            expect(host.querySelector('.p-heatmap-legend')).toBeNull();
        });

        it('uses custom colors', async () => {
            await set({ colors: ['rgb(1, 2, 3)', 'rgb(4, 5, 6)', 'rgb(7, 8, 9)'] });
            expect(cell(0, 0).querySelector('rect')!.style.fill).toBe('rgb(1, 2, 3)');
            expect(cell(2, 2).querySelector('rect')!.style.fill).toBe('rgb(7, 8, 9)');
            expect(host.querySelectorAll('.p-heatmap-legend-swatch').length).toBe(3);
            expect((host.querySelector('.p-heatmap-legend-swatch') as HTMLElement).style.background).toBe('rgb(1, 2, 3)');
            await set({ showValues: true });
            expect(cell(0, 0).querySelector('text')!.style.fill).toBe('rgb(255, 255, 255)');
        });

        it('draws a diverging scale on both sides of the center', async () => {
            await set({ data: [[-1, 0, 0.5, 1]], xLabels: ['a', 'b', 'c', 'd'], yLabels: ['r'], scale: 'diverging' });
            expect(host.classList).toContain('p-heatmap-diverging');
            expect(host.getAttribute('data-p')).toBe('diverging');
            expect(cells().map((element) => element.getAttribute('data-p-side'))).toEqual(['negative', 'middle', 'positive', 'positive']);
            expect(host.querySelectorAll('.p-heatmap-legend-swatch').length).toBe(7);
            expect(Array.from(host.querySelectorAll('.p-heatmap-legend-label')).map((element) => element.textContent?.trim())).toEqual(['-1', '1']);
        });

        it('fills the width and keeps a minimum cell width', async () => {
            await resize(400);
            expect(Number(grid().getAttribute('width'))).toBeLessThanOrEqual(400);
            await set({ minCellWidth: 200 });
            expect(Number(grid().getAttribute('width'))).toBeGreaterThan(800);
        });

        it('measures its width in the browser', () => {
            expect(component.measuredWidth()).toBe(600);
            expect(Number(grid().getAttribute('width'))).toBe(600);
        });

        it('sizes the rows with cellHeight', async () => {
            await set({ cellHeight: 40 });
            expect(grid().getAttribute('height')).toBe(String(24 + 3 * 40));
            expect(cell(0, 0).querySelector('rect')!.getAttribute('height')).toBe('38');
        });

        it('thins out the x labels that do not fit', async () => {
            const labels = Array.from({ length: 24 }, (_, i) => `${i}:00`);

            await set({ data: [Array.from({ length: 24 }, (_, i) => i)], xLabels: labels, yLabels: ['Mon'] });
            await resize(300);
            const headers = Array.from(host.querySelectorAll('[role="columnheader"]'));

            expect(headers.length).toBe(24);
            expect(headers.some((header) => header.getAttribute('opacity') === '0')).toBe(true);
            expect(headers[0].getAttribute('opacity')).toBeNull();
        });

        it('puts the x axis at the bottom', async () => {
            const top = Number(host.querySelector('[role="columnheader"]')!.getAttribute('y'));

            await set({ xAxisPosition: 'bottom' });
            expect(Number(host.querySelector('[role="columnheader"]')!.getAttribute('y'))).toBeGreaterThan(top);
            expect(cell(0, 0).querySelector('rect')!.getAttribute('y')).toBe('1');
        });

        it('mirrors the columns in a right to left page', async () => {
            const left = Number(cell(0, 0).querySelector('rect')!.getAttribute('x'));

            component.rtl.set(true);
            await fixture.whenStable();
            expect(Number(cell(0, 0).querySelector('rect')!.getAttribute('x'))).toBeGreaterThan(left);
            expect(host.querySelector('[role="rowheader"]')!.getAttribute('text-anchor')).toBe('start');
        });
    });

    describe('Accessibility', () => {
        it('describes the grid with a summary', () => {
            const summary = host.querySelector(`#${grid().getAttribute('aria-describedby')}`)!;

            expect(summary.classList).toContain('p-hidden-accessible');
            expect(summary.textContent).toBe('3 rows by 4 columns, values from 0 to 100, 1 empty cell, 5 color levels, darker for higher values');
        });

        it('describes a diverging scale', async () => {
            await set({ data: [[-1, 1]], xLabels: ['a', 'b'], yLabels: ['r'], scale: 'diverging' });
            expect(host.querySelector('.p-hidden-accessible')!.textContent).toBe('1 row by 2 columns, values from -1 to 1, 7 color levels, two colors below and above 0');
        });

        it('says when there is no data', async () => {
            await set({ data: [] });
            expect(host.querySelector('.p-hidden-accessible')!.textContent).toBe('No data');
            expect(host.querySelector('.p-heatmap-legend')).toBeNull();
        });

        it('translates the texts', async () => {
            await set({ labels: { cell: '{x} {y} = {value}', empty: 'vide' } });
            expect(cell(0, 1).getAttribute('aria-label')).toBe('10h Mon = 10');
            expect(cell(1, 1).getAttribute('aria-label')).toBe('10h Tue = vide');
        });

        it('takes a name from ariaLabel or ariaLabelledBy', async () => {
            expect(grid().hasAttribute('aria-label')).toBe(false);
            await set({ ariaLabel: 'Activity' });
            expect(grid().getAttribute('aria-label')).toBe('Activity');
            await set({ ariaLabel: undefined, ariaLabelledBy: 'title' });
            expect(grid().getAttribute('aria-labelledby')).toBe('title');
        });

        it('has a single cell in the tab order', () => {
            expect(cells().filter((element) => element.getAttribute('tabindex') === '0')).toEqual([cell(0, 0)]);
        });
    });

    describe('Translation', () => {
        const summary = () => host.querySelector('.p-hidden-accessible')!.textContent;

        it('uses the heatmap section of the translation and follows its changes', async () => {
            const config = TestBed.inject(Exhaustive);

            config.setTranslation({ heatmap: { cell: '{x} {y} = {value}', empty: 'vide' } });
            await fixture.whenStable();
            expect(cell(1, 1).getAttribute('aria-label')).toBe('10h Tue = vide');

            config.setTranslation({ heatmap: { empty: 'leer' } });
            await fixture.whenStable();
            expect(cell(1, 1).getAttribute('aria-label')).toBe('10h Tue = leer');
        });

        it('prefers the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ heatmap: { cell: '{x} {y} = {value}', empty: 'vide' } });
            await set({ labels: { empty: 'nothing' } });
            expect(cell(1, 1).getAttribute('aria-label')).toBe('10h Tue = nothing');
        });

        it('chooses the plural forms of the summary for the count and the locale', async () => {
            await set({
                data: [
                    [1, null],
                    [2, null]
                ],
                xLabels: ['a', 'b'],
                yLabels: ['r', 's'],
                steps: 2
            });
            expect(summary()).toBe('2 rows by 2 columns, values from 1 to 2, 2 empty cells, 2 color levels, darker for higher values');

            await set({ data: [[1, null]], xLabels: ['a', 'b'], yLabels: ['r'], steps: 1 });
            expect(summary()).toBe('1 row by 2 columns, values from 1 to 1, 1 empty cell, 1 color level, darker for higher values');

            await set({
                locale: 'pl',
                labels: {
                    summary: '{rows, plural, one {# wiersz} few {# wiersze} many {# wierszy} other {# wiersza}}',
                    emptyCount: '{count, plural, one {# pusta} few {# puste} many {# pustych} other {# pustej}}',
                    sequential: '{steps, plural, one {# poziom} few {# poziomy} many {# poziomów} other {# poziomu}}'
                }
            });
            expect(summary()).toBe('1 wiersz, 1 pusta, 1 poziom');

            await set({
                data: [
                    [1, null, null],
                    [1, null, null],
                    [1, null, null]
                ],
                xLabels: ['a', 'b', 'c'],
                yLabels: ['r', 's', 't'],
                steps: 5
            });
            expect(summary()).toBe('3 wiersze, 6 pustych, 5 poziomów');
        });

        it('translates every text of the summary', async () => {
            const config = TestBed.inject(Exhaustive);

            config.setTranslation({ heatmap: { summary: 'S {rows} {columns} {min} {max}', emptyCount: 'E {count}', sequential: 'Q {steps}', diverging: 'D {steps} {center}', noData: 'Rien' } });
            await fixture.whenStable();
            expect(summary()).toBe('S 3 4 0 100, E 1, Q 5');

            await set({ scale: 'diverging' });
            expect(summary()).toMatch(/, D 7 \d+$/);

            await set({ data: [] });
            expect(summary()).toBe('Rien');
        });
    });

    describe('Keyboard', () => {
        it('moves the focus with the arrow keys', async () => {
            await focusCell(0, 0);
            let event = await key('ArrowRight');

            expect(event.defaultPrevented).toBe(true);
            expect(document.activeElement).toBe(cell(0, 1));
            expect(cell(0, 1).getAttribute('tabindex')).toBe('0');
            expect(cell(0, 0).getAttribute('tabindex')).toBe('-1');
            await key('ArrowDown');
            expect(document.activeElement).toBe(cell(1, 1));
            await key('ArrowLeft');
            await key('ArrowUp');
            expect(document.activeElement).toBe(cell(0, 0));
            event = await key('ArrowUp');
            expect(document.activeElement).toBe(cell(0, 0));
        });

        it('goes to the ends of the row and of the grid', async () => {
            await focusCell(1, 1);
            await key('End');
            expect(document.activeElement).toBe(cell(1, 3));
            await key('Home');
            expect(document.activeElement).toBe(cell(1, 0));
            await key('End', { ctrlKey: true });
            expect(document.activeElement).toBe(cell(2, 3));
            await key('Home', { ctrlKey: true });
            expect(document.activeElement).toBe(cell(0, 0));
        });

        it('swaps the arrows in a right to left page', async () => {
            component.rtl.set(true);
            await fixture.whenStable();
            await focusCell(0, 1);
            await key('ArrowLeft');
            expect(document.activeElement).toBe(cell(0, 2));
        });

        it('emits cellClick with Enter, Space and a click', async () => {
            const events: HeatmapCellClickEvent[] = [];

            component.cellClick.subscribe((event) => events.push(event));
            await focusCell(0, 2);
            await key('Enter');
            await key(' ');
            cell(2, 3).dispatchEvent(new MouseEvent('click', { bubbles: true }));
            await fixture.whenStable();
            expect(events.map((event) => event.cell)).toEqual([
                { x: 2, y: 0, xLabel: '11h', yLabel: 'Mon', value: 20, formattedValue: '20', level: 1 },
                { x: 2, y: 0, xLabel: '11h', yLabel: 'Mon', value: 20, formattedValue: '20', level: 1 },
                { x: 3, y: 2, xLabel: '12h', yLabel: 'Wed', value: 50, formattedValue: '50', level: 2 }
            ]);
            expect(cell(2, 3).getAttribute('tabindex')).toBe('0');
        });

        it('ignores keys outside the cells', async () => {
            const event = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });

            grid().dispatchEvent(event);
            expect(event.defaultPrevented).toBe(false);
        });

        it('keeps the focusable cell inside smaller data', async () => {
            await focusCell(2, 3);
            await set({ data: [[1]], xLabels: ['a'], yLabels: ['b'] });
            expect(cell(0, 0).getAttribute('tabindex')).toBe('0');
        });
    });

    describe('Tooltip', () => {
        const tooltip = () => host.querySelector('.p-heatmap-tooltip') as HTMLElement | null;

        it('shows the focused cell and hides with Escape', async () => {
            expect(tooltip()).toBeNull();
            await focusCell(0, 1);
            expect(tooltip()!.textContent?.trim()).toBe('Mon, 10h: 10');
            expect(tooltip()!.getAttribute('aria-hidden')).toBe('true');
            const event = await key('Escape');

            expect(event.defaultPrevented).toBe(true);
            expect(tooltip()).toBeNull();
            await key('ArrowRight');
            expect(tooltip()!.textContent?.trim()).toBe('Mon, 11h: 20');
        });

        it('shows the hovered cell and places itself above it', async () => {
            cell(2, 1)
                .querySelector('rect')!
                .dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
            await fixture.whenStable();
            expect(tooltip()!.textContent?.trim()).toBe('Wed, 10h: 90');
            const rect = cell(2, 1).getBoundingClientRect();
            const hostRect = host.getBoundingClientRect();

            expect(parseFloat(tooltip()!.style.left)).toBeCloseTo(rect.left - hostRect.left + rect.width / 2, 0);
            expect(parseFloat(tooltip()!.style.top)).toBeCloseTo(rect.top - hostRect.top, 0);
            grid().dispatchEvent(new PointerEvent('pointerleave'));
            await fixture.whenStable();
            expect(tooltip()).toBeNull();
        });

        it('hides when the focus leaves the grid', async () => {
            await focusCell(0, 1);
            (document.activeElement as HTMLElement).blur();
            await fixture.whenStable();
            expect(tooltip()).toBeNull();
        });

        it('can be disabled', async () => {
            await set({ tooltip: false });
            await focusCell(0, 1);
            expect(tooltip()).toBeNull();
        });

        it('uses the tooltip template', async () => {
            const hostFixture = TestBed.createComponent(TooltipTemplateHost);
            const element = hostFixture.nativeElement as HTMLElement;

            document.body.appendChild(element);
            await hostFixture.whenStable();
            (element.querySelector('[data-p-cell="0-1"]') as SVGGElement).focus();
            await hostFixture.whenStable();
            expect(element.querySelector('.custom-tooltip')!.textContent).toBe('One/B=2');
            element.remove();
        });
    });

    describe('Pass through and unstyled', () => {
        it('passes attributes to the parts', async () => {
            await set({ pt: { root: { 'data-test': 'root' }, svg: { 'data-test': 'svg' }, cell: { 'data-test': 'cell' }, cellRect: { 'data-test': 'rect' }, legend: { 'data-test': 'legend' }, xAxisLabel: { 'data-test': 'x' } } });
            expect(host.getAttribute('data-test')).toBe('root');
            expect(grid().getAttribute('data-test')).toBe('svg');
            expect(cell(0, 0).getAttribute('data-test')).toBe('cell');
            expect(cell(0, 0).querySelector('rect')!.getAttribute('data-test')).toBe('rect');
            expect(host.querySelector('.p-heatmap-legend')!.getAttribute('data-test')).toBe('legend');
            expect(host.querySelector('[role="columnheader"]')!.getAttribute('data-test')).toBe('x');
        });

        it('has no classes when unstyled and draws with currentColor', async () => {
            await set({ unstyled: true });
            expect(host.classList).not.toContain('p-heatmap');
            expect(host.querySelector('.p-heatmap-cell')).toBeNull();
            const rect = cell(2, 2).querySelector('rect')!;

            expect(rect.getAttribute('fill')).toBe('currentColor');
            expect(rect.getAttribute('fill-opacity')).toBe('1');
            expect(cell(0, 0).querySelector('rect')!.getAttribute('fill-opacity')).toBe('0.15');
        });
    });
});

describe('Heatmap on the server', () => {
    it('renders the grid and its summary without the browser', async () => {
        await TestBed.configureTestingModule({
            imports: [Heatmap],
            providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'server' }]
        }).compileComponents();
        const fixture = TestBed.createComponent(Heatmap);

        fixture.componentRef.setInput('data', [
            [1, 2],
            [3, 4]
        ]);
        await fixture.whenStable();
        const element = fixture.nativeElement as HTMLElement;

        expect(element.querySelectorAll('[role="gridcell"]').length).toBe(4);
        expect(element.querySelector('svg')!.getAttribute('width')).toBe('640');
        expect(fixture.componentInstance.measuredWidth()).toBeNull();
        expect(element.querySelector('.p-hidden-accessible')!.textContent).toContain('2 rows by 2 columns, values from 1 to 4');
    });
});

describe('Heatmap - locale (i18n)', () => {
    const create = (providers: unknown[] = [], inputs: Record<string, unknown> = {}) => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [Heatmap], providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
        const fixture = TestBed.createComponent(Heatmap);
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        return fixture;
    };

    it('formats the numbers with the locale of provideExhaustive', () => {
        const heatmap = create([provideExhaustive({ locale: 'de' })]).componentInstance;
        expect(heatmap.format()(1234.5)).toBe('1.234,5');
    });
});
