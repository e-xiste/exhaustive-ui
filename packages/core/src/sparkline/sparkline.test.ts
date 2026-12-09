import { Component, PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import type { SparklinePointChangeEvent, SparklineSummary } from '@exhaustive-ui/core/types/sparkline';
import { Sparkline } from './sparkline';
import { areaPath, barPaths, bulletRanges, indexAt, lineCoordinates, linePath, median, normalizeSparklineData, scaleY, segments, sparklineDomain, winLossPaths } from './sparklinegeometry';

@Component({
    standalone: true,
    imports: [Sparkline],
    template: `
        <p-sparkline [data]="data" [tooltip]="true">
            <ng-template #tooltip let-point>
                <b class="custom-tooltip">{{ point.index }}={{ point.formattedValue }}</b>
            </ng-template>
        </p-sparkline>
    `
})
class TooltipTemplateHost {
    data = [1, 2, 3];
}

const SALES = [12, 15, 3, 9, 18, 15];

describe('Sparkline', () => {
    let fixture: ComponentFixture<Sparkline>;
    let component: Sparkline;
    let host: HTMLElement;

    const svg = () => host.querySelector('svg[role="img"]') as SVGSVGElement;
    const part = (selector: string) => host.querySelector(selector) as SVGElement | null;
    const set = async (inputs: Record<string, unknown>) => {
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        await fixture.whenStable();
    };
    const key = async (name: string) => {
        const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true });

        svg().dispatchEvent(event);
        await fixture.whenStable();

        return event;
    };
    const pointer = async (type: string, ratio: number) => {
        const rect = svg().getBoundingClientRect();

        svg().dispatchEvent(new PointerEvent(type, { clientX: rect.left + rect.width * ratio, clientY: rect.top + rect.height / 2, bubbles: true }));
        await fixture.whenStable();
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Sparkline, TooltipTemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(Sparkline);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        document.body.appendChild(host);
        fixture.componentRef.setInput('data', SALES);
        await fixture.whenStable();
    });

    afterEach(() => {
        host.remove();
    });

    describe('Geometry', () => {
        it('normalizes numbers, objects, strings and gaps', () => {
            const series = normalizeSparklineData([1, '2', null, { value: 4, label: 'Apr' }, { value: null }, Number.NaN, undefined] as unknown[]);

            expect(series.values).toEqual([1, 2, null, 4, null, null, null]);
            expect(series.labels).toEqual([undefined, undefined, undefined, 'Apr', undefined, undefined, undefined]);
        });

        it('computes the domain with zero for bars, extra values and flat data', () => {
            expect(sparklineDomain([3, 9], {})).toEqual([3, 9]);
            expect(sparklineDomain([3, 9], { includeZero: true })).toEqual([0, 9]);
            expect(sparklineDomain([3, 9], { extra: [12, null] })).toEqual([3, 12]);
            expect(sparklineDomain([5, 5], {})).toEqual([4.5, 5.5]);
            expect(sparklineDomain([0], {})).toEqual([-1, 1]);
            expect(sparklineDomain([], {})).toEqual([0, 1]);
            expect(sparklineDomain([3, 9], { min: 0, max: 20 })).toEqual([0, 20]);
            expect(sparklineDomain([5], { min: 5 })).toEqual([5, 6]);
            expect(sparklineDomain([5], { max: 5 })).toEqual([4, 5]);
        });

        it('maps values to the view box, top down, and clamps them', () => {
            expect(scaleY(0, 0, 10)).toBe(100);
            expect(scaleY(10, 0, 10)).toBe(0);
            expect(scaleY(2.5, 0, 10)).toBe(75);
            expect(scaleY(20, 0, 10)).toBe(0);
        });

        it('draws a linear line and splits it at the gaps', () => {
            const runs = segments(lineCoordinates([0, 10, null, 5, 5], 0, 10));

            expect(runs.length).toBe(2);
            expect(linePath(runs, false)).toBe('M0 100L25 0M75 50L100 50');
        });

        it('draws a lone point as a dot', () => {
            expect(linePath(segments(lineCoordinates([1, null, 3], 0, 4)), false)).toBe('M0 75h0M100 25h0');
        });

        it('draws a monotone curve that stays within the values', () => {
            const d = linePath(segments(lineCoordinates([0, 10, 10, 0], 0, 10)), true);

            expect(d.startsWith('M0 100C')).toBe(true);
            const numbers = d.match(/-?\d+(\.\d+)?/g)!.map(Number);

            for (let i = 1; i < numbers.length; i += 2) {
                expect(numbers[i]).toBeGreaterThanOrEqual(0);
                expect(numbers[i]).toBeLessThanOrEqual(100);
            }
            // The flat middle segment stays flat.
            expect(d).toContain('C44.444 0 55.556 0 66.667 0');
        });

        it('closes the area on the baseline', () => {
            expect(areaPath(segments(lineCoordinates([0, 10], 0, 10)), false, 100)).toBe('M0 100L0 100L100 0L100 100Z');
        });

        it('splits bars into positive and negative paths from the zero line', () => {
            const { positive, negative } = barPaths([5, -5, null, 0], -5, 5);

            expect(positive.match(/M/g)!.length).toBe(2);
            expect(negative.match(/M/g)!.length).toBe(1);
            expect(positive.startsWith('M2.5 0h20V50')).toBe(true);
        });

        it('draws wins up and losses down, nothing for 0', () => {
            const { positive, negative } = winLossPaths([3, -1, 0, 7]);

            expect(positive.match(/M/g)!.length).toBe(2);
            expect(negative.match(/M/g)!.length).toBe(1);
            expect(negative).toContain('V100');
        });

        it('cuts the bullet ranges at sorted thresholds', () => {
            expect(bulletRanges([100, 50, 75], 0, 100)).toEqual([
                { x: 0, width: 50 },
                { x: 50, width: 25 },
                { x: 75, width: 25 }
            ]);
        });

        it('finds the point or bar under a position', () => {
            expect(indexAt(0, 5, false)).toBe(0);
            expect(indexAt(0.49, 5, false)).toBe(2);
            expect(indexAt(1, 5, false)).toBe(4);
            expect(indexAt(0.99, 4, true)).toBe(3);
            expect(indexAt(0.3, 4, true)).toBe(1);
            expect(indexAt(0.5, 0, true)).toBe(-1);
        });

        it('computes the median', () => {
            expect(median([3, 1, 2])).toBe(2);
            expect(median([4, 1, 2, 3])).toBe(2.5);
            expect(median([])).toBeNull();
        });

        it('draws 1,000 points quickly', () => {
            const values = Array.from({ length: 1000 }, (_, i) => Math.sin(i / 20) * 50 + i / 10);
            const start = performance.now();
            const d = linePath(segments(lineCoordinates(values, -50, 150)), true);

            expect(performance.now() - start).toBeLessThan(50);
            expect(d.match(/C/g)!.length).toBe(999);
        });
    });

    describe('Rendering', () => {
        it('renders an SVG line with the default size', () => {
            expect(host.classList).toContain('p-sparkline');
            expect(host.classList).toContain('p-sparkline-line');
            expect(host.getAttribute('data-p')).toBe('line');
            expect(host.style.width).toBe('6em');
            expect(host.style.height).toBe('1.5em');
            expect(svg().getAttribute('viewBox')).toBe('0 0 100 100');
            expect(svg().getAttribute('preserveAspectRatio')).toBe('none');
            const line = part('path.p-sparkline-line')!;

            expect(line.getAttribute('d')).toMatch(/^M0 /);
            expect(line.getAttribute('vector-effect')).toBe('non-scaling-stroke');
            expect(part('.p-sparkline-area')).toBeNull();
        });

        it('accepts sizes as numbers of pixels or CSS lengths', async () => {
            await set({ width: 120, height: '32' });
            expect(host.style.width).toBe('120px');
            expect(host.style.height).toBe('32px');
            await set({ width: '100%' });
            expect(host.style.width).toBe('100%');
        });

        it('renders an area under the line', async () => {
            await set({ type: 'area' });
            expect(host.classList).toContain('p-sparkline-area');
            const area = part('path.p-sparkline-area')!;

            expect(area.getAttribute('d')).toMatch(/Z$/);
            expect(part('path.p-sparkline-line')).not.toBeNull();
        });

        it('fills the area down to zero when the values cross it', async () => {
            await set({ type: 'area', data: [-10, 10] });
            expect(part('path.p-sparkline-area')!.getAttribute('d')).toBe('M0 50L0 100L100 0L100 50Z');
        });

        it('smooths the line with curve="smooth"', async () => {
            await set({ curve: 'smooth' });
            expect(part('path.p-sparkline-line')!.getAttribute('d')).toContain('C');
        });

        it('renders bars with negative values below a zero line', async () => {
            await set({ type: 'bar', data: [4, -2, 3, -1] });
            expect(part('path.p-sparkline-bars')!.getAttribute('d')!.match(/M/g)!.length).toBe(2);
            expect(part('path.p-sparkline-bars-negative')!.getAttribute('d')!.match(/M/g)!.length).toBe(2);
            const baseline = part('line.p-sparkline-baseline')!;

            expect(Number(baseline.getAttribute('y1'))).toBeCloseTo(66.667, 2);
            expect(part('.p-sparkline-line')).toBeNull();
        });

        it('has no zero line for positive bars', async () => {
            await set({ type: 'bar', data: [4, 2] });
            expect(part('.p-sparkline-baseline')).toBeNull();
            expect(part('.p-sparkline-bars-negative')).toBeNull();
        });

        it('renders a win-loss chart', async () => {
            await set({ type: 'winloss', data: [1, -1, 1, 0, 1] });
            expect(part('path.p-sparkline-bars')!.getAttribute('d')!.match(/M/g)!.length).toBe(3);
            expect(part('path.p-sparkline-bars-negative')!.getAttribute('d')!.match(/M/g)!.length).toBe(1);
            expect(part('line.p-sparkline-baseline')!.getAttribute('y1')).toBe('50');
            expect(svg().getAttribute('aria-label')).toBe('5 results, 3 wins, 1 loss');
        });

        it('renders a bullet chart with ranges, value and target', async () => {
            await set({ type: 'bullet', data: [40, 70], referenceLine: 80, ranges: [50, 75, 100] });
            const ranges = host.querySelectorAll('rect.p-sparkline-range');

            expect(ranges.length).toBe(3);
            expect(ranges[0].getAttribute('width')).toBe('50');
            expect(ranges[2].getAttribute('data-p-range')).toBe('2');
            expect(part('path.p-sparkline-bars')!.getAttribute('d')).toBe('M0 33.333H70V66.667H0Z');
            const target = part('line.p-sparkline-reference-line')!;

            expect(target.getAttribute('x1')).toBe('80');
            expect(target.getAttribute('stroke-dasharray')).toBeNull();
            expect(svg().getAttribute('aria-label')).toBe('value 70, target 80');
        });

        it('scales a bullet chart to the target when it is the largest value', async () => {
            await set({ type: 'bullet', data: [50], referenceLine: 200 });
            expect(part('path.p-sparkline-bars')!.getAttribute('d')).toBe('M0 33.333H25V66.667H0Z');
            expect(part('line.p-sparkline-reference-line')!.getAttribute('x1')).toBe('100');
        });

        it('uses min and max', async () => {
            await set({ data: [5, 5], min: 0, max: 10 });
            expect(part('path.p-sparkline-line')!.getAttribute('d')).toBe('M0 50L100 50');
            await set({ min: '0', max: '20' });
            expect(part('path.p-sparkline-line')!.getAttribute('d')).toBe('M0 75L100 75');
        });

        it('draws a flat series in the middle', async () => {
            await set({ data: [3, 3, 3] });
            expect(part('path.p-sparkline-line')!.getAttribute('d')).toBe('M0 50L50 50L100 50');
        });

        it('renders an empty chart without paths', async () => {
            await set({ data: [] });
            expect(svg()).not.toBeNull();
            expect(part('path')).toBeNull();
            expect(svg().getAttribute('aria-label')).toBe('No data');
            await set({ data: null });
            expect(svg().getAttribute('aria-label')).toBe('No data');
        });

        it('takes objects with labels', async () => {
            await set({
                data: [
                    { value: 1, label: 'Jan' },
                    { value: 3, label: 'Feb' }
                ]
            });
            expect(part('path.p-sparkline-line')!.getAttribute('d')).toBe('M0 100L100 0');
        });

        it('renders 1,000 points in one path', async () => {
            await set({ data: Array.from({ length: 1000 }, (_, i) => i % 50), showMarkers: 'all' });
            expect(host.querySelectorAll('path').length).toBe(2);
            expect(part('path.p-sparkline-line')!.getAttribute('d')!.match(/L/g)!.length).toBe(999);
        });
    });

    describe('Markers and reference line', () => {
        it('marks the last point', async () => {
            await set({ showMarkers: 'last' });
            const marker = part('path.p-sparkline-marker-last')!;

            expect(marker.getAttribute('d')).toBe('M100 20h0');
            expect(marker.getAttribute('stroke-linecap')).toBe('round');
        });

        it('marks the lowest and the highest points', async () => {
            await set({ showMarkers: 'minmax' });
            expect(part('path.p-sparkline-marker-min')!.getAttribute('d')).toBe('M40 100h0');
            expect(part('path.p-sparkline-marker-max')!.getAttribute('d')).toBe('M80 0h0');
        });

        it('marks every point in one path', async () => {
            await set({ showMarkers: 'all' });
            expect(part('path.p-sparkline-marker-all')!.getAttribute('d')!.match(/h0/g)!.length).toBe(SALES.length);
        });

        it('has no markers on bars', async () => {
            await set({ type: 'bar', showMarkers: 'all' });
            expect(part('.p-sparkline-marker')).toBeNull();
        });

        it('draws a reference line at the average, the median, min, max or a value', async () => {
            await set({ data: [0, 10, 20], referenceLine: 'average' });
            expect(part('line.p-sparkline-reference-line')!.getAttribute('y1')).toBe('50');
            expect(part('line.p-sparkline-reference-line')!.getAttribute('stroke-dasharray')).toBe('3 2');
            await set({ data: [0, 2, 20], referenceLine: 'median' });
            expect(part('line.p-sparkline-reference-line')!.getAttribute('y1')).toBe('90');
            await set({ referenceLine: 'max' });
            expect(part('line.p-sparkline-reference-line')!.getAttribute('y1')).toBe('0');
            await set({ referenceLine: 'min' });
            expect(part('line.p-sparkline-reference-line')!.getAttribute('y1')).toBe('100');
            await set({ referenceLine: '5' });
            expect(part('line.p-sparkline-reference-line')!.getAttribute('y1')).toBe('75');
        });

        it('keeps a reference line out of the data range in view', async () => {
            await set({ data: [0, 10], referenceLine: 20 });
            expect(part('line.p-sparkline-reference-line')!.getAttribute('y1')).toBe('0');
            expect(part('path.p-sparkline-line')!.getAttribute('d')).toBe('M0 100L100 50');
        });
    });

    describe('Colors', () => {
        it('applies color and negativeColor inline', async () => {
            await set({ type: 'bar', data: [2, -2], color: 'rgb(1, 2, 3)', negativeColor: 'rgb(4, 5, 6)' });
            expect((part('path.p-sparkline-bars') as SVGElement).style.fill).toBe('rgb(1, 2, 3)');
            expect((part('path.p-sparkline-bars-negative') as SVGElement).style.fill).toBe('rgb(4, 5, 6)');
            await set({ type: 'line' });
            expect((part('path.p-sparkline-line') as SVGElement).style.stroke).toBe('rgb(1, 2, 3)');
        });

        it('applies strokeWidth in pixels', async () => {
            await set({ strokeWidth: 3 });
            expect((part('path.p-sparkline-line') as SVGElement).style.strokeWidth).toBe('3px');
        });
    });

    describe('Accessibility', () => {
        it('summarizes the values as accessible name', () => {
            expect(svg().getAttribute('aria-label')).toBe('6 values from 3 to 18, last 15, up 25% from first');
            expect(svg().getAttribute('tabindex')).toBeNull();
        });

        it('says when the values go down, stay the same or start at 0', async () => {
            await set({ data: [10, 5] });
            expect(svg().getAttribute('aria-label')).toBe('2 values from 5 to 10, last 5, down 50% from first');
            await set({ data: [10, 5, 10] });
            expect(svg().getAttribute('aria-label')).toBe('3 values from 5 to 10, last 10, unchanged from first');
            await set({ data: [0, 5] });
            expect(svg().getAttribute('aria-label')).toBe('2 values from 0 to 5, last 5');
            await set({ data: [7] });
            expect(svg().getAttribute('aria-label')).toBe('1 value, 7');
        });

        it('mentions the reference line', async () => {
            await set({ data: [0, 10], referenceLine: 'average' });
            expect(svg().getAttribute('aria-label')).toContain(', reference 5');
        });

        it('leaves gaps out of the summary', async () => {
            await set({ data: [1, null, 3] });
            expect(svg().getAttribute('aria-label')).toBe('2 values from 1 to 3, last 3, up 200% from first');
        });

        it('prefixes the summary with ariaLabel', async () => {
            await set({ ariaLabel: 'Revenue' });
            expect(svg().getAttribute('aria-label')).toBe('Revenue: 6 values from 3 to 18, last 15, up 25% from first');
        });

        it('replaces the summary with summaryFormatter', async () => {
            let received: SparklineSummary | undefined;

            await set({
                ariaLabel: 'Sales',
                summaryFormatter: (summary: SparklineSummary) => {
                    received = summary;

                    return `peak ${summary.format(summary.max!)}`;
                }
            });
            expect(svg().getAttribute('aria-label')).toBe('Sales: peak 18');
            expect(received!.count).toBe(6);
            expect(received!.first).toBe(12);
            expect(received!.last).toBe(15);
            expect(received!.change).toBe(25);
            expect(received!.points.length).toBe(6);
            expect(received!.text).toContain('6 values');
        });

        it('uses ariaLabelledBy and describes the chart with the summary', async () => {
            await set({ ariaLabelledBy: 'title' });
            expect(svg().getAttribute('aria-label')).toBeNull();
            expect(svg().getAttribute('aria-labelledby')).toBe('title');
            const id = svg().getAttribute('aria-describedby')!;

            expect(host.querySelector(`#${id}`)!.textContent).toContain('6 values');
        });

        it('formats with valueFormatter and locale', async () => {
            await set({ data: [1000.5, 2000], valueFormatter: (value: number) => `$${value}` });
            expect(svg().getAttribute('aria-label')).toBe('2 values from $1000.5 to $2000, last $2000, up 99.9% from first');
            await set({ valueFormatter: undefined, locale: 'de-DE' });
            expect(svg().getAttribute('aria-label')!.replace(/\s/g, ' ')).toBe('2 values from 1.000,5 to 2.000, last 2.000, up 99,9 % from first');
        });

        it('translates the texts with labels', async () => {
            await set({ labels: { range: '{count} valeurs de {min} à {max}', last: 'dernière {last}', up: 'en hausse de {change}' } });
            expect(svg().getAttribute('aria-label')).toBe('6 valeurs de 3 à 18, dernière 15, en hausse de 25%');
        });

        it('is focusable with focusable and lists its keys', async () => {
            await set({ focusable: true });
            expect(svg().getAttribute('tabindex')).toBe('0');
            expect(svg().getAttribute('aria-keyshortcuts')).toBe('ArrowLeft ArrowRight Home End');
            expect(host.querySelector('[aria-live="polite"]')).not.toBeNull();
        });

        it('has no live region when not focusable', () => {
            expect(host.querySelector('[aria-live]')).toBeNull();
        });
    });

    describe('Translation', () => {
        const name = () => svg().getAttribute('aria-label');

        it('uses the sparkline section of the translation and follows its changes', async () => {
            const config = TestBed.inject(Exhaustive);

            config.setTranslation({ sparkline: { range: '{count} valeurs de {min} à {max}', last: 'dernière {last}', up: 'en hausse de {change}' } });
            await fixture.whenStable();
            expect(name()).toBe('6 valeurs de 3 à 18, dernière 15, en hausse de 25%');

            config.setTranslation({ sparkline: { up: 'plus {change}' } });
            await fixture.whenStable();
            expect(name()).toBe('6 valeurs de 3 à 18, dernière 15, plus 25%');
        });

        it('prefers the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ sparkline: { last: 'dernière {last}', up: 'en hausse de {change}' } });
            await set({ labels: { up: 'monte de {change}' } });
            expect(name()).toBe('6 values from 3 to 18, dernière 15, monte de 25%');
        });

        it('chooses the plural forms for the counts and the locale', async () => {
            await set({ type: 'winloss', data: [1, -1] });
            expect(name()).toBe('2 results, 1 win, 1 loss');
            await set({ data: [1, 1, -1, -1, 0] });
            expect(name()).toBe('5 results, 2 wins, 2 losses');

            await set({
                locale: 'fr',
                labels: { winloss: '{count, plural, one {# résultat} other {# résultats}}, {wins, plural, one {# victoire} other {# victoires}}, {losses, plural, one {# défaite} other {# défaites}}' }
            });
            expect(name()).toBe('5 résultats, 2 victoires, 2 défaites');
            await set({ data: [0, 1] });
            expect(name()).toBe('2 résultats, 1 victoire, 0 défaite');

            await set({ type: 'line', data: [1, 2], labels: { range: '{count, plural, one {# wartość} few {# wartości} many {# wartości} other {# wartości}} od {min} do {max}' }, locale: 'pl' });
            expect(name()).toMatch(/^2 wartości od 1 do 2/);
        });

        it('translates every text of the summary, the tooltip and the announcement', async () => {
            TestBed.inject(Exhaustive).setTranslation({
                sparkline: {
                    empty: 'Vide',
                    single: 'une valeur, {value}',
                    down: 'baisse {change}',
                    unchanged: 'stable',
                    reference: 'référence {reference}',
                    bullet: 'valeur {value}',
                    target: 'cible {target}',
                    point: '{label} = {value}',
                    position: '{position} sur {count}'
                }
            });
            await set({ data: [] });
            expect(name()).toBe('Vide');
            await set({ data: [4] });
            expect(name()).toBe('une valeur, 4');
            await set({ data: [10, 5] });
            expect(name()).toContain('baisse 50%');
            await set({ data: [5, 1, 5], referenceLine: 3 });
            expect(name()).toContain(', stable, référence 3');
            await set({ type: 'bullet', data: [40, 70], referenceLine: 80 });
            expect(name()).toBe('valeur 70, cible 80');

            await set({
                type: 'line',
                referenceLine: undefined,
                focusable: true,
                tooltip: true,
                data: [
                    { value: 3, label: 'Jan' },
                    { value: 6, label: 'Feb' }
                ]
            });
            svg().focus();
            await fixture.whenStable();
            expect(host.querySelector('.p-sparkline-tooltip')!.textContent!.trim()).toBe('Feb = 6');
            await key('Home');
            expect(host.querySelector('[aria-live="polite"]')!.textContent!.trim()).toBe('Jan = 3, 1 sur 2');
        });
    });

    describe('Keyboard', () => {
        beforeEach(async () => {
            await set({
                focusable: true,
                tooltip: true,
                data: [
                    { value: 3, label: 'Jan' },
                    { value: null, label: 'Feb' },
                    { value: 9, label: 'Mar' },
                    { value: 6, label: 'Apr' }
                ]
            });
        });

        const live = () => host.querySelector('[aria-live="polite"]')!.textContent!.trim();
        const tooltip = () => host.querySelector('.p-sparkline-tooltip') as HTMLElement | null;

        it('activates the last point on focus', async () => {
            svg().focus();
            await fixture.whenStable();
            expect(component.activeIndex()).toBe(3);
            expect(tooltip()!.textContent!.trim()).toBe('Apr: 6');
            expect(tooltip()!.getAttribute('aria-hidden')).toBe('true');
            expect(part('path.p-sparkline-active-marker')!.getAttribute('d')).toBe('M100 50h0');
        });

        it('moves between the points with the arrow keys, skipping the gaps, and announces them', async () => {
            svg().focus();
            await fixture.whenStable();
            const event = await key('ArrowLeft');

            expect(event.defaultPrevented).toBe(true);
            expect(component.activeIndex()).toBe(2);
            expect(live()).toBe('Mar: 9, 2 of 3');
            await key('ArrowLeft');
            expect(component.activeIndex()).toBe(0);
            expect(live()).toBe('Jan: 3, 1 of 3');
            await key('ArrowLeft');
            expect(component.activeIndex()).toBe(0);
            await key('ArrowRight');
            expect(component.activeIndex()).toBe(2);
        });

        it('goes to the first and last points with Home and End', async () => {
            svg().focus();
            await fixture.whenStable();
            await key('Home');
            expect(component.activeIndex()).toBe(0);
            await key('End');
            expect(component.activeIndex()).toBe(3);
            expect(live()).toBe('Apr: 6, 3 of 3');
        });

        it('hides the tooltip with Escape and clears it on blur', async () => {
            svg().focus();
            await fixture.whenStable();
            await key('Escape');
            expect(tooltip()).toBeNull();
            expect(part('.p-sparkline-active-marker')).toBeNull();
            await key('ArrowRight');
            expect(component.activeIndex()).toBe(0);
            svg().blur();
            await fixture.whenStable();
            expect(component.activeIndex()).toBe(-1);
        });

        it('ignores other keys and does nothing when not focusable', async () => {
            svg().focus();
            await fixture.whenStable();
            const event = await key('a');

            expect(event.defaultPrevented).toBe(false);
            await set({ focusable: false });
            await key('Home');
            expect(component.activeIndex()).toBe(3);
        });

        it('emits onPointChange', async () => {
            const events: SparklinePointChangeEvent[] = [];

            component.onPointChange.subscribe((event) => events.push(event));
            svg().focus();
            await fixture.whenStable();
            await key('Home');
            svg().blur();
            await fixture.whenStable();
            expect(events.map((event) => event.point?.index ?? null)).toEqual([3, 0, null]);
            expect(events[1].point).toEqual({ index: 0, value: 3, label: 'Jan', formattedValue: '3' });
            expect(events[1].originalEvent).toBeInstanceOf(KeyboardEvent);
        });

        it('does not navigate a bullet chart but shows its summary', async () => {
            await set({ type: 'bullet', referenceLine: 8 });
            expect(svg().getAttribute('aria-keyshortcuts')).toBeNull();
            svg().focus();
            await fixture.whenStable();
            expect(tooltip()!.textContent!.trim()).toBe('value 6, target 8');
            const event = await key('ArrowLeft');

            expect(event.defaultPrevented).toBe(false);
        });
    });

    describe('Pointer and tooltip', () => {
        beforeEach(async () => {
            await set({ width: 200, height: 40, tooltip: true });
        });

        it('shows the nearest point on hover and hides it on leave', async () => {
            await pointer('pointermove', 0.41);
            expect(component.activeIndex()).toBe(2);
            const tooltip = host.querySelector('.p-sparkline-tooltip') as HTMLElement;

            expect(tooltip.textContent!.trim()).toBe('3');
            const padding = parseFloat(getComputedStyle(host).paddingLeft) || 0;

            expect(parseFloat(tooltip.style.left)).toBeCloseTo(padding + (200 - 2 * padding) * 0.4, 0);
            await pointer('pointerleave', 0.41);
            expect(host.querySelector('.p-sparkline-tooltip')).toBeNull();
        });

        it('shows the bar under the pointer and dims the others', async () => {
            await set({ type: 'bar', data: [1, -2, 3, 4] });
            await pointer('pointermove', 0.3);
            expect(component.activeIndex()).toBe(1);
            expect(svg().hasAttribute('data-p-active')).toBe(true);
            expect(part('path.p-sparkline-active-bar')!.classList).toContain('p-sparkline-active-bar-negative');
            expect(host.querySelector('.p-sparkline-tooltip')!.textContent!.trim()).toBe('-2');
        });

        it('does not track the pointer without tooltip or focusable', async () => {
            await set({ tooltip: false });
            await pointer('pointermove', 0.5);
            expect(component.activeIndex()).toBe(-1);
        });

        it('renders a tooltip template', async () => {
            const templateFixture = TestBed.createComponent(TooltipTemplateHost);

            document.body.appendChild(templateFixture.nativeElement);
            await templateFixture.whenStable();
            const chart = templateFixture.nativeElement.querySelector('svg[role="img"]') as SVGSVGElement;
            const rect = chart.getBoundingClientRect();

            chart.dispatchEvent(new PointerEvent('pointermove', { clientX: rect.right - 1, clientY: rect.top + 1, bubbles: true }));
            await templateFixture.whenStable();
            expect(templateFixture.nativeElement.querySelector('.custom-tooltip').textContent).toBe('2=3');
            templateFixture.nativeElement.remove();
            templateFixture.destroy();
        });
    });

    describe('Pass through and unstyled', () => {
        it('passes attributes to the parts', async () => {
            await set({ pt: { root: { 'data-test': 'root' }, svg: { 'data-test': 'svg' }, line: { 'data-test': 'line' }, marker: { 'data-test': 'marker' } }, showMarkers: 'last' });
            expect(host.getAttribute('data-test')).toBe('root');
            expect(svg().getAttribute('data-test')).toBe('svg');
            expect(part('path[data-test="line"]')).not.toBeNull();
            expect(part('path[data-test="marker"]')).not.toBeNull();
        });

        it('has no classes when unstyled and draws with currentColor', async () => {
            await set({ unstyled: true });
            expect(host.classList).not.toContain('p-sparkline');
            expect(host.querySelector('.p-sparkline-line')).toBeNull();
            const line = host.querySelector('svg[role="img"] path')!;

            expect(line.getAttribute('stroke')).toBe('currentColor');
            expect(line.getAttribute('fill')).toBe('none');
            expect(host.style.width).toBe('6em');
        });
    });
});

describe('Sparkline on the server', () => {
    it('renders the SVG and its summary without the browser', async () => {
        await TestBed.configureTestingModule({
            imports: [Sparkline],
            providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'server' }]
        }).compileComponents();
        const fixture = TestBed.createComponent(Sparkline);

        fixture.componentRef.setInput('data', [1, 2, 3]);
        fixture.componentRef.setInput('type', 'area');
        fixture.componentRef.setInput('tooltip', true);
        fixture.componentRef.setInput('focusable', true);
        await fixture.whenStable();
        const element = fixture.nativeElement as HTMLElement;

        expect(element.querySelector('path.p-sparkline-area')).not.toBeNull();
        expect(element.querySelector('svg')!.getAttribute('aria-label')).toBe('3 values from 1 to 3, last 3, up 200% from first');
        fixture.componentInstance.onFocus(new FocusEvent('focus'));
        await fixture.whenStable();
        expect(fixture.componentInstance.activeIndex()).toBe(2);
        expect(fixture.componentInstance.tooltipPosition()).toEqual({ left: 0, top: 0 });
    });
});

describe('Sparkline - locale (i18n)', () => {
    const create = (providers: unknown[] = [], inputs: Record<string, unknown> = {}) => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [Sparkline], providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
        const fixture = TestBed.createComponent(Sparkline);
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        return fixture;
    };

    it('formats the numbers with the locale of provideExhaustive, then its own locale', () => {
        const fixture = create([provideExhaustive({ locale: 'de' })], { data: [1, 2, 3] });
        expect(fixture.componentInstance.format()(1234.5)).toBe('1.234,5');
        fixture.componentRef.setInput('locale', 'fr-FR');
        expect(fixture.componentInstance.format()(1234.5)).toMatch(/^1[\s\u00a0\u202f]234,5$/);
    });
});
