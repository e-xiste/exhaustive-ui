import { Component, LOCALE_ID, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { AnimatedNumberAnimationEvent } from '@exhaustive-ui/core/types/animatednumber';
import { AnimatedNumber, animatedNumberParts } from './animatednumber';
import { provideExhaustive } from '@exhaustive-ui/core/config';

@Component({
    standalone: true,
    imports: [AnimatedNumber],
    template: `<p-animatednumber [value]="value()" [animation]="'none'" />`
})
class LegacySelectorHost {
    value = signal(42);
}

describe('AnimatedNumber', () => {
    let fixture: ComponentFixture<AnimatedNumber>;
    let component: AnimatedNumber;
    let host: HTMLElement;

    const hidden = () => host.querySelector('.p-animatednumber-hidden-value') as HTMLElement;
    const number = () => host.querySelector('.p-animatednumber-number') as HTMLElement;
    const columns = () => Array.from(number().children).filter((el) => !el.hasAttribute('data-p-leaving')) as HTMLElement[];
    const digits = () => Array.from(host.querySelectorAll<HTMLElement>('.p-animatednumber-digit:not([data-p-leaving])'));
    const visibleText = () =>
        columns()
            .map((el) => el.firstElementChild!.textContent)
            .join('');
    const reels = () => Array.from(host.querySelectorAll<HTMLElement>('.p-animatednumber-digit > [aria-hidden="true"]'));
    const byKey = (key: string) => number().querySelector(`[data-key="${key}"]:not([data-p-leaving])`) as HTMLElement | null;

    const set = async (inputs: Record<string, unknown>) => {
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        await fixture.whenStable();
    };

    const create = async (inputs: Record<string, unknown> = {}, providers: unknown[] = []) => {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
            imports: [AnimatedNumber, LegacySelectorHost],
            animationsEnabled: true,
            providers: [provideZonelessChangeDetection(), ...(providers as never[])]
        }).compileComponents();
        fixture = TestBed.createComponent(AnimatedNumber);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        fixture.autoDetectChanges();
        await fixture.whenStable();
    };

    const frames = (n = 2) =>
        new Promise<void>((resolve) => {
            const step = (left: number) => (left <= 0 ? resolve() : requestAnimationFrame(() => step(left - 1)));

            step(n);
        });

    const originalMatchMedia = window.matchMedia;
    const originalIntersectionObserver = window.IntersectionObserver;

    afterEach(() => {
        window.matchMedia = originalMatchMedia;
        window.IntersectionObserver = originalIntersectionObserver;
        fixture?.destroy();
    });

    describe('animatedNumberParts', () => {
        const parts = (locale: string, value: number, options: Intl.NumberFormatOptions = {}) => animatedNumberParts(new Intl.NumberFormat(locale, options), value);

        it('keys integer digits from the decimal separator and fraction digits after it', () => {
            const result = parts('en-US', 1234.5, { minimumFractionDigits: 1 });

            expect(result.map((p) => p.key)).toEqual(['i3', 'g3', 'i2', 'i1', 'i0', 'd', 'f0']);
            expect(result.filter((p) => p.kind === 'digit').map((p) => p.digit)).toEqual([1, 2, 3, 4, 5]);
        });

        it('keeps the keys of the ones and tens when a digit is added on the left', () => {
            const small = parts('en-US', 99).map((p) => p.key);
            const large = parts('en-US', 100).map((p) => p.key);

            expect(small).toEqual(['i1', 'i0']);
            expect(large).toEqual(['i2', 'i1', 'i0']);
        });

        it('turns currency, sign, percent and compact parts into symbols', () => {
            const currency = parts('en-US', -12.5, { style: 'currency', currency: 'USD' });

            expect(currency.map((p) => p.text).join('')).toBe('-$12.50');
            expect(currency.find((p) => p.type === 'minusSign')!.kind).toBe('symbol');
            expect(currency.find((p) => p.type === 'currency')!.kind).toBe('symbol');

            const compact = parts('en-US', 12345, { notation: 'compact' });

            expect(compact.map((p) => p.text).join('')).toBe('12K');
            expect(compact.at(-1)!.type).toBe('compact');

            expect(parts('en-US', 0.25, { style: 'percent' }).at(-1)!.type).toBe('percentSign');
        });

        it('reads the digits of other numbering systems', () => {
            const arabic = parts('ar-EG', 25);

            expect(arabic.filter((p) => p.kind === 'digit').map((p) => p.digit)).toEqual([2, 5]);
            expect(arabic.map((p) => p.text).join('')).toBe('٢٥');
        });

        it('has no parts without a value', () => {
            expect(animatedNumberParts(new Intl.NumberFormat('en-US'), undefined)).toEqual([]);
        });
    });

    describe('Rendering', () => {
        beforeEach(async () => {
            await create({ value: 1234.5, locale: 'en-US' });
        });

        it('renders the formatted value as digits and symbols', () => {
            expect(host.classList).toContain('p-animatednumber');
            expect(host.classList).toContain('p-component');
            expect(visibleText()).toBe('1,234.5');
            expect(number().textContent).toBe('1,234.5');
            expect(host.textContent).toBe('1,234.51,234.5');
            expect(digits().length).toBe(5);
            expect(host.querySelectorAll('.p-animatednumber-symbol').length).toBe(2);
            expect(byKey('i3')!.dataset['digit']).toBe('1');
        });

        it('hides the animated digits from assistive technologies and keeps the final value in a hidden text', () => {
            expect(number().getAttribute('aria-hidden')).toBe('true');
            expect(hidden().textContent).toBe('1,234.5');
            expect(hidden().getAttribute('aria-hidden')).toBeNull();
            expect(hidden().style.position).toBe('absolute');
            expect(hidden().style.userSelect).toBe('none');
        });

        it('has no live region by default and a polite one with announce', async () => {
            expect(hidden().getAttribute('aria-live')).toBeNull();

            await set({ announce: true });

            expect(hidden().getAttribute('aria-live')).toBe('polite');
            expect(hidden().getAttribute('aria-atomic')).toBe('true');
        });

        it('renders the prefix and the suffix, hidden, and includes them in the hidden text', async () => {
            await set({ prefix: '≈ ', suffix: ' pts' });

            const prefix = host.querySelector('.p-animatednumber-prefix')!;
            const suffix = host.querySelector('.p-animatednumber-suffix')!;

            expect(prefix.textContent).toBe('≈ ');
            expect(prefix.getAttribute('aria-hidden')).toBe('true');
            expect(suffix.textContent).toBe(' pts');
            expect(hidden().textContent).toBe('≈ 1,234.5 pts');
        });

        it('renders nothing without a value', async () => {
            await set({ value: null });

            expect(columns().length).toBe(0);
            expect(hidden().textContent).toBe('');
        });

        it('uses tabular figures', () => {
            expect(getComputedStyle(host).fontVariantNumeric).toContain('tabular-nums');
        });

        it('matches the legacy selector', async () => {
            const legacy = TestBed.createComponent(LegacySelectorHost);

            legacy.autoDetectChanges();
            await legacy.whenStable();
            const el = legacy.nativeElement.querySelector('p-animatednumber') as HTMLElement;

            expect(el.classList).toContain('p-animatednumber');
            expect(el.querySelector('.p-animatednumber-hidden-value')!.textContent).toBe('42');
            legacy.destroy();
        });
    });

    describe('Formatting', () => {
        it('formats currencies, percents, units and compact numbers', async () => {
            await create({ value: 1234.5, locale: 'en-US', format: { style: 'currency', currency: 'EUR' } });
            expect(hidden().textContent).toBe('€1,234.50');

            await set({ value: 0.256, format: { style: 'percent', maximumFractionDigits: 1 } });
            expect(hidden().textContent).toBe('25.6%');

            await set({ value: 1530000, format: { notation: 'compact', maximumFractionDigits: 1 } });
            expect(hidden().textContent).toBe('1.5M');

            await set({ value: 42, format: { style: 'unit', unit: 'kilometer-per-hour' } });
            expect(hidden().textContent).toBe('42 km/h');
        });

        it('shows the sign with signDisplay', async () => {
            await create({ value: 3.2, locale: 'en-US', format: { signDisplay: 'always' } });

            expect(visibleText()).toBe('+3.2');
        });

        it('follows the locale input', async () => {
            await create({ value: 1234.5, locale: 'de-DE', format: { minimumFractionDigits: 2 } });

            expect(hidden().textContent).toBe('1.234,50');
        });

        it('defaults to the LOCALE_ID of the application', async () => {
            await create({ value: 1234.5 }, [{ provide: LOCALE_ID, useValue: 'fr-FR' }]);

            expect(hidden().textContent).toBe('1 234,5');
            expect(byKey('g3')!.textContent).toBe(' ');
        });

        it('falls back to a valid format when the options are invalid', async () => {
            await create({ value: 12, locale: 'en-US', format: { style: 'currency' } as Intl.NumberFormatOptions });

            expect(hidden().textContent).toBe('12');
        });
    });

    describe('Roll animation', () => {
        beforeEach(async () => {
            await create({ value: 120, locale: 'en-US', duration: 400 });
        });

        it('rolls the changed digits with a reel of the digits in between', async () => {
            await set({ value: 145 });

            expect(visibleText()).toBe('145');
            const tens = byKey('i1')!;
            const ones = byKey('i0')!;
            const hundreds = byKey('i2')!;

            expect(tens.querySelector(':scope > [aria-hidden="true"]')!.textContent).toBe('234');
            expect(ones.querySelector(':scope > [aria-hidden="true"]')!.textContent).toBe('012345');
            expect(hundreds.querySelector(':scope > [aria-hidden="true"]')).toBeNull();
            expect(tens.firstElementChild!.getAttribute('style')).toContain('visibility: hidden');
            expect(tens.classList).toContain('p-animatednumber-digit-rolling');
            expect(tens.style.clipPath).toBe('inset(0px)');
            expect(tens.querySelector(':scope > [aria-hidden="true"]')!.getAnimations().length).toBe(1);
        });

        it('removes the reels when the animation ends', async () => {
            await set({ duration: 40 });
            await set({ value: 121 });
            expect(reels().length).toBe(1);

            await vi.waitFor(() => expect(reels().length).toBe(0));
            expect(byKey('i0')!.classList).not.toContain('p-animatednumber-digit-rolling');
            expect(byKey('i0')!.firstElementChild!.getAttribute('style') ?? '').not.toContain('hidden');
        });

        it('rolls down when the value decreases', async () => {
            await set({ value: 117 });

            // the ones roll down from 0 to 7 through 9 and 8: the reel lists 7 8 9 0 and starts at its bottom
            expect(byKey('i0')!.querySelector(':scope > [aria-hidden="true"]')!.textContent).toBe('7890');
            expect(byKey('i1')!.querySelector(':scope > [aria-hidden="true"]')!.textContent).toBe('12');
        });

        it('rolls the way the trend says', async () => {
            await set({ trend: 'up', value: 117 });

            // always up: the ones go 0 to 7 upwards, the tens wrap from 2 through 9 and 0 to 1
            expect(byKey('i0')!.querySelector(':scope > [aria-hidden="true"]')!.textContent).toBe('01234567');
            expect(byKey('i1')!.querySelector(':scope > [aria-hidden="true"]')!.textContent).toBe('2345678901');

            await set({ trend: 'down', value: 128 });
            expect(byKey('i0')!.querySelector(':scope > [aria-hidden="true"]')!.textContent!.startsWith('8')).toBe(true);
        });

        it('animates digits that enter and leave', async () => {
            await set({ value: 1200 });

            const thousands = byKey('i3')!;
            const group = byKey('g3')!;

            expect(thousands.getAnimations().length).toBe(1);
            expect(group.getAnimations().length).toBe(1);

            await set({ value: 12 });

            const leaving = Array.from(number().querySelectorAll('[data-p-leaving]'));

            expect(leaving.length).toBeGreaterThan(0);
            expect(visibleText()).toBe('12');
            await set({ duration: 40 });
        });

        it('removes the parts that leave after their animation', async () => {
            await set({ duration: 40 });
            await set({ value: 5 });

            await vi.waitFor(() => expect(number().querySelectorAll('[data-p-leaving]').length).toBe(0));
            expect(number().children.length).toBe(1);
        });

        it('starts a new roll from the digit shown when the value changes during a roll', async () => {
            await set({ duration: 2000, easing: 'linear' });
            await set({ value: 129 });
            await new Promise((resolve) => setTimeout(resolve, 1000));
            await set({ value: 120 });

            const reel = byKey('i0')!.querySelector(':scope > [aria-hidden="true"]')!.textContent!;

            // halfway between 0 and 9, the ones show about 4 or 5 and roll back down to 0
            expect(reel.startsWith('0')).toBe(true);
            expect(reel.length).toBeGreaterThanOrEqual(4);
            expect(reel.length).toBeLessThanOrEqual(7);
            expect(reels().length).toBe(1);
        });

        it('emits the start and the end of the animation', async () => {
            const events: string[] = [];
            const payloads: AnimatedNumberAnimationEvent[] = [];

            component.onAnimationStart.subscribe((e) => {
                events.push('start');
                payloads.push(e);
            });
            component.onAnimationEnd.subscribe(() => events.push('end'));
            await set({ duration: 40 });
            await set({ value: 125 });

            expect(events).toEqual(['start']);
            expect(payloads[0]).toEqual({ from: 120, to: 125, animation: 'roll' });
            await vi.waitFor(() => expect(events).toEqual(['start', 'end']));
        });

        it('does not animate a change of the format', async () => {
            await set({ format: { minimumFractionDigits: 1 } });

            expect(visibleText()).toBe('120.0');
            expect(reels().length).toBe(0);
        });

        it('falls back to the default easing when the easing is invalid', async () => {
            await set({ easing: 'not-an-easing', value: 130 });

            expect(reels().length).toBe(1);
        });

        it('cancels the animations when destroyed', async () => {
            await set({ value: 199 });
            const reel = reels()[0];

            fixture.destroy();
            expect(reel.getAnimations().length).toBe(0);
        });
    });

    describe('Count animation', () => {
        it('counts through rounded intermediate values to the new value', async () => {
            await create({ value: 0, locale: 'en-US', animation: 'count', duration: 300, easing: 'linear' });
            const seen = new Set<string>();
            const ends: AnimatedNumberAnimationEvent[] = [];

            component.onAnimationEnd.subscribe((e) => ends.push(e));
            await set({ value: 1000 });

            expect(hidden().textContent).toBe('1,000');
            expect(reels().length).toBe(0);
            await vi.waitFor(
                async () => {
                    await fixture.whenStable();
                    seen.add(visibleText());
                    expect(visibleText()).toBe('1,000');
                },
                { timeout: 2000, interval: 16 }
            );

            const intermediate = Array.from(seen).filter((text) => text !== '1,000' && text !== '0');

            expect(intermediate.length).toBeGreaterThan(0);
            expect(intermediate.every((text) => !text.includes('.'))).toBe(true);
            await vi.waitFor(() => expect(ends).toEqual([{ from: 0, to: 1000, animation: 'count' }]));
        });

        it('keeps the width of the widest value while counting', async () => {
            await create({ value: 5, locale: 'en-US', animation: 'count', duration: 400 });
            await set({ value: 50000 });
            await frames(2);

            expect(number().style.minWidth).not.toBe('');
            await vi.waitFor(() => expect(number().style.minWidth).toBe(''), { timeout: 2000 });
        });
    });

    describe('No animation', () => {
        it('shows the new value at once with animation none', async () => {
            await create({ value: 1, locale: 'en-US', animation: 'none' });
            await set({ value: 99 });

            expect(visibleText()).toBe('99');
            expect(reels().length).toBe(0);
            expect(byKey('i1')!.getAnimations().length).toBe(0);
        });

        it('shows the new value at once when the user prefers reduced motion', async () => {
            window.matchMedia = ((query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
            await create({ value: 1, locale: 'en-US' });
            const starts: unknown[] = [];

            component.onAnimationStart.subscribe((e) => starts.push(e));
            await set({ value: 99 });

            expect(visibleText()).toBe('99');
            expect(reels().length).toBe(0);
            expect(starts.length).toBe(0);
        });

        it('shows the first value at once', async () => {
            await create({ value: 500, locale: 'en-US' });

            expect(reels().length).toBe(0);
            expect(digits().every((d) => d.getAnimations().length === 0)).toBe(true);
        });
    });

    describe('Trend', () => {
        it('reflects the direction of the last change and colors it with trendColors', async () => {
            await create({ value: 10, locale: 'en-US', animation: 'none' });

            expect(host.classList).not.toContain('p-animatednumber-up');
            await set({ value: 12 });
            expect(host.classList).toContain('p-animatednumber-up');
            expect(host.classList).not.toContain('p-animatednumber-colored');

            await set({ trendColors: true });
            expect(host.classList).toContain('p-animatednumber-colored');
            expect(host.getAttribute('data-p')).toContain('up');
            await set({ value: 8 });
            expect(host.classList).toContain('p-animatednumber-down');
            expect(host.classList).not.toContain('p-animatednumber-up');
        });

        it('takes the up and down colors from the design tokens', async () => {
            await create({ value: 10, locale: 'en-US', trendColors: true });
            const rules = Array.from(document.styleSheets).flatMap((sheet) => {
                try {
                    return Array.from(sheet.cssRules) as CSSStyleRule[];
                } catch {
                    return [];
                }
            });

            expect(rules.find((rule) => rule.selectorText === '.p-animatednumber-colored.p-animatednumber-up')?.style.color).toContain('--p-animatednumber-up-color');
            expect(rules.find((rule) => rule.selectorText === '.p-animatednumber-colored.p-animatednumber-down')?.style.color).toContain('--p-animatednumber-down-color');
        });
    });

    describe('Starting value and visibility', () => {
        it('animates from the from value after the first frame', async () => {
            const starts: AnimatedNumberAnimationEvent[] = [];

            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
            fixture = TestBed.createComponent(AnimatedNumber);
            component = fixture.componentInstance;
            host = fixture.nativeElement;
            component.onAnimationStart.subscribe((e) => starts.push(e));
            fixture.componentRef.setInput('locale', 'en-US');
            fixture.componentRef.setInput('value', 250);
            fixture.componentRef.setInput('from', 0);
            fixture.autoDetectChanges();

            await vi.waitFor(() => expect(starts).toEqual([{ from: 0, to: 250, animation: 'roll' }]));
            await fixture.whenStable();
            expect(visibleText()).toBe('250');
            expect(hidden().textContent).toBe('250');
        });

        it('waits for the number to scroll into view with animateOnVisible', async () => {
            let callback: IntersectionObserverCallback | undefined;
            const observed: Element[] = [];
            let disconnected = false;

            window.IntersectionObserver = class {
                constructor(cb: IntersectionObserverCallback) {
                    callback = cb;
                }

                observe(el: Element) {
                    observed.push(el);
                }

                disconnect() {
                    disconnected = true;
                }

                unobserve() {}

                takeRecords() {
                    return [];
                }
            } as unknown as typeof IntersectionObserver;

            await create({ value: 900, locale: 'en-US', animateOnVisible: true, from: 100 });
            await fixture.whenStable();

            expect(observed).toEqual([host]);
            expect(visibleText()).toBe('100');
            expect(hidden().textContent).toBe('900');

            await set({ value: 950 });
            expect(visibleText()).toBe('100');

            callback!([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
            await fixture.whenStable();

            expect(disconnected).toBe(true);
            expect(visibleText()).toBe('950');
            expect(reels().length).toBeGreaterThan(0);
        });
    });

    describe('Server rendering', () => {
        it('renders the final value without animation on the server', async () => {
            await create({ value: 900, locale: 'en-US', from: 0, animateOnVisible: true }, [{ provide: PLATFORM_ID, useValue: 'server' }]);

            expect(visibleText()).toBe('900');
            expect(hidden().textContent).toBe('900');

            await set({ value: 901 });
            expect(visibleText()).toBe('901');
            expect(reels().length).toBe(0);
        });
    });

    describe('Pass through and unstyled', () => {
        it('passes attributes to the parts', async () => {
            await create({
                value: 1.5,
                locale: 'en-US',
                prefix: '$',
                suffix: 'M',
                pt: {
                    root: { 'data-test': 'root' },
                    hiddenValue: { 'data-test': 'hidden' },
                    prefix: { 'data-test': 'prefix' },
                    number: { 'data-test': 'number' },
                    digit: { 'data-test': 'digit' },
                    symbol: { 'data-test': 'symbol' },
                    suffix: { 'data-test': 'suffix' }
                }
            });

            expect(host.getAttribute('data-test')).toBe('root');
            expect(host.querySelector('[data-test="hidden"]')!.textContent).toBe('$1.5M');
            expect(host.querySelector('[data-test="prefix"]')!.textContent).toBe('$');
            expect(host.querySelector('[data-test="number"]')).not.toBeNull();
            expect(host.querySelectorAll('[data-test="digit"]').length).toBe(2);
            expect(host.querySelectorAll('[data-test="symbol"]').length).toBe(1);
            expect(host.querySelector('[data-test="suffix"]')!.textContent).toBe('M');
        });

        it('has no classes when unstyled, keeps the hidden text hidden and still rolls', async () => {
            await create({ value: 1, locale: 'en-US', unstyled: true });

            expect(host.classList).not.toContain('p-animatednumber');
            expect(host.querySelector('.p-animatednumber-digit')).toBeNull();
            const hiddenText = host.firstElementChild as HTMLElement;

            expect(hiddenText.style.position).toBe('absolute');
            expect(hiddenText.style.clipPath).toBe('inset(50%)');

            await set({ value: 3 });
            const column = host.querySelector('[data-key="i0"]') as HTMLElement;
            const reel = column.querySelector(':scope > [aria-hidden="true"]') as HTMLElement;

            expect(reel.textContent).toBe('123');
            expect(reel.className).toBe('');
            expect(reel.style.position).toBe('absolute');
            expect(column.style.position).toBe('relative');
        });
    });
});

describe('AnimatedNumber - locale (i18n)', () => {
    const create = (providers: unknown[] = [], inputs: Record<string, unknown> = {}) => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [AnimatedNumber], providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
        const fixture = TestBed.createComponent(AnimatedNumber);
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        return fixture;
    };

    it('formats with the locale of provideExhaustive before LOCALE_ID, and its own locale first', () => {
        const fixture = create([provideExhaustive({ locale: 'de' }), { provide: LOCALE_ID, useValue: 'en-US' }], { value: 1234.5 });
        expect(fixture.componentInstance.text()).toBe('1.234,5');
        fixture.componentRef.setInput('locale', 'en-US');
        expect(fixture.componentInstance.text()).toBe('1,234.5');
    });
});
