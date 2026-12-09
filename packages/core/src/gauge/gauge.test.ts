import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import type { GaugeCenterTemplateContext, GaugeRange } from '@exhaustive-ui/core/types/gauge';
import { Gauge } from './gauge';
import { activeRange, arcExtremeAngles, arcPath, fractionOf, niceStep, polar, resolveRanges, scaleTicks } from './gauge.utils';

const RANGES: GaugeRange[] = [
    { from: 0, to: 60, label: 'Good' },
    { from: 60, to: 85, label: 'Warning' },
    { from: 85, to: 100, label: 'Critical' }
];

@Component({
    standalone: true,
    imports: [Gauge],
    template: `
        <p-gauge [value]="value()" [ranges]="ranges" [type]="type()">
            <ng-template #center let-value let-percent="percent" let-range="range" let-formatted="formattedValue">
                <span class="center-value">{{ value }}|{{ percent }}|{{ formatted }}|{{ range?.label }}</span>
            </ng-template>
        </p-gauge>
    `
})
class CenterTemplateHost {
    value = signal<number | null>(72);
    type = signal<'arc' | 'radial' | 'linear'>('arc');
    ranges = RANGES;
}

describe('Gauge utilities', () => {
    it('places points clockwise from the top', () => {
        expect(polar(100, 100, 10, 0)).toEqual({ x: 100, y: 90 });
        expect(polar(100, 100, 10, 90)).toEqual({ x: 110, y: 100 });
        expect(polar(100, 100, 10, 180)).toEqual({ x: 100, y: 110 });
        expect(polar(100, 100, 10, -90)).toEqual({ x: 90, y: 100 });
    });

    it('draws arcs with the right flags and direction', () => {
        expect(arcPath(100, 100, 50, -90, 90)).toBe('M 50 100 A 50 50 0 0 1 150 100');
        expect(arcPath(100, 100, 50, -135, 135)).toContain(' 0 1 1 ');
        expect(arcPath(100, 100, 50, 90, -90)).toBe('M 150 100 A 50 50 0 0 0 50 100');
        expect(arcPath(100, 100, 50, 0, 0)).toBe('');
        expect(arcPath(100, 100, 50, 0, 360)).toContain(' 0 1 1 ');
    });

    it('lists the extreme angles of an arc', () => {
        expect(arcExtremeAngles(-90, 90)).toEqual([-90, 90, -90, 0, 90]);
        expect(arcExtremeAngles(-135, 135)).toEqual([-135, 135, -90, 0, 90]);
    });

    it('computes the fraction of a value, clamped', () => {
        expect(fractionOf(50, 0, 200)).toBe(0.25);
        expect(fractionOf(-10, 0, 100)).toBe(0);
        expect(fractionOf(150, 0, 100)).toBe(1);
        expect(fractionOf(5, 10, 10)).toBe(0);
        expect(fractionOf(NaN, 0, 10)).toBe(0);
    });

    it('chooses round steps', () => {
        expect(niceStep(100, 10)).toBe(10);
        expect(niceStep(100, 5)).toBe(20);
        expect(niceStep(1, 10)).toBe(0.1);
        expect(niceStep(240, 10)).toBe(25);
        expect(niceStep(7, 10)).toBe(1);
        expect(niceStep(0, 10)).toBe(1);
    });

    it('computes the ticks of a scale', () => {
        const { major, minor } = scaleTicks(0, 100, {}, 10, 5);

        expect(major).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
        expect(minor.length).toBe(40);
        expect(minor.slice(0, 4)).toEqual([2, 4, 6, 8]);
        expect(scaleTicks(0, 1, { step: 0.25 }, 10, 1)).toEqual({ major: [0, 0.25, 0.5, 0.75, 1], minor: [] });
        expect(scaleTicks(5, 95, { step: 20 }, 10, 2)).toEqual({ major: [20, 40, 60, 80], minor: [10, 30, 50, 70, 90] });
        expect(scaleTicks(0, 100, { ticks: [100, 0, 50, 150, 50] }, 10, 1).major).toEqual([0, 50, 100]);
        expect(scaleTicks(0, 100, { ticks: [0, 30, 100], minorTicks: 2 }, 10, 1).minor).toEqual([15, 65]);
        expect(scaleTicks(10, 10, {}, 10, 5)).toEqual({ major: [], minor: [] });
        expect(scaleTicks(0, 1e9, { step: 1 }, 10, 5).major.length).toBe(11);
    });

    it('resolves and clamps the ranges with automatic severities', () => {
        const ranges = resolveRanges([{ from: -20, to: 50 }, { from: 90, to: 50, color: '#123456' }, { from: 90 }, { from: 40, to: 40 }, { from: 10, to: 20, severity: 'info' }], 0, 100);

        expect(ranges.map((range) => [range.from, range.to, range.severity, range.index])).toEqual([
            [0, 50, 'success', 0],
            [50, 90, 'success', 1],
            [90, 100, 'warn', 2],
            [10, 20, 'info', 4]
        ]);
        expect(resolveRanges(undefined, 0, 100)).toEqual([]);
    });

    it('finds the range of a value, the higher one at a shared bound', () => {
        const ranges = resolveRanges(RANGES, 0, 100);

        expect(activeRange(ranges, 30)?.label).toBe('Good');
        expect(activeRange(ranges, 60)?.label).toBe('Warning');
        expect(activeRange(ranges, 100)?.label).toBe('Critical');
        expect(activeRange(ranges, null)).toBeNull();
        expect(activeRange(resolveRanges([{ from: 10, to: 20 }], 0, 100), 5)).toBeNull();
    });
});

describe('Gauge', () => {
    let fixture: ComponentFixture<Gauge>;
    let component: Gauge;
    let host: HTMLElement;

    const svg = () => host.querySelector('svg') as SVGSVGElement;
    const valuePath = () => host.querySelector('.p-gauge-value') as SVGPathElement | null;
    const valueText = () => host.querySelector('.p-gauge-value-text')?.textContent?.trim();
    const rangeLabel = () => host.querySelector('.p-gauge-range-label')?.textContent?.trim();
    const set = async (inputs: Record<string, unknown>) => {
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        await fixture.whenStable();
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Gauge, CenterTemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(Gauge);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        fixture.componentRef.setInput('value', 72);
        await fixture.whenStable();
    });

    describe('Accessibility', () => {
        it('is a meter with its value, bounds and default name', () => {
            expect(host.getAttribute('role')).toBe('meter');
            expect(host.getAttribute('aria-valuenow')).toBe('72');
            expect(host.getAttribute('aria-valuemin')).toBe('0');
            expect(host.getAttribute('aria-valuemax')).toBe('100');
            expect(host.getAttribute('aria-valuetext')).toBe('72');
            expect(host.getAttribute('aria-label')).toBe('Gauge');
            expect(host.hasAttribute('tabindex')).toBe(false);
            expect(svg().getAttribute('aria-hidden')).toBe('true');
        });

        it('reads the label of the range with the value', async () => {
            await set({ ranges: RANGES, valueFormatter: (value: number) => `${value} %` });

            expect(host.getAttribute('aria-valuetext')).toBe('72 %, Warning');
            expect(valueText()).toBe('72 %');
            expect(rangeLabel()).toBe('Warning');
        });

        it('takes a custom value text and name', async () => {
            await set({ ariaValueText: 'Seventy-two percent', ariaLabel: 'CPU' });

            expect(host.getAttribute('aria-valuetext')).toBe('Seventy-two percent');
            expect(host.getAttribute('aria-label')).toBe('CPU');
        });

        it('is labelled by its visible caption', async () => {
            await set({ label: 'Memory' });
            const caption = host.querySelector('.p-gauge-label')!;

            expect(caption.textContent!.trim()).toBe('Memory');
            expect(host.getAttribute('aria-labelledby')).toBe(caption.id);
            expect(host.hasAttribute('aria-label')).toBe(false);

            await set({ ariaLabel: 'Memory used' });
            expect(host.getAttribute('aria-label')).toBe('Memory used');
            expect(host.hasAttribute('aria-labelledby')).toBe(false);

            await set({ ariaLabelledBy: 'external' });
            expect(host.getAttribute('aria-labelledby')).toBe('external');
            expect(host.hasAttribute('aria-label')).toBe(false);
        });

        it('falls back to the img role with the value in the name', async () => {
            await set({ role: 'img', ranges: RANGES, label: 'Disk' });

            expect(host.getAttribute('role')).toBe('img');
            expect(host.getAttribute('aria-label')).toBe('Disk: 72, Warning');
            for (const name of ['aria-valuenow', 'aria-valuemin', 'aria-valuemax', 'aria-valuetext', 'aria-labelledby']) expect(host.hasAttribute(name)).toBe(false);
        });

        it('translates its texts', async () => {
            await set({ labels: { gauge: 'Jauge', noValue: 'Aucune valeur' }, value: null });

            expect(host.getAttribute('aria-label')).toBe('Jauge');
            expect(host.getAttribute('aria-valuetext')).toBe('Aucune valeur');
            expect(valueText()).toBe('Aucune valeur');
        });

        it('has no value without value', async () => {
            await set({ value: null });

            expect(host.hasAttribute('aria-valuenow')).toBe(false);
            expect(host.getAttribute('aria-valuetext')).toBe('No value');
            expect(valuePath()!.getAttribute('visibility')).toBe('hidden');
        });
    });

    describe('Translation', () => {
        it('uses the gauge section of the translation and follows its changes', async () => {
            const config = TestBed.inject(Exhaustive);

            config.setTranslation({ gauge: { gauge: 'Jauge', noValue: 'Aucune valeur' } });
            await set({ value: null });
            expect(host.getAttribute('aria-label')).toBe('Jauge');
            expect(host.getAttribute('aria-valuetext')).toBe('Aucune valeur');
            expect(valueText()).toBe('Aucune valeur');

            config.setTranslation({ gauge: { gauge: 'Messuhr', noValue: 'Kein Wert' } });
            await fixture.whenStable();
            expect(host.getAttribute('aria-label')).toBe('Messuhr');
            expect(host.getAttribute('aria-valuetext')).toBe('Kein Wert');
        });

        it('prefers the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ gauge: { gauge: 'Jauge', noValue: 'Aucune valeur' } });
            await set({ labels: { gauge: 'Compteur' }, value: null });
            expect(host.getAttribute('aria-label')).toBe('Compteur');
            expect(host.getAttribute('aria-valuetext')).toBe('Aucune valeur');
        });
    });

    describe('Value', () => {
        it('clamps the value and accepts strings', async () => {
            await set({ value: 150 });
            expect(host.getAttribute('aria-valuenow')).toBe('100');
            await set({ value: '-5' });
            expect(host.getAttribute('aria-valuenow')).toBe('0');
            expect(valuePath()!.getAttribute('visibility')).toBe('hidden');
            await set({ value: 'abc' });
            expect(host.hasAttribute('aria-valuenow')).toBe(false);
        });

        it('swaps a minimum greater than the maximum', async () => {
            await set({ min: 200, max: 100, value: 150 });

            expect(host.getAttribute('aria-valuemin')).toBe('100');
            expect(host.getAttribute('aria-valuemax')).toBe('200');
            expect(component.fraction()).toBe(0.5);
        });

        it('formats the value for the locale by default', async () => {
            await set({ value: 1234.5678, max: 10000 });

            expect(valueText()).toBe('1,234.57');
        });

        it('fills the arc up to the value', async () => {
            expect(valuePath()!.getAttribute('pathLength')).toBe('1000');
            expect(valuePath()!.style.strokeDasharray).toBe('720, 1000');
            await set({ value: 25 });
            expect(valuePath()!.style.strokeDasharray).toBe('250, 1000');
            expect(valuePath()!.hasAttribute('visibility')).toBe(false);
        });

        it('hides the value with showValue', async () => {
            await set({ showValue: false, ranges: RANGES });

            expect(host.querySelector('.p-gauge-value-text')).toBeNull();
            expect(host.querySelector('.p-gauge-range-label')).toBeNull();
            expect(host.getAttribute('aria-valuetext')).toBe('72, Warning');
        });
    });

    describe('Arc', () => {
        it('is a half circle by default, its viewBox fitted to the drawing', () => {
            const [x, y, width, height] = svg().getAttribute('viewBox')!.split(' ').map(Number);

            expect([x, y]).toEqual([0, 0]);
            expect(width).toBeCloseTo(200, 0);
            expect(height).toBeGreaterThan(98);
            expect(height).toBeLessThan(120);
            expect(host.querySelector('.p-gauge-track')!.getAttribute('d')).toContain(' A 90 90 0 0 1 ');
            expect(host.classList).toContain('p-gauge-arc');
        });

        it('follows custom angles and the reverse direction', async () => {
            await set({ startAngle: -120, endAngle: 120 });
            expect(host.querySelector('.p-gauge-track')!.getAttribute('d')).toContain(' 0 1 1 ');
            await set({ reverse: true });
            expect(valuePath()!.getAttribute('d')).toContain(' 0 1 0 ');
            expect(component.model().centerAbove).toBe(false);
        });

        it('uses the default angles when they are equal', async () => {
            await set({ startAngle: 30, endAngle: 30 });

            expect(host.querySelector('.p-gauge-track')!.getAttribute('d')).toContain(' A 90 90 0 0 1 ');
        });

        it('draws a scale only when asked', async () => {
            expect(host.querySelectorAll('.p-gauge-tick-major').length).toBe(0);
            await set({ scale: true });
            expect(host.querySelectorAll('.p-gauge-tick-major').length).toBe(6);
            expect(host.querySelectorAll('.p-gauge-tick-label').length).toBe(6);
            expect(host.querySelectorAll('.p-gauge-tick-minor').length).toBe(0);
        });

        it('has a thickness', async () => {
            await set({ thickness: 30 });

            expect(host.querySelector('.p-gauge-track')!.getAttribute('stroke-width')).toBe('30');
            expect(valuePath()!.getAttribute('stroke-width')).toBe('30');
        });
    });

    describe('Ranges', () => {
        it('draws the ranges with the theme colors in order', async () => {
            await set({ ranges: RANGES });
            const ranges = Array.from(host.querySelectorAll('.p-gauge-range'));

            expect(ranges.length).toBe(3);
            expect(ranges.map((range) => range.getAttribute('data-p-severity'))).toEqual(['success', 'warn', 'danger']);
            expect(ranges[1].classList).toContain('p-gauge-range-warn');
            expect(valuePath()!.classList).toContain('p-gauge-value-warn');
        });

        it('takes custom colors and severities', async () => {
            await set({
                ranges: [
                    { to: 50, color: 'rgb(1, 2, 3)', label: 'Low' },
                    { from: 50, severity: 'info', label: 'High' }
                ]
            });
            const ranges = host.querySelectorAll<SVGPathElement>('.p-gauge-range');

            expect(ranges[0].style.stroke).toBe('rgb(1, 2, 3)');
            expect(ranges[1].getAttribute('data-p-severity')).toBe('info');
            expect(valuePath()!.classList).toContain('p-gauge-value-info');

            await set({ value: 10 });
            expect(valuePath()!.style.stroke).toBe('rgb(1, 2, 3)');
            expect(rangeLabel()).toBe('Low');
        });

        it('keeps the value color with colorByRange off or a color', async () => {
            await set({ ranges: RANGES, colorByRange: false });
            expect(valuePath()!.classList).not.toContain('p-gauge-value-warn');

            await set({ colorByRange: true, color: 'rgb(9, 9, 9)' });
            expect(valuePath()!.style.stroke).toBe('rgb(9, 9, 9)');
            expect(valuePath()!.classList).not.toContain('p-gauge-value-warn');
        });

        it('shows no range label outside the ranges', async () => {
            await set({ ranges: [{ from: 80, to: 100, label: 'High' }], value: 20 });

            expect(rangeLabel()).toBe('');
            expect(host.getAttribute('aria-valuetext')).toBe('20');
        });
    });

    describe('Radial', () => {
        beforeEach(async () => {
            await set({ type: 'radial' });
        });

        it('draws a dial with ticks, labels and a needle', () => {
            expect(host.classList).toContain('p-gauge-radial');
            expect(host.querySelectorAll('.p-gauge-tick-major').length).toBe(11);
            expect(host.querySelectorAll('.p-gauge-tick-minor').length).toBe(40);
            expect(Array.from(host.querySelectorAll('.p-gauge-tick-label')).map((label) => label.textContent!.trim())).toEqual(['0', '10', '20', '30', '40', '50', '60', '70', '80', '90', '100']);
            expect(host.querySelector('.p-gauge-value')).toBeNull();
            expect(host.querySelector('.p-gauge-needle-cap')).not.toBeNull();
        });

        it('rotates the needle to the value', async () => {
            const needle = host.querySelector('.p-gauge-needle') as SVGGElement;

            expect(needle.style.transform).toBe('rotate(59.4deg)');
            await set({ value: 0 });
            expect(needle.style.transform).toBe('rotate(-135deg)');
            await set({ reverse: true });
            expect(needle.style.transform).toBe('rotate(135deg)');
            await set({ value: null });
            expect(needle.style.transform).toBe('rotate(135deg)');
        });

        it('turns the needle around the center of the dial', async () => {
            await set({ animate: false, size: 200, value: 50 });
            const cap = host.querySelector('.p-gauge-needle-cap')!.getBoundingClientRect();
            const needle = host.querySelector('.p-gauge-needle path')!.getBoundingClientRect();

            // At 50 the needle points up: it is above the cap and centered on it.
            expect(Math.abs(needle.left + needle.width / 2 - (cap.left + cap.width / 2))).toBeLessThan(1);
            expect(needle.top).toBeLessThan(cap.top);

            await set({ value: 100 });
            const turned = host.querySelector('.p-gauge-needle path')!.getBoundingClientRect();

            // At 100, 135 degrees: down and to the right.
            expect(turned.right).toBeGreaterThan(cap.right + 20);
            expect(turned.bottom).toBeGreaterThan(cap.bottom + 20);
        });

        it('follows the scale options', async () => {
            await set({ scale: { step: 25, minorTicks: 1, labelFormatter: (value: number) => `${value}°` } });
            expect(host.querySelectorAll('.p-gauge-tick-major').length).toBe(5);
            expect(host.querySelectorAll('.p-gauge-tick-minor').length).toBe(0);
            expect(host.querySelector('.p-gauge-tick-label')!.textContent!.trim()).toBe('0°');

            await set({ scale: { labels: false } });
            expect(host.querySelectorAll('.p-gauge-tick-label').length).toBe(0);
            expect(host.querySelectorAll('.p-gauge-tick-major').length).toBe(11);

            await set({ scale: false });
            expect(host.querySelector('.p-gauge-ticks')).toBeNull();
        });

        it('draws the ranges on the dial', async () => {
            await set({ ranges: RANGES, thickness: 10 });
            const ranges = host.querySelectorAll('.p-gauge-range');

            expect(ranges.length).toBe(3);
            expect(ranges[0].getAttribute('stroke-width')).toBe('10');
            expect(rangeLabel()).toBe('Warning');
        });
    });

    describe('Linear', () => {
        const frames = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

        beforeEach(async () => {
            await set({ type: 'linear', size: 300 });
            await frames();
            await fixture.whenStable();
        });

        it('draws at the measured size, so that its text keeps its size', async () => {
            expect(component.bodySize()?.width).toBe(300);
            await set({ size: 400 });
            await frames();
            await fixture.whenStable();
            expect(svg().getAttribute('viewBox')!.startsWith('0 0 400 ')).toBe(true);
            expect(valuePath()!.getAttribute('d')).toMatch(/^M 12 \S+ L 388 /);
            expect(svg().getBoundingClientRect().width).toBeCloseTo(400, 0);
        });

        it('draws fewer ticks when it is too short for their labels', async () => {
            await set({ size: 140, max: 1000, value: 500 });
            await frames();
            await fixture.whenStable();
            expect(Array.from(host.querySelectorAll('.p-gauge-tick-label')).map((label) => label.textContent!.trim())).toEqual(['0', '500', '1,000']);
        });

        it('draws a horizontal bar with a pointer and a scale', () => {
            expect(host.classList).toContain('p-gauge-linear');
            expect(host.classList).toContain('p-gauge-horizontal');
            expect(svg().getAttribute('viewBox')!.startsWith('0 0 300 ')).toBe(true);
            expect((host.querySelector('.p-gauge-pointer') as SVGGElement).style.transform).toBe('translate(210.72px, 0px)');
            expect(host.querySelectorAll('.p-gauge-tick-major').length).toBe(11);
            expect(host.querySelectorAll('.p-gauge-tick-minor').length).toBe(10);
            expect(valuePath()!.getAttribute('clip-path')).toBe(`url(#${component.clipId})`);
            expect(host.querySelector(`clipPath#${component.clipId}`)).not.toBeNull();
            expect(valuePath()!.getAttribute('d')).toMatch(/^M 12 \S+ L 288 /);
        });

        it('starts on the right when reversed or right to left', async () => {
            await set({ reverse: true });
            expect(valuePath()!.getAttribute('d')).toMatch(/^M 288 \S+ L 12 /);
            component.rtl.set(true);
            await fixture.whenStable();
            expect(valuePath()!.getAttribute('d')).toMatch(/^M 12 /);
            await set({ reverse: false });
            expect(valuePath()!.getAttribute('d')).toMatch(/^M 288 /);
            expect(host.querySelector('.p-gauge-value-text')!.getAttribute('x')).toBe('288');
        });

        it('draws the ranges as rectangles and the range label', async () => {
            await set({ ranges: RANGES });
            const range = host.querySelector('rect.p-gauge-range')!;

            expect(range.getAttribute('x')).toBe('12');
            expect(range.getAttribute('width')).toBe('165.6');
            expect(rangeLabel()).toBe('Warning');
            expect(host.querySelector('.p-gauge-range-label')!.getAttribute('text-anchor')).toBe('end');
        });

        it('is vertical, the minimum at the bottom', async () => {
            await set({ orientation: 'vertical', size: '300px', value: 100 });
            const [, y1, , y2] = valuePath()!
                .getAttribute('d')!
                .match(/[\d.]+/g)!
                .map(Number);

            expect(host.classList).toContain('p-gauge-vertical');
            expect(host.style.height).toBe('300px');
            expect(host.style.width).toBe('');
            expect(y1).toBeGreaterThan(y2);
            await frames();
            await fixture.whenStable();
            expect(svg().getAttribute('viewBox')!.endsWith(' 300')).toBe(true);
            expect((host.querySelector('.p-gauge-pointer') as SVGGElement).style.transform).toBe(`translate(0px, ${y2}px)`);
            expect(host.querySelector('.p-gauge-tick-label')!.getAttribute('text-anchor')).toBe('start');
        });

        it('ignores the center template', async () => {
            const hostFixture = TestBed.createComponent(CenterTemplateHost);

            hostFixture.componentInstance.type.set('linear');
            await hostFixture.whenStable();
            const element: HTMLElement = hostFixture.nativeElement;

            expect(element.querySelector('.p-gauge-center')).toBeNull();
            expect(element.querySelector('.p-gauge-value-text')!.textContent!.trim()).toBe('72');
        });
    });

    describe('Center template', () => {
        it('replaces the value text with the template and its context', async () => {
            const hostFixture = TestBed.createComponent(CenterTemplateHost);

            await hostFixture.whenStable();
            const element: HTMLElement = hostFixture.nativeElement;
            const center = element.querySelector('.p-gauge-center') as HTMLElement;

            expect(center.textContent!.trim()).toBe('72|72|72|Warning');
            expect(center.getAttribute('data-p-position')).toBe('above');
            expect(element.querySelector('.p-gauge-value-text')).toBeNull();
            expect(center.style.left).toMatch(/%$/);

            hostFixture.componentInstance.value.set(null);
            await hostFixture.whenStable();
            expect(center.textContent!.trim()).toBe('|0|No value|');
        });

        it('sits in the center of a radial gauge', async () => {
            const hostFixture = TestBed.createComponent(CenterTemplateHost);

            hostFixture.componentInstance.type.set('radial');
            await hostFixture.whenStable();
            const center = hostFixture.nativeElement.querySelector('.p-gauge-center') as HTMLElement;

            expect(center.getAttribute('data-p-position')).toBe('center');
        });
    });

    describe('Size and animation', () => {
        it('sets the width in pixels or CSS', async () => {
            await set({ size: 150 });
            expect(host.style.width).toBe('150px');
            await set({ size: '50%' });
            expect(host.style.width).toBe('50%');
            await set({ size: '220' });
            expect(host.style.width).toBe('220px');
            await set({ size: undefined });
            expect(host.style.width).toBe('');
        });

        it('animates by default', async () => {
            expect(host.classList).toContain('p-gauge-animated');
            expect(host.getAttribute('data-p')).toContain('animated');
            await set({ animate: false });
            expect(host.classList).not.toContain('p-gauge-animated');
        });
    });

    describe('Pass through and unstyled', () => {
        it('passes attributes to the elements', async () => {
            await set({ type: 'radial', ranges: RANGES, pt: { root: { 'data-test': 'root' }, svg: { 'data-test': 'svg' }, needle: { 'data-test': 'needle' }, range: { 'data-test': 'range' }, majorTick: { 'data-test': 'major' } } });

            expect(host.getAttribute('data-test')).toBe('root');
            expect(svg().getAttribute('data-test')).toBe('svg');
            expect(host.querySelector('.p-gauge-needle')!.getAttribute('data-test')).toBe('needle');
            expect(host.querySelectorAll('[data-test="range"]').length).toBe(3);
            expect(host.querySelectorAll('[data-test="major"]').length).toBe(11);
        });

        it('has no classes when unstyled and keeps fallback colors', async () => {
            await set({ unstyled: true, ranges: RANGES });

            expect(host.classList).not.toContain('p-gauge');
            expect(host.querySelector('[class*="p-gauge"]')).toBeNull();
            expect(svg().getAttribute('width')).not.toBeNull();
            expect(host.querySelector('path[data-p-severity="danger"]')!.getAttribute('stroke')).toBe('#dc2626');
            expect(host.getAttribute('role')).toBe('meter');
        });
    });
});

describe('Gauge - locale (i18n)', () => {
    const create = (providers: unknown[] = [], inputs: Record<string, unknown> = {}) => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [Gauge], providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
        const fixture = TestBed.createComponent(Gauge);
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        return fixture;
    };

    it('formats the numbers with the locale of provideExhaustive', () => {
        const gauge = create([provideExhaustive({ locale: 'de' })], { value: 1234.5, max: 5000 }).componentInstance;
        expect(gauge.formatTick(1234.5)).toBe('1.234,5');
        expect(gauge.formattedValue()).toBe('1.234,5');
    });

    it('keeps the English format by default', () => {
        expect(create([], { value: 1234.5, max: 5000 }).componentInstance.formatTick(1234.5)).toBe('1,234.5');
    });
});
