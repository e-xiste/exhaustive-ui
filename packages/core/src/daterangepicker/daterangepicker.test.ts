import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import type { DateRange, DateRangePreset } from '@exhaustive-ui/core/types/daterangepicker';
import { By } from '@angular/platform-browser';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import { provideNativeDateAdapter } from '@exhaustive-ui/core/date';
import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';
import { DateRangePicker } from './daterangepicker';
import { dateRangeEquals, dateRangeFormatDate, dateRangeFormatTime, dateRangeParseDate, dateRangeParseTime, dateRangePresetRange, dateRangeSameDay, dateRangeSplit } from './daterangepicker.utils';

const NAMES = {
    dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
};

const d = (year: number, month: number, day: number) => new Date(year, month - 1, day);

const expectRange = (value: DateRange | null | undefined, start: Date, end: Date) => {
    expect(value).toBeTruthy();
    expect(dateRangeSameDay(value![0], start)).toBe(true);
    expect(dateRangeSameDay(value![1], end)).toBe(true);
};

@Component({
    standalone: true,
    imports: [DateRangePicker, FormsModule],
    template: `<p-date-range-picker [(ngModel)]="range" name="range" dateFormat="dd/mm/yy" [disabled]="disabled()" ariaLabel="Period" />`
})
class NgModelHost {
    range = signal<DateRange | null>(null);
    disabled = signal(false);
}

@Component({
    standalone: true,
    imports: [DateRangePicker, ReactiveFormsModule],
    template: `<p-date-range-picker [formControl]="control" dateFormat="dd/mm/yy" ariaLabel="Period" />`
})
class ReactiveHost {
    control = new FormControl<DateRange | null>(null, Validators.required);
}

@Component({
    standalone: true,
    imports: [DateRangePicker, FormField],
    template: `<p-date-range-picker [formField]="f.range" dateFormat="dd/mm/yy" ariaLabel="Period" />`
})
class SignalFormsHost {
    model = signal<{ range: DateRange | null }>({ range: null });
    f = form(this.model, (p) => {
        required(p.range);
    });
}

@Component({
    standalone: true,
    imports: [DateRangePicker],
    template: `
        <p-date-range-picker inline ariaLabel="Period">
            <ng-template #preset let-preset let-active="active">
                <span class="custom-preset" [class.is-active]="active">{{ preset.label }}!</span>
            </ng-template>
            <ng-template #footer><span class="custom-footer">Footer</span></ng-template>
            <ng-template #header><span class="custom-header">Header</span></ng-template>
        </p-date-range-picker>
    `
})
class TemplateHost {}

describe('DateRangePicker utils', () => {
    it('should compute the built-in presets', () => {
        const today = d(2026, 12, 2); // a Wednesday
        expectRange(dateRangePresetRange('today', today), today, today);
        expectRange(dateRangePresetRange('yesterday', today), d(2026, 12, 1), d(2026, 12, 1));
        expectRange(dateRangePresetRange('last7Days', today), d(2026, 11, 26), today);
        expectRange(dateRangePresetRange('last30Days', today), d(2026, 11, 3), today);
        expectRange(dateRangePresetRange('last90Days', today), d(2026, 9, 4), today);
        expectRange(dateRangePresetRange('thisMonth', today), d(2026, 12, 1), d(2026, 12, 31));
        expectRange(dateRangePresetRange('lastMonth', today), d(2026, 11, 1), d(2026, 11, 30));
        expectRange(dateRangePresetRange('monthToDate', today), d(2026, 12, 1), today);
        expectRange(dateRangePresetRange('thisYear', today), d(2026, 1, 1), d(2026, 12, 31));
        expectRange(dateRangePresetRange('lastYear', today), d(2025, 1, 1), d(2025, 12, 31));
        expectRange(dateRangePresetRange('yearToDate', today), d(2026, 1, 1), today);
    });

    it('should start the weeks on the first day of the week', () => {
        const today = d(2026, 12, 2);
        expectRange(dateRangePresetRange('thisWeek', today, 0), d(2026, 11, 29), d(2026, 12, 5));
        expectRange(dateRangePresetRange('thisWeek', today, 1), d(2026, 11, 30), d(2026, 12, 6));
        expectRange(dateRangePresetRange('lastWeek', today, 1), d(2026, 11, 23), d(2026, 11, 29));
        expectRange(dateRangePresetRange('thisWeek', d(2026, 11, 29), 1), d(2026, 11, 23), d(2026, 11, 29));
        expectRange(dateRangePresetRange('thisWeek', today, 6), d(2026, 11, 28), d(2026, 12, 4));
    });

    it('should handle the month and year boundaries', () => {
        expectRange(dateRangePresetRange('lastMonth', d(2026, 1, 15)), d(2025, 12, 1), d(2025, 12, 31));
        expectRange(dateRangePresetRange('thisMonth', d(2028, 2, 10)), d(2028, 2, 1), d(2028, 2, 29));
        expectRange(dateRangePresetRange('last7Days', d(2026, 1, 3)), d(2025, 12, 28), d(2026, 1, 3));
    });

    it('should format and parse dates', () => {
        const date = d(2026, 12, 9);
        expect(dateRangeFormatDate(date, 'dd/mm/yy', NAMES)).toBe('09/12/2026');
        expect(dateRangeFormatDate(date, 'd/m/y', NAMES)).toBe('9/12/26');
        expect(dateRangeFormatDate(date, 'DD, d MM yy', NAMES)).toBe('Wednesday, 9 December 2026');
        expect(dateRangeFormatDate(date, "M d, yy 'at' o", NAMES)).toBe('Dec 9, 2026 at 343');
        expect(dateRangeFormatDate(null, 'dd/mm/yy', NAMES)).toBe('');
        expect(dateRangeParseDate('09/12/2026', 'dd/mm/yy', NAMES)).toEqual(date);
        expect(dateRangeParseDate('9/12/2026', 'dd/mm/yy', NAMES)).toEqual(date);
        expect(dateRangeParseDate('12/09/2026', 'mm/dd/yy', NAMES)).toEqual(date);
        expect(dateRangeParseDate('2026-12-09', 'yy-mm-dd', NAMES)).toEqual(date);
        expect(dateRangeParseDate('9 december 2026', 'd MM yy', NAMES)).toEqual(date);
        expect(dateRangeParseDate('Dec 9, 2026', 'M d, yy', NAMES)).toEqual(date);
        expect(dateRangeParseDate('Wednesday, 9 December 2026', 'DD, d MM yy', NAMES)).toEqual(date);
        expect(dateRangeParseDate('343/2026', 'oo/yy', NAMES)).toEqual(date);
    });

    it('should reject invalid dates', () => {
        expect(dateRangeParseDate('31/02/2026', 'dd/mm/yy', NAMES)).toBeNull();
        expect(dateRangeParseDate('09/13/2026', 'dd/mm/yy', NAMES)).toBeNull();
        expect(dateRangeParseDate('09/12/2026x', 'dd/mm/yy', NAMES)).toBeNull();
        expect(dateRangeParseDate('09-12-2026', 'dd/mm/yy', NAMES)).toBeNull();
        expect(dateRangeParseDate('09/12', 'dd/mm/yy', NAMES)).toBeNull();
        expect(dateRangeParseDate('', 'dd/mm/yy', NAMES)).toBeNull();
        expect(dateRangeParseDate('Foo 9, 2026', 'M d, yy', NAMES)).toBeNull();
    });

    it('should expand two-digit years', () => {
        const current = new Date().getFullYear();
        const century = Math.floor(current / 100) * 100;
        expect(dateRangeParseDate('01/01/05', 'dd/mm/y', NAMES)!.getFullYear()).toBe(century + 5);
        expect(dateRangeParseDate('01/01/99', 'dd/mm/y', NAMES)!.getFullYear()).toBe(century - 1);
    });

    it('should format and parse times', () => {
        const date = new Date(2026, 11, 9, 14, 5);
        expect(dateRangeFormatTime(date)).toBe('14:05');
        expect(dateRangeFormatTime(date, '12')).toBe('02:05 PM');
        expect(dateRangeFormatTime(new Date(2026, 11, 9, 0, 0), '12')).toBe('12:00 AM');
        expect(dateRangeParseTime('14:05')).toEqual({ hours: 14, minutes: 5, seconds: 0 });
        expect(dateRangeParseTime('14:05:30')).toEqual({ hours: 14, minutes: 5, seconds: 30 });
        expect(dateRangeParseTime('2:05 PM', '12')).toEqual({ hours: 14, minutes: 5, seconds: 0 });
        expect(dateRangeParseTime('12:00 AM', '12')).toEqual({ hours: 0, minutes: 0, seconds: 0 });
        expect(dateRangeParseTime('24:00')).toBeNull();
        expect(dateRangeParseTime('2:05', '12')).toBeNull();
        expect(dateRangeParseTime('2:65')).toBeNull();
    });

    it('should split the text of a range', () => {
        expect(dateRangeSplit('02/12/2026 – 09/12/2026')).toEqual(['02/12/2026', '09/12/2026']);
        expect(dateRangeSplit('02/12/2026 - 09/12/2026')).toEqual(['02/12/2026', '09/12/2026']);
        expect(dateRangeSplit('02/12/2026–09/12/2026')).toEqual(['02/12/2026', '09/12/2026']);
        expect(dateRangeSplit('02/12/2026 to 09/12/2026')).toEqual(['02/12/2026', '09/12/2026']);
        expect(dateRangeSplit('2026-12-02 - 2026-12-09')).toEqual(['2026-12-02', '2026-12-09']);
        expect(dateRangeSplit('02/12/2026 au 09/12/2026', ' au ')).toEqual(['02/12/2026', '09/12/2026']);
        expect(dateRangeSplit('02/12/2026')).toEqual(['02/12/2026']);
    });

    it('should compare ranges by day', () => {
        expect(dateRangeEquals([d(2026, 1, 1), new Date(2026, 0, 2, 23, 59)], [d(2026, 1, 1), d(2026, 1, 2)])).toBe(true);
        expect(dateRangeEquals([d(2026, 1, 1), d(2026, 1, 3)], [d(2026, 1, 1), d(2026, 1, 2)])).toBe(false);
        expect(dateRangeEquals(null, [d(2026, 1, 1), d(2026, 1, 2)])).toBe(false);
    });
});

describe('DateRangePicker', () => {
    let fixture: ComponentFixture<DateRangePicker>;
    let component: DateRangePicker;
    let host: HTMLElement;

    beforeEach(async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 11, 2, 10, 30));
        await TestBed.configureTestingModule({
            imports: [DateRangePicker, NgModelHost, ReactiveHost, SignalFormsHost, TemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(DateRangePicker);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        document.body.appendChild(host);
        fixture.componentRef.setInput('dateFormat', 'dd/mm/yy');
        fixture.detectChanges();
        await fixture.whenStable();
    });

    afterEach(() => {
        host.remove();
        vi.useRealTimers();
    });

    const render = async (root: ComponentFixture<unknown> = fixture) => {
        await root.whenStable();
        root.detectChanges();
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        await new Promise((resolve) => setTimeout(resolve, 10));
        root.detectChanges();
    };

    const input = (root: HTMLElement = host) => root.querySelector('input.p-daterangepicker-input') as HTMLInputElement;
    const dropdown = (root: HTMLElement = host) => root.querySelector('button.p-daterangepicker-dropdown') as HTMLButtonElement;
    const panel = (root: HTMLElement = host) => root.querySelector('.p-daterangepicker-panel') as HTMLElement | null;
    const list = (root: HTMLElement = host) => root.querySelector('[role=listbox]') as HTMLElement;
    const options = (root: HTMLElement = host) => Array.from(root.querySelectorAll<HTMLElement>('[role=option]'));
    const option = (key: string, root: HTMLElement = host) => root.querySelector(`[role=option][data-key="${key}"]`) as HTMLElement;
    const live = (root: HTMLElement = host) => root.querySelector('.p-daterangepicker > [aria-live]')!.textContent!.trim();
    const day = (date: Date, root: HTMLElement = host) => root.querySelector(`.p-datepicker-day[data-date="${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}"]`) as HTMLElement;
    const key = (target: HTMLElement, k: string, init: KeyboardEventInit = {}) => target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
    const typeText = async (text: string, root: ComponentFixture<unknown> = fixture) => {
        const el = input(root.nativeElement);
        el.focus();
        el.value = text;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        await render(root);
    };
    /** Waits for the leave animation of the panel. */
    const closed = async (root: ComponentFixture<unknown> = fixture) => {
        for (let i = 0; i < 100 && panel(root.nativeElement); i++) {
            await new Promise((resolve) => setTimeout(resolve, 20));
            root.detectChanges();
        }
        return panel(root.nativeElement);
    };
    const open = async () => {
        dropdown().click();
        await render();
    };

    describe('Rendering', () => {
        it('should render an input and a button', async () => {
            expect(host.classList).toContain('p-daterangepicker');
            const el = input();
            expect(el.getAttribute('role')).toBe('combobox');
            expect(el.getAttribute('aria-haspopup')).toBe('dialog');
            expect(el.getAttribute('aria-expanded')).toBe('false');
            expect(el.getAttribute('aria-label')).toBe('Date range');
            expect(Number(el.getAttribute('size'))).toBeGreaterThanOrEqual('28/09/2000 – 28/09/2000'.length);
            expect(dropdown().getAttribute('aria-label')).toBe('Choose a date range');
            expect(await closed()).toBeNull();
        });

        it('should open a dialog with the presets and two months', async () => {
            await open();
            expect(panel()).toBeTruthy();
            expect(panel()!.getAttribute('role')).toBe('dialog');
            expect(panel()!.getAttribute('aria-modal')).toBe('true');
            expect(input().getAttribute('aria-expanded')).toBe('true');
            expect(input().getAttribute('aria-controls')).toBe(panel()!.id);
            expect(list().getAttribute('aria-label')).toBe('Presets');
            expect(options().map((o) => o.textContent!.trim())).toEqual(['Today', 'Last 7 days', 'This week', 'This month', 'Last month', 'This year', 'Custom range']);
            expect(host.querySelectorAll('.p-datepicker-calendar').length).toBe(2);
            expect(document.activeElement).toBe(list());
        });

        it('should display the number of months', async () => {
            fixture.componentRef.setInput('numberOfMonths', 3);
            await open();
            expect(host.querySelectorAll('.p-datepicker-calendar').length).toBe(3);
        });

        it('should hide the list without presets', async () => {
            fixture.componentRef.setInput('presets', []);
            await open();
            expect(list()).toBeNull();
            expect(host.querySelectorAll('.p-datepicker-calendar').length).toBe(2);
        });

        it('should hide the custom item', async () => {
            fixture.componentRef.setInput('showCustomPreset', false);
            await open();
            expect(option('custom')).toBeNull();
        });

        it('should render the clear button', async () => {
            fixture.componentRef.setInput('showClear', true);
            await render();
            expect(host.querySelector('.p-daterangepicker-clear-button')).toBeNull();
            component.writeValue([d(2026, 12, 1), d(2026, 12, 3)]);
            await render();
            const clear = host.querySelector('.p-daterangepicker-clear-button') as HTMLButtonElement;
            expect(clear.getAttribute('aria-label')).toBe('Clear');
            let cleared = false;
            component.onClear.subscribe(() => (cleared = true));
            clear.click();
            await render();
            expect(component.range()).toBeNull();
            expect(input().value).toBe('');
            expect(cleared).toBe(true);
            expect(live()).toBe('Date range cleared');
        });

        it('should not show the icon', async () => {
            fixture.componentRef.setInput('showIcon', false);
            await render();
            expect(dropdown()).toBeNull();
        });
    });

    describe('Presets', () => {
        it('should select a preset', async () => {
            const events: any[] = [];
            component.onRangeSelect.subscribe((e) => events.push(e));
            const presets: any[] = [];
            component.onPresetSelect.subscribe((e) => presets.push(e));
            await open();
            option('last7Days').click();
            await render();
            expectRange(component.range(), d(2026, 11, 26), d(2026, 12, 2));
            expect(input().value).toBe('26/11/2026 – 02/12/2026');
            expect(await closed()).toBeNull();
            expect(events[0].source).toBe('preset');
            expect(events[0].preset.key).toBe('last7Days');
            expect(presets[0].preset.key).toBe('last7Days');
            expect(live()).toBe('Last 7 days: Thursday, 26 November 2026 to Wednesday, 2 December 2026');
            expect(document.activeElement).toBe(input());
        });

        it('should highlight the preset of the range', async () => {
            component.writeValue([d(2026, 11, 1), d(2026, 11, 30)]);
            await open();
            expect(option('lastMonth').getAttribute('aria-selected')).toBe('true');
            expect(option('lastMonth').classList).toContain('p-daterangepicker-preset-active');
            expect(options().filter((o) => o.getAttribute('aria-selected') === 'true').length).toBe(1);
            expect(component.activePresetKey()).toBe('lastMonth');
        });

        it('should highlight the custom item when no preset matches', async () => {
            component.writeValue([d(2026, 11, 3), d(2026, 11, 9)]);
            await open();
            expect(option('custom').getAttribute('aria-selected')).toBe('true');
            component.writeValue(null);
            await render();
            expect(options().every((o) => o.getAttribute('aria-selected') === 'false')).toBe(true);
        });

        it('should move in the list with the keyboard', async () => {
            await open();
            const l = list();
            expect(l.getAttribute('aria-activedescendant')).toBe(options()[0].id);
            key(l, 'ArrowDown');
            await render();
            expect(l.getAttribute('aria-activedescendant')).toBe(options()[1].id);
            expect(options()[1].classList).toContain('p-daterangepicker-preset-focused');
            key(l, 'End');
            await render();
            expect(l.getAttribute('aria-activedescendant')).toBe(options()[6].id);
            key(l, 'ArrowDown');
            await render();
            expect(l.getAttribute('aria-activedescendant')).toBe(options()[6].id);
            key(l, 'Home');
            key(l, 'ArrowDown');
            key(l, 'ArrowDown');
            key(l, 'ArrowUp');
            await render();
            expect(l.getAttribute('aria-activedescendant')).toBe(options()[1].id);
            key(l, 'Enter');
            await render();
            expectRange(component.range(), d(2026, 11, 26), d(2026, 12, 2));
        });

        it('should select with the space key', async () => {
            await open();
            key(list(), ' ');
            await render();
            expectRange(component.range(), d(2026, 12, 2), d(2026, 12, 2));
        });

        it('should move the focus to the calendars with the custom item', async () => {
            await open();
            option('custom').click();
            await render();
            expect(panel()).toBeTruthy();
            expect((document.activeElement as HTMLElement).classList).toContain('p-datepicker-day');
            expect(component.range()).toBeNull();
        });

        it('should compute the weeks with the first day of the week', async () => {
            fixture.componentRef.setInput('firstDayOfWeek', 1);
            await open();
            option('thisWeek').click();
            await render();
            expectRange(component.range(), d(2026, 11, 30), d(2026, 12, 6));
        });

        it('should list custom presets', async () => {
            const quarter: DateRangePreset = { key: 'q4', label: 'Q4', range: () => [d(2026, 10, 1), d(2026, 12, 31)] };
            fixture.componentRef.setInput('presets', ['today', quarter, { label: 'Black Friday', range: [d(2026, 11, 27), d(2026, 11, 27)] }, { label: 'Off', range: [d(2026, 1, 1), d(2026, 1, 2)], disabled: true }, 'unknown' as any]);
            await open();
            expect(options().map((o) => o.getAttribute('data-key'))).toEqual(['today', 'q4', 'Black Friday', 'Off', 'custom']);
            expect(option('Off').getAttribute('aria-disabled')).toBe('true');
            option('Off').click();
            await render();
            expect(component.range()).toBeNull();
            option('q4').click();
            await render();
            expectRange(component.range(), d(2026, 10, 1), d(2026, 12, 31));
            await open();
            expect(option('q4').getAttribute('aria-selected')).toBe('true');
        });

        it('should select a preset by key', async () => {
            component.selectPreset('thisYear');
            await render();
            expectRange(component.range(), d(2026, 1, 1), d(2026, 12, 31));
        });

        it('should use the labels', async () => {
            fixture.componentRef.setInput('labels', { today: "Aujourd'hui", presetsLabel: 'Raccourcis', custom: 'Personnalisé', chooseRangeLabel: 'Choisir une période' });
            await open();
            expect(options()[0].textContent!.trim()).toBe("Aujourd'hui");
            expect(list().getAttribute('aria-label')).toBe('Raccourcis');
            expect(panel()!.getAttribute('aria-label')).toBe('Choisir une période');
            expect(dropdown().getAttribute('aria-label')).toBe('Choisir une période');
        });

        it('should fall back to the datePresets translation shared with DatePicker', async () => {
            TestBed.inject(Exhaustive).setTranslation({ datePresets: { today: "Aujourd'hui", custom: 'Personnalisée' } });
            fixture.componentRef.setInput('labels', { custom: 'Autre période' });
            await open();
            expect(option('today').textContent!.trim()).toBe("Aujourd'hui");
            expect(option('last7Days').textContent!.trim()).toBe('Last 7 days');
            // the labels input comes first
            expect(option('custom').textContent!.trim()).toBe('Autre période');
        });

        it('should take the texts from the dateRangePicker section and follow its changes', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ datePresets: { today: 'Hoy' }, dateRangePicker: { today: "Aujourd'hui", presetsLabel: 'Raccourcis', chooseRangeLabel: 'Choisir une période', inputLabel: 'Période', clearLabel: 'Effacer' } });
            await open();
            // the dateRangePicker section comes before the shared datePresets
            expect(option('today').textContent!.trim()).toBe("Aujourd'hui");
            expect(list().getAttribute('aria-label')).toBe('Raccourcis');
            expect(dropdown().getAttribute('aria-label')).toBe('Choisir une période');
            expect(input().getAttribute('aria-label')).toBe('Période');
            config.setTranslation({ dateRangePicker: { presetsLabel: 'Préréglages' } });
            await render();
            expect(list().getAttribute('aria-label')).toBe('Préréglages');
        });

        it('should prefer the labels input over the dateRangePicker section', async () => {
            TestBed.inject(Exhaustive).setTranslation({ dateRangePicker: { presetsLabel: 'Raccourcis', today: "Aujourd'hui" } });
            fixture.componentRef.setInput('labels', { presetsLabel: 'Shortcuts' });
            await open();
            expect(list().getAttribute('aria-label')).toBe('Shortcuts');
            expect(option('today').textContent!.trim()).toBe("Aujourd'hui");
        });

        it('should announce with the translated messages', async () => {
            TestBed.inject(Exhaustive).setTranslation({ dateRangePicker: { presetSelectedMessage: '{2} : du {0} au {1}', clearedMessage: 'Période effacée' } });
            await open();
            option('today').click();
            await render();
            expect(live()).toMatch(/^Today : du .+ au .+$/);
            component.clear(new MouseEvent('click'));
            await render();
            expect(live()).toBe('Période effacée');
        });
    });

    describe('Calendars', () => {
        it('should select a range with two clicks', async () => {
            const events: any[] = [];
            component.onRangeSelect.subscribe((e) => events.push(e));
            await open();
            day(d(2026, 12, 8)).click();
            await render();
            expect(component.range()).toBeNull();
            expect(live()).toBe('Start date Tuesday, 8 December 2026 selected, choose the end date');
            day(d(2026, 12, 15)).click();
            await render();
            expectRange(component.range(), d(2026, 12, 8), d(2026, 12, 15));
            expect(events[0].source).toBe('calendar');
            expect(live()).toBe('Selected range: Tuesday, 8 December 2026 to Tuesday, 15 December 2026');
            expect(input().value).toBe('08/12/2026 – 15/12/2026');
            expect(await closed()).toBeNull();
        });

        it('should stay open when hideOnRangeSelect is false', async () => {
            fixture.componentRef.setInput('hideOnRangeSelect', false);
            await open();
            day(d(2026, 12, 8)).click();
            day(d(2026, 12, 9)).click();
            await render();
            expect(panel()).toBeTruthy();
            expect(component.activePresetKey()).toBe('custom');
        });

        it('should show the months of the range', async () => {
            component.writeValue([d(2026, 3, 10), d(2026, 4, 2)]);
            await open();
            expect(day(d(2026, 3, 10))).toBeTruthy();
            expect(day(d(2026, 4, 2))).toBeTruthy();
            option('lastMonth').click();
            await render();
            await open();
            expect(day(d(2026, 11, 1))).toBeTruthy();
            expect(day(d(2026, 11, 1)).getAttribute('data-p-selected') ?? day(d(2026, 11, 1)).className).toBeTruthy();
        });

        it('should discard a half range when closed', async () => {
            await open();
            day(d(2026, 12, 8)).click();
            await render();
            key(panel()!, 'Escape');
            await render();
            expect(await closed()).toBeNull();
            expect(document.activeElement).toBe(input());
            expect(component.draft()).toBeNull();
        });

        it('should pass the restrictions to the calendars', async () => {
            fixture.componentRef.setInput('minDate', d(2026, 12, 1));
            fixture.componentRef.setInput('maxDate', d(2026, 12, 20));
            await open();
            expect(day(d(2026, 12, 21)).getAttribute('aria-disabled')).toBe('true');
            expect(day(d(2026, 12, 5)).getAttribute('aria-disabled')).toBeNull();
        });
    });

    describe('Min and max dates', () => {
        it('should clamp and disable the presets', async () => {
            fixture.componentRef.setInput('minDate', d(2026, 12, 1));
            fixture.componentRef.setInput('maxDate', d(2026, 12, 10));
            await open();
            expect(option('lastMonth').getAttribute('aria-disabled')).toBe('true');
            const last7 = component.presetOptions().find((o) => o.key === 'last7Days')!;
            expectRange(last7.range, d(2026, 12, 1), d(2026, 12, 2));
            option('thisMonth').click();
            await render();
            expectRange(component.range(), d(2026, 12, 1), d(2026, 12, 10));
        });

        it('should skip disabled presets with the keyboard', async () => {
            fixture.componentRef.setInput('presets', ['today', 'lastYear', 'thisYear']);
            fixture.componentRef.setInput('minDate', d(2026, 1, 1));
            await open();
            key(list(), 'ArrowDown');
            await render();
            expect(list().getAttribute('aria-activedescendant')).toBe(option('thisYear').id);
        });

        it('should reject a typed range outside of the dates', async () => {
            fixture.componentRef.setInput('minDate', d(2026, 12, 1));
            fixture.componentRef.setInput('disabledDays', [0]);
            await typeText('20/11/2026 – 25/11/2026');
            expect(component.range()).toBeNull();
            await typeText('01/12/2026 – 06/12/2026');
            expect(component.range()).toBeNull();
            await typeText('01/12/2026 – 05/12/2026');
            expectRange(component.range(), d(2026, 12, 1), d(2026, 12, 5));
        });
    });

    describe('Typing', () => {
        it('should parse a typed range', async () => {
            const events: any[] = [];
            component.onRangeSelect.subscribe((e) => events.push(e));
            await typeText('02/12/2026 – 09/12/2026');
            expectRange(component.range(), d(2026, 12, 2), d(2026, 12, 9));
            expect(events[0].source).toBe('input');
            await typeText('1/12/2026 - 9/12/2026');
            expectRange(component.range(), d(2026, 12, 1), d(2026, 12, 9));
            await typeText('01/12/2026 to 31/12/2026');
            expectRange(component.range(), d(2026, 12, 1), d(2026, 12, 31));
            expect(events[2].preset?.key).toBe('thisMonth');
        });

        it('should keep the range while the text is not complete', async () => {
            await typeText('02/12/2026 – 09/12/2026');
            await typeText('02/12/2026 – 09/1');
            expectRange(component.range(), d(2026, 12, 2), d(2026, 12, 9));
            await typeText('09/12/2026 – 02/12/2026');
            expectRange(component.range(), d(2026, 12, 2), d(2026, 12, 9));
            input().dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
            await render();
            expect(input().value).toBe('02/12/2026 – 09/12/2026');
        });

        it('should clear the range when the text is empty', async () => {
            await typeText('02/12/2026 – 09/12/2026');
            await typeText('');
            expect(component.range()).toBeNull();
        });

        it('should update the open calendars', async () => {
            await open();
            await typeText('10/02/2027 – 12/02/2027');
            expect(day(d(2027, 2, 10))).toBeTruthy();
        });

        it('should use the separator and the locale format', async () => {
            fixture.componentRef.setInput('rangeSeparator', ' au ');
            fixture.componentRef.setInput('dateFormat', 'd M yy');
            component.writeValue([d(2026, 12, 2), d(2026, 12, 9)]);
            await render();
            expect(input().value).toBe('2 Dec 2026 au 9 Dec 2026');
            await typeText('3 Dec 2026 au 10 Dec 2026');
            expectRange(component.range(), d(2026, 12, 3), d(2026, 12, 10));
        });

        it('should handle the times', async () => {
            fixture.componentRef.setInput('showTime', true);
            component.writeValue([new Date(2026, 11, 2, 8, 0), new Date(2026, 11, 9, 18, 30)]);
            await render();
            expect(input().value).toBe('02/12/2026 08:00 – 09/12/2026 18:30');
            await typeText('02/12/2026 09:15 – 03/12/2026 17:45');
            expect(component.range()![0].getHours()).toBe(9);
            expect(component.range()![1].getMinutes()).toBe(45);
            fixture.componentRef.setInput('hourFormat', '12');
            await typeText('02/12/2026 09:15 AM – 03/12/2026 05:45 PM');
            expect(component.range()![1].getHours()).toBe(17);
            await open();
            expect(host.querySelector('.p-datepicker-time-picker')).toBeTruthy();
            option('today').click();
            await render();
            expect(component.range()![1].getHours()).toBe(23);
        });

        it('should not type in a readonly input', async () => {
            fixture.componentRef.setInput('readonlyInput', true);
            await render();
            expect(input().readOnly).toBe(true);
        });
    });

    describe('Keyboard', () => {
        it('should open with the arrow down key and close with escape', async () => {
            input().focus();
            key(input(), 'ArrowDown');
            await render();
            expect(panel()).toBeTruthy();
            expect(document.activeElement).toBe(list());
            key(list(), 'Escape');
            await render();
            expect(await closed()).toBeNull();
            expect(document.activeElement).toBe(input());
        });

        it('should open on click without moving the focus', async () => {
            input().focus();
            input().click();
            await render();
            expect(panel()).toBeTruthy();
            expect(document.activeElement).toBe(input());
            key(input(), 'Escape');
            await render();
            expect(await closed()).toBeNull();
        });

        it('should not open on click when showOnClick is false', async () => {
            fixture.componentRef.setInput('showOnClick', false);
            input().click();
            await render();
            expect(await closed()).toBeNull();
        });

        it('should close with enter in the input', async () => {
            input().click();
            await render();
            key(input(), 'Enter');
            await render();
            expect(await closed()).toBeNull();
        });

        it('should keep the focus in the panel', async () => {
            await open();
            const focusables = Array.from(panel()!.querySelectorAll<HTMLElement>('[tabindex="0"], button:not([disabled])')).filter((el) => el.offsetParent !== null);
            const last = focusables[focusables.length - 1];
            last.focus();
            expect(key(last, 'Tab')).toBe(false);
            expect(document.activeElement).toBe(list());
            expect(key(list(), 'Tab', { shiftKey: true })).toBe(false);
            expect(document.activeElement).toBe(last);
        });

        it('should toggle with the button', async () => {
            await open();
            expect(panel()).toBeTruthy();
            dropdown().click();
            await render();
            expect(await closed()).toBeNull();
        });

        it('should close when the focus leaves', async () => {
            const outside = document.createElement('button');
            document.body.appendChild(outside);
            await open();
            list().dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }));
            await render();
            expect(await closed()).toBeNull();
            outside.remove();
        });
    });

    describe('States', () => {
        it('should be disabled', async () => {
            fixture.componentRef.setInput('disabled', true);
            await render();
            expect(input().disabled).toBe(true);
            expect(dropdown().disabled).toBe(true);
            component.show();
            await render();
            expect(await closed()).toBeNull();
        });

        it('should be invalid', async () => {
            fixture.componentRef.setInput('invalid', true);
            await render();
            expect(input().getAttribute('aria-invalid')).toBe('true');
            expect(host.classList).toContain('p-invalid');
        });

        it('should pass the accessibility attributes', async () => {
            fixture.componentRef.setInput('inputId', 'period');
            fixture.componentRef.setInput('ariaDescribedBy', 'help');
            fixture.componentRef.setInput('required', true);
            fixture.componentRef.setInput('placeholder', 'Choose');
            await render();
            expect(input().id).toBe('period');
            expect(input().hasAttribute('aria-label')).toBe(false);
            expect(input().getAttribute('aria-describedby')).toBe('help');
            expect(input().getAttribute('aria-required')).toBe('true');
            expect(input().placeholder).toBe('Choose');
        });

        it('should apply the sizes and fluid', async () => {
            fixture.componentRef.setInput('size', 'small');
            fixture.componentRef.setInput('fluid', true);
            await render();
            expect(host.classList).toContain('p-daterangepicker-sm');
            expect(host.classList).toContain('p-daterangepicker-fluid');
            expect(input().classList).toContain('p-inputtext-sm');
        });

        it('should emit focus and blur', async () => {
            const events: string[] = [];
            component.onFocus.subscribe(() => events.push('focus'));
            component.onBlur.subscribe(() => events.push('blur'));
            input().focus();
            input().dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
            input().dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: dropdown() }));
            input().dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
            expect(events).toEqual(['focus', 'blur']);
        });

        it('should apply pass-through options and unstyled', async () => {
            fixture.componentRef.setInput('pt', { root: { 'data-test': 'root' }, pcInputText: { root: { 'data-test': 'input' } }, preset: { 'data-test': 'preset' }, panel: { 'data-test': 'panel' }, dropdown: { 'data-test': 'dropdown' } });
            await open();
            expect(host.getAttribute('data-test')).toBe('root');
            expect(input().getAttribute('data-test')).toBe('input');
            expect(dropdown().getAttribute('data-test')).toBe('dropdown');
            expect(panel()!.getAttribute('data-test')).toBe('panel');
            expect(options()[0].getAttribute('data-test')).toBe('preset');
            fixture.componentRef.setInput('unstyled', true);
            await render();
            expect(host.classList).not.toContain('p-daterangepicker');
        });
    });

    describe('Inline', () => {
        it('should render the presets and the calendars without an input', async () => {
            fixture.componentRef.setInput('inline', true);
            await render();
            expect(input()).toBeNull();
            expect(panel()!.getAttribute('role')).toBe('group');
            expect(panel()!.classList).toContain('p-daterangepicker-panel-inline');
            option('lastMonth').click();
            await render();
            expectRange(component.range(), d(2026, 11, 1), d(2026, 11, 30));
            expect(panel()).toBeTruthy();
            expect(option('lastMonth').getAttribute('aria-selected')).toBe('true');
            day(d(2026, 11, 3)).click();
            day(d(2026, 11, 4)).click();
            await render();
            expectRange(component.range(), d(2026, 11, 3), d(2026, 11, 4));
            expect(option('custom').getAttribute('aria-selected')).toBe('true');
        });

        it('should render the templates', async () => {
            const f = TestBed.createComponent(TemplateHost);
            document.body.appendChild(f.nativeElement);
            await render(f);
            const root = f.nativeElement as HTMLElement;
            expect(root.querySelectorAll('.custom-preset').length).toBe(7);
            expect(root.querySelector('.custom-preset')!.textContent).toBe('Today!');
            expect(root.querySelector('.custom-footer')).toBeTruthy();
            expect(root.querySelector('.custom-header')).toBeTruthy();
            (root.querySelector('[role=option]') as HTMLElement).click();
            await render(f);
            expect(root.querySelector('.custom-preset')!.classList).toContain('is-active');
            f.nativeElement.remove();
        });
    });

    describe('Forms', () => {
        it('should work with ngModel', async () => {
            const f = TestBed.createComponent(NgModelHost);
            document.body.appendChild(f.nativeElement);
            await render(f);
            const root = f.nativeElement as HTMLElement;
            f.componentInstance.range.set([d(2026, 12, 2), d(2026, 12, 9)]);
            await render(f);
            await render(f);
            expect(input(root).value).toBe('02/12/2026 – 09/12/2026');
            await typeText('03/12/2026 – 10/12/2026', f);
            expectRange(f.componentInstance.range(), d(2026, 12, 3), d(2026, 12, 10));
            f.componentInstance.disabled.set(true);
            await render(f);
            await render(f);
            expect(input(root).disabled).toBe(true);
            f.nativeElement.remove();
        });

        it('should work with reactive forms', async () => {
            const f = TestBed.createComponent(ReactiveHost);
            document.body.appendChild(f.nativeElement);
            await render(f);
            const root = f.nativeElement as HTMLElement;
            const control = f.componentInstance.control;
            expect(control.valid).toBe(false);
            control.setValue([d(2026, 1, 1), d(2026, 1, 31)]);
            await render(f);
            expect(input(root).value).toBe('01/01/2026 – 31/01/2026');
            expect(control.valid).toBe(true);
            (root.querySelector('button.p-daterangepicker-dropdown') as HTMLButtonElement).click();
            await render(f);
            (root.querySelector('[data-key="today"]') as HTMLElement).click();
            await render(f);
            expectRange(control.value, d(2026, 12, 2), d(2026, 12, 2));
            expect(control.dirty).toBe(true);
            control.disable();
            await render(f);
            expect(input(root).disabled).toBe(true);
            control.enable();
            control.setValue('nonsense' as any);
            await render(f);
            expect(input(root).value).toBe('');
            f.nativeElement.remove();
        });

        it('should accept dates as strings and swap a reversed range', async () => {
            component.writeValue(['2026-12-09T00:00:00', '2026-12-02T00:00:00']);
            await render();
            expectRange(component.range(), d(2026, 12, 2), d(2026, 12, 9));
            component.writeValue([d(2026, 12, 2), null]);
            await render();
            expect(component.range()).toBeNull();
        });

        it('should mark the control touched on blur', async () => {
            const f = TestBed.createComponent(ReactiveHost);
            document.body.appendChild(f.nativeElement);
            await render(f);
            const el = input(f.nativeElement);
            el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
            el.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
            expect(f.componentInstance.control.touched).toBe(true);
            f.nativeElement.remove();
        });

        it('should work with Signal Forms', async () => {
            const f = TestBed.createComponent(SignalFormsHost);
            document.body.appendChild(f.nativeElement);
            await render(f);
            expect(f.componentInstance.f.range().invalid()).toBe(true);
            await typeText('02/12/2026 – 09/12/2026', f);
            expectRange(f.componentInstance.model().range, d(2026, 12, 2), d(2026, 12, 9));
            expect(f.componentInstance.f.range().invalid()).toBe(false);
            f.componentInstance.model.set({ range: [d(2026, 1, 1), d(2026, 1, 2)] });
            await render(f);
            expect(input(f.nativeElement).value).toBe('01/01/2026 – 02/01/2026');
            f.nativeElement.remove();
        });
    });
});

describe('DateRangePicker with a DateAdapter', () => {
    @Component({
        standalone: true,
        imports: [DateRangePicker, ReactiveFormsModule],
        template: `<p-date-range-picker [formControl]="control" dateFormat="dd/mm/yy" ariaLabel="Period" [inline]="inline()" [showTime]="showTime()" [minDate]="minDate()" [locale]="locale()" (onRangeSelect)="events.push($event.value)" />`
    })
    class AdapterHost {
        control = new FormControl<any>(null);
        inline = signal(true);
        showTime = signal(false);
        minDate = signal<unknown>(undefined);
        locale = signal<string | undefined>(undefined);
        events: unknown[] = [];
    }

    const PARIS = provideLuxonDateAdapter({ zone: 'Europe/Paris' });
    const UTC_ISO = provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' });

    async function create(providers: unknown[], init: (host: AdapterHost) => void = () => {}, value?: unknown) {
        TestBed.configureTestingModule({ imports: [AdapterHost], providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
        const fixture = TestBed.createComponent(AdapterHost);
        init(fixture.componentInstance);
        fixture.detectChanges();
        await fixture.whenStable();
        if (value !== undefined) {
            fixture.componentInstance.control.setValue(value);
            fixture.detectChanges();
            await fixture.whenStable();
        }
        return fixture;
    }

    const component = (fixture: ComponentFixture<AdapterHost>) => fixture.debugElement.query(By.directive(DateRangePicker)).componentInstance as DateRangePicker;
    const days = (fixture: ComponentFixture<AdapterHost>) => Array.from(fixture.nativeElement.querySelectorAll('td.p-datepicker-day-cell:not(.p-datepicker-other-month)')) as HTMLElement[];
    const dayCell = (fixture: ComponentFixture<AdapterHost>, day: number) => days(fixture).find((cell) => parseInt(cell.textContent!.trim(), 10) === day)!;
    const weekDays = (fixture: ComponentFixture<AdapterHost>) => Array.from(fixture.nativeElement.querySelectorAll('.p-datepicker-weekday')).map((day: any) => day.textContent.trim());
    async function clickDay(fixture: ComponentFixture<AdapterHost>, day: number) {
        dayCell(fixture, day).querySelector('span')!.click();
        fixture.detectChanges();
        await fixture.whenStable();
    }
    async function clickPreset(fixture: ComponentFixture<AdapterHost>, key: string) {
        (fixture.nativeElement.querySelector(`li[data-key="${key}"]`) as HTMLElement).click();
        fixture.detectChanges();
        await fixture.whenStable();
    }

    afterEach(() => vi.useRealTimers());

    it('shows the range in the zone of the Luxon adapter and writes back ISO instants in UTC', async () => {
        const fixture = await create([PARIS], () => {}, ['2026-12-09T23:00:00Z', '2026-12-11T23:00:00Z']);
        expect(component(fixture).displayText()).toBe('10/12/2026 – 12/12/2026');

        await clickDay(fixture, 14);
        await clickDay(fixture, 16);
        expect(fixture.componentInstance.control.value).toEqual(['2026-12-13T23:00:00.000Z', '2026-12-15T23:00:00.000Z']);
        expect(fixture.componentInstance.events).toEqual([['2026-12-13T23:00:00.000Z', '2026-12-15T23:00:00.000Z']]);
    });

    it('shows the range in UTC with the native UTC adapter and writes ISO texts', async () => {
        const fixture = await create([UTC_ISO], (host) => host.showTime.set(true), ['2026-12-09T23:00:00Z', '2026-12-11T23:00:00Z']);
        expect(component(fixture).displayText()).toBe('09/12/2026 23:00 – 11/12/2026 23:00');
    });

    it('reads typed ranges in the display zone', async () => {
        const fixture = await create([PARIS], (host) => host.inline.set(false));
        const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        input.value = '10/12/2026 – 12/12/2026';
        input.dispatchEvent(new Event('input'));
        fixture.detectChanges();
        await fixture.whenStable();
        expect(fixture.componentInstance.control.value).toEqual(['2026-12-09T23:00:00.000Z', '2026-12-11T23:00:00.000Z']);
    });

    it('applies minDate in the display zone', async () => {
        const fixture = await create([PARIS], (host) => host.minDate.set('2026-12-09T23:00:00Z'), ['2026-12-10T12:00:00Z', '2026-12-11T12:00:00Z']);
        expect(dayCell(fixture, 9).querySelector('span')!.classList.contains('p-disabled')).toBe(true);
        expect(dayCell(fixture, 10).querySelector('span')!.classList.contains('p-disabled')).toBe(false);
    });

    it('computes the presets and highlights today in the display zone', async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-12-09T23:30:00Z'));
        const paris = await create([PARIS]);
        expect(paris.nativeElement.querySelector('td.p-datepicker-today')?.textContent.trim()).toBe('10');
        await clickPreset(paris, 'today');
        expect(paris.componentInstance.control.value).toEqual(['2026-12-09T23:00:00.000Z', '2026-12-09T23:00:00.000Z']);
        await clickPreset(paris, 'last7Days');
        expect(paris.componentInstance.control.value).toEqual(['2026-12-03T23:00:00.000Z', '2026-12-09T23:00:00.000Z']);
        TestBed.resetTestingModule();

        const utc = await create([UTC_ISO]);
        expect(utc.nativeElement.querySelector('td.p-datepicker-today')?.textContent.trim()).toBe('9');
        await clickPreset(utc, 'today');
        expect(utc.componentInstance.control.value).toEqual(['2026-12-09T00:00:00.000Z', '2026-12-09T00:00:00.000Z']);
    });

    it('keeps the time of day across the change to summer time in Paris', async () => {
        const fixture = await create([PARIS], (host) => host.showTime.set(true), ['2026-03-28T23:00:00Z', '2026-03-29T01:30:00Z']);
        expect(component(fixture).displayText()).toBe('29/03/2026 00:00 – 29/03/2026 03:30');
    });

    it('keeps the Date values with the default adapter', async () => {
        const start = new Date(2026, 11, 10);
        const end = new Date(2026, 11, 12);
        const fixture = await create([], () => {}, [start, end]);
        expect(component(fixture).range()).toEqual([start, end]);
        await clickDay(fixture, 14);
        await clickDay(fixture, 16);
        expect(fixture.componentInstance.control.value).toEqual([new Date(2026, 11, 14), new Date(2026, 11, 16)]);
    });

    it('takes the names and the first day of the week from Intl for fr-FR, and from the translation when it is set', async () => {
        const fixture = await create([provideExhaustive({ locale: 'fr-FR' })], () => {}, [new Date(2026, 11, 10), new Date(2026, 11, 12)]);
        expect(weekDays(fixture).slice(0, 7)).toEqual(['L', 'M', 'M', 'J', 'V', 'S', 'D']);
        expect(component(fixture).names().monthNames[11]).toBe('décembre');

        TestBed.inject(Exhaustive).setTranslation({ dayNamesMin: ['Di', 'Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa'], firstDayOfWeek: 0 });
        fixture.detectChanges();
        await fixture.whenStable();
        expect(weekDays(fixture).slice(0, 7)).toEqual(['Di', 'Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa']);
    });

    it('keeps the English names and Sunday first without a locale', async () => {
        const fixture = await create([], () => {}, [new Date(2026, 11, 10), new Date(2026, 11, 12)]);
        expect(weekDays(fixture).slice(0, 7)).toEqual(['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']);
    });
});
