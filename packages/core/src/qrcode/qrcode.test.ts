import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { QRCodeRefreshEvent, QRCodeStatus } from '@exhaustive-ui/core/types/qrcode';
import { QRCode } from './qrcode';
import { encodeQRCode, excavateQRCode, isFinderModule, modulesPath } from './qrcoderender';

/*
 * Reference matrices produced by the original TypeScript library of Project Nayuki
 * (https://github.com/nayuki/QR-Code-generator), QrCode.encodeText(text, ecl), 1 = dark.
 */
const VECTORS: Record<string, { level: 'L' | 'M' | 'Q' | 'H'; version: number; mask: number; usedLevel: 'L' | 'M' | 'Q' | 'H'; rows: string[] }> = {
    'HELLO WORLD': {
        level: 'Q',
        version: 1,
        mask: 0,
        usedLevel: 'Q',
        rows: [
            '111111101100001111111',
            '100000101001001000001',
            '101110101001101011101',
            '101110101000001011101',
            '101110101010001011101',
            '100000100010001000001',
            '111111101010101111111',
            '000000001000000000000',
            '011010110000101011111',
            '010000001111000010001',
            '001101110110001011000',
            '011011010011010101110',
            '100010101011101110101',
            '000000001101001000101',
            '111111101010000101100',
            '100000100101101101000',
            '101110101010001111111',
            '101110100101010100010',
            '101110101001011101001',
            '100000101011110001011',
            '111111100001011100001'
        ]
    },
    '01234567': {
        level: 'L',
        version: 1,
        mask: 6,
        usedLevel: 'H',
        rows: [
            '111111100100001111111',
            '100000100011101000001',
            '101110101000001011101',
            '101110101110001011101',
            '101110100110001011101',
            '100000100011101000001',
            '111111101010101111111',
            '000000000111000000000',
            '000110110011000001100',
            '011010011100101011101',
            '000000111110101010110',
            '010110001010111000100',
            '001000110101010001011',
            '000000001000010101111',
            '111111101110100110010',
            '100000100000110110100',
            '101110101110011100101',
            '101110101101100011000',
            '101110100001011001111',
            '100000100100111010101',
            '111111100111011000110'
        ]
    },
    'Hello, 世界!': {
        level: 'H',
        version: 2,
        mask: 2,
        usedLevel: 'H',
        rows: [
            '1111111010111111001111111',
            '1000001011111100101000001',
            '1011101010000001001011101',
            '1011101000111111001011101',
            '1011101001001100101011101',
            '1000001011001101001000001',
            '1111111010101010101111111',
            '0000000010110010100000000',
            '0011101010000111111100111',
            '1100110011101001111010100',
            '1111101011011011011001011',
            '0000110010100001100010011',
            '1100111110111010010111111',
            '1101010101110001000010100',
            '1001111111100011111001011',
            '1001100100110001010100001',
            '1001101001110001111111100',
            '0000000010100111100010101',
            '1111111001011000101010111',
            '1000001000110011100011000',
            '1011101011101001111111110',
            '1011101010001101000010101',
            '1011101011011010111111001',
            '1000001001111111011001001',
            '1111111001011101111001111'
        ]
    }
};

const toRows = (modules: boolean[][]) => modules.map((row) => row.map((dark) => (dark ? '1' : '0')).join(''));

/** Rebuilds the matrix of a square SVG: the runs of the modules path, and the finder patterns, which are fixed. */
const rowsFromSquarePath = (d: string, size: number, margin: number) => {
    const grid = Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => isFinderModule(x, y, size) && finderDark(x % (size - 7) === x ? x : x - (size - 7), y % (size - 7) === y ? y : y - (size - 7))));
    const pattern = /M(\d+) (\d+)h(\d+)v1h-\d+z/g;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(d))) {
        const x = Number(match[1]) - margin;
        const y = Number(match[2]) - margin;

        for (let i = 0; i < Number(match[3]); i++) grid[y][x + i] = true;
    }

    return toRows(grid);
};

/** Dark modules of a finder pattern, coordinates relative to its corner. */
const finderDark = (x: number, y: number) => {
    const dist = Math.max(Math.abs(x - 3), Math.abs(y - 3));

    return dist !== 2 && dist !== 4;
};

const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();

        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = src;
    });

/** Samples the center of every module of an image of the code. */
const rowsFromImage = (source: CanvasImageSource, pixels: number, size: number, margin: number) => {
    const canvas = document.createElement('canvas');

    canvas.width = pixels;
    canvas.height = pixels;
    const context = canvas.getContext('2d')!;

    context.drawImage(source, 0, 0, pixels, pixels);
    const data = context.getImageData(0, 0, pixels, pixels).data;
    const module = pixels / (size + 2 * margin);
    const rows: string[] = [];

    for (let y = 0; y < size; y++) {
        let row = '';

        for (let x = 0; x < size; x++) {
            const px = Math.floor((x + margin + 0.5) * module);
            const py = Math.floor((y + margin + 0.5) * module);

            row += data[(py * pixels + px) * 4] < 128 ? '1' : '0';
        }

        rows.push(row);
    }

    return rows;
};

const pixelAt = (source: CanvasImageSource, pixels: number, x: number, y: number) => {
    const canvas = document.createElement('canvas');

    canvas.width = pixels;
    canvas.height = pixels;
    const context = canvas.getContext('2d')!;

    context.drawImage(source, 0, 0, pixels, pixels);

    return Array.from(context.getImageData(x, y, 1, 1).data);
};

@Component({
    standalone: true,
    imports: [QRCode],
    template: `
        <p-qr-code value="https://exhaustive-ui.com" [status]="state()" (onRefresh)="refreshed.push($event)">
            <ng-template #status let-status let-refresh="refresh">
                <span class="custom-status">{{ status }}</span>
                <button type="button" class="custom-refresh" (click)="refresh($event)">Again</button>
            </ng-template>
        </p-qr-code>
    `
})
class StatusTemplateHost {
    state = signal<QRCodeStatus>('expired');
    refreshed: QRCodeRefreshEvent[] = [];
}

@Component({
    standalone: true,
    imports: [QRCode],
    template: `
        <p-qr-code value="https://exhaustive-ui.com" [size]="200">
            <ng-template #icon let-size>
                <span class="custom-icon" [attr.data-size]="size">E</span>
            </ng-template>
        </p-qr-code>
    `
})
class IconTemplateHost {}

describe('QRCode', () => {
    let fixture: ComponentFixture<QRCode>;
    let component: QRCode;
    let host: HTMLElement;

    const svg = () => host.querySelector('svg.p-qrcode-svg, svg[role="img"]') as SVGSVGElement | null;
    const modulesD = () => host.querySelector('path.p-qrcode-modules')!.getAttribute('d')!;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [QRCode, StatusTemplateHost, IconTemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(QRCode);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        fixture.componentRef.setInput('value', 'HELLO WORLD');
        fixture.componentRef.setInput('errorCorrectionLevel', 'Q');
        await fixture.whenStable();
    });

    describe('Encoder', () => {
        for (const [text, vector] of Object.entries(VECTORS)) {
            it(`encodes "${text}" like the reference implementation`, () => {
                const matrix = encodeQRCode(text, vector.level);

                expect(matrix.version).toBe(vector.version);
                expect(matrix.mask).toBe(vector.mask);
                expect(matrix.errorCorrectionLevel).toBe(vector.usedLevel);
                expect(toRows(matrix.modules)).toEqual(vector.rows);
            });
        }

        it('chooses the smallest version for the mode', () => {
            expect(encodeQRCode('1'.repeat(41), 'L').version).toBe(1);
            expect(encodeQRCode('A'.repeat(25), 'L').version).toBe(1);
            expect(encodeQRCode('a'.repeat(17), 'L').version).toBe(1);
            expect(encodeQRCode('a'.repeat(18), 'L').version).toBe(2);
        });

        it('encodes text as UTF-8 and survives a lone surrogate', () => {
            expect(encodeQRCode('😀', 'M').size).toBe(21);
            expect(() => encodeQRCode('\ud800', 'M')).not.toThrow();
        });

        it('throws when the value does not fit', () => {
            expect(() => encodeQRCode('a'.repeat(3000), 'H')).toThrow(RangeError);
            expect(encodeQRCode('a'.repeat(2953), 'L').version).toBe(40);
        });

        it('clears a centered square with the parity of the symbol, away from the finder patterns', () => {
            const matrix = excavateQRCode(encodeQRCode('https://exhaustive-ui.com', 'H'), 6.2);
            const start = (matrix.size - 7) / 2;

            expect(matrix.size).toBe(33);
            expect(matrix.excavation).toEqual({ x: start, y: start, size: 7 });
            for (let y = start; y < start + 7; y++) for (let x = start; x < start + 7; x++) expect(matrix.modules[y][x]).toBe(false);
            expect(excavateQRCode(encodeQRCode('https://exhaustive-ui.com', 'H'), 5.5).excavation?.size).toBe(7);
            expect(excavateQRCode(encodeQRCode('A', 'H'), 50).excavation?.size).toBe(5);
            const unchanged = encodeQRCode('A', 'H');

            expect(excavateQRCode(unchanged, 0)).toBe(unchanged);
        });
    });

    describe('Rendering', () => {
        it('renders an SVG with the img role and the default label', () => {
            const element = svg()!;

            expect(host.classList).toContain('p-qrcode');
            expect(element.getAttribute('role')).toBe('img');
            expect(element.getAttribute('aria-label')).toBe('QR code');
            expect(element.getAttribute('viewBox')).toBe('0 0 29 29');
            expect(element.getAttribute('width')).toBe('160');
            expect(element.getAttribute('shape-rendering')).toBe('crispEdges');
            expect(host.style.width).toBe('160px');
            expect(host.style.height).toBe('160px');
        });

        it('draws the modules of the reference matrix', () => {
            expect(rowsFromSquarePath(modulesD(), 21, 4)).toEqual(VECTORS['HELLO WORLD'].rows);
        });

        it('draws the reference matrix of a UTF-8 value with another margin', async () => {
            fixture.componentRef.setInput('value', 'Hello, 世界!');
            fixture.componentRef.setInput('errorCorrectionLevel', 'H');
            fixture.componentRef.setInput('margin', 2);
            await fixture.whenStable();

            expect(svg()!.getAttribute('viewBox')).toBe('0 0 29 29');
            expect(rowsFromSquarePath(modulesD(), 25, 2)).toEqual(VECTORS['Hello, 世界!'].rows);
        });

        it('updates with the value and the size', async () => {
            fixture.componentRef.setInput('value', 'https://exhaustive-ui.com/qrcode/');
            fixture.componentRef.setInput('size', 240);
            await fixture.whenStable();

            expect(svg()!.getAttribute('viewBox')).toBe('0 0 41 41');
            expect(svg()!.getAttribute('width')).toBe('240');
            expect(host.style.width).toBe('240px');
        });

        it('encodes an empty value', async () => {
            fixture.componentRef.setInput('value', '');
            await fixture.whenStable();

            expect(svg()).not.toBeNull();
            expect(svg()!.getAttribute('viewBox')).toBe('0 0 29 29');
        });

        it('renders nothing and warns when the value is too long', async () => {
            const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

            fixture.componentRef.setInput('value', 'a'.repeat(3000));
            fixture.componentRef.setInput('errorCorrectionLevel', 'H');
            await fixture.whenStable();

            expect(svg()).toBeNull();
            expect(component.encodingError()).toContain('H level');
            expect(warn).toHaveBeenCalled();
            warn.mockRestore();
        });

        it('applies the colors to the modules and the background', async () => {
            fixture.componentRef.setInput('foreground', 'rgb(0, 0, 128)');
            fixture.componentRef.setInput('background', 'rgb(255, 255, 224)');
            await fixture.whenStable();

            expect((host.querySelector('path.p-qrcode-modules') as SVGPathElement).style.fill).toBe('rgb(0, 0, 128)');
            expect((host.querySelector('path.p-qrcode-finders') as SVGPathElement).style.fill).toBe('rgb(0, 0, 128)');
            expect((host.querySelector('rect.p-qrcode-background') as SVGRectElement).style.fill).toBe('rgb(255, 255, 224)');
        });

        it('draws dots, rounded modules and rounded finder patterns without crisp edges', async () => {
            fixture.componentRef.setInput('moduleStyle', 'dots');
            await fixture.whenStable();
            expect(modulesD()).toMatch(/a0\.45 0\.45 0 1 0/);
            expect(svg()!.hasAttribute('shape-rendering')).toBe(false);

            fixture.componentRef.setInput('moduleStyle', 'rounded');
            fixture.componentRef.setInput('finderStyle', 'rounded');
            await fixture.whenStable();
            expect(modulesD()).toContain('A0.5 0.5 0 0 1');
            expect(host.querySelector('path.p-qrcode-finders')!.getAttribute('d')).toContain('A2 2 0 0 1');
        });

        it('keeps a rounded module square on the sides that touch another module', () => {
            const matrix = { size: 21, version: 1, errorCorrectionLevel: 'L' as const, mask: 0, modules: Array.from({ length: 21 }, () => Array(21).fill(false)), excavation: null };

            matrix.modules[10][10] = true;
            matrix.modules[10][11] = true;
            const d = modulesPath(matrix, 'rounded', 0);

            expect(d).toBe('M10.5 10H11V11H10.5A0.5 0.5 0 0 1 10 10.5V10.5A0.5 0.5 0 0 1 10.5 10ZM11 10H11.5A0.5 0.5 0 0 1 12 10.5V10.5A0.5 0.5 0 0 1 11.5 11H11V10Z');
        });
    });

    describe('Icon', () => {
        beforeEach(async () => {
            fixture.componentRef.setInput('value', 'https://exhaustive-ui.com');
            fixture.componentRef.setInput('errorCorrectionLevel', 'L');
            fixture.componentRef.setInput('icon', 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"%3E%3Ccircle cx="5" cy="5" r="5" fill="red"/%3E%3C/svg%3E');
            await fixture.whenStable();
        });

        it('forces the H level and draws the image in the center', () => {
            expect(component.level()).toBe('H');
            const image = host.querySelector('image.p-qrcode-image')!;
            const box = component.iconBox()!;

            expect(image.getAttribute('href')).toContain('data:image/svg+xml');
            expect(Number(image.getAttribute('x'))).toBeCloseTo(box.x);
            expect(Number(image.getAttribute('width'))).toBeCloseTo((35 / 160) * component.total(), 2);
        });

        it('removes the modules behind the icon', () => {
            const matrix = component.matrix()!;
            const ex = matrix.excavation!;

            expect(ex.size).toBeGreaterThan(0);
            for (let y = ex.y; y < ex.y + ex.size; y++) for (let x = ex.x; x < ex.x + ex.size; x++) expect(matrix.modules[y][x]).toBe(false);
            expect(component.iconBox()!.size).toBeLessThanOrEqual(ex.size);
        });

        it('limits the icon to 30% of the size', async () => {
            fixture.componentRef.setInput('iconSize', 120);
            await fixture.whenStable();

            expect(component.iconPixelSize()).toBe(48);
            fixture.componentRef.setInput('iconSize', 30);
            await fixture.whenStable();
            expect(component.iconPixelSize()).toBe(30);
        });

        it('goes back to the requested level without icon', async () => {
            fixture.componentRef.setInput('icon', undefined);
            await fixture.whenStable();

            expect(component.level()).toBe('L');
            expect(host.querySelector('image')).toBeNull();
            expect(component.matrix()!.excavation).toBeNull();
        });

        it('renders an icon template, hidden from assistive technologies', async () => {
            const templateFixture = TestBed.createComponent(IconTemplateHost);

            await templateFixture.whenStable();
            const iconHost = templateFixture.nativeElement.querySelector('.p-qrcode-icon') as HTMLElement;
            const qrcode = templateFixture.debugElement.children[0].componentInstance as QRCode;

            expect(iconHost.getAttribute('aria-hidden')).toBe('true');
            expect(iconHost.style.width).toBe('44px');
            expect(iconHost.querySelector('.custom-icon')!.getAttribute('data-size')).toBe('44');
            expect(qrcode.level()).toBe('H');
            expect(templateFixture.nativeElement.querySelector('image')).toBeNull();
            expect(qrcode.matrix()!.excavation).not.toBeNull();
        });
    });

    describe('Status', () => {
        const overlay = () => host.querySelector('.p-qrcode-overlay') as HTMLElement | null;
        const liveRegion = () => host.querySelector('[aria-live="polite"]') as HTMLElement;

        it('has no overlay when active', () => {
            expect(overlay()).toBeNull();
            expect(liveRegion().textContent!.trim()).toBe('');
            expect(svg()!.hasAttribute('aria-describedby')).toBe(false);
        });

        it('shows a spinner and announces the loading status', async () => {
            fixture.componentRef.setInput('status', 'loading');
            await fixture.whenStable();

            expect(host.classList).toContain('p-qrcode-loading');
            expect(overlay()!.querySelector('[data-p-icon="spinner"]')).not.toBeNull();
            expect(liveRegion().textContent!.trim()).toBe('Loading');
            expect(svg()!.getAttribute('aria-busy')).toBe('true');
            const description = host.querySelector('#' + svg()!.getAttribute('aria-describedby'))!;

            expect(description.textContent!.trim()).toBe('Loading');
        });

        it('shows a refresh button on an expired code that emits onRefresh', async () => {
            const events: QRCodeRefreshEvent[] = [];

            component.onRefresh.subscribe((event) => events.push(event));
            fixture.componentRef.setInput('status', 'expired');
            await fixture.whenStable();

            expect(overlay()!.textContent).toContain('QR code expired');
            expect(liveRegion().textContent!.trim()).toBe('QR code expired');
            const button = overlay()!.querySelector('button')!;

            expect(button.textContent!.trim()).toBe('Refresh');
            button.click();
            expect(events.length).toBe(1);
            expect(events[0].value).toBe('HELLO WORLD');
            expect(events[0].originalEvent).toBeInstanceOf(Event);
        });

        it('moves the focus to the code when the focused refresh button disappears', async () => {
            fixture.autoDetectChanges();
            document.body.appendChild(host);
            fixture.componentRef.setInput('status', 'expired');
            await fixture.whenStable();
            overlay()!.querySelector('button')!.focus();
            expect(overlay()!.contains(document.activeElement)).toBe(true);

            fixture.componentRef.setInput('status', 'loading');
            await fixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve));

            expect(document.activeElement).toBe(svg());
            host.remove();
        });

        it('shows a check mark when scanned', async () => {
            fixture.componentRef.setInput('status', 'scanned');
            await fixture.whenStable();

            expect(overlay()!.querySelector('[data-p-icon="check"]')).not.toBeNull();
            expect(overlay()!.textContent).toContain('Scanned');
            expect(host.querySelector('button')).toBeNull();
        });

        it('uses the labels', async () => {
            fixture.componentRef.setInput('labels', { expired: 'Code expiré', refresh: 'Actualiser', qrcode: 'Code QR' });
            fixture.componentRef.setInput('status', 'expired');
            await fixture.whenStable();

            expect(svg()!.getAttribute('aria-label')).toBe('Code QR');
            expect(overlay()!.textContent).toContain('Code expiré');
            expect(overlay()!.querySelector('button')!.textContent!.trim()).toBe('Actualiser');
        });

        it('renders a status template with a refresh function', async () => {
            const templateFixture = TestBed.createComponent(StatusTemplateHost);

            await templateFixture.whenStable();
            const element: HTMLElement = templateFixture.nativeElement;

            expect(element.querySelector('.custom-status')!.textContent).toBe('expired');
            expect(element.querySelector('.p-qrcode-refresh-button')).toBeNull();
            (element.querySelector('.custom-refresh') as HTMLButtonElement).click();
            expect(templateFixture.componentInstance.refreshed.length).toBe(1);
            expect(templateFixture.componentInstance.refreshed[0].value).toBe('https://exhaustive-ui.com');

            templateFixture.componentInstance.state.set('active');
            await templateFixture.whenStable();
            expect(element.querySelector('.custom-status')).toBeNull();
        });
    });

    describe('Translation', () => {
        const overlay = () => host.querySelector('.p-qrcode-overlay') as HTMLElement | null;

        it('uses the qrCode section of the translation and follows its changes', async () => {
            const config = TestBed.inject(Exhaustive);

            config.setTranslation({ qrCode: { qrcode: 'Code QR', expired: 'Code expiré', refresh: 'Actualiser' } });
            fixture.componentRef.setInput('status', 'expired');
            await fixture.whenStable();
            expect(svg()!.getAttribute('aria-label')).toBe('Code QR');
            expect(overlay()!.textContent).toContain('Code expiré');
            expect(overlay()!.querySelector('button')!.textContent!.trim()).toBe('Actualiser');

            config.setTranslation({ qrCode: { qrcode: 'QR-Code', refresh: 'Aktualisieren' } });
            await fixture.whenStable();
            expect(svg()!.getAttribute('aria-label')).toBe('QR-Code');
            expect(overlay()!.querySelector('button')!.textContent!.trim()).toBe('Aktualisieren');
        });

        it('prefers the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ qrCode: { qrcode: 'Code QR', loading: 'Chargement', scanned: 'Scanné' } });
            fixture.componentRef.setInput('labels', { qrcode: 'Ticket' });
            fixture.componentRef.setInput('status', 'loading');
            await fixture.whenStable();
            expect(svg()!.getAttribute('aria-label')).toBe('Ticket');
            expect(host.querySelector('[aria-live="polite"]')!.textContent!.trim()).toBe('Chargement');

            fixture.componentRef.setInput('status', 'scanned');
            await fixture.whenStable();
            expect(overlay()!.textContent).toContain('Scanné');
        });
    });

    describe('Accessibility', () => {
        it('includes the value in the label on demand', async () => {
            fixture.componentRef.setInput('includeValueInLabel', true);
            await fixture.whenStable();

            expect(svg()!.getAttribute('aria-label')).toBe('QR code: HELLO WORLD');
        });

        it('accepts an aria-label and an aria-labelledby', async () => {
            fixture.componentRef.setInput('ariaLabel', 'Scan to pay');
            await fixture.whenStable();
            expect(svg()!.getAttribute('aria-label')).toBe('Scan to pay');

            fixture.componentRef.setInput('ariaLabelledBy', 'caption');
            await fixture.whenStable();
            expect(svg()!.getAttribute('aria-labelledby')).toBe('caption');
            expect(svg()!.hasAttribute('aria-label')).toBe(false);
        });

        it('keeps the code out of the tab order', () => {
            expect(svg()!.getAttribute('tabindex')).toBe('-1');
        });
    });

    describe('Canvas', () => {
        it('draws the reference matrix on a canvas with the img role', async () => {
            fixture.componentRef.setInput('type', 'canvas');
            fixture.componentRef.setInput('size', 290);
            await fixture.whenStable();
            await new Promise((resolve) => requestAnimationFrame(resolve));
            await fixture.whenStable();

            const canvas = host.querySelector('canvas')!;

            expect(svg()).toBeNull();
            expect(canvas.getAttribute('role')).toBe('img');
            expect(canvas.getAttribute('aria-label')).toBe('QR code');
            expect(canvas.width).toBe(290 * Math.max(1, Math.ceil(window.devicePixelRatio)));
            expect(rowsFromImage(canvas, 290, 21, 4)).toEqual(VECTORS['HELLO WORLD'].rows);
            expect(pixelAt(canvas, 290, 2, 2)).toEqual([255, 255, 255, 255]);
        });

        it('paints the colors given as inputs', async () => {
            fixture.componentRef.setInput('type', 'canvas');
            fixture.componentRef.setInput('size', 290);
            fixture.componentRef.setInput('background', 'rgb(255, 0, 0)');
            fixture.componentRef.setInput('foreground', 'rgb(0, 0, 255)');
            await fixture.whenStable();
            await new Promise((resolve) => requestAnimationFrame(resolve));

            const canvas = host.querySelector('canvas')!;

            expect(pixelAt(canvas, 290, 2, 2)).toEqual([255, 0, 0, 255]);
            // center of the top left finder pattern
            expect(pixelAt(canvas, 290, Math.floor(((4 + 3.5) * 290) / 29), Math.floor(((4 + 3.5) * 290) / 29))).toEqual([0, 0, 255, 255]);
        });
    });

    describe('Export', () => {
        it('exports an SVG data URL with resolved colors', async () => {
            const url = await component.toDataURL('svg');

            expect(url.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
            const markup = decodeURIComponent(url.slice(url.indexOf(',') + 1));

            expect(markup).toContain('viewBox="0 0 29 29"');
            expect(markup).toContain('fill="#ffffff"');
            expect(markup).toContain('fill="#000000"');
            expect(markup).toContain(modulesD());
            const image = await loadImage(url);

            expect(rowsFromImage(image, 290, 21, 4)).toEqual(VECTORS['HELLO WORLD'].rows);
        });

        it('exports a PNG data URL of the requested size that decodes to the reference matrix', async () => {
            const url = await component.toDataURL('png', 290);

            expect(url.startsWith('data:image/png;base64,')).toBe(true);
            const image = await loadImage(url);

            expect(image.naturalWidth).toBe(290);
            expect(rowsFromImage(image, 290, 21, 4)).toEqual(VECTORS['HELLO WORLD'].rows);
        });

        it('is read by the BarcodeDetector API when the browser has it', async () => {
            const Detector = (globalThis as any).BarcodeDetector;
            const formats: string[] = Detector?.getSupportedFormats ? await Detector.getSupportedFormats() : [];

            if (!formats.includes('qr_code')) return;
            fixture.componentRef.setInput('value', 'https://exhaustive-ui.com/qrcode/?q=été');
            fixture.componentRef.setInput('moduleStyle', 'rounded');
            await fixture.whenStable();
            const image = await loadImage(await component.toDataURL('png', 400));
            const codes = await new Detector({ formats: ['qr_code'] }).detect(image);

            expect(codes[0]?.rawValue).toBe('https://exhaustive-ui.com/qrcode/?q=été');
        });

        it('includes the icon in the exports', async () => {
            const icon = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"%3E%3Crect width="10" height="10" fill="rgb(255,0,0)"/%3E%3C/svg%3E';

            fixture.componentRef.setInput('icon', icon);
            await fixture.whenStable();

            const markup = decodeURIComponent((await component.toDataURL('svg')).split(',').slice(1).join(','));

            expect(markup).toContain('<image href="data:image/svg+xml');
            const png = await loadImage(await component.toDataURL('png', 290));

            expect(pixelAt(png, 290, 145, 145)).toEqual([255, 0, 0, 255]);
        });

        it('downloads a file with the extension of its type', async () => {
            const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
            let link: HTMLAnchorElement | undefined;

            click.mockImplementation(function (this: HTMLAnchorElement) {
                // eslint-disable-next-line @typescript-eslint/no-this-alias -- keeps the anchor the spied click() ran on
                link = this;
            });
            await component.download('ticket', 'svg');
            expect(link!.download).toBe('ticket.svg');
            expect(link!.href.startsWith('data:image/svg+xml')).toBe(true);
            expect(link!.isConnected).toBe(false);

            await component.download('ticket.png');
            expect(link!.download).toBe('ticket.png');
            expect(link!.href.startsWith('data:image/png')).toBe(true);
            click.mockRestore();
        });

        it('rejects when there is nothing to export', async () => {
            vi.spyOn(console, 'warn').mockImplementation(() => {});
            fixture.componentRef.setInput('value', 'a'.repeat(3000));
            fixture.componentRef.setInput('errorCorrectionLevel', 'H');
            await fixture.whenStable();

            await expect(component.toDataURL()).rejects.toThrow();
        });
    });

    describe('Pass through and unstyled', () => {
        it('passes attributes to the parts', async () => {
            fixture.componentRef.setInput('pt', { root: { 'data-test': 'root' }, svg: { 'data-test': 'svg' }, modules: { 'data-test': 'modules' } });
            fixture.componentRef.setInput('status', 'expired');
            await fixture.whenStable();
            await new Promise((resolve) => setTimeout(resolve));

            expect(host.getAttribute('data-test')).toBe('root');
            expect(svg()!.getAttribute('data-test')).toBe('svg');
            expect(host.querySelector('path[data-test="modules"]')).not.toBeNull();
        });

        it('has no classes when unstyled and keeps black on white', async () => {
            fixture.componentRef.setInput('unstyled', true);
            await fixture.whenStable();

            expect(host.classList).not.toContain('p-qrcode');
            expect(host.querySelector('.p-qrcode-svg')).toBeNull();
            const paths = host.querySelectorAll('svg[role="img"] path');

            expect(paths[0].getAttribute('fill')).toBe('#000000');
            expect(host.querySelector('svg[role="img"] rect')!.getAttribute('fill')).toBe('#ffffff');
            expect(component.resolveColors()).toEqual({ foreground: '#000000', background: '#ffffff' });
        });
    });
});
