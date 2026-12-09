import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { form, FormField } from '@angular/forms/signals';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { provideNativeDateAdapter } from '@exhaustive-ui/core/date';
import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';
import { DatePicker } from '@exhaustive-ui/core/datepicker';
import { DateTime } from 'luxon';
import type { StampConfig, StampDesignerChangeEvent, StampDesignerExportEvent } from '@exhaustive-ui/core/types/stampdesigner';
import { Stamp } from './stamp';
import { StampDesigner } from './stampdesigner';
import { formatStampDate, normalizeStampConfig, STAMP_DEFAULT_CONFIG, STAMP_INKS, STAMP_TEMPLATES, stampDateText, stampInkColor, stampIsoDate, stampLayout, stampTexts, stampTextWidth, stampToBlob, stampToDataURL, stampToSVG } from './stamprender';

const flush = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

const key = (el: Element, k: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init });
    el.dispatchEvent(event);
    return event;
};

const type = (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
};

const COMPANY: StampConfig = { shape: 'round', topText: 'ACME SAS', bottomText: 'PARIS', lines: ['PAID'], color: 'red' };

/** Spies on the download link, restored after each test. */
const spyOnDownload = () => {
    const clicks: { href: string; download: string }[] = [];
    const spy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
        clicks.push({ href: this.href, download: this.download });
    });
    return { clicks, spy };
};

@Component({
    standalone: true,
    imports: [StampDesigner, FormsModule],
    template: `<p-stamp-designer [(ngModel)]="value" name="stamp" />`
})
class NgModelHost {
    value: StampConfig | null = { topText: 'ACME SAS', lines: ['Line A', 'Line B'] };
}

@Component({
    standalone: true,
    imports: [StampDesigner, ReactiveFormsModule],
    template: `<p-stamp-designer [formControl]="control" />`
})
class ReactiveHost {
    control = new FormControl<StampConfig | null>({ topText: 'REACTIVE', lines: [] });
}

@Component({
    standalone: true,
    imports: [StampDesigner, FormField],
    template: `<p-stamp-designer [formField]="f.stamp" />`
})
class SignalFormsHost {
    model = signal<{ stamp: StampConfig | null }>({ stamp: { topText: 'SIGNAL', lines: ['One'] } });
    f = form(this.model);
}

@Component({
    standalone: true,
    imports: [Stamp],
    template: `<p-stamp [value]="a" /><p-stamp [value]="a" />`
})
class TwoStampsHost {
    a: StampConfig = COMPANY;
}

describe('stamp rendering functions', () => {
    it('should fill and clamp a description', () => {
        const config = normalizeStampConfig({ borderWidth: 99, rotation: -90, opacity: 0, textScale: 3, shape: 'hexagon' as any, lines: ['a', null as any], textureSeed: 3.6 });
        expect(config.borderWidth).toBe(8);
        expect(config.rotation).toBe(-30);
        expect(config.opacity).toBe(0.2);
        expect(config.textScale).toBe(1.5);
        expect(config.shape).toBe('round');
        expect(config.lines).toEqual(['a', '']);
        expect(config.textureSeed).toBe(4);
        expect(normalizeStampConfig(null)).toEqual(STAMP_DEFAULT_CONFIG);
    });

    it('should resolve the ink colors and reject anything else', () => {
        expect(stampInkColor('red')).toBe(STAMP_INKS.red);
        expect(stampInkColor('#123abc')).toBe('#123abc');
        expect(stampInkColor('123abc')).toBe('#123abc');
        expect(stampInkColor('rgb(10, 20, 30)')).toBe('rgb(10, 20, 30)');
        expect(stampInkColor('red" onload="alert(1)')).toBe(STAMP_INKS.blue);
        expect(stampInkColor(undefined)).toBe(STAMP_INKS.blue);
    });

    it('should format dates without a time zone shift', () => {
        expect(formatStampDate('2026-12-02', 'dd/MM/yyyy')).toBe('02/12/2026');
        expect(formatStampDate('2026-01-05', 'd/M/yy')).toBe('5/1/26');
        expect(formatStampDate('2026-12-02', 'MMMM d, yyyy')).toBe('December 2, 2026');
        expect(formatStampDate('2026-12-02', 'd MMM yyyy', 'fr')).toMatch(/^2 déc/);
        expect(formatStampDate(new Date(2026, 2, 9), 'yyyy-MM-dd')).toBe('2026-03-09');
        expect(formatStampDate('not a date')).toBe('');
        expect(stampIsoDate(new Date(2026, 11, 2))).toBe('2026-12-02');
    });

    it('should build the date line from its label', () => {
        expect(stampDateText({ date: '2026-12-02', dateLabel: 'PAID on {date}' })).toBe('PAID on 02/12/2026');
        expect(stampDateText({ date: '2026-12-02', dateLabel: 'Received' })).toBe('Received 02/12/2026');
        expect(stampDateText({ date: null, dateLabel: 'Received' })).toBe('');
        expect(stampTexts({ ...COMPANY, date: '2026-12-02' })).toEqual(['ACME SAS', 'PAID', '02/12/2026', 'PARIS']);
    });

    it('should estimate the width of a text', () => {
        expect(stampTextWidth('WWW', 10)).toBeGreaterThan(stampTextWidth('iii', 10));
        expect(stampTextWidth('ABC', 20)).toBeCloseTo(stampTextWidth('ABC', 10) * 2);
        expect(stampTextWidth('ABC', 10, 'sans', 'bold')).toBeGreaterThan(stampTextWidth('ABC', 10, 'sans', 'normal'));
        expect(stampTextWidth('iW', 10, 'mono', 'normal')).toBeCloseTo(12);
        expect(stampTextWidth('É', 10)).toBe(stampTextWidth('E', 10));
        expect(stampTextWidth('שלום', 10)).toBeGreaterThan(0);
    });

    describe('layout', () => {
        it('should draw a round stamp with a double border, an inner ring, two arcs and two separators', () => {
            const layout = stampLayout(COMPANY, 'x');
            const ellipses = layout.shapes.filter((shape) => shape.kind === 'ellipse') as any[];
            expect(ellipses.length).toBe(3);
            expect(ellipses[0].rx).toBe(ellipses[0].ry);
            expect(layout.arcs.map((arc) => arc.id)).toEqual(['x_top', 'x_bottom']);
            expect(layout.texts.find((text) => text.role === 'top')!.pathId).toBe('x_top');
            expect(layout.shapes.filter((shape) => shape.kind === 'symbol').length).toBe(2);
            expect(layout.color).toBe(STAMP_INKS.red);
        });

        it('should draw the top arc clockwise and the bottom arc counterclockwise', () => {
            const layout = stampLayout(COMPANY, 'x');
            expect(layout.arcs[0].d).toMatch(/ 0 [01] 1 /);
            expect(layout.arcs[1].d).toMatch(/ 0 [01] 0 /);
        });

        it('should leave out the separators, the inner ring and the double border when asked', () => {
            const layout = stampLayout({ ...COMPANY, separator: 'none', innerBorder: false, borderStyle: 'single' });
            expect(layout.shapes.filter((shape) => shape.kind === 'symbol').length).toBe(0);
            expect(layout.shapes.filter((shape) => shape.kind === 'ellipse').length).toBe(1);
        });

        it('should dash the border', () => {
            const layout = stampLayout({ ...COMPANY, borderStyle: 'dashed', borderWidth: 2 });
            expect((layout.shapes[0] as any).dash).toBe('6 4');
        });

        it('should draw an oval wider than tall', () => {
            const layout = stampLayout({ ...COMPANY, shape: 'oval' });
            const outer = layout.shapes[0] as any;
            expect(outer.rx).toBeGreaterThan(outer.ry);
            expect(layout.width).toBeGreaterThan(layout.height);
        });

        it('should draw a rectangle with straight texts and rounded corners', () => {
            const layout = stampLayout({ shape: 'rectangle', topText: 'ACME SAS', lines: ['1 Example Street', '75000 Paris'], bottomText: 'Reg. No. 000', cornerRadius: 12 });
            const rect = layout.shapes[0] as any;
            expect(rect.kind).toBe('rect');
            expect(rect.rx).toBe(12);
            expect(layout.arcs.length).toBe(0);
            expect(layout.texts.every((text) => !text.pathId)).toBe(true);
            expect(layout.texts.map((text) => text.role)).toEqual(['top', 'line', 'line', 'bottom']);
            const ys = layout.texts.map((text) => text.y);
            expect([...ys].sort((a, b) => a - b)).toEqual(ys);
        });

        it('should grow a rectangle with its lines', () => {
            const small = stampLayout({ shape: 'rectangle', lines: ['A', 'B'] });
            const tall = stampLayout({ shape: 'rectangle', lines: ['A', 'B', 'C', 'D', 'E', 'F'] });
            expect(tall.height).toBeGreaterThan(small.height);
        });

        it('should shrink a long curved text to fit its arc', () => {
            const short = stampLayout({ topText: 'ACME', bottomText: 'PARIS' }).texts.find((text) => text.role === 'top')!;
            const long = stampLayout({ topText: 'A VERY LONG COMPANY NAME THAT GOES ON AND ON AND ON', bottomText: 'PARIS' }).texts.find((text) => text.role === 'top')!;
            expect(long.fontSize).toBeLessThan(short.fontSize);
            // half of the band ring, minus the separators: less than half of the circumference of a 100 radius circle
            expect(long.textLength).toBeLessThan(Math.PI * 100);
        });

        it('should shrink a long centre line to fit the chord of the circle', () => {
            const short = stampLayout({ lines: ['ACME', 'B'] }).texts[0];
            const long = stampLayout({ lines: ['ACME INTERNATIONAL HOLDING COMPANY LIMITED', 'B'] }).texts[0];
            expect(long.fontSize).toBeLessThan(short.fontSize);
            expect(long.textLength).toBeLessThanOrEqual(200);
            for (const text of stampLayout({ lines: ['ACME INTERNATIONAL HOLDING COMPANY LIMITED', 'B'] }).texts) {
                expect(text.textLength).toBeLessThanOrEqual(stampTextWidth(text.value, text.fontSize, 'sans', text.fontWeight) + 0.01);
            }
        });

        it('should keep many centre lines inside the circle', () => {
            const layout = stampLayout({ lines: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'] });
            for (const text of layout.texts) {
                expect(Math.abs(text.y - 100)).toBeLessThan(100);
            }
        });

        it('should emphasize the first line when there are several', () => {
            const layout = stampLayout({ lines: ['BIG', 'small'] });
            expect(layout.texts[0].fontSize).toBeGreaterThan(layout.texts[1].fontSize);
            const flat = stampLayout({ lines: ['BIG', 'small'], emphasizeFirstLine: false });
            expect(flat.texts[0].fontSize).toBe(flat.texts[1].fontSize);
        });

        it('should add rules around the date line', () => {
            const layout = stampLayout({ lines: ['PAID'], date: '2026-12-02' });
            expect(layout.texts.map((text) => text.role)).toEqual(['line', 'date']);
            expect(layout.shapes.filter((shape) => shape.kind === 'line').length).toBe(2);
        });

        it('should honour font size overrides without overflowing', () => {
            const big = stampLayout({ lines: ['PAID'], centerFontSize: 20 }).texts[0];
            expect(big.fontSize).toBe(20);
            const huge = stampLayout({ lines: ['A VERY LONG LINE OF TEXT'], centerFontSize: 80 }).texts[0];
            expect(huge.fontSize).toBeLessThan(80);
        });

        it('should rotate around the centre and enlarge the view box', () => {
            const straight = stampLayout({ shape: 'rectangle', lines: ['A'] });
            const rotated = stampLayout({ shape: 'rectangle', lines: ['A'], rotation: 10 });
            expect(straight.transform).toBeNull();
            expect(rotated.transform).toMatch(/^rotate\(10 150 /);
            expect(rotated.height).toBeGreaterThan(straight.height);
        });

        it('should give a deterministic texture filter', () => {
            const a = stampLayout({ ...COMPANY, texture: true, textureSeed: 42 }, 'a');
            const b = stampLayout({ ...COMPANY, texture: true, textureSeed: 42 }, 'a');
            expect(a).toEqual(b);
            expect(a.filter!.seed).toBe(42);
            expect(stampLayout(COMPANY).filter).toBeNull();
        });

        it('should mark right-to-left texts', () => {
            const layout = stampLayout({ topText: 'شركة أكمي', lines: ['שלום'] });
            expect(layout.texts.every((text) => text.rtl)).toBe(true);
        });

        it('should lay out every template', () => {
            for (const template of STAMP_TEMPLATES) {
                const layout = stampLayout(template.config);
                expect(layout.texts.length).toBeGreaterThan(0);
            }
        });
    });

    describe('export', () => {
        it('should serialize an SVG document with escaped texts', () => {
            const svg = stampToSVG({ ...COMPANY, lines: ['<script>&'] });
            expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="512"')).toBe(true);
            expect(svg).toContain('&lt;script&gt;&amp;');
            expect(svg).not.toContain('<script>');
            expect(svg).toContain('<textPath href="#stamp_top"');
            const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
            expect(doc.querySelector('parsererror')).toBeNull();
            expect(doc.querySelectorAll('text').length).toBe(3);
        });

        it('should size the SVG and paint a background on demand', () => {
            const svg = stampToSVG({ shape: 'oval', topText: 'A' }, { size: 300, background: '#ffffff' });
            const doc = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
            expect(doc.getAttribute('width')).toBe('300');
            expect(Number(doc.getAttribute('height'))).toBeLessThan(300);
            expect(doc.querySelector('rect')!.getAttribute('fill')).toBe('#ffffff');
            expect(stampToSVG(COMPANY)).not.toContain('<rect');
        });

        it('should include the texture filter', () => {
            const svg = stampToSVG({ ...COMPANY, texture: true, textureSeed: 9 });
            expect(svg).toContain('seed="9"');
            expect(svg).toContain('filter="url(#stamp_ink)"');
        });

        it('should export an SVG data URL and Blob', async () => {
            expect(await stampToDataURL(COMPANY, 'svg')).toMatch(/^data:image\/svg\+xml;charset=utf-8,%3Csvg/);
            const blob = await stampToBlob(COMPANY, 'svg');
            expect(blob.type).toBe('image/svg+xml');
        });

        it('should export a transparent PNG at the requested size and density', async () => {
            const url = await stampToDataURL(COMPANY, 'png', { size: 200, scale: 2 });
            expect(url).toMatch(/^data:image\/png;base64,/);
            const image = new Image();
            await new Promise((resolve) => {
                image.onload = resolve;
                image.src = url;
            });
            expect(image.naturalWidth).toBe(400);
            const canvas = document.createElement('canvas');
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            const context = canvas.getContext('2d')!;
            context.drawImage(image, 0, 0);
            expect(context.getImageData(1, 1, 1, 1).data[3]).toBe(0);
            const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
            let inked = 0;
            for (let i = 3; i < data.length; i += 4) if (data[i] > 0) inked++;
            expect(inked).toBeGreaterThan(1000);
            const blob = await stampToBlob(COMPANY, 'png', { size: 100 });
            expect(blob.type).toBe('image/png');
        });
    });
});

describe('Stamp', () => {
    let fixture: ComponentFixture<Stamp>;
    let host: HTMLElement;

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Stamp, TwoStampsHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        fixture = TestBed.createComponent(Stamp);
        host = fixture.nativeElement;
        host.style.width = '300px';
        fixture.componentRef.setInput('value', COMPANY);
        await render();
    });

    afterEach(() => {
        fixture.destroy();
    });

    it('should render the stamp as an image named with its texts', () => {
        expect(host.classList).toContain('p-stamp');
        expect(host.getAttribute('role')).toBe('img');
        expect(host.getAttribute('aria-label')).toBe('Stamp: ACME SAS, PAID, PARIS');
        const svg = host.querySelector('svg')!;
        expect(svg.getAttribute('aria-hidden')).toBe('true');
        expect(svg.getAttribute('focusable')).toBe('false');
        expect(svg.getAttribute('viewBox')).toBe(fixture.componentInstance.layout().viewBox);
    });

    it('should render the curved texts along their arcs', () => {
        const textPath = host.querySelector('textPath')!;
        const arc = host.querySelector(textPath.getAttribute('href')!)!;
        expect(arc.tagName.toLowerCase()).toBe('path');
        expect(textPath.textContent).toBe('ACME SAS');
        expect(host.querySelector('text[data-p-role="line"]')!.textContent).toBe('PAID');
        expect(host.querySelectorAll('text').length).toBe(3);
    });

    it('should never draw a text longer than its room in the browser', async () => {
        fixture.componentRef.setInput('value', { topText: 'AN EXTREMELY LONG COMPANY NAME FOR A ROUND STAMP', bottomText: 'ANOTHER VERY LONG TEXT AT THE BOTTOM OF IT', lines: ['A CENTRE LINE MUCH TOO LONG TO FIT IN THE MIDDLE', 'x'] });
        await render();
        const layout = fixture.componentInstance.layout();
        const texts = Array.from(host.querySelectorAll<SVGTextElement>('text'));
        texts.forEach((text, index) => {
            expect(text.getComputedTextLength()).toBeLessThanOrEqual(layout.texts[index].textLength + 1);
        });
        const lines = texts.filter((text) => text.getAttribute('data-p-role') === 'line');
        for (const line of lines) {
            const box = line.getBBox();
            expect(box.x).toBeGreaterThanOrEqual(0);
            expect(box.x + box.width).toBeLessThanOrEqual(200);
        }
    });

    it('should name an empty stamp, use ariaLabel and hide a decorative stamp', async () => {
        fixture.componentRef.setInput('value', {});
        await render();
        expect(host.getAttribute('aria-label')).toBe('Empty stamp');
        fixture.componentRef.setInput('ariaLabel', 'Company stamp');
        await render();
        expect(host.getAttribute('aria-label')).toBe('Company stamp');
        fixture.componentRef.setInput('decorative', true);
        await render();
        expect(host.getAttribute('role')).toBeNull();
        expect(host.getAttribute('aria-hidden')).toBe('true');
    });

    it('should translate the name with labels', async () => {
        fixture.componentRef.setInput('labels', { stamp: 'Tampon' });
        await render();
        expect(host.getAttribute('aria-label')).toBe('Tampon: ACME SAS, PAID, PARIS');
    });

    it('should read the stampDesigner section of the translation and follow setTranslation', async () => {
        const config = TestBed.inject(Exhaustive);
        config.setTranslation({ stampDesigner: { stamp: 'Tampon', stampName: '{0} : {1}' } });
        await render();
        expect(host.getAttribute('aria-label')).toBe('Tampon : ACME SAS, PAID, PARIS');
        config.setTranslation({ stampDesigner: { stamp: 'Stempel' } });
        await render();
        expect(host.getAttribute('aria-label')).toBe('Stempel : ACME SAS, PAID, PARIS');
        fixture.componentRef.setInput('labels', { stamp: 'Sello', stampName: '{0} - {1}' });
        await render();
        expect(host.getAttribute('aria-label')).toBe('Sello - ACME SAS, PAID, PARIS');
        fixture.componentRef.setInput('value', {});
        config.setTranslation({ stampDesigner: { emptyStamp: 'Tampon vide' } });
        await render();
        expect(host.getAttribute('aria-label')).toBe('Tampon vide');
    });

    it('should use the ink color, the opacity, the rotation and the texture', async () => {
        fixture.componentRef.setInput('value', { ...COMPANY, color: '#00ff00', opacity: 0.5, rotation: -5, texture: true, textureSeed: 3 });
        await render();
        const group = host.querySelector('svg > g')!;
        expect(group.getAttribute('opacity')).toBe('0.5');
        expect(group.getAttribute('transform')).toMatch(/^rotate\(-5 /);
        const filterId = fixture.componentInstance.layout().filter!.id;
        expect(group.getAttribute('filter')).toBe(`url(#${filterId})`);
        expect(host.querySelector('feTurbulence')!.getAttribute('seed')).toBe('3');
        expect(host.querySelector('ellipse')!.getAttribute('stroke')).toBe('#00ff00');
    });

    it('should give unique identifiers to the arcs of several stamps', () => {
        const twoFixture = TestBed.createComponent(TwoStampsHost);
        twoFixture.detectChanges();
        const ids = Array.from(twoFixture.nativeElement.querySelectorAll('path[id]')).map((path: any) => path.id);
        expect(ids.length).toBe(4);
        expect(new Set(ids).size).toBe(4);
        twoFixture.destroy();
    });

    it('should export and download', async () => {
        expect(fixture.componentInstance.toSVG()).toContain('ACME SAS');
        expect(await fixture.componentInstance.toDataURL('svg')).toMatch(/^data:image\/svg\+xml/);
        expect((await fixture.componentInstance.toBlob('png', { size: 64 })).type).toBe('image/png');
        const { clicks, spy } = spyOnDownload();
        try {
            await fixture.componentInstance.download('my-stamp', 'svg');
            expect(clicks[0].download).toBe('my-stamp.svg');
            expect(clicks[0].href).toMatch(/^data:image\/svg\+xml/);
        } finally {
            spy.mockRestore();
        }
        expect(document.querySelector('a[download]')).toBeNull();
    });

    it('should pass attributes through pt and render without classes when unstyled', async () => {
        fixture.componentRef.setInput('pt', { root: { 'data-test': 'root' }, svg: { class: 'pt-svg' } });
        await render();
        expect(host.getAttribute('data-test')).toBe('root');
        expect(host.querySelector('svg')!.classList).toContain('pt-svg');
        fixture.componentRef.setInput('unstyled', true);
        await render();
        expect(host.classList).not.toContain('p-stamp');
        expect(host.querySelector('.p-stamp-svg')).toBeNull();
        expect(host.querySelector('svg')).not.toBeNull();
    });
});

describe('StampDesigner', () => {
    let fixture: ComponentFixture<StampDesigner>;
    let component: StampDesigner;
    let host: HTMLElement;

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        fixture.detectChanges();
    };

    const live = () => {
        fixture.detectChanges();
        return host.querySelector('[aria-live]')!.textContent!.trim();
    };
    const lineInputs = () => Array.from(host.querySelectorAll<HTMLInputElement>('[data-p-line]'));
    const lineButton = (index: number, action: string) => host.querySelectorAll('li')[index].querySelector<HTMLButtonElement>(`[data-p-line-action="${action}"]`)!;
    const inputLabelled = (text: string) => {
        const label = Array.from(host.querySelectorAll('label')).find((l) => l.textContent!.trim() === text)!;
        return host.querySelector<HTMLInputElement>(`#${label.htmlFor}`)!;
    };
    const stampLabel = () => host.querySelector('.p-stamp')!.getAttribute('aria-label');

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [StampDesigner, NgModelHost, ReactiveHost, SignalFormsHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        fixture = TestBed.createComponent(StampDesigner);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        host.style.width = '900px';
        document.body.appendChild(host);
        await render();
    });

    afterEach(() => {
        fixture.destroy();
        host.remove();
    });

    describe('Rendering', () => {
        it('should render a labelled group with the fields and the preview', () => {
            expect(host.classList).toContain('p-stampdesigner');
            expect(host.getAttribute('role')).toBe('group');
            expect(host.getAttribute('aria-label')).toBe('Stamp designer');
            expect(host.querySelectorAll('fieldset').length).toBe(4);
            expect(host.querySelector('.p-stampdesigner-preview p-stamp')).not.toBeNull();
            expect(host.querySelectorAll('[data-p-template]').length).toBe(STAMP_TEMPLATES.length);
            expect(host.querySelectorAll('[data-p-export]').length).toBe(2);
            expect(stampLabel()).toBe('Empty stamp');
        });

        it('should label every field', () => {
            for (const input of Array.from(host.querySelectorAll<HTMLInputElement>('input:not([type="hidden"])'))) {
                const labelled = !!input.labels?.length || input.hasAttribute('aria-label') || input.hasAttribute('aria-labelledby');
                expect(labelled, input.outerHTML).toBe(true);
            }
            for (const slider of Array.from(host.querySelectorAll('[role="slider"]'))) {
                const id = slider.getAttribute('aria-labelledby')!;
                expect(host.querySelector(`#${id}`)!.textContent!.trim().length).toBeGreaterThan(0);
            }
            for (const group of Array.from(host.querySelectorAll('.p-selectbutton, [role="radiogroup"]'))) {
                expect(group.getAttribute('aria-labelledby')).toBeTruthy();
            }
        });

        it('should hide the templates and the export buttons', async () => {
            fixture.componentRef.setInput('showTemplates', false);
            fixture.componentRef.setInput('showExport', false);
            await render();
            expect(host.querySelector('[data-p-template]')).toBeNull();
            expect(host.querySelector('[data-p-export]')).toBeNull();
        });

        it('should use ariaLabelledBy and translated labels', async () => {
            fixture.componentRef.setInput('ariaLabelledBy', 'title');
            fixture.componentRef.setInput('labels', { topText: 'Texte du haut', addLine: 'Ajouter une ligne' });
            await render();
            expect(host.getAttribute('aria-labelledby')).toBe('title');
            expect(host.getAttribute('aria-label')).toBeNull();
            expect(inputLabelled('Texte du haut')).not.toBeNull();
            expect(host.querySelector('[data-p-add-line]')!.textContent).toContain('Ajouter une ligne');
        });

        it('should read the stampDesigner section of the translation and follow setTranslation', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ stampDesigner: { designer: 'Éditeur de tampon', topText: 'Texte du haut', emptyStamp: 'Tampon vide' } });
            await render();
            expect(host.getAttribute('aria-label')).toBe('Éditeur de tampon');
            expect(inputLabelled('Texte du haut')).not.toBeNull();
            expect(stampLabel()).toBe('Tampon vide');

            config.setTranslation({ stampDesigner: { designer: 'Stempel-Editor', addLine: 'Zeile hinzufügen' } });
            await render();
            expect(host.getAttribute('aria-label')).toBe('Stempel-Editor');
            expect(host.querySelector('[data-p-add-line]')!.textContent).toContain('Zeile hinzufügen');
        });

        it('should prefer the labels input to the stampDesigner section', async () => {
            TestBed.inject(Exhaustive).setTranslation({ stampDesigner: { designer: 'Éditeur de tampon', topText: 'Texte du haut' } });
            fixture.componentRef.setInput('labels', { designer: 'Mon éditeur', topText: undefined });
            await render();
            expect(host.getAttribute('aria-label')).toBe('Mon éditeur');
            expect(inputLabelled('Texte du haut')).not.toBeNull();
        });

        it('should translate the font names', async () => {
            expect(component.fontOptions().map((option) => option.label)).toEqual(['Sans serif', 'Serif', 'Typewriter', 'Wide', 'Condensed', 'Slab']);
            fixture.componentRef.setInput('labels', { fontSans: 'Sans empattement', fontSerif: 'Avec empattement', fontMono: 'Machine à écrire', fontRounded: 'Large', fontCondensed: 'Étroite', fontSlab: 'Égyptienne' });
            await render();
            expect(component.fontOptions().map((option) => option.label)).toEqual(['Sans empattement', 'Avec empattement', 'Machine à écrire', 'Large', 'Étroite', 'Égyptienne']);
        });
    });

    describe('Editing', () => {
        it('should update the value and the preview when a text is typed', async () => {
            const changes: StampDesignerChangeEvent[] = [];
            component.onChange.subscribe((event) => changes.push(event));
            type(inputLabelled('Top text'), 'ACME SAS');
            type(inputLabelled('Bottom text'), 'PARIS');
            await render();
            expect(component.value().topText).toBe('ACME SAS');
            expect(changes.length).toBe(2);
            expect(changes[1].value.bottomText).toBe('PARIS');
            expect(stampLabel()).toBe('Stamp: ACME SAS, PARIS');
        });

        it('should change the shape with the select button', async () => {
            const oval = Array.from(host.querySelectorAll<HTMLElement>('.p-selectbutton .p-togglebutton')).find((button) => button.textContent!.trim() === 'Oval')!;
            oval.click();
            await render();
            expect(component.value().shape).toBe('oval');
            expect(host.getAttribute('data-p')).toContain('oval');
        });

        it('should show the corner radius only for a rectangle', async () => {
            expect(host.textContent).not.toContain('Corner radius');
            component.patch({ shape: 'rectangle' });
            await render();
            expect(host.textContent).toContain('Corner radius');
        });

        it('should apply a template and announce it', async () => {
            const paid = host.querySelector<HTMLButtonElement>('[data-p-template="paid"]')!;
            paid.click();
            await render();
            expect(component.value().color).toBe('red');
            expect(component.value().lines).toEqual(['PAID']);
            expect(component.value().date).toBe(stampIsoDate(new Date()));
            expect(live()).toBe('Template applied: Paid');
            expect(lineInputs().map((input) => input.value)).toEqual(['PAID']);
            component.applyTemplate('approved');
            await render();
            expect(component.value().date).toBeNull();
            expect(component.value().color).toBe('green');
        });

        it('should add, edit and show a date', async () => {
            const toggle = host.querySelector<HTMLInputElement>(`#${component.id('showDate')}`)!;
            toggle.click();
            await render();
            expect(component.value().date).toBe(stampIsoDate(new Date()));
            expect(host.querySelector(`#${component.id('date')}`)).not.toBeNull();
            type(inputLabelled('Date text'), 'Received on {date}');
            await render();
            expect(stampLabel()).toContain('Received on ');
            component.onDatePicked(new Date(2026, 11, 2));
            await render();
            expect(component.value().date).toBe('2026-12-02');
            expect(stampLabel()).toBe('Stamp: Received on 02/12/2026');
            toggle.click();
            await render();
            expect(component.value().date).toBeNull();
            expect(host.querySelector(`#${component.id('date')}`)).toBeNull();
        });

        it('should pick an ink with the swatches and the keyboard', async () => {
            const swatches = () => Array.from(host.querySelectorAll<HTMLButtonElement>('[data-p-ink]'));
            expect(swatches().map((swatch) => swatch.getAttribute('tabindex'))).toEqual(['0', '-1', '-1', '-1', '-1']);
            swatches()[1].click();
            await render();
            expect(component.value().color).toBe('red');
            expect(swatches()[1].getAttribute('aria-checked')).toBe('true');
            swatches()[1].focus();
            key(swatches()[1], 'ArrowRight');
            await render();
            expect(component.value().color).toBe('black');
            expect(document.activeElement).toBe(swatches()[2]);
            key(swatches()[2], 'End');
            await render();
            expect(component.value().color).toBe('violet');
            key(swatches()[4], 'ArrowRight');
            await render();
            expect(component.value().color).toBe('blue');
        });

        it('should accept a custom color', async () => {
            component.patch({ color: '#123456' });
            await render();
            expect(host.querySelector('[data-p-ink][aria-checked="true"]')).toBeNull();
            expect(host.querySelector('.p-stamp ellipse')!.getAttribute('stroke')).toBe('#123456');
            expect(component.inkHex()).toBe('#123456');
        });

        it('should not change anything while disabled', async () => {
            fixture.componentRef.setInput('disabled', true);
            await render();
            component.patch({ topText: 'X' });
            component.addLine();
            expect(component.value().topText).toBe('');
            expect(component.value().lines).toEqual([]);
            expect(inputLabelled('Top text').disabled).toBe(true);
            expect(host.querySelector<HTMLButtonElement>('[data-p-add-line]')!.disabled).toBe(true);
            expect(host.classList).toContain('p-stampdesigner-disabled');
        });
    });

    describe('Lines', () => {
        const addThree = async () => {
            component.writeValue({ lines: ['One', 'Two', 'Three'] });
            await render();
        };

        it('should add a line with the button, focus it and announce it', async () => {
            host.querySelector<HTMLButtonElement>('[data-p-add-line]')!.click();
            await render();
            expect(component.value().lines).toEqual(['']);
            expect(document.activeElement).toBe(lineInputs()[0]);
            expect(live()).toBe('Line 1 added');
            type(lineInputs()[0], 'ACME');
            await render();
            expect(component.value().lines).toEqual(['ACME']);
        });

        it('should name the lines and their buttons', async () => {
            await addThree();
            expect(lineInputs()[1].labels![0].textContent!.trim()).toBe('Line 2');
            expect(lineButton(1, 'up').getAttribute('aria-label')).toBe('Move line 2 up');
            expect(lineButton(1, 'down').getAttribute('aria-label')).toBe('Move line 2 down');
            expect(lineButton(1, 'remove').getAttribute('aria-label')).toBe('Remove line 2');
            expect(lineButton(0, 'up').disabled).toBe(true);
            expect(lineButton(2, 'down').disabled).toBe(true);
            expect(lineInputs()[0].getAttribute('aria-describedby')).toBe(component.id('linesHint'));
        });

        it('should move a line with the buttons, keep the focus on the button and announce it', async () => {
            await addThree();
            lineButton(1, 'up').focus();
            lineButton(1, 'up').click();
            await render();
            expect(component.value().lines).toEqual(['Two', 'One', 'Three']);
            expect(live()).toBe('Line moved to position 1 of 3');
            // the up button of the first line is disabled: the focus goes to its down button
            expect(document.activeElement).toBe(lineButton(0, 'down'));
            lineButton(0, 'down').click();
            await render();
            expect(component.value().lines).toEqual(['One', 'Two', 'Three']);
            expect(document.activeElement).toBe(lineButton(1, 'down'));
        });

        it('should keep the inputs with their lines when they move', async () => {
            await addThree();
            const first = lineInputs()[0];
            component.moveLine(0, 1);
            await render();
            expect(lineInputs()[1]).toBe(first);
            expect(first.value).toBe('One');
        });

        it('should remove a line and move the focus to the next one', async () => {
            await addThree();
            lineButton(1, 'remove').click();
            await render();
            expect(component.value().lines).toEqual(['One', 'Three']);
            expect(live()).toBe('Line 2 removed');
            expect(document.activeElement).toBe(lineInputs()[1]);
        });

        it('should move the focus to the add button when the last line is removed', async () => {
            component.writeValue({ lines: ['Only'] });
            await render();
            lineButton(0, 'remove').click();
            await render();
            expect(document.activeElement).toBe(host.querySelector('[data-p-add-line]'));
        });

        it('should add a line after the current one with Enter', async () => {
            await addThree();
            const event = key(lineInputs()[0], 'Enter');
            await render();
            expect(event.defaultPrevented).toBe(true);
            expect(component.value().lines).toEqual(['One', '', 'Two', 'Three']);
            expect(document.activeElement).toBe(lineInputs()[1]);
        });

        it('should move a line with Alt and the arrows', async () => {
            await addThree();
            lineInputs()[0].focus();
            key(lineInputs()[0], 'ArrowDown', { altKey: true });
            await render();
            expect(component.value().lines).toEqual(['Two', 'One', 'Three']);
            expect(document.activeElement).toBe(lineInputs()[1]);
            expect(lineInputs()[1].value).toBe('One');
            key(lineInputs()[1], 'ArrowUp', { altKey: true });
            await render();
            expect(component.value().lines).toEqual(['One', 'Two', 'Three']);
            key(lineInputs()[0], 'ArrowUp', { altKey: true });
            await render();
            expect(component.value().lines).toEqual(['One', 'Two', 'Three']);
        });

        it('should remove an empty line with Backspace', async () => {
            component.writeValue({ lines: ['One', ''] });
            await render();
            const event = key(lineInputs()[1], 'Backspace');
            await render();
            expect(event.defaultPrevented).toBe(true);
            expect(component.value().lines).toEqual(['One']);
            expect(document.activeElement).toBe(lineInputs()[0]);
            key(lineInputs()[0], 'Backspace');
            expect(component.value().lines).toEqual(['One']);
        });

        it('should stop adding lines at maxLines', async () => {
            fixture.componentRef.setInput('maxLines', 2);
            component.writeValue({ lines: ['One', 'Two'] });
            await render();
            expect(host.querySelector<HTMLButtonElement>('[data-p-add-line]')!.disabled).toBe(true);
            key(lineInputs()[0], 'Enter');
            expect(component.value().lines.length).toBe(2);
        });
    });

    describe('Export', () => {
        it('should download an SVG and a PNG and emit onExport', async () => {
            const exports: StampDesignerExportEvent[] = [];
            component.onExport.subscribe((event) => exports.push(event));
            component.writeValue(COMPANY);
            await render();
            const { clicks, spy } = spyOnDownload();
            try {
                await component.download('svg');
                fixture.componentRef.setInput('filename', 'acme');
                fixture.componentRef.setInput('exportSize', 128);
                fixture.componentRef.setInput('exportScale', 1);
                await component.download('png');
            } finally {
                spy.mockRestore();
            }
            expect(clicks.map((click) => click.download)).toEqual(['stamp.svg', 'acme.png']);
            expect(exports[0].type).toBe('svg');
            expect(exports[0].dataUrl).toMatch(/^data:image\/svg\+xml/);
            expect(exports[1].dataUrl).toMatch(/^data:image\/png/);
            expect(exports[1].value.topText).toBe('ACME SAS');
            expect(live()).toBe('acme.png downloaded');
        });

        it('should export with the export size and scale', async () => {
            fixture.componentRef.setInput('exportSize', 100);
            fixture.componentRef.setInput('exportScale', 3);
            component.writeValue(COMPANY);
            await render();
            expect(component.toSVG()).toContain('width="100"');
            const url = await component.toDataURL('png');
            const image = new Image();
            await new Promise((resolve) => {
                image.onload = resolve;
                image.src = url;
            });
            expect(image.naturalWidth).toBe(300);
            expect((await component.toBlob('svg')).type).toBe('image/svg+xml');
        });

        it('should download with the buttons', async () => {
            const { clicks, spy } = spyOnDownload();
            try {
                host.querySelector<HTMLButtonElement>('[data-p-export="svg"]')!.click();
                await flush(20);
            } finally {
                spy.mockRestore();
            }
            expect(clicks[0].download).toBe('stamp.svg');
        });
    });

    describe('Forms', () => {
        it('should work with ngModel', async () => {
            const hostFixture = TestBed.createComponent(NgModelHost);
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            await flush();
            hostFixture.detectChanges();
            const el: HTMLElement = hostFixture.nativeElement;
            const inputs = Array.from(el.querySelectorAll<HTMLInputElement>('[data-p-line]'));
            expect(inputs.map((input) => input.value)).toEqual(['Line A', 'Line B']);
            type(inputs[0], 'Changed');
            hostFixture.detectChanges();
            expect(hostFixture.componentInstance.value!.lines).toEqual(['Changed', 'Line B']);
            expect(hostFixture.componentInstance.value!.topText).toBe('ACME SAS');
            hostFixture.destroy();
        });

        it('should work with reactive forms and follow the disabled state', async () => {
            const hostFixture = TestBed.createComponent(ReactiveHost);
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            const el: HTMLElement = hostFixture.nativeElement;
            const designer = hostFixture.debugElement.children[0].componentInstance as StampDesigner;
            expect(designer.value().topText).toBe('REACTIVE');
            designer.patch({ color: 'green' });
            expect(hostFixture.componentInstance.control.value!.color).toBe('green');
            expect(hostFixture.componentInstance.control.dirty).toBe(true);
            hostFixture.componentInstance.control.setValue({ topText: 'NEW', shape: 'oval' });
            hostFixture.detectChanges();
            expect(designer.value().shape).toBe('oval');
            hostFixture.componentInstance.control.disable();
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            expect(el.querySelector<HTMLButtonElement>('[data-p-add-line]')!.disabled).toBe(true);
            hostFixture.destroy();
        });

        it('should work with Signal Forms', async () => {
            const hostFixture = TestBed.createComponent(SignalFormsHost);
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            const designer = hostFixture.debugElement.children[0].componentInstance as StampDesigner;
            expect(designer.value().topText).toBe('SIGNAL');
            designer.patch({ bottomText: 'BOTTOM' });
            expect(hostFixture.componentInstance.model().stamp!.bottomText).toBe('BOTTOM');
            hostFixture.componentInstance.model.set({ stamp: { topText: 'FROM MODEL' } });
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            expect(designer.value().topText).toBe('FROM MODEL');
            hostFixture.destroy();
        });

        it('should reset to the defaults with null', async () => {
            component.writeValue(COMPANY);
            component.writeValue(null);
            await render();
            expect(component.value()).toEqual(STAMP_DEFAULT_CONFIG);
        });
    });

    describe('Pass Through and unstyled', () => {
        it('should pass attributes through pt', async () => {
            component.writeValue({ lines: ['A'] });
            fixture.componentRef.setInput('pt', {
                root: { 'data-test': 'root' },
                content: { class: 'pt-content' },
                form: { class: 'pt-form' },
                section: { class: 'pt-section' },
                legend: { class: 'pt-legend' },
                lineList: { class: 'pt-list' },
                lineItem: { class: 'pt-item' },
                lineButton: { class: 'pt-line-button' },
                swatches: { class: 'pt-swatches' },
                swatch: { class: 'pt-swatch' },
                aside: { class: 'pt-aside' },
                preview: { class: 'pt-preview' },
                exports: { class: 'pt-exports' },
                pcStamp: { root: { 'data-test': 'stamp' } }
            });
            await render();
            expect(host.getAttribute('data-test')).toBe('root');
            for (const name of ['content', 'form', 'list', 'item', 'swatches', 'aside', 'preview', 'exports']) {
                expect(host.querySelector(`.pt-${name}`), name).not.toBeNull();
            }
            expect(host.querySelectorAll('.pt-section').length).toBe(4);
            expect(host.querySelectorAll('.pt-legend').length).toBe(4);
            expect(host.querySelectorAll('.pt-line-button').length).toBe(3);
            expect(host.querySelectorAll('.pt-swatch').length).toBe(5);
            expect(host.querySelector('p-stamp')!.getAttribute('data-test')).toBe('stamp');
        });

        it('should render without classes when unstyled', async () => {
            fixture.componentRef.setInput('unstyled', true);
            await render();
            expect(host.classList).not.toContain('p-stampdesigner');
            expect(host.querySelector('.p-stampdesigner-preview')).toBeNull();
            expect(host.querySelector('.p-stamp')).toBeNull();
            expect(host.querySelector('p-stamp svg')).not.toBeNull();
            expect(host.querySelector('[aria-live]')).not.toBeNull();
        });
    });
});

describe('StampDesigner dates and time zones', () => {
    async function create(providers: any[], date: unknown) {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({ imports: [StampDesigner], providers: [provideZonelessChangeDetection(), ...providers] }).compileComponents();
        const fixture = TestBed.createComponent(StampDesigner);
        const designer = fixture.componentInstance;
        designer.writeValue({ lines: ['PAID'], date: date as any, dateLabel: 'Received on {date}' });
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        const label = () => (fixture.nativeElement as HTMLElement).querySelector('.p-stamp')!.getAttribute('aria-label');
        const picker = () => fixture.debugElement.query(By.directive(DatePicker)).componentInstance as DatePicker;
        /** Picks a day of the month shown, as a click on the day does. */
        const pick = async (day: number) => {
            const shown = picker();
            shown.onDateSelect(new Event('click'), { day, month: shown.currentMonth(), year: shown.currentYear(), selectable: true });
            fixture.detectChanges();
            await fixture.whenStable();
            fixture.detectChanges();
        };
        return { designer, label, fixture, picker, pick };
    }

    it('keeps the calendar days of the device with the default adapter', async () => {
        const { designer, label, pick } = await create([], new Date(2026, 11, 2, 23, 30));
        expect(label()).toBe('Stamp: PAID, Received on 02/12/2026');
        expect(designer.dateValue()).toEqual(new Date(2026, 11, 2));
        await pick(3);
        expect(designer.value().date).toBe('2026-12-03');
    });

    it('stamps the day in Paris with the Luxon adapter', async () => {
        const { designer, label, fixture, picker, pick } = await create([provideLuxonDateAdapter({ zone: 'Europe/Paris' })], '2026-12-09T23:00:00Z');
        expect(label()).toBe('Stamp: PAID, Received on 10/12/2026');
        // The model keeps the value it was given
        expect(designer.value().date).toBe('2026-12-09T23:00:00Z');
        expect((designer.dateValue() as DateTime).toISO()).toBe('2026-12-10T00:00:00.000+01:00');
        expect(picker().inputFieldValue()).toBe('2026-12-10');
        // The DatePicker writes the picked day as the UTC ISO text of midnight in Paris, stored as that day
        await pick(15);
        expect(designer.value().date).toBe('2026-12-15');
        expect(label()).toBe('Stamp: PAID, Received on 15/12/2026');
        designer.onDatePicked('2026-03-28T23:30:00Z');
        fixture.detectChanges();
        expect(designer.value().date).toBe('2026-03-29');
        expect(label()).toBe('Stamp: PAID, Received on 29/03/2026');
        designer.toggleDate(false);
        designer.toggleDate(true);
        expect(designer.value().date).toBe(DateTime.now().setZone('Europe/Paris').toISODate());
        expect(stampDateText(designer.shownValue())).toBe(`Received on ${DateTime.now().setZone('Europe/Paris').toFormat('dd/MM/yyyy')}`);
    });

    it('stamps the day in UTC with the native adapter in UTC', async () => {
        const { designer, label, pick } = await create([provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' })], '2026-12-09T23:00:00Z');
        expect(label()).toBe('Stamp: PAID, Received on 09/12/2026');
        expect((designer.dateValue() as Date).toISOString()).toBe('2026-12-09T00:00:00.000Z');
        await pick(15);
        expect(designer.value().date).toBe('2026-12-15');
        // A day without time has no zone
        designer.writeValue({ lines: ['PAID'], date: '2026-12-02', dateLabel: 'Received on {date}' });
        expect(stampDateText(designer.shownValue())).toBe('Received on 02/12/2026');
    });
});
