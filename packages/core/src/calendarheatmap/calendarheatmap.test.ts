import { Component, PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { provideNativeDateAdapter } from '@exhaustive-ui/core/date';
import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';
import type { CalendarHeatmapDatum, CalendarHeatmapDayClickEvent } from '@exhaustive-ui/core/types/calendarheatmap';
import { CalendarHeatmap, dayKey, toLocalDay } from './calendarheatmap';

@Component({
    standalone: true,
    imports: [CalendarHeatmap],
    template: `
        <p-calendar-heatmap [data]="data" start="2026-03-01" end="2026-03-07">
            <ng-template #tooltip let-day>
                <b class="custom-tooltip">{{ day.key }}={{ day.formattedValue }}</b>
            </ng-template>
        </p-calendar-heatmap>
    `
})
class TooltipTemplateHost {
    data = [{ date: '2026-03-02', value: 4 }];
}

const DATA: CalendarHeatmapDatum[] = [
    { date: '2026-01-01', value: 1 },
    { date: '2026-01-01', value: 2 },
    { date: new Date(2026, 0, 2, 15, 30), value: 0 },
    { date: '2026-03-15', value: 12 },
    { date: '2026-07-04', value: 6 },
    { date: 'not a date', value: 4 },
    { date: '2026-08-01', value: null }
];

describe('CalendarHeatmap', () => {
    let fixture: ComponentFixture<CalendarHeatmap>;
    let component: CalendarHeatmap;
    let host: HTMLElement;

    const grid = () => host.querySelector('svg[role="grid"]') as SVGSVGElement;
    const days = () => Array.from(host.querySelectorAll<SVGGElement>('[role="gridcell"]'));
    const day = (key: string) => host.querySelector<SVGGElement>(`[data-p-day="${key}"]`)!;
    const set = async (inputs: Record<string, unknown>) => {
        for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
        await fixture.whenStable();
    };
    const press = async (name: string, init: KeyboardEventInit = {}) => {
        const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init });

        (document.activeElement as Element).dispatchEvent(event);
        await fixture.whenStable();

        return event;
    };
    const focusDay = async (key: string) => {
        day(key).focus();
        await fixture.whenStable();
    };
    const resize = async (width: number) => {
        host.style.width = `${width}px`;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        await fixture.whenStable();
    };
    const active = () => (document.activeElement as Element | null)?.getAttribute('data-p-day');

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CalendarHeatmap, TooltipTemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(CalendarHeatmap);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        host.style.display = 'block';
        host.style.width = '1000px';
        document.body.appendChild(host);
        fixture.componentRef.setInput('data', DATA);
        fixture.componentRef.setInput('year', 2026);
        await fixture.whenStable();
    });

    afterEach(() => {
        host.remove();
    });

    describe('Dates', () => {
        it('reads ISO days as local days', () => {
            const date = toLocalDay('2026-03-05')!;

            expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([2026, 2, 5, 0]);
            expect(dayKey(toLocalDay(new Date(2026, 11, 31, 23, 59))!)).toBe('2026-12-31');
            expect(dayKey(toLocalDay(new Date(2026, 1, 3).getTime())!)).toBe('2026-02-03');
            expect(toLocalDay('nope')).toBeNull();
            expect(toLocalDay(null)).toBeNull();
            expect(toLocalDay('')).toBeNull();
        });
    });

    describe('Rendering', () => {
        it('renders a year in columns of weeks', () => {
            expect(host.classList).toContain('p-calendarheatmap');
            expect(days().length).toBe(365);
            expect(host.querySelectorAll('[role="row"]').length).toBe(7);
            expect(grid().getAttribute('aria-colcount')).toBe('54');
            // January 1, 2026 is a Thursday: fifth row of the first week.
            expect(day('2026-01-01').parentElement!.getAttribute('aria-rowindex')).toBe('5');
            expect(day('2026-01-01').getAttribute('aria-colindex')).toBe('2');
            expect(day('2026-01-04').getAttribute('aria-colindex')).toBe('3');
            expect(day('2026-12-31').getAttribute('aria-colindex')).toBe('54');
        });

        it('labels the days of the week, every other one visible', () => {
            const labels = Array.from(host.querySelectorAll('[role="rowheader"]'));

            expect(labels.map((label) => label.textContent?.trim())).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
            expect(labels.map((label) => label.getAttribute('opacity'))).toEqual(['0', null, '0', null, '0', null, '0']);
        });

        it('shows all or none of the day labels', async () => {
            await set({ dayLabels: 'all' });
            expect(Array.from(host.querySelectorAll('[role="rowheader"]')).every((label) => label.getAttribute('opacity') === null)).toBe(true);
            const width = Number(grid().getAttribute('width'));

            await set({ dayLabels: 'none' });
            expect(Array.from(host.querySelectorAll('[role="rowheader"]')).every((label) => label.getAttribute('opacity') === '0')).toBe(true);
            expect(Number(grid().getAttribute('width'))).toBeLessThan(width);
        });

        it('labels the months, hidden from assistive technologies', async () => {
            const months = Array.from(host.querySelectorAll('.p-calendarheatmap-month-label'));

            expect(months.map((month) => month.textContent?.trim())).toEqual(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']);
            expect(months[0].parentElement!.getAttribute('aria-hidden')).toBe('true');
            await set({ showMonthLabels: false });
            expect(host.querySelector('.p-calendarheatmap-month-label')).toBeNull();
        });

        it('starts the weeks on firstDayOfWeek', async () => {
            await set({ firstDayOfWeek: 1 });
            expect(host.querySelector('[role="rowheader"]')!.textContent?.trim()).toBe('Mon');
            expect(day('2026-01-01').parentElement!.getAttribute('aria-rowindex')).toBe('4');
        });

        it('reads the first day of the week and the names from the translation', async () => {
            const config = TestBed.inject(Exhaustive);

            config.setTranslation({ firstDayOfWeek: 1, dayNamesShort: ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'], monthNamesShort: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'] });
            await fixture.whenStable();
            expect(host.querySelector('[role="rowheader"]')!.textContent?.trim()).toBe('lun.');
            expect(host.querySelector('.p-calendarheatmap-month-label')!.textContent?.trim()).toBe('janv.');
            expect(day('2026-01-01').parentElement!.getAttribute('aria-rowindex')).toBe('4');
        });

        it('adds up the values of a day and ignores invalid dates', () => {
            expect(day('2026-01-01').getAttribute('aria-label')).toBe('Thursday, January 1, 2026: 3');
            expect(day('2026-01-02').getAttribute('aria-label')).toBe('Friday, January 2, 2026: 0');
            expect(day('2026-08-01').getAttribute('aria-label')).toBe('Saturday, August 1, 2026: no data');
        });

        it('styles the days without value and the levels', () => {
            expect(day('2026-08-01').classList).toContain('p-calendarheatmap-day-empty');
            expect(day('2026-01-02').classList).not.toContain('p-calendarheatmap-day-empty');
            // The scale starts at 0: 0 is the lowest level, 12 the highest.
            expect(day('2026-01-02').style.getPropertyValue('--p-heatmap-intensity')).toBe('0');
            expect(day('2026-03-15').style.getPropertyValue('--p-heatmap-intensity')).toBe('1');
            expect(day('2026-07-04').getAttribute('data-p-tone')).toBe('medium');
        });

        it('fixes the scale with min, max and steps', async () => {
            await set({ max: 24, steps: 3 });
            expect(day('2026-03-15').style.getPropertyValue('--p-heatmap-intensity')).toBe('0.5');
            expect(host.querySelectorAll('.p-calendarheatmap-legend-swatch').length).toBe(3);
        });

        it('uses custom colors', async () => {
            await set({ colors: ['rgb(1, 1, 1)', 'rgb(2, 2, 2)'] });
            expect(day('2026-03-15').querySelector('rect')!.style.fill).toBe('rgb(2, 2, 2)');
            expect(day('2026-01-02').querySelector('rect')!.style.fill).toBe('rgb(1, 1, 1)');
            expect(day('2026-08-01').querySelector('rect')!.style.fill).toBe('');
        });

        it('shows a custom range', async () => {
            await set({ year: undefined, start: '2026-03-01', end: new Date(2026, 2, 31) });
            expect(days().length).toBe(31);
            expect(days()[0].getAttribute('data-p-day')).toBe('2026-03-01');
            expect(Array.from(host.querySelectorAll('.p-calendarheatmap-month-label')).map((month) => month.textContent?.trim())).toEqual(['Mar']);
        });

        it('swaps a reversed range and completes a range from one end', async () => {
            await set({ year: undefined, start: '2026-03-31', end: '2026-03-01' });
            expect(days().length).toBe(31);
            await set({ start: '2026-01-01', end: undefined });
            expect(days().length).toBe(365);
            expect(day('2026-12-31')).not.toBeNull();
            expect(day('2027-01-01')).toBeNull();
        });

        it('shows the 52 weeks up to today by default', async () => {
            await set({ year: undefined });
            const today = dayKey(new Date());

            expect(days().length).toBe(365);
            expect(day(today)).not.toBeNull();
            expect(day(today).getAttribute('tabindex')).toBe('0');
        });

        it('renders a legend from less to more', () => {
            const legend = host.querySelector('.p-calendarheatmap-legend')!;

            expect(legend.getAttribute('aria-hidden')).toBe('true');
            expect(Array.from(legend.querySelectorAll('.p-calendarheatmap-legend-label')).map((label) => label.textContent?.trim())).toEqual(['Less', 'More']);
            expect(legend.querySelectorAll('.p-calendarheatmap-legend-swatch').length).toBe(5);
        });

        it('hides the legend', async () => {
            await set({ legend: false });
            expect(host.querySelector('.p-calendarheatmap-legend')).toBeNull();
        });

        it('fits the squares to the width, down to a minimum, then scrolls', async () => {
            expect(component.measuredWidth()).toBe(1000);
            expect(Number(day('2026-01-01').querySelector('rect')!.getAttribute('width'))).toBe(14);
            await resize(700);
            const size = Number(day('2026-01-01').querySelector('rect')!.getAttribute('width'));

            expect(size).toBeLessThan(14);
            expect(Number(grid().getAttribute('width'))).toBeLessThanOrEqual(700);
            await resize(200);
            expect(Number(day('2026-01-01').querySelector('rect')!.getAttribute('width'))).toBe(8);
            expect(Number(grid().getAttribute('width'))).toBeGreaterThan(200);
        });

        it('takes cellSize and cellGap', async () => {
            await set({ cellSize: 10, cellGap: 2 });
            const rect = day('2026-01-01').querySelector('rect')!;
            const next = day('2026-01-08').querySelector('rect')!;

            expect(rect.getAttribute('width')).toBe('10');
            expect(Number(next.getAttribute('x')) - Number(rect.getAttribute('x'))).toBe(12);
        });

        it('runs the weeks from right to left in a right to left page', async () => {
            const first = Number(day('2026-01-01').querySelector('rect')!.getAttribute('x'));

            component.rtl.set(true);
            await fixture.whenStable();
            expect(Number(day('2026-01-01').querySelector('rect')!.getAttribute('x'))).toBeGreaterThan(first);
            expect(Number(day('2026-01-08').querySelector('rect')!.getAttribute('x'))).toBeLessThan(Number(day('2026-01-01').querySelector('rect')!.getAttribute('x')));
        });
    });

    describe('Accessibility', () => {
        it('describes the calendar with a summary', () => {
            const summary = host.querySelector(`#${grid().getAttribute('aria-describedby')}`)!;

            expect(summary.textContent).toBe('365 days from Thursday, January 1, 2026 to Thursday, December 31, 2026, 4 with data, total 21, highest 12 on Sunday, March 15, 2026, 5 color levels, darker for higher values');
        });

        it('formats the dates and the values', async () => {
            await set({ locale: 'fr-FR', dateFormat: { day: 'numeric', month: 'long' }, valueFormatter: (value: number) => `${value} commits` });
            expect(day('2026-01-01').getAttribute('aria-label')).toBe('1 janvier: 3 commits');
        });

        it('translates the texts', async () => {
            await set({ labels: { day: '{value} le {date}', empty: 'rien', less: 'Moins', more: 'Plus' } });
            expect(day('2026-08-01').getAttribute('aria-label')).toBe('rien le Saturday, August 1, 2026');
            expect(host.querySelector('.p-calendarheatmap-legend-label')!.textContent?.trim()).toBe('Moins');
        });

        it('takes a name from ariaLabel or ariaLabelledBy', async () => {
            await set({ ariaLabel: 'Contributions' });
            expect(grid().getAttribute('aria-label')).toBe('Contributions');
            await set({ ariaLabel: undefined, ariaLabelledBy: 'title' });
            expect(grid().getAttribute('aria-labelledby')).toBe('title');
        });

        it('puts the last day in the tab order', () => {
            expect(days().filter((element) => element.getAttribute('tabindex') === '0')).toEqual([day('2026-12-31')]);
        });
    });

    describe('Translation', () => {
        const summary = () => host.querySelector(`#${grid().getAttribute('aria-describedby')}`)!.textContent;
        const legendLabels = () => Array.from(host.querySelectorAll('.p-calendarheatmap-legend-label')).map((label) => label.textContent?.trim());

        it('uses the calendarHeatmap section of the translation and follows its changes', async () => {
            const config = TestBed.inject(Exhaustive);

            config.setTranslation({ calendarHeatmap: { less: 'Moins', more: 'Plus', empty: 'rien' } });
            await fixture.whenStable();
            expect(legendLabels()).toEqual(['Moins', 'Plus']);
            expect(day('2026-08-01').getAttribute('aria-label')).toBe('Saturday, August 1, 2026: rien');

            config.setTranslation({ calendarHeatmap: { less: 'Weniger', more: 'Mehr' } });
            await fixture.whenStable();
            expect(legendLabels()).toEqual(['Weniger', 'Mehr']);
        });

        it('prefers the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ calendarHeatmap: { less: 'Moins', more: 'Plus' } });
            await set({ labels: { less: 'Fewer' } });
            expect(legendLabels()).toEqual(['Fewer', 'Plus']);
        });

        it('chooses the plural form of the summary for the count and the locale', async () => {
            await set({ year: undefined, start: '2026-01-01', end: '2026-01-01', steps: 1 });
            expect(summary()).toMatch(/^1 day from .*, 1 color level, darker for higher values$/);

            await set({ end: '2026-01-02', steps: 2 });
            expect(summary()).toMatch(/^2 days from .*, 2 color levels, darker for higher values$/);

            await set({
                locale: 'fr-FR',
                labels: {
                    summary: '{count, plural, one {# jour} other {# jours}} du {start} au {end}',
                    scale: '{steps, plural, one {# niveau} other {# niveaux}} de couleur'
                }
            });
            expect(summary()).toMatch(/^2 jours du .*, 2 niveaux de couleur$/);

            await set({ end: '2026-01-01', steps: 1 });
            expect(summary()).toMatch(/^1 jour du .*, 1 niveau de couleur$/);
        });

        it('translates every text of the summary', async () => {
            TestBed.inject(Exhaustive).setTranslation({
                calendarHeatmap: {
                    summary: 'S {count} {start} {end}',
                    active: 'A {count} {total}',
                    highest: 'H {value} {date}',
                    scale: 'C {steps}'
                }
            });
            await set({ dateFormat: { year: 'numeric' } });
            expect(summary()).toBe('S 365 2026 2026, A 4 21, H 12 2026, C 5');
        });
    });

    describe('Keyboard', () => {
        it('moves by week with left and right, by day with up and down', async () => {
            await focusDay('2026-01-01');
            const event = await press('ArrowRight');

            expect(event.defaultPrevented).toBe(true);
            expect(active()).toBe('2026-01-08');
            expect(day('2026-01-08').getAttribute('tabindex')).toBe('0');
            await press('ArrowDown');
            expect(active()).toBe('2026-01-09');
            await press('ArrowUp');
            await press('ArrowLeft');
            expect(active()).toBe('2026-01-01');
            await press('ArrowLeft');
            expect(active()).toBe('2026-01-01');
        });

        it('stops at the first and last day of a column', async () => {
            await focusDay('2026-01-03');
            await press('ArrowDown');
            expect(active()).toBe('2026-01-03');
            await press('ArrowRight');
            await press('ArrowDown');
            expect(active()).toBe('2026-01-10');
        });

        it('goes to the ends of the row and of the range', async () => {
            await focusDay('2026-03-15');
            await press('Home');
            expect(active()).toBe('2026-01-04');
            await press('End');
            expect(active()).toBe('2026-12-27');
            await press('Home', { ctrlKey: true });
            expect(active()).toBe('2026-01-01');
            await press('End', { ctrlKey: true });
            expect(active()).toBe('2026-12-31');
        });

        it('moves by month and year with Page Up and Page Down', async () => {
            await focusDay('2026-01-31');
            await press('PageDown');
            expect(active()).toBe('2026-02-28');
            await press('PageUp');
            expect(active()).toBe('2026-01-28');
            await press('PageUp');
            expect(active()).toBe('2026-01-01');
            await press('PageDown', { shiftKey: true });
            expect(active()).toBe('2026-12-31');
        });

        it('swaps the arrows in a right to left page', async () => {
            component.rtl.set(true);
            await fixture.whenStable();
            await focusDay('2026-01-01');
            await press('ArrowLeft');
            expect(active()).toBe('2026-01-08');
        });

        it('emits dayClick with Enter, Space and a click', async () => {
            const events: CalendarHeatmapDayClickEvent[] = [];

            component.dayClick.subscribe((event) => events.push(event));
            await focusDay('2026-03-15');
            await press('Enter');
            await press(' ');
            day('2026-07-04')
                .querySelector('rect')!
                .dispatchEvent(new MouseEvent('click', { bubbles: true }));
            await fixture.whenStable();
            expect(events.map((event) => [event.day.key, event.day.value, event.day.level, event.day.week, event.day.row])).toEqual([
                ['2026-03-15', 12, 4, 11, 0],
                ['2026-03-15', 12, 4, 11, 0],
                ['2026-07-04', 6, 2, 26, 6]
            ]);
            expect(events[0].day.formattedDate).toBe('Sunday, March 15, 2026');
            expect(events[0].day.date).toEqual(new Date(2026, 2, 15));
            expect(day('2026-07-04').getAttribute('tabindex')).toBe('0');
        });

        it('ignores other keys', async () => {
            await focusDay('2026-03-15');
            const event = await press('a');

            expect(event.defaultPrevented).toBe(false);
        });
    });

    describe('Tooltip', () => {
        const tooltip = () => host.querySelector('.p-calendarheatmap-tooltip') as HTMLElement | null;

        it('shows the focused day and hides with Escape', async () => {
            await focusDay('2026-03-15');
            expect(tooltip()!.textContent?.trim()).toBe('Sunday, March 15, 2026: 12');
            await press('Escape');
            expect(tooltip()).toBeNull();
            await press('ArrowDown');
            expect(tooltip()!.textContent?.trim()).toBe('Monday, March 16, 2026: no data');
        });

        it('shows the hovered day', async () => {
            day('2026-07-04')
                .querySelector('rect')!
                .dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
            await fixture.whenStable();
            expect(tooltip()!.textContent?.trim()).toBe('Saturday, July 4, 2026: 6');
            grid().dispatchEvent(new PointerEvent('pointerleave'));
            await fixture.whenStable();
            expect(tooltip()).toBeNull();
        });

        it('can be disabled', async () => {
            await set({ tooltip: false });
            await focusDay('2026-03-15');
            expect(tooltip()).toBeNull();
        });

        it('uses the tooltip template', async () => {
            const hostFixture = TestBed.createComponent(TooltipTemplateHost);
            const element = hostFixture.nativeElement as HTMLElement;

            document.body.appendChild(element);
            await hostFixture.whenStable();
            expect(element.querySelectorAll('[role="gridcell"]').length).toBe(7);
            (element.querySelector('[data-p-day="2026-03-02"]') as SVGGElement).focus();
            await hostFixture.whenStable();
            expect(element.querySelector('.custom-tooltip')!.textContent).toBe('2026-03-02=4');
            element.remove();
        });
    });

    describe('Pass through and unstyled', () => {
        it('passes attributes to the parts', async () => {
            await set({ pt: { root: { 'data-test': 'root' }, svg: { 'data-test': 'svg' }, day: { 'data-test': 'day' }, dayLabel: { 'data-test': 'label' }, legend: { 'data-test': 'legend' } } });
            expect(host.getAttribute('data-test')).toBe('root');
            expect(grid().getAttribute('data-test')).toBe('svg');
            expect(day('2026-01-01').getAttribute('data-test')).toBe('day');
            expect(host.querySelector('[role="rowheader"]')!.getAttribute('data-test')).toBe('label');
            expect(host.querySelector('.p-calendarheatmap-legend')!.getAttribute('data-test')).toBe('legend');
        });

        it('has no classes when unstyled and draws with currentColor', async () => {
            await set({ unstyled: true });
            expect(host.classList).not.toContain('p-calendarheatmap');
            expect(host.querySelector('.p-calendarheatmap-day')).toBeNull();
            expect(day('2026-03-15').querySelector('rect')!.getAttribute('fill')).toBe('currentColor');
            expect(day('2026-03-15').querySelector('rect')!.getAttribute('fill-opacity')).toBe('1');
        });

        it('also answers to the p-calendarheatmap selector', () => {
            expect((CalendarHeatmap as unknown as { ɵcmp: { selectors: unknown } }).ɵcmp.selectors).toEqual([['p-calendar-heatmap'], ['p-calendarheatmap']]);
        });
    });
});

describe('CalendarHeatmap on the server', () => {
    it('renders the days without the browser', async () => {
        await TestBed.configureTestingModule({
            imports: [CalendarHeatmap],
            providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'server' }]
        }).compileComponents();
        const fixture = TestBed.createComponent(CalendarHeatmap);

        fixture.componentRef.setInput('start', '2026-02-01');
        fixture.componentRef.setInput('end', '2026-02-28');
        fixture.componentRef.setInput('data', [{ date: '2026-02-14', value: 3 }]);
        await fixture.whenStable();
        const element = fixture.nativeElement as HTMLElement;

        expect(element.querySelectorAll('[role="gridcell"]').length).toBe(28);
        expect(fixture.componentInstance.measuredWidth()).toBeNull();
        expect(element.querySelector('[data-p-day="2026-02-14"]')!.getAttribute('aria-label')).toBe('Saturday, February 14, 2026: 3');
    });
});

describe('CalendarHeatmap with a DateAdapter', () => {
    async function create(providers: unknown[], inputs: Record<string, unknown>) {
        await TestBed.configureTestingModule({
            imports: [CalendarHeatmap],
            providers: [provideZonelessChangeDetection(), ...(providers as never[])]
        }).compileComponents();
        const fixture = TestBed.createComponent(CalendarHeatmap);

        for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
        await fixture.whenStable();

        return { fixture, element: fixture.nativeElement as HTMLElement };
    }
    const value = (element: HTMLElement, key: string) => element.querySelector(`[data-p-day="${key}"]`)!.getAttribute('aria-label');
    const DATA = [
        { date: '2026-12-09T23:30:00Z', value: 4 },
        { date: '2026-12-09T12:00:00Z', value: 1 }
    ];

    afterEach(() => vi.useRealTimers());

    it('buckets the values by calendar day in the zone of the Luxon adapter', async () => {
        const { element } = await create([provideLuxonDateAdapter({ zone: 'Europe/Paris' })], { data: DATA, start: '2026-12-01', end: '2026-12-31' });

        expect(value(element, '2026-12-10')).toBe('Thursday, December 10, 2026: 4');
        expect(value(element, '2026-12-09')).toBe('Wednesday, December 9, 2026: 1');
    });

    it('buckets the values by calendar day in UTC with the native adapter', async () => {
        const { element } = await create([provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' })], { data: DATA, start: '2026-12-01', end: '2026-12-31' });

        expect(value(element, '2026-12-09')).toBe('Wednesday, December 9, 2026: 5');
        expect(value(element, '2026-12-10')).toBe('Thursday, December 10, 2026: no data');
    });

    it('reads the range in the display zone and ends on today of that zone', async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-12-09T23:30:00Z'));
        const paris = await create([provideLuxonDateAdapter({ zone: 'Europe/Paris' })], {});

        expect(paris.fixture.componentInstance.calendar().days.at(-1)!.key).toBe('2026-12-10');
        TestBed.resetTestingModule();
        const utc = await create([provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' })], { start: '2026-12-09T23:00:00Z', end: '2026-12-11T01:00:00+02:00' });

        expect(utc.fixture.componentInstance.calendar().days.map((day) => day.key)).toEqual(['2026-12-09', '2026-12-10']);
    });

    it('gives the day to dayClick as the adapter writes it', async () => {
        const { fixture, element } = await create([provideLuxonDateAdapter({ zone: 'Europe/Paris' })], { data: DATA, start: '2026-12-01', end: '2026-12-31' });
        const events: CalendarHeatmapDayClickEvent[] = [];

        fixture.componentInstance.dayClick.subscribe((event) => events.push(event));
        element.querySelector('[data-p-day="2026-12-10"] rect')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        expect(events[0].day.key).toBe('2026-12-10');
        expect(events[0].day.dateValue).toBe('2026-12-09T23:00:00.000Z');
        expect([events[0].day.date.getFullYear(), events[0].day.date.getMonth(), events[0].day.date.getDate()]).toEqual([2026, 11, 10]);
    });

    it('gives a Date to dayClick with the default adapter', async () => {
        const { fixture, element } = await create([], { start: '2026-03-01', end: '2026-03-07' });
        const events: CalendarHeatmapDayClickEvent[] = [];

        fixture.componentInstance.dayClick.subscribe((event) => events.push(event));
        element.querySelector('[data-p-day="2026-03-02"] rect')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        expect(events[0].day.dateValue).toEqual(new Date(2026, 2, 2));
    });

    it('takes the names and the first day of the week from Intl for fr-FR without a translation', async () => {
        const { element } = await create([], { locale: 'fr-FR', year: 2026 });

        expect(element.querySelector('[role="rowheader"]')!.textContent?.trim()).toBe('lun.');
        expect(element.querySelector('.p-calendarheatmap-month-label')!.textContent?.trim()).toBe('janv.');
        expect(value(element, '2026-01-01')).toBe('jeudi 1 janvier 2026: no data');
    });

    it('prefers the names of the translation to the names of the locale', async () => {
        const { fixture, element } = await create([], { locale: 'fr-FR', year: 2026 });

        TestBed.inject(Exhaustive).setTranslation({ dayNamesShort: ['Di', 'Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa'], monthNamesShort: ['Jv', 'Fv', 'Mr', 'Av', 'Mi', 'Jn', 'Jl', 'At', 'Sp', 'Oc', 'Nv', 'Dc'] });
        await fixture.whenStable();
        expect(element.querySelector('[role="rowheader"]')!.textContent?.trim()).toBe('Lu');
        expect(element.querySelector('.p-calendarheatmap-month-label')!.textContent?.trim()).toBe('Jv');
    });
});
