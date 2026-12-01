import { Component, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { IconData, IconWeight } from '@exhaustive-ui/core/types/icon';
import { Icon, provideIcons, SvgIcon } from './icon';

// Same shapes as the constants of @exhaustive-ui/icons
const check: IconData = Object.freeze({ n: 'check', d: 'm4.5 12.5 5 5L19.5 7', s: 'r' });
const checkSolid: IconData = Object.freeze({ n: 'check-solid', d: 'm3.7 13.3 5 5a1.13 1.13 0 0 0 1.61-.02l10-10.5a1.13 1.13 0 0 0-1.62-1.56l-9.21 9.67L5.3 11.7a1.13 1.13 0 0 0-1.6 1.6Z' });
const sharpCheck: IconData = Object.freeze({ n: 'check', d: 'M5 12.5 9.5 17 19 7.5', s: 's' });
// Solid of a linear icon: the stroke path, drawn at the Bold width
const linearSolid: IconData = Object.freeze({ n: 'check-solid', d: 'm4.5 12.5 5 5L19.5 7', s: 'r', b: 1 });
const sharpLinearSolid: IconData = Object.freeze({ n: 'check-solid', d: 'M5 12.5 9.5 17 19 7.5', s: 's', b: 1 });
const arrowDownLeft: IconData = Object.freeze({ n: 'arrow-down-left', d: 'M17 7 7 17m0-8v8h8', s: 'r' });

@Component({
    standalone: true,
    imports: [Icon, SvgIcon],
    template: `
        <span id="text" [style.font-size.px]="fontSize()" [style.--p-icon-stroke-round]="roundVar()">
            <p-icon [icon]="icon()" [weight]="weight()" [label]="label()" [spin]="spin()" />
            <svg pIcon [icon]="icon()" [weight]="weight()" [label]="label()" [spin]="spin()"></svg>
        </span>
    `
})
class TestHost {
    icon = signal<IconData | undefined>(check);
    weight = signal<IconWeight | undefined>(undefined);
    label = signal<string | undefined>(undefined);
    spin = signal(false);
    fontSize = signal(16);
    roundVar = signal<string | null>(null);
}

@Component({
    standalone: true,
    imports: [Icon],
    template: `<p-icon [name]="name()" />`
})
class NameHost {
    name = signal('check');
}

@Component({
    selector: 'test-nested',
    standalone: true,
    imports: [Icon],
    providers: [provideIcons([arrowDownLeft])],
    template: `<p-icon name="check" /><p-icon name="arrow-down-left" />`
})
class NestedHost {}

@Component({
    standalone: true,
    imports: [NestedHost],
    template: `<test-nested />`
})
class NestedRoot {}

const svgs = (root: HTMLElement) => {
    const wrapped = root.querySelector('p-icon > svg') as SVGSVGElement;
    const host = root.querySelector('svg[pIcon], svg[picon]') as SVGSVGElement;
    return [wrapped, host];
};

async function create<T>(type: new () => T, providers: any[] = []) {
    TestBed.configureTestingModule({ imports: [type], providers: [provideZonelessChangeDetection(), ...providers] });
    const fixture = TestBed.createComponent(type);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
}

describe('Icon', () => {
    afterEach(() => {
        TestBed.resetTestingModule();
    });

    describe('rendering', () => {
        it('renders one svg with one path in both forms', async () => {
            const fixture = await create(TestHost);
            const root = fixture.nativeElement as HTMLElement;
            const pIcon = root.querySelector('p-icon')!;
            expect(pIcon.children.length).toBe(1);
            expect(pIcon.querySelectorAll('svg').length).toBe(1);
            const [wrapped, host] = svgs(root);
            expect(host.parentElement?.id).toBe('text');
            for (const svg of [wrapped, host]) {
                expect(svg.querySelectorAll('*').length).toBe(1);
                expect(svg.querySelector('path')!.getAttribute('d')).toBe(check.d);
            }
        });

        it('sets the size and accessibility attributes before any CSS', async () => {
            const fixture = await create(TestHost);
            for (const svg of svgs(fixture.nativeElement)) {
                expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
                expect(svg.getAttribute('width')).toBe('1em');
                expect(svg.getAttribute('height')).toBe('1em');
                expect(svg.getAttribute('aria-hidden')).toBe('true');
                expect(svg.getAttribute('focusable')).toBe('false');
                expect(svg.hasAttribute('role')).toBe(false);
            }
        });

        it('draws a round stroke icon with round caps and joins', async () => {
            const fixture = await create(TestHost);
            for (const svg of svgs(fixture.nativeElement)) {
                expect(svg.getAttribute('fill')).toBe('none');
                expect(svg.getAttribute('stroke')).toBe('currentColor');
                expect(svg.getAttribute('stroke-width')).toBe('1.75');
                expect(svg.getAttribute('stroke-linecap')).toBe('round');
                expect(svg.getAttribute('stroke-linejoin')).toBe('round');
                expect(svg.getAttribute('data-pi')).toBe('r');
            }
        });

        it('draws a sharp stroke icon with square caps and miter joins', async () => {
            const fixture = await create(TestHost);
            fixture.componentInstance.icon.set(sharpCheck);
            await fixture.whenStable();
            for (const svg of svgs(fixture.nativeElement)) {
                expect(svg.getAttribute('stroke-width')).toBe('1.5');
                expect(svg.getAttribute('stroke-linecap')).toBe('square');
                expect(svg.hasAttribute('stroke-linejoin')).toBe(false);
                expect(getComputedStyle(svg).strokeLinejoin).toBe('miter');
                expect(svg.getAttribute('data-pi')).toBe('s');
            }
        });

        it('fills a solid icon', async () => {
            const fixture = await create(TestHost);
            fixture.componentInstance.icon.set(checkSolid);
            await fixture.whenStable();
            for (const svg of svgs(fixture.nativeElement)) {
                expect(svg.getAttribute('fill')).toBe('currentColor');
                expect(svg.hasAttribute('stroke')).toBe(false);
                expect(svg.hasAttribute('stroke-width')).toBe(false);
                expect(svg.getAttribute('data-pi')).toBe('');
                expect(svg.querySelector('path')!.getAttribute('d')).toBe(checkSolid.d);
            }
        });

        it('renders an empty svg without an icon', async () => {
            const fixture = await create(TestHost);
            fixture.componentInstance.icon.set(undefined);
            await fixture.whenStable();
            for (const svg of svgs(fixture.nativeElement)) expect(svg.querySelector('path')).toBeNull();
        });
    });

    describe('size and color', () => {
        it('takes the font size, the color of the text and aligns with it', async () => {
            const fixture = await create(TestHost);
            fixture.componentInstance.fontSize.set(32);
            await fixture.whenStable();
            const text = fixture.nativeElement.querySelector('#text') as HTMLElement;
            text.style.color = 'rgb(22, 163, 74)';
            for (const svg of svgs(fixture.nativeElement)) {
                const rect = svg.getBoundingClientRect();
                expect(rect.width).toBe(32);
                expect(rect.height).toBe(32);
                expect(getComputedStyle(svg).stroke).toBe('rgb(22, 163, 74)');
            }
            const pIcon = fixture.nativeElement.querySelector('p-icon');
            const host = svgs(fixture.nativeElement)[1];
            for (const el of [pIcon, host]) {
                expect(getComputedStyle(el).verticalAlign).toBe('-4px');
                expect(getComputedStyle(el).flexShrink).toBe('0');
            }
        });

        it('lets any class change the size, the CSS has zero specificity', async () => {
            const style = document.createElement('style');
            style.textContent = '.size-6{width:24px;height:24px}';
            document.head.appendChild(style);
            try {
                const fixture = await create(TestHost);
                const pIcon = fixture.nativeElement.querySelector('p-icon') as HTMLElement;
                const [wrapped, host] = svgs(fixture.nativeElement);
                pIcon.classList.add('size-6');
                host.classList.add('size-6');
                expect(wrapped.getBoundingClientRect().width).toBe(24);
                expect(host.getBoundingClientRect().width).toBe(24);
            } finally {
                style.remove();
            }
        });
    });

    describe('weight', () => {
        it('follows the stroke variable of the text when no weight is set', async () => {
            const fixture = await create(TestHost);
            for (const svg of svgs(fixture.nativeElement)) expect(getComputedStyle(svg).strokeWidth).toBe('1.75px');
            fixture.componentInstance.roundVar.set('2.25');
            await fixture.whenStable();
            for (const svg of svgs(fixture.nativeElement)) expect(getComputedStyle(svg).strokeWidth).toBe('2.25px');
        });

        it('overrides the text with the weight input', async () => {
            const fixture = await create(TestHost);
            fixture.componentInstance.roundVar.set('2.25');
            fixture.componentInstance.weight.set('light');
            await fixture.whenStable();
            for (const svg of svgs(fixture.nativeElement)) {
                expect(svg.getAttribute('stroke-width')).toBe('1.25');
                expect(svg.getAttribute('data-pi')).toBe('');
                expect(getComputedStyle(svg).strokeWidth).toBe('1.25px');
            }
        });

        it('uses the widths of the style', async () => {
            const fixture = await create(TestHost);
            const expected: [IconData, IconWeight, string][] = [
                [check, 'light', '1.25'],
                [check, 'regular', '1.75'],
                [check, 'bold', '2.25'],
                [sharpCheck, 'light', '1.25'],
                [sharpCheck, 'regular', '1.5'],
                [sharpCheck, 'bold', '2']
            ];
            for (const [icon, weight, width] of expected) {
                fixture.componentInstance.icon.set(icon);
                fixture.componentInstance.weight.set(weight);
                await fixture.whenStable();
                for (const svg of svgs(fixture.nativeElement)) expect(svg.getAttribute('stroke-width')).toBe(width);
            }
        });

        it('draws the solid of a linear icon at the Bold width, whatever the text and the weight input', async () => {
            const fixture = await create(TestHost);
            fixture.componentInstance.roundVar.set('1.25');
            const text = fixture.nativeElement.querySelector('#text') as HTMLElement;
            text.style.setProperty('--p-icon-stroke-sharp', '1.25');
            for (const [icon, width] of [
                [linearSolid, '2.25'],
                [sharpLinearSolid, '2']
            ] as [IconData, string][]) {
                for (const weight of [undefined, 'light'] as (IconWeight | undefined)[]) {
                    fixture.componentInstance.icon.set(icon);
                    fixture.componentInstance.weight.set(weight);
                    await fixture.whenStable();
                    for (const svg of svgs(fixture.nativeElement)) {
                        expect(svg.getAttribute('fill')).toBe('none');
                        expect(svg.getAttribute('stroke')).toBe('currentColor');
                        expect(svg.getAttribute('stroke-width')).toBe(width);
                        expect(svg.getAttribute('data-pi')).toBe('');
                        expect(getComputedStyle(svg).strokeWidth).toBe(`${width}px`);
                    }
                }
            }
        });

        it('follows the sharp variable for sharp icons', async () => {
            const fixture = await create(TestHost);
            fixture.componentInstance.icon.set(sharpCheck);
            await fixture.whenStable();
            const text = fixture.nativeElement.querySelector('#text') as HTMLElement;
            text.style.setProperty('--p-icon-stroke-sharp', '2');
            for (const svg of svgs(fixture.nativeElement)) expect(getComputedStyle(svg).strokeWidth).toBe('2px');
        });
    });

    describe('accessibility', () => {
        it('is hidden from assistive technologies without a label', async () => {
            const fixture = await create(TestHost);
            for (const svg of svgs(fixture.nativeElement)) {
                expect(svg.getAttribute('aria-hidden')).toBe('true');
                expect(svg.hasAttribute('aria-label')).toBe(false);
            }
        });

        it('becomes an image named by the label', async () => {
            const fixture = await create(TestHost);
            fixture.componentInstance.label.set('Done');
            await fixture.whenStable();
            for (const svg of svgs(fixture.nativeElement)) {
                expect(svg.getAttribute('role')).toBe('img');
                expect(svg.getAttribute('aria-label')).toBe('Done');
                expect(svg.hasAttribute('aria-hidden')).toBe(false);
            }
        });
    });

    describe('spin', () => {
        it('rotates when spin is set', async () => {
            const fixture = await create(TestHost);
            for (const svg of svgs(fixture.nativeElement)) expect(getComputedStyle(svg).animationName).toBe('none');
            fixture.componentInstance.spin.set(true);
            await fixture.whenStable();
            for (const svg of svgs(fixture.nativeElement)) {
                expect(svg.hasAttribute('data-spin')).toBe(true);
                if (!matchMedia('(prefers-reduced-motion: reduce)').matches) expect(getComputedStyle(svg).animationName).toBe('p-icon-rotate');
            }
        });

        it('only animates when the user does not prefer reduced motion', async () => {
            await create(TestHost);
            const rules = Array.from(document.styleSheets).flatMap((sheet) => Array.from(sheet.cssRules));
            const animated = rules.filter((rule) => !(rule instanceof CSSKeyframesRule) && rule.cssText.includes('p-icon-rotate'));
            expect(animated.length).toBe(1);
            expect(animated[0]).toBeInstanceOf(CSSMediaRule);
            expect((animated[0] as CSSMediaRule).conditionText.replace(/\s/g, '')).toBe('(prefers-reduced-motion:no-preference)');
        });
    });

    describe('registry', () => {
        it('draws a registered icon by key and by kebab case name', async () => {
            const fixture = await create(NameHost, [provideIcons({ check, arrowDownLeft })]);
            const path = () => fixture.nativeElement.querySelector('path')?.getAttribute('d');
            expect(path()).toBe(check.d);
            for (const name of ['arrowDownLeft', 'arrow-down-left']) {
                fixture.componentInstance.name.set(name);
                await fixture.whenStable();
                expect(path()).toBe(arrowDownLeft.d);
            }
        });

        it('prefers the icon input over the name', async () => {
            TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideIcons({ check })] });
            const fixture = TestBed.createComponent(Icon);
            fixture.componentRef.setInput('name', 'check');
            fixture.componentRef.setInput('icon', checkSolid);
            fixture.detectChanges();
            expect(fixture.nativeElement.querySelector('path').getAttribute('d')).toBe(checkSolid.d);
        });

        it('adds component icons to the parent icons', async () => {
            const fixture = await create(NestedRoot, [provideIcons({ check })]);
            const paths = Array.from(fixture.nativeElement.querySelectorAll('path')).map((p: any) => p.getAttribute('d'));
            expect(paths).toEqual([check.d, arrowDownLeft.d]);
        });

        it('merges several provideIcons of one injector', async () => {
            const fixture = await create(NameHost, [provideIcons({ check }), provideIcons([arrowDownLeft])]);
            expect(fixture.nativeElement.querySelector('path').getAttribute('d')).toBe(check.d);
            fixture.componentInstance.name.set('arrow-down-left');
            await fixture.whenStable();
            expect(fixture.nativeElement.querySelector('path').getAttribute('d')).toBe(arrowDownLeft.d);
        });

        it('warns and draws nothing for an unknown name', async () => {
            const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
            try {
                const fixture = await create(NameHost);
                fixture.componentInstance.name.set('unknown');
                await fixture.whenStable();
                expect(fixture.nativeElement.querySelector('path')).toBeNull();
                expect(warn).toHaveBeenCalledWith(expect.stringContaining('"unknown"'));
            } finally {
                warn.mockRestore();
            }
        });
    });

    describe('SSR', () => {
        it('renders the same markup on the server platform', async () => {
            const fixture = await create(TestHost, [{ provide: PLATFORM_ID, useValue: 'server' }]);
            for (const svg of svgs(fixture.nativeElement)) {
                expect(svg.getAttribute('width')).toBe('1em');
                expect(svg.querySelector('path')!.getAttribute('d')).toBe(check.d);
            }
        });

        it('adds its styles to the document head, where SSR inlines them', async () => {
            await create(TestHost);
            const styles = Array.from(document.head.querySelectorAll('style')).filter((s) => s.textContent?.includes('p-icon-rotate'));
            expect(styles.length).toBe(1);
        });
    });
});
