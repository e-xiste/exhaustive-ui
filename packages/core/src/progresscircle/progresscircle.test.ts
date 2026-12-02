import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PrimeTemplate } from '@exhaustive-ui/core/api';
import { ProgressCircle } from './progresscircle';

@Component({
    standalone: true,
    imports: [ProgressCircle],
    template: `
        <p-progress-circle [value]="value()" [min]="0" [max]="5" [segments]="5" ariaLabel="Steps">
            <ng-template #content let-value let-max="max" let-done="completedSegments" let-percent="percent">
                <span class="custom-content" [attr.data-done]="done" [attr.data-percent]="percent">{{ value }}/{{ max }}</span>
            </ng-template>
        </p-progress-circle>
    `
})
class ContentTemplateHost {
    value = signal<number | undefined>(3);
}

@Component({
    standalone: true,
    imports: [ProgressCircle, PrimeTemplate],
    template: `
        <p-progresscircle [value]="40" aria-label="Legacy">
            <ng-template pTemplate="content" let-value>
                <span class="legacy-content">{{ value }} done</span>
            </ng-template>
        </p-progresscircle>
    `
})
class PrimeTemplateHost {}

@Component({
    standalone: true,
    imports: [ProgressCircle],
    template: `
        <span id="pc-label">Upload</span>
        <p-progress-circle aria-labelledby="pc-label" [value]="10" />
        <p-progress-circle aria-label="Static name" [value]="10" />
    `
})
class StaticAttributesHost {}

describe('ProgressCircle', () => {
    let fixture: ComponentFixture<ProgressCircle>;
    let component: ProgressCircle;
    let host: HTMLElement;

    const indicators = (el: HTMLElement = host) => Array.from(el.querySelectorAll<SVGCircleElement>('circle.p-progresscircle-indicator'));
    const tracks = (el: HTMLElement = host) => Array.from(el.querySelectorAll<SVGCircleElement>('circle.p-progresscircle-track'));
    const label = () => host.querySelector('.p-progresscircle-label') as HTMLElement | null;
    const dashLength = (circle: SVGCircleElement) => parseFloat(circle.style.strokeDasharray.split(/[\s,]+/)[0]);

    const set = async (inputs: Record<string, unknown>) => {
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        await fixture.whenStable();
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ProgressCircle, ContentTemplateHost, PrimeTemplateHost, StaticAttributesHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(ProgressCircle);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        await fixture.whenStable();
    });

    describe('Rendering', () => {
        it('renders an SVG ring with a track and an indicator', () => {
            const svg = host.querySelector('svg.p-progresscircle-svg')!;

            expect(host.classList).toContain('p-progresscircle');
            expect(host.classList).toContain('p-component');
            expect(host.classList).toContain('p-progresscircle-determinate');
            expect(svg.getAttribute('viewBox')).toBe('0 0 100 100');
            expect(svg.getAttribute('aria-hidden')).toBe('true');
            expect(tracks().length).toBe(1);
            expect(indicators().length).toBe(1);
            expect(indicators()[0].getAttribute('pathLength')).toBe('100');
        });

        it('fills the ring up to the value', async () => {
            await set({ value: 25 });

            expect(dashLength(indicators()[0])).toBe(25);
            expect(component.percent()).toBe(25);

            await set({ value: 80 });
            expect(dashLength(indicators()[0])).toBe(80);
        });

        it('clamps the value to the range', async () => {
            await set({ value: 150 });
            expect(component.percent()).toBe(100);
            expect(host.getAttribute('aria-valuenow')).toBe('100');

            await set({ value: -20 });
            expect(component.percent()).toBe(0);
            expect(host.getAttribute('aria-valuenow')).toBe('0');
        });

        it('maps the value between min and max', async () => {
            await set({ min: 10, max: 20, value: 15 });

            expect(component.percent()).toBe(50);
            expect(dashLength(indicators()[0])).toBe(50);
            expect(label()!.textContent!.trim()).toBe('50%');
        });

        it('swaps min and max when they are inverted, and fills a ring of an empty range', async () => {
            await set({ min: 100, max: 0, value: 30 });
            expect(component.percent()).toBe(30);

            await set({ min: 5, max: 5, value: 5 });
            expect(component.percent()).toBe(100);
        });

        it('accepts string values and ignores invalid ones', async () => {
            await set({ value: '42' });
            expect(component.value()).toBe(42);

            await set({ value: 'abc' });
            expect(component.value()).toBeUndefined();
            expect(component.percent()).toBe(0);
            expect(label()).toBeNull();
        });

        it('computes the radius from the stroke width and clamps it', async () => {
            expect(indicators()[0].getAttribute('r')).toBe('46');
            expect(indicators()[0].getAttribute('stroke-width')).toBe('8');

            await set({ strokeWidth: 20 });
            expect(indicators()[0].getAttribute('r')).toBe('40');

            await set({ strokeWidth: 90 });
            expect(indicators()[0].getAttribute('stroke-width')).toBe('40');
            expect(indicators()[0].getAttribute('r')).toBe('30');
        });

        it('starts the ring at the top', () => {
            expect(host.querySelector('svg > g')!.getAttribute('transform')).toBe('rotate(-90 50 50)');
        });
    });

    describe('Value display', () => {
        it('shows the rounded percentage by default', async () => {
            await set({ value: 33.333 });

            expect(label()!.textContent!.trim()).toBe('33%');
        });

        it('shows 0% for a zero value', async () => {
            await set({ value: 0 });

            expect(label()!.textContent!.trim()).toBe('0%');
        });

        it('shows the value followed by another unit', async () => {
            await set({ value: 120, max: 500, unit: ' MB' });

            expect(label()!.textContent!.trim()).toBe('120 MB');
        });

        it('hides the value with showValue false', async () => {
            await set({ value: 50, showValue: false });

            expect(label()).toBeNull();
        });

        it('renders the content template with its context', async () => {
            const hostFixture = TestBed.createComponent(ContentTemplateHost);
            await hostFixture.whenStable();
            const el: HTMLElement = hostFixture.nativeElement;
            const content = el.querySelector('.custom-content')!;

            expect(content.textContent).toBe('3/5');
            expect(content.getAttribute('data-done')).toBe('3');
            expect(content.getAttribute('data-percent')).toBe('60');
            expect(el.querySelector('.p-progresscircle-label')!.textContent!.includes('%')).toBe(false);

            hostFixture.componentInstance.value.set(5);
            await hostFixture.whenStable();
            expect(content.textContent).toBe('5/5');
        });

        it('renders a pTemplate content', async () => {
            const hostFixture = TestBed.createComponent(PrimeTemplateHost);
            await hostFixture.whenStable();

            expect((hostFixture.nativeElement as HTMLElement).querySelector('.legacy-content')!.textContent).toBe('40 done');
        });
    });

    describe('Sizes and colors', () => {
        it('adds the size classes', async () => {
            await set({ size: 'small' });
            expect(host.classList).toContain('p-progresscircle-sm');

            await set({ size: 'large' });
            expect(host.classList).toContain('p-progresscircle-lg');
            expect(host.classList).not.toContain('p-progresscircle-sm');
            expect(host.getAttribute('data-p')).toContain('large');
        });

        it('adds the severity class', async () => {
            await set({ severity: 'success' });
            expect(host.classList).toContain('p-progresscircle-success');

            await set({ severity: 'danger' });
            expect(host.classList).toContain('p-progresscircle-danger');
            expect(host.classList).not.toContain('p-progresscircle-success');

            await set({ severity: null });
            expect(host.classList).not.toContain('p-progresscircle-danger');
        });

        it('applies color and trackColor inline', async () => {
            await set({ value: 50, color: 'rgb(255, 0, 0)', trackColor: 'rgb(0, 0, 255)' });

            expect(indicators()[0].style.stroke).toBe('rgb(255, 0, 0)');
            expect(tracks()[0].style.stroke).toBe('rgb(0, 0, 255)');
        });

        it('takes the indicator color from the design tokens', async () => {
            await set({ value: 50 });
            host.style.setProperty('--p-progresscircle-indicator-color', 'rgb(1, 2, 3)');

            expect(getComputedStyle(indicators()[0]).stroke).toBe('rgb(1, 2, 3)');
            host.style.setProperty('--p-progresscircle-transition-duration', '0.6s');
            expect(getComputedStyle(indicators()[0]).transitionProperty).toBe('stroke-dasharray');
        });
    });

    describe('Line caps', () => {
        it('rounds the ends by default and keeps an empty ring without a dot', async () => {
            await set({ value: 40 });
            expect(indicators()[0].getAttribute('stroke-linecap')).toBe('round');

            await set({ value: 0 });
            expect(indicators()[0].getAttribute('stroke-linecap')).toBe('butt');
        });

        it('draws square ends when rounded is false', async () => {
            await set({ value: 40, rounded: false });

            expect(indicators()[0].getAttribute('stroke-linecap')).toBe('butt');
        });
    });

    describe('Segments', () => {
        it('draws one track and one indicator per segment', async () => {
            await set({ segments: 5, max: 5, value: 3 });

            expect(host.classList).toContain('p-progresscircle-segmented');
            expect(tracks().length).toBe(5);
            expect(indicators().length).toBe(5);
            expect(component.completedSegments()).toBe(3);
            expect(indicators().map((c) => c.getAttribute('data-p-filled'))).toEqual(['true', 'true', 'true', 'false', 'false']);
        });

        it('fills a segment partially', async () => {
            await set({ segments: 4, value: 37.5 });
            const arcs = component.arcs();

            expect(arcs[0].filled).toBeCloseTo(arcs[0].length);
            expect(arcs[1].filled).toBeCloseTo(arcs[1].length / 2);
            expect(arcs[2].filled).toBe(0);
            expect(component.completedSegments()).toBe(1);
        });

        it('separates the segments by the gap and the round caps', async () => {
            await set({ segments: 4, segmentGap: 0, rounded: false, value: 0 });
            let arcs = component.arcs();

            expect(arcs[0].start).toBe(0);
            expect(arcs[0].length).toBe(25);
            expect(arcs[1].start).toBe(25);

            await set({ segmentGap: 36 });
            arcs = component.arcs();
            expect(arcs[0].start).toBeCloseTo(5);
            expect(arcs[0].length).toBeCloseTo(15);

            await set({ rounded: true });
            const cap = (4 / (2 * Math.PI * 46)) * 100;
            arcs = component.arcs();
            expect(arcs[0].length).toBeCloseTo(15 - 2 * cap);
            expect(Number(tracks()[1].getAttribute('stroke-dashoffset'))).toBeCloseTo(-arcs[1].start);
        });

        it('ignores fewer than two segments and caps their number', async () => {
            await set({ segments: 1 });
            expect(tracks().length).toBe(1);
            expect(host.classList).not.toContain('p-progresscircle-segmented');

            await set({ segments: 1000 });
            expect(tracks().length).toBe(100);
        });
    });

    describe('Indeterminate', () => {
        beforeEach(async () => {
            await set({ mode: 'indeterminate', value: 50 });
        });

        it('renders the indeterminate state', () => {
            expect(host.classList).toContain('p-progresscircle-indeterminate');
            expect(host.classList).not.toContain('p-progresscircle-determinate');
            expect(indicators()[0].style.strokeDasharray).toBe('');
            expect(label()).toBeNull();
        });

        it('has no value for assistive technologies', () => {
            expect(host.getAttribute('role')).toBe('progressbar');
            expect(host.hasAttribute('aria-valuenow')).toBe(false);
            expect(host.hasAttribute('aria-valuetext')).toBe(false);
        });

        it('ignores segments', async () => {
            await set({ segments: 5 });

            expect(tracks().length).toBe(1);
        });

        it('animates the ring', () => {
            expect(getComputedStyle(host.querySelector('svg')!).animationName).toBe('p-progresscircle-rotate');
        });
    });

    describe('Accessibility', () => {
        it('has the progressbar role with its values', async () => {
            await set({ value: 30, ariaLabel: 'Upload' });

            expect(host.getAttribute('role')).toBe('progressbar');
            expect(host.getAttribute('aria-valuemin')).toBe('0');
            expect(host.getAttribute('aria-valuemax')).toBe('100');
            expect(host.getAttribute('aria-valuenow')).toBe('30');
            expect(host.getAttribute('aria-valuetext')).toBe('30%');
            expect(host.getAttribute('aria-label')).toBe('Upload');
        });

        it('exposes the range and a custom value text', async () => {
            await set({ min: 0, max: 5, value: 3, ariaValueText: 'Step 3 of 5' });

            expect(host.getAttribute('aria-valuemax')).toBe('5');
            expect(host.getAttribute('aria-valuenow')).toBe('3');
            expect(host.getAttribute('aria-valuetext')).toBe('Step 3 of 5');
        });

        it('has no aria-valuenow without value', () => {
            expect(host.hasAttribute('aria-valuenow')).toBe(false);
            expect(host.hasAttribute('aria-valuetext')).toBe(false);
        });

        it('sets aria-labelledby', async () => {
            await set({ ariaLabelledBy: 'title' });

            expect(host.getAttribute('aria-labelledby')).toBe('title');
        });

        it('keeps static aria-label and aria-labelledby attributes', async () => {
            const hostFixture = TestBed.createComponent(StaticAttributesHost);
            await hostFixture.whenStable();
            const [first, second] = Array.from((hostFixture.nativeElement as HTMLElement).querySelectorAll('p-progress-circle'));

            expect(first.getAttribute('aria-labelledby')).toBe('pc-label');
            expect(second.getAttribute('aria-label')).toBe('Static name');
        });
    });

    describe('Reduced motion', () => {
        it('has a reduced motion rule that stops the transition', () => {
            const rules = Array.from(document.styleSheets).flatMap((sheet) => {
                try {
                    return Array.from(sheet.cssRules);
                } catch {
                    return [];
                }
            });
            const media = rules.filter((rule): rule is CSSMediaRule => rule instanceof CSSMediaRule && rule.conditionText.includes('prefers-reduced-motion'));
            const indicatorRule = media.flatMap((rule) => Array.from(rule.cssRules) as CSSStyleRule[]).find((rule) => rule.selectorText === '.p-progresscircle-indicator');

            expect(indicatorRule?.style.transitionProperty || indicatorRule?.style.transition).toBe('none');
        });
    });

    describe('Pass through and unstyled', () => {
        it('passes attributes to the parts', async () => {
            await set({ value: 50, pt: { root: { 'data-test': 'root' }, svg: { 'data-test': 'svg' }, track: { 'data-test': 'track' }, indicator: { 'data-test': 'indicator' }, label: { 'data-test': 'label' } } });

            expect(host.getAttribute('data-test')).toBe('root');
            expect(host.querySelector('svg')!.getAttribute('data-test')).toBe('svg');
            expect(host.querySelector('circle[data-test="track"]')).not.toBeNull();
            expect(host.querySelector('circle[data-test="indicator"]')).not.toBeNull();
            expect(host.querySelector('[data-test="label"]')!.textContent!.trim()).toBe('50%');
        });

        it('has no classes when unstyled and stays visible with currentColor', async () => {
            await set({ value: 50, unstyled: true });

            expect(host.classList).not.toContain('p-progresscircle');
            expect(host.querySelector('.p-progresscircle-indicator')).toBeNull();
            const circles = host.querySelectorAll('circle');

            expect(circles[0].getAttribute('stroke')).toBe('currentColor');
            expect(circles[0].getAttribute('stroke-opacity')).toBe('0.2');
            expect(circles[1].getAttribute('stroke')).toBe('currentColor');
            expect(circles[1].style.strokeDasharray.startsWith('50')).toBe(true);
            expect(host.getAttribute('role')).toBe('progressbar');
        });
    });
});
