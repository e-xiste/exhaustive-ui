import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { BarcodeErrorEvent, BarcodeFormat } from '@exhaustive-ui/core/types/barcode';
import { Barcode } from './barcode';
import { BarcodeEncodeError, code128Values, code39CheckCharacter, encodeBarcode, expandUPCE, gs1CheckDigit } from './barcodeencode';
import { layoutBarcode } from './barcoderender';

/*
 * Reference symbols, 1 = dark module. The EAN, UPC and Code 128 examples are the ones of the published specifications and of
 * Wikipedia; every pattern was decoded by ZXing-C++ and the EAN-13, EAN-8 and UPC-A patterns match those of python-barcode.
 */
const REFERENCES: { value: string; format: BarcodeFormat; text: string; modules: string }[] = [
    {
        value: '4006381333931',
        format: 'ean13',
        text: '4006381333931',
        modules: '10100011010100111010111101111010001001011001101010100001010000101000010111010010000101100110101'
    },
    { value: '96385074', format: 'ean8', text: '96385074', modules: '1010001011010111101111010110111010101001110111001010001001011100101' },
    {
        value: '036000291452',
        format: 'upca',
        text: '036000291452',
        modules: '10100011010111101010111100011010001101000110101010110110011101001100110101110010011101101100101'
    },
    { value: '01234565', format: 'upce', text: '01234565', modules: '101011001100100110111101001110101110010101111010101' },
    {
        value: 'CODE39',
        format: 'code39',
        text: 'CODE39',
        modules: '1000101110111010111011101000101011101011101000101010111000101110111010111000101011101110001010101011100010111010100010111011101'
    },
    {
        value: '15400141288763',
        format: 'itf14',
        text: '15400141288763',
        modules: '101011100010100010111010101110001000111010001011101110100010001011101011100010001110101000111011101010111000100010001110001110101011101'
    },
    { value: 'A40156B', format: 'codabar', text: '40156', modules: '101110001000101011101000101010100011101010111000101110101000101000101011101000100010111' },
    {
        value: 'Wikipedia',
        format: 'code128',
        text: 'Wikipedia',
        modules: '11010010000111010001101000011010011000010010100001101001010011110010110010000100001001101000011010010010110000111100100101100011101011'
    }
];

function loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();

        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = url;
    });
}

/** Reads the modules back from an image: one sample in the middle of each module, on a line across the bars. */
function modulesFromImage(image: HTMLImageElement, left: number, moduleWidth: number, count: number, y: number): string {
    const canvas = document.createElement('canvas');

    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d')!;

    context.drawImage(image, 0, 0);
    const row = context.getImageData(0, Math.round(y), canvas.width, 1).data;
    let modules = '';

    for (let i = 0; i < count; i++) {
        const x = Math.floor(left + i * moduleWidth + moduleWidth / 2);

        modules += row[x * 4] < 128 ? '1' : '0';
    }

    return modules;
}

@Component({
    standalone: true,
    imports: [Barcode],
    template: `
        <p-barcode value="12345" format="ean13">
            <ng-template #error let-error let-reason="reason">
                <span class="custom-error">{{ reason }}|{{ error.format }}</span>
            </ng-template>
        </p-barcode>
    `
})
class ErrorTemplateHost {}

describe('Barcode', () => {
    let fixture: ComponentFixture<Barcode>;
    let component: Barcode;
    let host: HTMLElement;

    const svg = () => host.querySelector('svg[role="img"]') as SVGSVGElement | null;
    const texts = () => Array.from(host.querySelectorAll('svg[role="img"] text')).map((t) => t.textContent);

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Barcode, ErrorTemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(Barcode);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        fixture.componentRef.setInput('value', '4006381333931');
        fixture.componentRef.setInput('format', 'ean13');
        await fixture.whenStable();
    });

    afterEach(() => vi.restoreAllMocks());

    describe('Encoders', () => {
        for (const reference of REFERENCES) {
            it(`encodes ${reference.format} "${reference.value}" like the reference`, () => {
                const symbol = encodeBarcode(reference.value, reference.format);

                expect(symbol.modules).toBe(reference.modules);
                expect(symbol.text).toBe(reference.text);
            });
        }

        it('has the module counts of the specifications', () => {
            expect(encodeBarcode('400638133393', 'ean13').modules.length).toBe(95);
            expect(encodeBarcode('9638507', 'ean8').modules.length).toBe(67);
            expect(encodeBarcode('03600029145', 'upca').modules.length).toBe(95);
            expect(encodeBarcode('654321', 'upce').modules.length).toBe(51);
            // Code 128: 11 modules a symbol, 13 for the stop.
            expect(encodeBarcode('Wikipedia', 'code128').modules.length).toBe(11 * 11 + 13);
            // Code 39: 15 modules a character with a wide ratio of 3, and a narrow gap.
            expect(encodeBarcode('ABC', 'code39').modules.length).toBe(5 * 16 - 1);
            // ITF-14: start 4, 14 digits of 9 with a wide ratio of 3, stop 5.
            expect(encodeBarcode('1540014128876', 'itf14').modules.length).toBe(4 + 7 * 18 + 5);
        });

        it('computes the Code 128 check symbol of the published "Wikipedia" example, 88', () => {
            expect(code128Values('Wikipedia')).toEqual([104, 55, 73, 75, 73, 80, 69, 68, 73, 65, 88]);
        });

        it('chooses the Code 128 code sets for the shortest symbol', () => {
            // Even digits: start C, two digits a symbol.
            expect(code128Values('0123456789')).toEqual([105, 1, 23, 45, 67, 89, 73]);
            // An odd digit first in B, then C for the pairs.
            expect(code128Values('12345')).toEqual([104, 17, 99, 23, 45, 53]);
            // Two digits are not worth a switch.
            expect(code128Values('a12b')).toEqual([104, 65, 17, 18, 66, expect.any(Number)]);
            // Four digits in the middle of letters are.
            expect(code128Values('RI476394652CH').slice(0, 9)).toEqual([104, 50, 41, 20, 99, 76, 39, 46, 52]);
            // A control character in a lower case text: a shift to A for one character.
            expect(code128Values('ABC\x01def').slice(0, 6)).toEqual([104, 33, 34, 35, 98, 65]);
            // Control characters only: start A.
            expect(code128Values('\t\n')[0]).toBe(103);
        });

        it('computes the GS1 check digits', () => {
            expect(gs1CheckDigit('400638133393')).toBe(1);
            expect(gs1CheckDigit('590123412345')).toBe(7);
            expect(gs1CheckDigit('9638507')).toBe(4);
            expect(gs1CheckDigit('03600029145')).toBe(2);
            expect(gs1CheckDigit('1540014128876')).toBe(3);
            expect(encodeBarcode('400638133393', 'ean13').text).toBe('4006381333931');
            expect(encodeBarcode('9638507', 'ean8').text).toBe('96385074');
            expect(encodeBarcode('03600029145', 'upca').text).toBe('036000291452');
            expect(encodeBarcode('1540014128876', 'itf14').text).toBe('15400141288763');
        });

        it('expands UPC-E to UPC-A to compute its check digit', () => {
            expect(expandUPCE('0', '123456')).toBe('01234500006');
            expect(expandUPCE('0', '654321')).toBe('06510000432');
            expect(expandUPCE('0', '123453')).toBe('01230000045');
            expect(expandUPCE('0', '425261')).toBe('04210000526');
            expect(expandUPCE('0', '123414')).toBe('01234000001');
            expect(encodeBarcode('123456', 'upce').text).toBe('01234565');
            expect(encodeBarcode('0123456', 'upce').text).toBe('01234565');
            expect(encodeBarcode('1234567', 'upce').text).toBe('12345670');
        });

        it('inverts the UPC-E parity for the number system 1', () => {
            const zero = encodeBarcode('0123456', 'upce').modules;
            const one = encodeBarcode('1123456', 'upce').modules;

            expect(zero.slice(0, 3)).toBe('101');
            expect(one).not.toBe(zero);
            expect(one.slice(45)).toBe('010101');
        });

        it('adds the optional check characters', () => {
            expect(code39CheckCharacter('CODE 39-$/+%.')).toBe('4');
            expect(encodeBarcode('CODE 39-$/+%.', 'code39', true).text).toBe('CODE 39-$/+%.4');
            expect(encodeBarcode('CODE39', 'code39').text).toBe('CODE39');
            expect(encodeBarcode('1234567', 'itf', true).text).toBe('12345670');
        });

        it('takes the Codabar start and stop letters from the value, A by default', () => {
            const given = encodeBarcode('C1234D', 'codabar');
            const wrapped = encodeBarcode('1234', 'codabar');

            expect(given.text).toBe('1234');
            expect(wrapped.text).toBe('1234');
            expect(given.modules).not.toBe(wrapped.modules);
            expect(encodeBarcode('a1234a', 'codabar').modules).toBe(wrapped.modules);
        });

        const invalid: [string, BarcodeFormat, string, boolean?][] = [
            ['40063813339', 'ean13', 'invalid-length'],
            ['4006381333932', 'ean13', 'invalid-check-digit'],
            ['40063813339A', 'ean13', 'invalid-character'],
            ['963850', 'ean8', 'invalid-length'],
            ['96385075', 'ean8', 'invalid-check-digit'],
            ['036000291453', 'upca', 'invalid-check-digit'],
            ['0360002914', 'upca', 'invalid-length'],
            ['2123456', 'upce', 'invalid-character'],
            ['01234564', 'upce', 'invalid-check-digit'],
            ['12345', 'upce', 'invalid-length'],
            ['code39', 'code39', 'invalid-character'],
            ['A_B', 'code39', 'invalid-character'],
            ['15400141288762', 'itf14', 'invalid-check-digit'],
            ['123', 'itf', 'invalid-length'],
            ['1234', 'itf', 'invalid-length', true],
            ['12a4', 'itf', 'invalid-character'],
            ['12E4', 'codabar', 'invalid-character'],
            ['A12B4', 'codabar', 'invalid-character'],
            ['café', 'code128', 'invalid-character'],
            ['x', 'qr' as BarcodeFormat, 'invalid-format']
        ];

        for (const [value, format, reason, checksum] of invalid) {
            it(`rejects ${format} "${value}" with ${reason}`, () => {
                let error: unknown;

                try {
                    encodeBarcode(value, format, checksum);
                } catch (e) {
                    error = e;
                }

                expect(error).toBeInstanceOf(BarcodeEncodeError);
                expect((error as BarcodeEncodeError).reason).toBe(reason);
            });
        }

        it('explains what is wrong', () => {
            expect(() => encodeBarcode('4006381333932', 'ean13')).toThrow('should be 1, not 2');
            expect(() => encodeBarcode('code39', 'code39')).toThrow('upper case');
            expect(() => encodeBarcode('40063813339', 'ean13')).toThrow('needs 12 digits, or 13 with the check digit: the value has 11');
            expect(() => encodeBarcode('123x', 'ean8')).toThrow('"x" at position 4');
        });
    });

    describe('Layout', () => {
        it('widens the quiet zone when a digit is printed in it', () => {
            const symbol = encodeBarcode('400638133393', 'ean13');
            const layout = layoutBarcode(symbol, { moduleWidth: 1, height: 50, displayValue: true, fontSize: 20, margin: 0 });

            expect(layout.bars[0].x).toBeGreaterThanOrEqual(2 + 20 * 0.6);
        });

        it('makes the guard bars longer than the others only with the text', () => {
            const symbol = encodeBarcode('400638133393', 'ean13');
            const withText = layoutBarcode(symbol, { moduleWidth: 2, height: 50, displayValue: true, fontSize: 16 });
            const without = layoutBarcode(symbol, { moduleWidth: 2, height: 50, displayValue: false, fontSize: 16 });

            expect(new Set(withText.bars.map((bar) => bar.height)).size).toBe(2);
            expect(new Set(without.bars.map((bar) => bar.height))).toEqual(new Set([50]));
            expect(without.texts).toEqual([]);
        });

        it('draws bearer bars around ITF-14', () => {
            const layout = layoutBarcode(encodeBarcode('1540014128876', 'itf14'), { moduleWidth: 2, height: 50, displayValue: true, fontSize: 16 });

            expect(layout.bearers.length).toBe(2);
            expect(layout.bearers[0].width).toBe(layout.width);
        });
    });

    describe('Rendering', () => {
        it('draws an SVG of the size of the modules', () => {
            const element = svg()!;
            const quiet = 11 * 2 + 95 * 2 + 7 * 2;

            expect(element).not.toBeNull();
            expect(element.classList).toContain('p-barcode-svg');
            expect(Number(element.getAttribute('width'))).toBe(quiet);
            expect(element.getAttribute('viewBox')).toBe(`0 0 ${quiet} ${element.getAttribute('height')}`);
            expect(host.classList).toContain('p-barcode');
            expect(host.getAttribute('data-p')).toContain('ean13');
        });

        it('prints the EAN-13 digits in three groups, the first one in the quiet zone', () => {
            expect(texts()).toEqual(['4', '006381', '333931']);
            const first = host.querySelector('svg text')!;

            expect(first.getAttribute('text-anchor')).toBe('end');
            const groups = host.querySelectorAll('svg text');

            expect(groups[1].getAttribute('x')!.split(' ').length).toBe(6);
        });

        it('prints the UPC-A first and last digits smaller, outside the bars', async () => {
            fixture.componentRef.setInput('format', 'upca');
            fixture.componentRef.setInput('value', '03600029145');
            await fixture.whenStable();

            expect(texts()).toEqual(['0', '36000', '29145', '2']);
            const sizes = Array.from(host.querySelectorAll('svg text')).map((t) => Number(t.getAttribute('font-size')));

            expect(sizes[0]).toBeLessThan(sizes[1]);
            expect(sizes[3]).toBe(sizes[0]);
        });

        it('centers the text of the other formats', async () => {
            fixture.componentRef.setInput('format', 'code128');
            fixture.componentRef.setInput('value', 'Hello 128');
            await fixture.whenStable();

            expect(texts()).toEqual(['Hello 128']);
            expect(host.querySelector('svg text')!.getAttribute('text-anchor')).toBe('middle');
        });

        it('hides the text with displayValue false', async () => {
            const height = Number(svg()!.getAttribute('height'));

            fixture.componentRef.setInput('displayValue', false);
            await fixture.whenStable();

            expect(texts()).toEqual([]);
            expect(Number(svg()!.getAttribute('height'))).toBeLessThan(height);
        });

        it('applies width, height, fontSize and margin', async () => {
            fixture.componentRef.setInput('format', 'code128');
            fixture.componentRef.setInput('value', 'Wikipedia');
            fixture.componentRef.setInput('width', 3);
            fixture.componentRef.setInput('height', 40);
            fixture.componentRef.setInput('fontSize', 12);
            fixture.componentRef.setInput('margin', 5);
            await fixture.whenStable();

            expect(Number(svg()!.getAttribute('width'))).toBe((134 + 10) * 3);
            expect(host.querySelector('svg text')!.getAttribute('font-size')).toBe('12');
            const d = host.querySelector('path.p-barcode-bars')!.getAttribute('d')!;

            expect(d.startsWith('M15 ')).toBe(true);
            expect(d).toContain('v40');
        });

        it('uses the quiet zone of each format by default', async () => {
            fixture.componentRef.setInput('displayValue', false);
            fixture.componentRef.setInput('format', 'code39');
            fixture.componentRef.setInput('value', 'A');
            await fixture.whenStable();

            expect(Number(svg()!.getAttribute('width'))).toBe((3 * 16 - 1 + 20) * 2);
        });

        it('paints the colors given', async () => {
            fixture.componentRef.setInput('color', 'rgb(10, 20, 30)');
            fixture.componentRef.setInput('background', 'rgb(250, 240, 230)');
            await fixture.whenStable();

            expect((host.querySelector('path.p-barcode-bars') as SVGPathElement).style.fill).toBe('rgb(10, 20, 30)');
            expect((host.querySelector('svg text') as SVGTextElement).style.fill).toBe('rgb(10, 20, 30)');
            expect((host.querySelector('rect.p-barcode-background') as SVGRectElement).style.fill).toBe('rgb(250, 240, 230)');
        });

        it('draws bearer bars for ITF-14', async () => {
            fixture.componentRef.setInput('format', 'itf14');
            fixture.componentRef.setInput('value', '1540014128876');
            await fixture.whenStable();

            expect(host.querySelector('path.p-barcode-bearer')).not.toBeNull();
            expect(texts()).toEqual(['15400141288763']);
        });

        it('renders nothing for an empty value, without an error', async () => {
            const errors: BarcodeErrorEvent[] = [];

            fixture.componentRef.instance.onError.subscribe((e) => errors.push(e));
            fixture.componentRef.setInput('value', '');
            await fixture.whenStable();

            expect(svg()).toBeNull();
            expect(host.querySelector('.p-barcode-error')).toBeNull();
            expect(errors).toEqual([]);
        });

        it('accepts numbers as value', async () => {
            fixture.componentRef.setInput('value', 400638133393);
            await fixture.whenStable();

            expect(component.symbol()!.text).toBe('4006381333931');
        });
    });

    describe('Validation', () => {
        it('shows the error state and emits onError for a wrong check digit', async () => {
            const errors: BarcodeErrorEvent[] = [];

            component.onError.subscribe((e) => errors.push(e));
            fixture.componentRef.setInput('value', '4006381333932');
            await fixture.whenStable();

            expect(svg()).toBeNull();
            expect(errors.length).toBe(1);
            expect(errors[0]).toEqual({ reason: 'invalid-check-digit', message: expect.stringContaining('EAN-13: the check digit of this EAN-13 should be 1, not 2'), value: '4006381333932', format: 'ean13' });
            const error = host.querySelector('.p-barcode-error')!;

            expect(error.getAttribute('data-p-reason')).toBe('invalid-check-digit');
            expect(error.textContent).toContain('Invalid barcode value');
            expect(error.textContent).toContain('Its check digit is wrong.');
            expect(host.classList).toContain('p-barcode-invalid');
            expect(host.getAttribute('data-p')).toContain('invalid');
        });

        it('reports bad characters and wrong lengths', async () => {
            const errors: BarcodeErrorEvent[] = [];

            component.onError.subscribe((e) => errors.push(e));
            fixture.componentRef.setInput('value', '40063A');
            await fixture.whenStable();
            fixture.componentRef.setInput('value', '400638');
            await fixture.whenStable();

            expect(errors.map((e) => e.reason)).toEqual(['invalid-character', 'invalid-length']);
            expect(host.querySelector('.p-barcode-error')!.textContent).toContain('It does not have a length this format accepts.');
        });

        it('validates again when the format changes', async () => {
            const errors: BarcodeErrorEvent[] = [];

            component.onError.subscribe((e) => errors.push(e));
            fixture.componentRef.setInput('format', 'ean8');
            await fixture.whenStable();

            expect(errors[0].reason).toBe('invalid-length');
            fixture.componentRef.setInput('format', 'code128');
            await fixture.whenStable();

            expect(svg()).not.toBeNull();
            expect(host.querySelector('.p-barcode-error')).toBeNull();
        });

        it('announces the error in a polite live region', async () => {
            const live = host.querySelector('[aria-live="polite"]')!;

            expect(live.textContent!.trim()).toBe('');
            fixture.componentRef.setInput('value', '4006381333932');
            await fixture.whenStable();

            expect(live.textContent!.trim()).toBe('Invalid barcode value. Its check digit is wrong.');
        });

        it('translates the texts through labels', async () => {
            fixture.componentRef.setInput('labels', { invalid: 'Code-barres invalide', invalidCheckDigit: 'La clé de contrôle est fausse.' });
            fixture.componentRef.setInput('value', '4006381333932');
            await fixture.whenStable();

            expect(host.querySelector('.p-barcode-error-title')!.textContent).toBe('Code-barres invalide');
            expect(host.querySelector('.p-barcode-error-message')!.textContent).toBe('La clé de contrôle est fausse.');
        });

        it('renders the error template with the error', async () => {
            const hostFixture = TestBed.createComponent(ErrorTemplateHost);

            await hostFixture.whenStable();
            const element: HTMLElement = hostFixture.nativeElement;

            expect(element.querySelector('.custom-error')!.textContent).toBe('invalid-length|ean13');
            expect(element.querySelector('.p-barcode-error-title')).toBeNull();
        });
    });

    describe('Accessibility', () => {
        it('has the img role and a name with the format and the value', () => {
            expect(svg()!.getAttribute('role')).toBe('img');
            expect(svg()!.getAttribute('aria-label')).toBe('Barcode EAN-13: 4006381333931');
        });

        it('names the computed check digit', async () => {
            fixture.componentRef.setInput('format', 'upce');
            fixture.componentRef.setInput('value', '123456');
            await fixture.whenStable();

            expect(svg()!.getAttribute('aria-label')).toBe('Barcode UPC-E: 01234565');
        });

        it('accepts an aria-label, an aria-labelledby and a translated label', async () => {
            fixture.componentRef.setInput('labels', { barcode: 'Code-barres' });
            await fixture.whenStable();
            expect(svg()!.getAttribute('aria-label')).toBe('Code-barres EAN-13: 4006381333931');

            fixture.componentRef.setInput('ariaLabel', 'Product code');
            await fixture.whenStable();
            expect(svg()!.getAttribute('aria-label')).toBe('Product code');

            fixture.componentRef.setInput('ariaLabelledBy', 'caption');
            await fixture.whenStable();
            expect(svg()!.getAttribute('aria-labelledby')).toBe('caption');
            expect(svg()!.hasAttribute('aria-label')).toBe(false);
        });

        it('is not focusable', () => {
            expect(svg()!.hasAttribute('tabindex')).toBe(false);
        });
    });

    describe('Translation', () => {
        it('uses the barcode section of the translation and follows its changes', async () => {
            const config = TestBed.inject(Exhaustive);

            config.setTranslation({ barcode: { barcode: 'Code-barres' } });
            await fixture.whenStable();
            expect(svg()!.getAttribute('aria-label')).toBe('Code-barres EAN-13: 4006381333931');

            config.setTranslation({ barcode: { barcode: 'Strichcode' } });
            await fixture.whenStable();
            expect(svg()!.getAttribute('aria-label')).toBe('Strichcode EAN-13: 4006381333931');
        });

        it('prefers the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ barcode: { barcode: 'Code-barres', invalid: 'Valeur invalide' } });
            fixture.componentRef.setInput('labels', { barcode: 'Product' });
            await fixture.whenStable();
            expect(svg()!.getAttribute('aria-label')).toBe('Product EAN-13: 4006381333931');

            fixture.componentRef.setInput('value', '4006381333932');
            await fixture.whenStable();
            expect(host.textContent).toContain('Valeur invalide');
        });

        it('translates every text of the error state', async () => {
            TestBed.inject(Exhaustive).setTranslation({
                barcode: { invalid: 'Valeur invalide', invalidCharacter: 'Caractère', invalidLength: 'Longueur', invalidCheckDigit: 'Clé', invalidFormat: 'Format' }
            });
            const cases: [string, string, string][] = [
                ['4006381333932', 'ean13', 'Clé'],
                ['400638133393', 'ean8', 'Longueur'],
                ['40063813339A', 'ean13', 'Caractère'],
                ['123', 'nope', 'Format']
            ];

            for (const [value, format, reason] of cases) {
                fixture.componentRef.setInput('value', value);
                fixture.componentRef.setInput('format', format);
                await fixture.whenStable();
                expect(host.textContent).toContain('Valeur invalide');
                expect(host.textContent).toContain(reason);
            }
        });
    });

    describe('Export', () => {
        it('returns the SVG markup with resolved colors', () => {
            const markup = component.toSVG();

            expect(markup.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
            expect(markup).toContain('fill="#ffffff"');
            expect(markup).toContain('fill="#000000"');
            expect(markup).toContain(component.layout()!.barsPath);
            expect(markup).toContain('aria-label="Barcode EAN-13: 4006381333931"');
            expect(markup).toContain('>006381</text>');
        });

        it('escapes the text', async () => {
            fixture.componentRef.setInput('format', 'code128');
            fixture.componentRef.setInput('value', '<a & "b">');
            await fixture.whenStable();

            expect(component.toSVG()).toContain('&lt;a &amp; &quot;b&quot;&gt;');
        });

        it('returns an empty string when there is nothing to draw', async () => {
            fixture.componentRef.setInput('value', '1');
            await fixture.whenStable();

            expect(component.toSVG()).toBe('');
        });

        it('exports an SVG data URL that draws the same modules', async () => {
            const url = await component.toDataURL('svg');

            expect(url.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
            const image = await loadImage(url);
            const layout = component.layout()!;

            expect(modulesFromImage(image, layout.bars[0].x, 2, 95, layout.bars[0].y + 10)).toBe(REFERENCES[0].modules);
        });

        it('exports a PNG at the requested scale that decodes to the reference modules', async () => {
            fixture.componentRef.setInput('format', 'code128');
            fixture.componentRef.setInput('value', 'Wikipedia');
            await fixture.whenStable();
            const url = await component.toDataURL('png', 2);
            const layout = component.layout()!;

            expect(url.startsWith('data:image/png;base64,')).toBe(true);
            const image = await loadImage(url);

            expect(image.naturalWidth).toBe(layout.width * 2);
            expect(image.naturalHeight).toBe(layout.height * 2);
            expect(modulesFromImage(image, layout.bars[0].x * 2, 4, REFERENCES[7].modules.length, (layout.bars[0].y + 10) * 2)).toBe(REFERENCES[7].modules);
        });

        it('is read by the BarcodeDetector API when the browser has it', async () => {
            const Detector = (globalThis as any).BarcodeDetector;
            const formats: string[] = Detector?.getSupportedFormats ? await Detector.getSupportedFormats() : [];

            if (!formats.includes('ean_13')) return;
            const image = await loadImage(await component.toDataURL('png', 2));
            const codes = await new Detector({ formats: ['ean_13'] }).detect(image);

            expect(codes[0]?.rawValue).toBe('4006381333931');
        });

        it('downloads a file with the extension of its type', async () => {
            let link: HTMLAnchorElement | undefined;
            const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
                // eslint-disable-next-line @typescript-eslint/no-this-alias -- keeps the anchor the spied click() ran on
                link = this;
            });

            await component.download('product', 'svg');
            expect(link!.download).toBe('product.svg');
            expect(link!.href.startsWith('data:image/svg+xml')).toBe(true);
            expect(link!.isConnected).toBe(false);

            await component.download('product.png');
            expect(link!.download).toBe('product.png');
            expect(link!.href.startsWith('data:image/png')).toBe(true);

            await component.download();
            expect(link!.download).toBe('barcode.png');
            click.mockRestore();
        });

        it('rejects when the value is invalid', async () => {
            fixture.componentRef.setInput('value', '4006381333932');
            await fixture.whenStable();

            await expect(component.toDataURL()).rejects.toThrow('check digit');
        });
    });

    describe('Pass through and unstyled', () => {
        it('passes attributes to the parts', async () => {
            fixture.componentRef.setInput('pt', { root: { 'data-test': 'root' }, svg: { 'data-test': 'svg' }, bars: { 'data-test': 'bars' }, text: { 'data-test': 'text' } });
            await fixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve));

            expect(host.getAttribute('data-test')).toBe('root');
            expect(svg()!.getAttribute('data-test')).toBe('svg');
            expect(host.querySelector('path[data-test="bars"]')).not.toBeNull();
            expect(host.querySelectorAll('text[data-test="text"]').length).toBe(3);
        });

        it('passes attributes to the error state', async () => {
            fixture.componentRef.setInput('pt', { error: { 'data-test': 'error' } });
            fixture.componentRef.setInput('value', '1');
            await fixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve));

            expect(host.querySelector('[data-test="error"]')).not.toBeNull();
        });

        it('has no classes when unstyled and keeps black on white', async () => {
            fixture.componentRef.setInput('unstyled', true);
            await fixture.whenStable();

            expect(host.classList).not.toContain('p-barcode');
            expect(host.querySelector('.p-barcode-svg')).toBeNull();
            expect(host.querySelector('svg[role="img"] path')!.getAttribute('fill')).toBe('#000000');
            expect(host.querySelector('svg[role="img"] rect')!.getAttribute('fill')).toBe('#ffffff');
            const colors = component.resolveColors();

            expect(colors.foreground).toBe('#000000');
            expect(colors.background).toBe('#ffffff');
        });
    });
});
