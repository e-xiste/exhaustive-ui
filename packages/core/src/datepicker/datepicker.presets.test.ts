import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideExhaustive } from '@exhaustive-ui/core/config';
import { provideNativeDateAdapter } from '@exhaustive-ui/core/date';
import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';
import type { DatePickerPresetSelectEvent, DateRangePreset, DateRangePresetKey } from '@exhaustive-ui/core/types/datepicker';
import { DatePicker } from './datepicker';
import { dateRangeClamp, dateRangeEquals, dateRangeFrom, datePresetOptions, dateRangePresetRange, dateRangeSplit } from './datepicker.presets';

const sameDay = (a: Date | null | undefined, b: Date) => !!a && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const startOfToday = () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const settle = async (fixture: ComponentFixture<unknown>) => {
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 20));
    fixture.detectChanges();
    await fixture.whenStable();
};

describe('DatePicker preset helpers', () => {
    // Wednesday 2 December 2026
    const wednesday = new Date(2026, 11, 2);

    it('computes the weeks from the first day of the week', () => {
        const sundayWeek = dateRangePresetRange('thisWeek', wednesday, 0);
        expect(sundayWeek[0]).toEqual(new Date(2026, 10, 29));
        expect(sundayWeek[1]).toEqual(new Date(2026, 11, 5));
        const mondayWeek = dateRangePresetRange('thisWeek', wednesday, 1);
        expect(mondayWeek[0]).toEqual(new Date(2026, 10, 30));
        expect(mondayWeek[1]).toEqual(new Date(2026, 11, 6));
        const lastMondayWeek = dateRangePresetRange('lastWeek', wednesday, 1);
        expect(lastMondayWeek[0]).toEqual(new Date(2026, 10, 23));
        expect(lastMondayWeek[1]).toEqual(new Date(2026, 10, 29));
    });

    it('computes the relative days, months and years', () => {
        expect(dateRangePresetRange('last7Days', wednesday)).toEqual([new Date(2026, 10, 26), new Date(2026, 11, 2)]);
        expect(dateRangePresetRange('lastMonth', wednesday)).toEqual([new Date(2026, 10, 1), new Date(2026, 10, 30)]);
        expect(dateRangePresetRange('yearToDate', wednesday)).toEqual([new Date(2026, 0, 1), new Date(2026, 11, 2)]);
        expect(dateRangePresetRange('lastYear', wednesday)).toEqual([new Date(2025, 0, 1), new Date(2025, 11, 31)]);
    });

    it('lists built-in and custom presets, without unknown keys or duplicates', () => {
        const options = datePresetOptions(['today', 'nope' as DateRangePresetKey, 'today', { label: 'Q1', range: [new Date(2026, 2, 31), new Date(2026, 0, 1)] }, { key: 'off', label: 'Off', range: () => [wednesday, wednesday], disabled: true }], {
            labels: { today: "Aujourd'hui" },
            today: wednesday,
            firstDayOfWeek: 1
        });
        expect(options.map((option) => option.key)).toEqual(['today', 'Q1', 'off']);
        expect(options[0].label).toBe("Aujourd'hui");
        // a custom range given backwards is put in order
        expect(options[1].range).toEqual([new Date(2026, 0, 1), new Date(2026, 2, 31)]);
        expect(options[2].disabled).toBe(true);
        expect(options.every((option) => option.custom === false)).toBe(true);
    });

    it('cuts the ranges to the minimum and maximum dates and disables the presets left empty', () => {
        const options = datePresetOptions(['thisYear', 'lastYear'], { labels: {}, today: wednesday, firstDayOfWeek: 0, minDate: new Date(2026, 5, 15), maxDate: new Date(2026, 11, 31) });
        expect(options[0].range).toEqual([new Date(2026, 5, 15), new Date(2026, 11, 31)]);
        expect(options[0].label).toBe('This year');
        expect(options[1].range).toBeNull();
        expect(options[1].disabled).toBe(true);
        expect(dateRangeClamp([new Date(2026, 0, 1), new Date(2026, 0, 2)], new Date(2026, 1, 1))).toBeNull();
    });

    it('reads, compares and splits ranges', () => {
        expect(dateRangeFrom(['2026-01-02', null])).toBeNull();
        expect(dateRangeFrom([new Date(2026, 0, 5), new Date(2026, 0, 1)])).toEqual([new Date(2026, 0, 1), new Date(2026, 0, 5)]);
        expect(dateRangeEquals([new Date(2026, 0, 1, 10), new Date(2026, 0, 2)], [new Date(2026, 0, 1), new Date(2026, 0, 2, 23, 59)])).toBe(true);
        expect(dateRangeSplit('01/02/2026 - 01/05/2026', ' - ')).toEqual(['01/02/2026', '01/05/2026']);
        expect(dateRangeSplit('01/02/2026 – 01/05/2026', ' - ')).toEqual(['01/02/2026', '01/05/2026']);
        expect(dateRangeSplit('01/02/2026 to 01/05/2026', ' - ')).toEqual(['01/02/2026', '01/05/2026']);
        expect(dateRangeSplit('2026-01-02', ' - ')).toEqual(['2026-01-02']);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DatePicker, FormsModule],
    template: `
        <p-datepicker
            [(ngModel)]="value"
            [selectionMode]="selectionMode()"
            [presets]="presets()"
            [inline]="inline()"
            [firstDayOfWeek]="firstDayOfWeek()"
            [numberOfMonths]="numberOfMonths()"
            [maxDate]="maxDate()"
            [disabled]="disabled()"
            [pt]="pt()"
            (onPresetSelect)="presetEvents.push($event)"
            (onSelect)="selectEvents.push($event)"
        >
            @if (customTemplate()) {
                <ng-template #preset let-preset let-active="active">
                    <span class="custom-preset">{{ preset.label }}{{ active ? ' *' : '' }}</span>
                </ng-template>
            }
        </p-datepicker>
    `
})
class PresetsHost {
    value: (Date | null)[] | Date | null = null;
    selectionMode = signal<'single' | 'multiple' | 'range'>('range');
    presets = signal<(DateRangePresetKey | DateRangePreset)[] | undefined>(['today', 'yesterday', 'last7Days', 'thisWeek', 'thisMonth', 'lastYear']);
    inline = signal(true);
    firstDayOfWeek = signal<number | undefined>(undefined);
    numberOfMonths = signal(1);
    maxDate = signal<Date | null>(null);
    disabled = signal(false);
    pt = signal<any>(undefined);
    customTemplate = signal(false);
    presetEvents: DatePickerPresetSelectEvent[] = [];
    selectEvents: Date[] = [];
}

describe('DatePicker presets', () => {
    let fixture: ComponentFixture<PresetsHost>;
    let host: PresetsHost;

    const picker = () => fixture.debugElement.query(By.directive(DatePicker)).componentInstance as DatePicker;
    const list = () => document.querySelector('.p-datepicker-preset-list') as HTMLUListElement | null;
    const option = (key: string) => document.querySelector(`.p-datepicker-preset[data-key="${key}"]`) as HTMLLIElement;
    const keydown = (element: HTMLElement, key: string) => element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    // p-motion keeps the panel at display: none until two animation frames after it renders, and focus() does nothing
    // on an element that is not rendered: wait for the frames instead of a fixed delay, which a busy CI runner outlasts
    const panelShown = () => vi.waitFor(() => expect(getComputedStyle(list()!.closest('p-motion')!).display).not.toBe('none'));

    async function create(setup?: (host: PresetsHost) => void, providers: any[] = []) {
        TestBed.configureTestingModule({
            imports: [PresetsHost],
            providers: [provideZonelessChangeDetection(), provideNoopAnimations(), ...providers]
        });
        fixture = TestBed.createComponent(PresetsHost);
        host = fixture.componentInstance;
        setup?.(host);
        await settle(fixture);
    }

    afterEach(() => {
        fixture?.destroy();
    });

    it('renders a listbox of presets next to the calendar in range mode', async () => {
        await create();
        const listbox = list()!;
        expect(listbox).toBeTruthy();
        expect(listbox.getAttribute('role')).toBe('listbox');
        expect(listbox.getAttribute('aria-label')).toBe('Presets');
        expect(listbox.getAttribute('tabindex')).toBe('0');
        const options = Array.from(listbox.querySelectorAll('li')) as HTMLLIElement[];
        expect(options.map((li) => li.textContent!.trim())).toEqual(['Today', 'Yesterday', 'Last 7 days', 'This week', 'This month', 'Last year']);
        expect(options.every((li) => li.getAttribute('role') === 'option' && li.getAttribute('aria-selected') === 'false')).toBe(true);
        const content = fixture.nativeElement.querySelector('.p-datepicker-content') as HTMLElement;
        expect(content.firstElementChild!.classList.contains('p-datepicker-presets')).toBe(true);
        expect(content.querySelector('.p-datepicker-main .p-datepicker-calendar-container')).toBeTruthy();
    });

    it('is not rendered in the single and multiple modes, nor without presets', async () => {
        await create((h) => h.selectionMode.set('single'));
        expect(list()).toBeNull();
        expect(fixture.nativeElement.querySelector('.p-datepicker-content')).toBeNull();
        expect(fixture.nativeElement.querySelector('.p-datepicker-calendar-container')).toBeTruthy();

        host.selectionMode.set('multiple');
        await settle(fixture);
        expect(list()).toBeNull();

        host.selectionMode.set('range');
        host.presets.set([]);
        await settle(fixture);
        expect(list()).toBeNull();
    });

    it('sets the value, highlights the preset and shows its month when a preset is clicked', async () => {
        await create();
        option('last7Days').click();
        await settle(fixture);

        const today = startOfToday();
        const value = host.value as Date[];
        expect(sameDay(value[0], addDays(today, -6))).toBe(true);
        expect(sameDay(value[1], today)).toBe(true);
        expect(option('last7Days').getAttribute('aria-selected')).toBe('true');
        expect(option('last7Days').classList.contains('p-datepicker-preset-active')).toBe(true);
        expect(picker().activePresetKey()).toBe('last7Days');
        expect(picker().currentMonth()).toBe(today.getMonth());

        expect(host.presetEvents.length).toBe(1);
        expect(host.presetEvents[0].preset.key).toBe('last7Days');
        expect(sameDay(host.presetEvents[0].value[0], addDays(today, -6))).toBe(true);
        expect(host.selectEvents.length).toBe(1);
        expect(sameDay(host.selectEvents[0], today)).toBe(true);

        // the selected days are drawn as a range
        expect(fixture.nativeElement.querySelectorAll('.p-datepicker-day-selected').length).toBeGreaterThan(0);
        // the announcement names the preset and the days
        expect(fixture.nativeElement.querySelector('[aria-live="polite"][aria-atomic="true"]').textContent).toContain('Last 7 days:');

        option('lastYear').click();
        await settle(fixture);
        expect(picker().currentYear()).toBe(today.getFullYear() - 1);
        expect(picker().currentMonth()).toBe(11);
    });

    it('reflects the preset that matches a value written by the form', async () => {
        const today = startOfToday();
        await create((h) => (h.value = [addDays(today, -1), addDays(today, -1)]));
        expect(picker().activePresetKey()).toBe('yesterday');
        expect(option('yesterday').getAttribute('aria-selected')).toBe('true');

        picker().writeValue([addDays(today, -3), today]);
        await settle(fixture);
        expect(picker().activePresetKey()).toBeNull();
        expect(list()!.querySelector('[aria-selected="true"]')).toBeNull();
    });

    it('starts the week presets on the first day of the week', async () => {
        await create((h) => {
            h.firstDayOfWeek.set(1);
            h.presets.set(['thisWeek']);
        });
        option('thisWeek').click();
        await settle(fixture);
        const start = (host.value as Date[])[0];
        expect(start.getDay()).toBe(1);

        host.firstDayOfWeek.set(3);
        await settle(fixture);
        option('thisWeek').click();
        await settle(fixture);
        expect((host.value as Date[])[0].getDay()).toBe(3);
        expect((host.value as Date[])[1].getDay()).toBe(2);
    });

    it('follows the first day of the week of the locale', async () => {
        await create((h) => h.presets.set(['thisWeek']), [provideExhaustive({ translation: { firstDayOfWeek: 1 } })]);
        option('thisWeek').click();
        await settle(fixture);
        expect((host.value as Date[])[0].getDay()).toBe(1);
    });

    it('accepts custom presets with a fixed range or a function, and disabled ones', async () => {
        const quarter: DateRangePreset = { key: 'q1', label: 'First quarter', range: [new Date(2025, 0, 1), new Date(2025, 2, 31)] };
        const fortnight: DateRangePreset = { label: 'Next 14 days', range: () => [startOfToday(), addDays(startOfToday(), 13)] };
        const off: DateRangePreset = { key: 'off', label: 'Off', range: [new Date(2025, 0, 1), new Date(2025, 0, 2)], disabled: true };
        await create((h) => {
            h.presets.set([quarter, fortnight, off]);
            h.numberOfMonths.set(2);
        });
        option('q1').click();
        await settle(fixture);
        expect(host.value).toEqual([new Date(2025, 0, 1), new Date(2025, 2, 31)]);
        // two months: the end on the last one
        expect(picker().currentMonth()).toBe(1);
        expect(picker().currentYear()).toBe(2025);

        option('Next 14 days').click();
        await settle(fixture);
        expect(sameDay((host.value as Date[])[1], addDays(startOfToday(), 13))).toBe(true);

        expect(option('off').getAttribute('aria-disabled')).toBe('true');
        option('off').click();
        await settle(fixture);
        expect(sameDay((host.value as Date[])[1], addDays(startOfToday(), 13))).toBe(true);
    });

    it('disables the presets out of the maximum date', async () => {
        const today = startOfToday();
        await create((h) => {
            h.maxDate.set(addDays(today, -400));
            h.presets.set(['today', 'lastYear']);
        });
        expect(option('today').getAttribute('aria-disabled')).toBe('true');
    });

    it('moves with the arrow, Home and End keys and picks with Enter and Space', async () => {
        await create((h) => h.presets.set(['today', { key: 'off', label: 'Off', range: [new Date(2025, 0, 1), new Date(2025, 0, 2)], disabled: true }, 'yesterday', 'thisMonth']));
        await panelShown();
        const listbox = list()!;
        listbox.focus();
        await settle(fixture);
        expect(listbox.getAttribute('aria-activedescendant')).toBe(picker().presetId(0));
        expect(option('today').classList.contains('p-datepicker-preset-focused')).toBe(true);

        // the disabled preset is skipped
        keydown(listbox, 'ArrowDown');
        await settle(fixture);
        expect(listbox.getAttribute('aria-activedescendant')).toBe(picker().presetId(2));

        keydown(listbox, 'End');
        await settle(fixture);
        expect(listbox.getAttribute('aria-activedescendant')).toBe(picker().presetId(3));
        keydown(listbox, 'ArrowDown');
        await settle(fixture);
        expect(listbox.getAttribute('aria-activedescendant')).toBe(picker().presetId(3));

        keydown(listbox, 'Enter');
        await settle(fixture);
        expect(picker().activePresetKey()).toBe('thisMonth');

        keydown(listbox, 'Home');
        await settle(fixture);
        keydown(listbox, 'ArrowUp');
        await settle(fixture);
        expect(listbox.getAttribute('aria-activedescendant')).toBe(picker().presetId(0));
        keydown(listbox, ' ');
        await settle(fixture);
        expect(picker().activePresetKey()).toBe('today');

        listbox.blur();
        await settle(fixture);
        expect(listbox.getAttribute('aria-activedescendant')).toBeNull();
    });

    it('starts the keyboard focus on the active preset', async () => {
        const today = startOfToday();
        await create((h) => (h.value = [addDays(today, -1), addDays(today, -1)]));
        await panelShown();
        list()!.focus();
        await settle(fixture);
        expect(list()!.getAttribute('aria-activedescendant')).toBe(picker().presetId(1));
    });

    it('does nothing when disabled', async () => {
        await create((h) => h.disabled.set(true));
        expect(list()!.getAttribute('tabindex')).toBe('-1');
        expect(list()!.getAttribute('aria-disabled')).toBe('true');
        option('today').click();
        await settle(fixture);
        expect(host.value).toBeNull();
    });

    it('sets the value and closes the overlay when a preset is picked in the popup', async () => {
        await create((h) => h.inline.set(false));
        const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        input.focus();
        input.click();
        await settle(fixture);
        expect(picker().overlayVisible()).toBe(true);
        expect(list()).toBeTruthy();
        await panelShown();

        option('yesterday').click();
        await settle(fixture);
        const yesterday = addDays(startOfToday(), -1);
        expect(sameDay((host.value as Date[])[0], yesterday)).toBe(true);
        expect(picker().overlayVisible()).toBe(false);
        expect(input.value).toBe(`${picker().formatDate(yesterday, picker().getDateFormat())} - ${picker().formatDate(yesterday, picker().getDateFormat())}`);
        expect(document.activeElement).toBe(input);
    });

    it('closes the overlay on Escape from the list and keeps the focus in the panel on Tab', async () => {
        await create((h) => h.inline.set(false));
        const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        input.focus();
        await settle(fixture);
        await panelShown();
        const listbox = list()!;
        listbox.focus();
        expect(document.activeElement).toBe(listbox);
        const tab = new KeyboardEvent('keydown', { key: 'Tab', keyCode: 9, bubbles: true, cancelable: true } as KeyboardEventInit);
        listbox.dispatchEvent(tab);
        expect(tab.defaultPrevented).toBe(true);
        expect(picker().contentViewChild()!.nativeElement.contains(document.activeElement)).toBe(true);

        listbox.focus();
        keydown(listbox, 'Escape');
        await settle(fixture);
        expect(picker().overlayVisible()).toBe(false);
        expect(document.activeElement).toBe(input);
    });

    it('takes the labels from the datePresets translation', async () => {
        await create(undefined, [provideExhaustive({ translation: { datePresets: { presetsLabel: 'Raccourcis', today: "Aujourd'hui", presetSelectedMessage: '{2} : du {0} au {1}' } } })]);
        expect(list()!.getAttribute('aria-label')).toBe('Raccourcis');
        expect(option('today').textContent!.trim()).toBe("Aujourd'hui");
        expect(option('yesterday').textContent!.trim()).toBe('Yesterday');
        option('today').click();
        await settle(fixture);
        expect(fixture.nativeElement.querySelector('[aria-live="polite"][aria-atomic="true"]').textContent).toContain("Aujourd'hui : du");
    });

    it('renders a custom preset template', async () => {
        const today = startOfToday();
        await create((h) => {
            h.customTemplate.set(true);
            h.value = [today, today];
        });
        expect(option('today').querySelector('.custom-preset')!.textContent).toBe('Today *');
        expect(option('yesterday').querySelector('.custom-preset')!.textContent).toBe('Yesterday');
    });

    it('passes attributes to the new parts', async () => {
        await create((h) => h.pt.set({ content: { 'data-test': 'content' }, presets: { 'data-test': 'presets' }, presetList: { 'data-test': 'list' }, preset: { 'data-test': 'preset' }, main: { 'data-test': 'main' } }));
        expect(fixture.nativeElement.querySelector('.p-datepicker-content').getAttribute('data-test')).toBe('content');
        expect(fixture.nativeElement.querySelector('.p-datepicker-presets').getAttribute('data-test')).toBe('presets');
        expect(list()!.getAttribute('data-test')).toBe('list');
        expect(option('today').getAttribute('data-test')).toBe('preset');
        expect(fixture.nativeElement.querySelector('.p-datepicker-main').getAttribute('data-test')).toBe('main');
        expect(list()!.getAttribute('data-pc-section')).toBe('presetlist');
    });

    it('selects a preset by its key', async () => {
        await create();
        picker().selectPreset('thisMonth');
        await settle(fixture);
        const today = startOfToday();
        expect((host.value as Date[])[0]).toEqual(new Date(today.getFullYear(), today.getMonth(), 1));
        expect((host.value as Date[])[1]).toEqual(new Date(today.getFullYear(), today.getMonth() + 1, 0));
        picker().selectPreset('unknown');
        expect(host.presetEvents.length).toBe(1);
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DatePicker, FormsModule],
    template: `<p-datepicker [(ngModel)]="value" selectionMode="range" dateFormat="yy-mm-dd" />`
})
class RangeTypingHost {
    value: Date[] | null = null;
}

describe('DatePicker range typing', () => {
    it('reads a range typed with the separator, an en dash or "to"', async () => {
        TestBed.configureTestingModule({ imports: [RangeTypingHost], providers: [provideZonelessChangeDetection(), provideNoopAnimations()] });
        const fixture = TestBed.createComponent(RangeTypingHost);
        await settle(fixture);
        const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        const type = async (text: string) => {
            input.value = text;
            input.dispatchEvent(new Event('input'));
            await settle(fixture);
        };
        await type('2026-01-02 - 2026-01-05');
        expect(fixture.componentInstance.value).toEqual([new Date(2026, 0, 2), new Date(2026, 0, 5)]);
        await type('2026-02-02 – 2026-02-05');
        expect(fixture.componentInstance.value).toEqual([new Date(2026, 1, 2), new Date(2026, 1, 5)]);
        await type('2026-03-02 to 2026-03-05');
        expect(fixture.componentInstance.value).toEqual([new Date(2026, 2, 2), new Date(2026, 2, 5)]);
        await type('2026-04-02');
        expect(fixture.componentInstance.value).toEqual([new Date(2026, 3, 2)]);
        fixture.destroy();
    });
});

describe('DatePicker presets with a DateAdapter', () => {
    let fixture: ComponentFixture<PresetsHost>;

    const option = (key: string) => document.querySelector(`.p-datepicker-preset[data-key="${key}"]`) as HTMLLIElement;

    async function pick(providers: any[], key: string) {
        TestBed.configureTestingModule({ imports: [PresetsHost], providers: [provideZonelessChangeDetection(), provideNoopAnimations(), ...providers] });
        fixture = TestBed.createComponent(PresetsHost);
        fixture.componentInstance.presets.set(['today', 'last7Days', { key: 'fixed', label: 'Fixed', range: ['2026-01-01', '2026-01-31'] }]);
        await settle(fixture);
        option(key).click();
        await settle(fixture);
        return fixture.componentInstance;
    }

    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-12-09T23:30:00Z'));
    });

    afterEach(() => {
        fixture?.destroy();
        vi.useRealTimers();
    });

    it('computes today and the last 7 days in the zone of the Luxon adapter', async () => {
        let host = await pick([provideLuxonDateAdapter({ zone: 'Europe/Paris' })], 'today');
        expect(host.value).toEqual(['2026-12-09T23:00:00.000Z', '2026-12-09T23:00:00.000Z']);
        expect(host.presetEvents[0].value).toEqual(['2026-12-09T23:00:00.000Z', '2026-12-09T23:00:00.000Z']);
        fixture.destroy();
        TestBed.resetTestingModule();

        host = await pick([provideLuxonDateAdapter({ zone: 'Europe/Paris' })], 'last7Days');
        expect(host.value).toEqual(['2026-12-03T23:00:00.000Z', '2026-12-09T23:00:00.000Z']);
    });

    it('computes today in UTC with the native UTC adapter', async () => {
        const host = await pick([provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' })], 'today');
        expect(host.value).toEqual(['2026-12-09T00:00:00.000Z', '2026-12-09T00:00:00.000Z']);
    });

    it('reads the dates of custom presets with the adapter', async () => {
        const host = await pick([provideLuxonDateAdapter({ zone: 'Europe/Paris' })], 'fixed');
        expect(host.value).toEqual(['2025-12-31T23:00:00.000Z', '2026-01-30T23:00:00.000Z']);
    });
});
