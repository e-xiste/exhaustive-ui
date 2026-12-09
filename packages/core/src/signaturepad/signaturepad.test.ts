import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, NgForm, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import type { SignaturePadChangeEvent, SignaturePadData, SignaturePadStroke, SignaturePadStrokeEvent } from '@exhaustive-ui/core/types/signaturepad';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { SIGNATUREPAD_DEFAULT_LABELS, SignaturePad, signaturePadStrokeWidths } from './signaturepad';

const flush = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

const pointer = (el: Element, type: string, x: number, y: number, init: PointerEventInit = {}) => {
    const event = new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, bubbles: true, cancelable: true, button: 0, pointerType: 'mouse', isPrimary: true, ...init });
    el.dispatchEvent(event);
    return event;
};

const key = (el: Element, k: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init });
    el.dispatchEvent(event);
    return event;
};

/**
 * Draws a stroke through the given points, relative to the top left corner of the pad.
 */
const draw = (pad: HTMLElement, points: [number, number][], init: PointerEventInit = {}) => {
    const rect = pad.querySelector('canvas')!.getBoundingClientRect();
    const [first, ...rest] = points;
    pointer(pad, 'pointerdown', rect.left + first[0], rect.top + first[1], init);
    for (const [x, y] of rest) {
        pointer(pad, 'pointermove', rect.left + x, rect.top + y, init);
    }
    const last = points[points.length - 1];
    pointer(pad, 'pointerup', rect.left + last[0], rect.top + last[1], init);
};

const LINE: [number, number][] = [
    [20, 40],
    [60, 60],
    [100, 50],
    [140, 80],
    [180, 70]
];

const inkedPixels = (canvas: HTMLCanvasElement) => {
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let count = 0;
    for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 0) count++;
    }
    return count;
};

@Component({
    standalone: true,
    imports: [SignaturePad, FormsModule],
    template: `
        <form #f="ngForm">
            <p-signature-pad [(ngModel)]="value" name="signature" valueFormat="points" required />
        </form>
    `
})
class NgModelHost {
    value: SignaturePadData | null = null;
}

@Component({
    standalone: true,
    imports: [SignaturePad, ReactiveFormsModule],
    template: `<p-signature-pad [formControl]="control" valueFormat="svg" />`
})
class ReactiveHost {
    control = new FormControl<string | null>(null, Validators.required);
}

@Component({
    standalone: true,
    imports: [SignaturePad, FormField],
    template: `<p-signature-pad [formField]="f.signature" />`
})
class SignalFormsHost {
    model = signal<{ signature: string | null }>({ signature: null });
    f = form(this.model, (p) => {
        required(p.signature);
    });
}

@Component({
    standalone: true,
    imports: [SignaturePad],
    template: `
        <p-signaturepad>
            <ng-template #placeholder let-mode
                ><span class="custom-placeholder">Sign in {{ mode }}</span></ng-template
            >
        </p-signaturepad>
    `
})
class TemplateHost {}

describe('SignaturePad', () => {
    let fixture: ComponentFixture<SignaturePad>;
    let component: SignaturePad;
    let host: HTMLElement;
    let style: HTMLStyleElement;

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        fixture.detectChanges();
    };

    const pad = () => host.querySelector<HTMLElement>('.p-signaturepad-pad')!;
    const canvas = () => host.querySelector<HTMLCanvasElement>('canvas')!;
    const button = (action: string) => host.querySelector<HTMLButtonElement>(`[data-p-action="${action}"]`)!;
    const tab = (mode: string) => host.querySelector<HTMLButtonElement>(`[data-p-mode="${mode}"]`)!;
    const live = () => {
        fixture.detectChanges();
        return host.querySelector('[aria-live]')!.textContent!.trim();
    };

    beforeAll(() => {
        // the design tokens are not loaded in the tests: give the pad its height
        style = document.createElement('style');
        style.textContent = 'body .p-signaturepad-pad { position: relative; height: 160px; } body .p-signaturepad-tests-small .p-signaturepad-pad { height: 80px; }';
        document.head.appendChild(style);
    });

    afterAll(() => {
        style.remove();
    });

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SignaturePad, NgModelHost, ReactiveHost, SignalFormsHost, TemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(SignaturePad);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        host.style.width = '400px';
        host.style.display = 'block';
        await render();
    });

    afterEach(() => {
        fixture.destroy();
    });

    describe('Rendering', () => {
        it('should render a labelled group with the tabs, the pad and the toolbar', () => {
            expect(host.classList).toContain('p-signaturepad');
            expect(host.getAttribute('role')).toBe('group');
            expect(host.getAttribute('aria-label')).toBe('Signature');
            expect(host.querySelector('[role="tablist"]')!.getAttribute('aria-label')).toBe('Signature method');
            expect(host.querySelectorAll('[role="tab"]').length).toBe(2);
            expect(pad().getAttribute('role')).toBe('img');
            expect(pad().getAttribute('aria-label')).toBe('Signature pad, empty');
            expect(host.querySelector('[role="toolbar"]')!.getAttribute('aria-label')).toBe('Signature actions');
            expect(host.querySelectorAll('.p-signaturepad-button').length).toBe(3);
            expect(host.querySelector('.p-signaturepad-placeholder')!.textContent!.trim()).toBe('Sign here');
            expect(host.getAttribute('data-p')).toContain('empty');
        });

        it('should describe the pad with the instructions', () => {
            const id = pad().getAttribute('aria-describedby')!;
            expect(document.getElementById(id)!.textContent).toContain('choose the Type tab');
            fixture.componentRef.setInput('allowTyping', false);
            fixture.detectChanges();
            expect(document.getElementById(id)!.textContent).toBe('Draw your signature with a mouse, a pen or a finger.');
            expect(host.querySelector('[role="tablist"]')).toBeNull();
            expect(host.querySelector('[role="tabpanel"]')).toBeNull();
        });

        it('should link the tabs and the panel', () => {
            const panel = host.querySelector('[role="tabpanel"]')!;
            expect(tab('draw').getAttribute('aria-selected')).toBe('true');
            expect(tab('draw').getAttribute('aria-controls')).toBe(panel.id);
            expect(panel.getAttribute('aria-labelledby')).toBe(tab('draw').id);
            expect(tab('draw').tabIndex).toBe(0);
            expect(tab('type').tabIndex).toBe(-1);
        });

        it('should size the canvas for the pixel ratio', () => {
            const rect = canvas().getBoundingClientRect();
            const dpr = Math.max(1, window.devicePixelRatio || 1);
            expect(canvas().width).toBe(Math.round(rect.width * dpr));
            expect(canvas().height).toBe(Math.round(rect.height * dpr));
            expect(rect.height).toBe(160);
        });

        it('should apply the size, the variant and fluid', () => {
            fixture.componentRef.setInput('size', 'small');
            fixture.componentRef.setInput('variant', 'filled');
            fixture.componentRef.setInput('fluid', true);
            fixture.detectChanges();
            expect(host.classList).toContain('p-signaturepad-sm');
            expect(host.classList).toContain('p-signaturepad-filled');
            expect(host.classList).toContain('p-signaturepad-fluid');
        });

        it('should use the external label', () => {
            fixture.componentRef.setInput('ariaLabelledBy', 'my-label');
            fixture.detectChanges();
            expect(host.getAttribute('aria-labelledby')).toBe('my-label');
            expect(host.hasAttribute('aria-label')).toBe(false);
            expect(pad().getAttribute('aria-labelledby')).toBe(`my-label ${component.statusId}`);
            expect(pad().hasAttribute('aria-label')).toBe(false);
            expect(document.getElementById(component.statusId)!.textContent).toBe('empty');
        });

        it('should replace the texts with labels', () => {
            fixture.componentRef.setInput('labels', { pad: 'Zone de signature', empty: 'vide', placeholder: 'Signez ici', undo: 'Annuler' });
            fixture.componentRef.setInput('ariaLabel', undefined);
            fixture.detectChanges();
            expect(pad().getAttribute('aria-label')).toBe('Zone de signature, vide');
            expect(host.querySelector('.p-signaturepad-placeholder')!.textContent!.trim()).toBe('Signez ici');
            expect(button('undo').getAttribute('aria-label')).toBe('Annuler');
            expect(button('redo').getAttribute('aria-label')).toBe('Redo');
        });

        it('should render the placeholder template', async () => {
            const hostFixture = TestBed.createComponent(TemplateHost);
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            expect(hostFixture.nativeElement.querySelector('.custom-placeholder').textContent).toBe('Sign in draw');
            hostFixture.destroy();
        });
    });

    describe('Translation', () => {
        it('should read the signaturePad section of the translation and follow setTranslation', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ signaturePad: { placeholder: 'Signez ici', toolbar: 'Actions de signature' } });
            await render();
            expect(host.querySelector('.p-signaturepad-placeholder')!.textContent!.trim()).toBe('Signez ici');
            expect(host.querySelector('[role="toolbar"]')!.getAttribute('aria-label')).toBe('Actions de signature');

            config.setTranslation({ signaturePad: { placeholder: 'Hier unterschreiben', empty: 'leer' } });
            await render();
            expect(host.querySelector('.p-signaturepad-placeholder')!.textContent!.trim()).toBe('Hier unterschreiben');
            expect(pad().getAttribute('aria-label')).toBe('Signature pad, leer');
            expect(host.querySelector('[role="toolbar"]')!.getAttribute('aria-label')).toBe('Actions de signature');
        });

        it('should prefer the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ signaturePad: { undo: 'Annuler', redo: 'Rétablir' } });
            fixture.componentRef.setInput('labels', { undo: 'Rückgängig' });
            await render();
            expect(button('undo').getAttribute('aria-label')).toBe('Rückgängig');
            expect(button('redo').getAttribute('aria-label')).toBe('Rétablir');
        });

        it('should let every text be overridden', async () => {
            const names = Object.keys(SIGNATUREPAD_DEFAULT_LABELS) as (keyof typeof SIGNATUREPAD_DEFAULT_LABELS)[];
            fixture.componentRef.setInput('labels', Object.fromEntries(names.map((name) => [name, `x-${name}`])));
            await render();
            for (const name of names) {
                expect(component.labelOf(name)).toBe(`x-${name}`);
            }
            expect(host.getAttribute('aria-label')).toBe('x-signature');
            expect(pad().getAttribute('aria-label')).toBe('x-pad, x-empty');
            expect(host.querySelector('[role="tablist"]')!.getAttribute('aria-label')).toBe('x-modes');
            expect(tab('draw').textContent!.trim()).toBe('x-draw');
            expect(tab('type').textContent!.trim()).toBe('x-type');
            expect(host.querySelector('.p-signaturepad-placeholder')!.textContent!.trim()).toBe('x-placeholder');
            expect(host.querySelector('[role="toolbar"]')!.getAttribute('aria-label')).toBe('x-toolbar');
            expect(button('clear').textContent!.trim()).toBe('x-clear');
            expect(document.getElementById(pad().getAttribute('aria-describedby')!)!.textContent).toBe('x-instructions');
        });
    });

    describe('Drawing', () => {
        it('should draw a stroke with the pointer', async () => {
            const begins: SignaturePadStrokeEvent[] = [];
            const ends: SignaturePadStrokeEvent[] = [];
            component.onBegin.subscribe((event) => begins.push(event));
            component.onEnd.subscribe((event) => ends.push(event));
            draw(pad(), LINE);
            await render();
            expect(component.strokes().length).toBe(1);
            expect(component.strokes()[0].points.length).toBe(5);
            expect(component.strokes()[0].points[0]).toEqual(expect.objectContaining({ x: 20, y: 40, time: 0 }));
            expect(component.strokes()[0].pointerType).toBe('mouse');
            expect(begins.length).toBe(1);
            expect(ends.length).toBe(1);
            expect(ends[0].stroke.points.length).toBe(5);
            expect(component.isEmpty()).toBe(false);
            expect(inkedPixels(canvas())).toBeGreaterThan(100);
            expect(host.querySelector('.p-signaturepad-placeholder')).toBeNull();
            expect(pad().getAttribute('aria-label')).toBe('Signature pad, signed');
            expect(live()).toBe('Signature added');
        });

        it('should draw a dot on a click', async () => {
            draw(pad(), [[50, 50]]);
            await render();
            expect(component.strokes().length).toBe(1);
            expect(component.strokes()[0].points.length).toBe(1);
            expect(inkedPixels(canvas())).toBeGreaterThan(4);
        });

        it('should skip the points too close to the previous one', async () => {
            draw(pad(), [
                [20, 20],
                [20.4, 20.2],
                [40, 40]
            ]);
            await render();
            expect(component.strokes()[0].points.length).toBe(2);
        });

        it('should ignore the right mouse button and a second pointer', async () => {
            const rect = canvas().getBoundingClientRect();
            pointer(pad(), 'pointerdown', rect.left + 10, rect.top + 10, { button: 2 });
            await render();
            expect(component.drawing()).toBe(false);

            pointer(pad(), 'pointerdown', rect.left + 10, rect.top + 10);
            pointer(pad(), 'pointerdown', rect.left + 90, rect.top + 90, { pointerId: 2, isPrimary: false, pointerType: 'touch' });
            pointer(pad(), 'pointermove', rect.left + 120, rect.top + 120, { pointerId: 2, pointerType: 'touch' });
            pointer(pad(), 'pointermove', rect.left + 30, rect.top + 30);
            pointer(pad(), 'pointerup', rect.left + 120, rect.top + 120, { pointerId: 2, pointerType: 'touch' });
            expect(component.drawing()).toBe(true);
            pointer(pad(), 'pointerup', rect.left + 30, rect.top + 30);
            await render();
            expect(component.strokes().length).toBe(1);
            expect(component.strokes()[0].points.map((p) => p.x)).toEqual([10, 30]);
        });

        it('should end the stroke on pointer cancel', async () => {
            const rect = canvas().getBoundingClientRect();
            pointer(pad(), 'pointerdown', rect.left + 10, rect.top + 10, { pointerType: 'touch' });
            pointer(pad(), 'pointermove', rect.left + 40, rect.top + 40, { pointerType: 'touch' });
            pointer(pad(), 'pointercancel', rect.left + 80, rect.top + 80, { pointerType: 'touch' });
            await render();
            expect(component.drawing()).toBe(false);
            expect(component.strokes()[0].points.length).toBe(2);
            expect(component.strokes()[0].pointerType).toBe('touch');
        });

        it('should record the pressure of a pen', async () => {
            draw(pad(), LINE, { pointerType: 'pen', pressure: 0.8 });
            await render();
            expect(component.strokes()[0].points.every((point) => point.pressure === 0.8)).toBe(true);
            expect(component.strokes()[0].pointerType).toBe('pen');
        });

        it('should keep the pen settings in the stroke', async () => {
            fixture.componentRef.setInput('penColor', '#1d4ed8');
            fixture.componentRef.setInput('minWidth', 2);
            fixture.componentRef.setInput('maxWidth', 6);
            fixture.detectChanges();
            draw(pad(), LINE);
            await render();
            expect(component.strokes()[0]).toEqual(expect.objectContaining({ color: '#1d4ed8', minWidth: 2, maxWidth: 6 }));
            const data = canvas().getContext('2d')!.getImageData(0, 0, canvas().width, canvas().height).data;
            let blue = false;
            for (let i = 0; i < data.length; i += 4) {
                if (data[i + 3] === 255 && data[i] === 0x1d && data[i + 1] === 0x4e && data[i + 2] === 0xd8) {
                    blue = true;
                    break;
                }
            }
            expect(blue).toBe(true);
        });

        it('should focus the pad when drawing starts', async () => {
            draw(pad(), LINE);
            await render();
            expect(document.activeElement).toBe(pad());
            // focused by the pointer: no focus ring until the pad loses the focus
            expect(pad().classList).toContain('p-signaturepad-pad-pointer-focus');
            pad().blur();
            await render();
            expect(pad().classList).not.toContain('p-signaturepad-pad-pointer-focus');
        });

        it('should keep the drawing when the pad is resized', async () => {
            draw(pad(), LINE);
            await render();
            host.classList.add('p-signaturepad-tests-small');
            host.style.width = '200px';
            await flush(50);
            await render();
            expect(canvas().getBoundingClientRect().height).toBe(80);
            expect(component.strokes().length).toBe(1);
            expect(inkedPixels(canvas())).toBeGreaterThan(50);
            // the exports keep the size of the pad the signature was drawn on
            expect(component.toPoints()!.width).toBe(400);
            host.classList.remove('p-signaturepad-tests-small');
        });

        it('should scale the new strokes on a smaller pad back to the size of the drawing', async () => {
            draw(pad(), LINE);
            await render();
            host.style.width = '200px';
            await flush(50);
            await render();
            const scale = canvas().getBoundingClientRect().width / 400;
            draw(pad(), [
                [10, 10],
                [50, 10]
            ]);
            await render();
            const points = component.strokes()[1].points;
            expect(points[0].x).toBeCloseTo(10 / scale, 0);
            expect(points[1].x).toBeCloseTo(50 / scale, 0);
        });
    });

    describe('Stroke widths', () => {
        const stroke = (points: { x: number; y: number; time: number; pressure?: number }[]): SignaturePadStroke => ({ points, minWidth: 1, maxWidth: 5 });

        it('should make the line thinner when the pointer moves faster', () => {
            const slow = signaturePadStrokeWidths(
                stroke([
                    { x: 0, y: 0, time: 0 },
                    { x: 2, y: 0, time: 20 },
                    { x: 4, y: 0, time: 40 }
                ])
            );
            const fast = signaturePadStrokeWidths(
                stroke([
                    { x: 0, y: 0, time: 0 },
                    { x: 40, y: 0, time: 10 },
                    { x: 80, y: 0, time: 20 }
                ])
            );
            expect(slow[0]).toBe(3);
            expect(slow[2]).toBeGreaterThan(fast[2]);
            expect(fast[2]).toBeGreaterThanOrEqual(1);
            expect(slow[2]).toBeLessThanOrEqual(5);
        });

        it('should follow the pressure of a pen', () => {
            const widths = signaturePadStrokeWidths(
                stroke([
                    { x: 0, y: 0, time: 0, pressure: 0 },
                    { x: 10, y: 0, time: 10, pressure: 0.5 },
                    { x: 20, y: 0, time: 20, pressure: 1 }
                ])
            );
            expect(widths).toEqual([1, 3, 5]);
        });
    });

    describe('Undo, redo and clear', () => {
        beforeEach(async () => {
            draw(pad(), LINE);
            draw(pad(), [
                [30, 100],
                [200, 110]
            ]);
            await render();
        });

        it('should undo and redo with the toolbar', async () => {
            expect(button('redo').getAttribute('aria-disabled')).toBe('true');
            button('undo').click();
            await render();
            expect(component.strokes().length).toBe(1);
            expect(live()).toBe('Last stroke undone');
            expect(button('redo').hasAttribute('aria-disabled')).toBe(false);
            button('redo').click();
            await render();
            expect(component.strokes().length).toBe(2);
            expect(live()).toBe('Stroke restored');
        });

        it('should undo every stroke, then nothing', async () => {
            button('undo').click();
            button('undo').click();
            await render();
            expect(component.isEmpty()).toBe(true);
            expect(button('undo').getAttribute('aria-disabled')).toBe('true');
            button('undo').click();
            await render();
            expect((component as any).future().length).toBe(2);
        });

        it('should undo with Ctrl+Z and redo with Ctrl+Y and Ctrl+Shift+Z', async () => {
            const event = key(pad(), 'z', { ctrlKey: true });
            expect(event.defaultPrevented).toBe(true);
            key(pad(), 'z', { metaKey: true });
            await render();
            expect(component.strokes().length).toBe(0);
            key(pad(), 'y', { ctrlKey: true });
            await render();
            expect(component.strokes().length).toBe(1);
            key(pad(), 'Z', { ctrlKey: true, shiftKey: true });
            await render();
            expect(component.strokes().length).toBe(2);
        });

        it('should drop the redo history on a new stroke', async () => {
            component.undo();
            draw(pad(), [
                [10, 10],
                [20, 30]
            ]);
            await render();
            expect(component.canRedo()).toBe(false);
        });

        it('should clear, and undo the clear', async () => {
            let cleared = 0;
            component.onClear.subscribe(() => cleared++);
            button('clear').click();
            await render();
            expect(component.isEmpty()).toBe(true);
            expect(cleared).toBe(1);
            expect(live()).toBe('Signature cleared');
            expect(inkedPixels(canvas())).toBe(0);
            expect(button('clear').getAttribute('aria-disabled')).toBe('true');
            button('clear').click();
            expect(cleared).toBe(1);
            component.undo();
            await render();
            expect(component.strokes().length).toBe(2);
        });

        it('should move the focus between the toolbar buttons with the arrow keys', async () => {
            const toolbar = host.querySelector<HTMLElement>('[role="toolbar"]')!;
            expect(button('undo').tabIndex).toBe(0);
            expect(button('clear').tabIndex).toBe(-1);
            button('undo').focus();
            key(button('undo'), 'ArrowRight');
            await render();
            expect(document.activeElement).toBe(button('redo'));
            expect(button('redo').tabIndex).toBe(0);
            key(button('redo'), 'End');
            expect(document.activeElement).toBe(button('clear'));
            key(button('clear'), 'ArrowRight');
            expect(document.activeElement).toBe(button('undo'));
            key(button('undo'), 'ArrowLeft');
            expect(document.activeElement).toBe(button('clear'));
            key(button('clear'), 'Home');
            expect(document.activeElement).toBe(button('undo'));
            expect(toolbar.contains(document.activeElement)).toBe(true);
        });

        it('should reverse the arrow keys in right-to-left layouts', async () => {
            host.setAttribute('dir', 'rtl');
            button('undo').focus();
            key(button('undo'), 'ArrowLeft');
            expect(document.activeElement).toBe(button('redo'));
            host.removeAttribute('dir');
        });

        it('should give the keyboard shortcuts', () => {
            expect(button('undo').getAttribute('aria-keyshortcuts')).toBe('Control+Z');
            expect(button('redo').getAttribute('aria-keyshortcuts')).toBe('Control+Y Control+Shift+Z');
            expect(button('clear').textContent!.trim()).toBe('Clear');
            expect(button('clear').hasAttribute('aria-label')).toBe(false);
        });
    });

    describe('Export', () => {
        it('should return null without a signature', async () => {
            expect(component.toDataURL()).toBeNull();
            expect(component.toSVG()).toBeNull();
            expect(component.toPoints()).toBeNull();
            expect(await component.toBlob()).toBeNull();
        });

        it('should export a PNG at the size of the pad and the given scale', async () => {
            draw(pad(), LINE);
            await render();
            const url = component.toDataURL('image/png', { scale: 2 })!;
            expect(url.startsWith('data:image/png;base64,')).toBe(true);
            const image = new Image();
            image.src = url;
            await image.decode();
            expect(image.naturalWidth).toBe(800);
            expect(image.naturalHeight).toBe(320);
        });

        it('should export a Blob', async () => {
            draw(pad(), LINE);
            await render();
            const blob = await component.toBlob('image/jpeg', { quality: 0.8, scale: 1 });
            expect(blob).toBeInstanceOf(Blob);
            expect(blob!.type).toBe('image/jpeg');
            const bitmap = await createImageBitmap(blob!);
            const context = document.createElement('canvas').getContext('2d')!;
            context.canvas.width = bitmap.width;
            context.canvas.height = bitmap.height;
            context.drawImage(bitmap, 0, 0);
            // a JPEG gets a white background
            expect(Array.from(context.getImageData(1, 1, 1, 1).data).slice(0, 3)).toEqual([255, 255, 255]);
        });

        it('should paint the background color in the exports', async () => {
            fixture.componentRef.setInput('backgroundColor', '#fef3c7');
            fixture.detectChanges();
            expect(pad().style.backgroundColor).toBe('rgb(254, 243, 199)');
            draw(pad(), LINE);
            await render();
            expect(component.toSVG()).toContain('<rect width="100%" height="100%" fill="#fef3c7"/>');
            const image = new Image();
            image.src = component.toDataURL('image/png', { scale: 1 })!;
            await image.decode();
            const context = document.createElement('canvas').getContext('2d')!;
            context.drawImage(image, 0, 0);
            expect(Array.from(context.getImageData(1, 1, 1, 1).data)).toEqual([254, 243, 199, 255]);
        });

        it('should export an SVG with one path per piece of stroke', async () => {
            draw(pad(), LINE);
            draw(pad(), [[300, 50]]);
            await render();
            const svg = component.toSVG()!;
            expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="160" viewBox="0 0 400 160">')).toBe(true);
            expect(svg.match(/<path /g)!.length).toBe(5);
            expect(svg).toContain('stroke="#000000"');
            expect(svg).toContain('<circle cx="300" cy="50" r="2" fill="#000000"/>');
            const parsed = new DOMParser().parseFromString(svg, 'image/svg+xml');
            expect(parsed.querySelector('parsererror')).toBeNull();
        });

        it('should export the points and restore them', async () => {
            draw(pad(), LINE);
            await render();
            const data = component.toPoints()!;
            expect(data.width).toBe(400);
            expect(data.height).toBe(160);
            expect(data.strokes[0].points.length).toBe(5);

            component.clear();
            await render();
            component.fromPoints(JSON.stringify(data));
            await render();
            expect(component.strokes().length).toBe(1);
            expect(component.strokes()[0].points).toEqual(data.strokes[0].points);
            expect(inkedPixels(canvas())).toBeGreaterThan(100);
        });

        it('should ignore invalid data', async () => {
            component.fromPoints('{ not json');
            await render();
            expect(component.isEmpty()).toBe(true);
            component.fromPoints({ width: 100, height: 50, strokes: [{ points: [], minWidth: 1, maxWidth: 2 }] });
            await render();
            expect(component.isEmpty()).toBe(true);
        });
    });

    describe('Typed signature', () => {
        const input = () => host.querySelector<HTMLInputElement>('.p-signaturepad-typed-input')!;

        const type = async (text: string) => {
            input().value = text;
            input().dispatchEvent(new Event('input', { bubbles: true }));
            await render();
        };

        beforeEach(async () => {
            tab('type').click();
            await render();
        });

        it('should show a labelled input in a handwriting font', () => {
            expect(component.mode()).toBe('type');
            expect(tab('type').getAttribute('aria-selected')).toBe('true');
            const label = host.querySelector('label')!;
            expect(label.textContent).toBe('Type your full name');
            expect(label.getAttribute('for')).toBe(input().id);
            expect(input().style.fontFamily).toContain('cursive');
            expect(host.querySelectorAll('.p-signaturepad-button').length).toBe(1);
            expect(host.querySelector('.p-signaturepad-placeholder')).toBeNull();
            expect(host.classList).toContain('p-signaturepad-typing');
        });

        it('should draw and export the typed text', async () => {
            const changes: SignaturePadChangeEvent[] = [];
            component.onChange.subscribe((event) => changes.push(event));
            await type('Ada Lovelace');
            expect(component.isEmpty()).toBe(false);
            expect(changes.at(-1)!.empty).toBe(false);
            expect(changes.at(-1)!.value).toMatch(/^data:image\/png/);
            expect(inkedPixels(canvas())).toBeGreaterThan(100);
            expect(pad().getAttribute('aria-label')).toBe('Signature pad, typed signature: Ada Lovelace');
            const svg = component.toSVG()!;
            expect(svg).toMatch(/<text x="200" y="[\d.]+" text-anchor="middle" font-family="'Segoe Script'[^"]*cursive" font-size="[\d.]+" fill="#000000">Ada Lovelace<\/text>/);
            expect(component.toPoints()).toEqual(expect.objectContaining({ strokes: [], typed: 'Ada Lovelace', font: component.typedFont() }));
        });

        it('should escape the typed text in the SVG', async () => {
            await type('<b>&"');
            expect(component.toSVG()).toContain('>&lt;b&gt;&amp;&quot;</text>');
        });

        it('should keep the drawing of the other mode', async () => {
            tab('draw').click();
            await render();
            draw(pad(), LINE);
            await render();
            tab('type').click();
            await render();
            expect(component.isEmpty()).toBe(true);
            await type('Grace');
            tab('draw').click();
            await render();
            expect(component.strokes().length).toBe(1);
            expect(component.toPoints()!.typed).toBeUndefined();
        });

        it('should clear the typed text', async () => {
            await type('Grace');
            button('clear').click();
            await render();
            expect(input().value).toBe('');
            expect(component.isEmpty()).toBe(true);
        });

        it('should not handle Ctrl+Z in the input', async () => {
            await type('Grace');
            const event = key(input(), 'z', { ctrlKey: true });
            expect(event.defaultPrevented).toBe(false);
        });

        it('should restore a typed signature from points', async () => {
            component.fromPoints({ width: 300, height: 100, strokes: [], typed: 'Alan Turing' });
            tab('draw').click();
            await render();
            component.fromPoints({ width: 300, height: 100, strokes: [], typed: 'Alan Turing' });
            await render();
            expect(component.mode()).toBe('type');
            expect(input().value).toBe('Alan Turing');
        });

        it('should switch the tabs with the arrow keys', async () => {
            tab('type').focus();
            key(tab('type'), 'ArrowRight');
            await render();
            expect(component.mode()).toBe('draw');
            expect(document.activeElement).toBe(tab('draw'));
            key(tab('draw'), 'End');
            await render();
            expect(component.mode()).toBe('type');
            key(tab('type'), 'Home');
            await render();
            expect(component.mode()).toBe('draw');
            host.setAttribute('dir', 'rtl');
            key(tab('draw'), 'ArrowLeft');
            await render();
            expect(component.mode()).toBe('type');
            host.removeAttribute('dir');
        });
    });

    describe('Readonly and disabled', () => {
        it('should not draw when readonly, and hide the tabs and the toolbar', async () => {
            fixture.componentRef.setInput('readonly', true);
            await render();
            expect(host.querySelector('[role="tablist"]')).toBeNull();
            expect(host.querySelector('[role="toolbar"]')).toBeNull();
            draw(pad(), LINE);
            await render();
            expect(component.isEmpty()).toBe(true);
            expect(host.getAttribute('data-p')).toContain('readonly');
        });

        it('should show a typed signature when readonly', async () => {
            component.fromPoints({ width: 300, height: 100, strokes: [], typed: 'Alan Turing' });
            fixture.componentRef.setInput('readonly', true);
            await render();
            expect(host.querySelector('.p-signaturepad-typed-input')).toBeNull();
            expect(inkedPixels(canvas())).toBeGreaterThan(50);
        });

        it('should not draw nor switch when disabled', async () => {
            fixture.componentRef.setInput('disabled', true);
            await render();
            expect(tab('type').disabled).toBe(true);
            expect(button('undo').disabled).toBe(true);
            expect(pad().getAttribute('aria-disabled')).toBe('true');
            draw(pad(), LINE);
            component.setMode('type');
            key(pad(), 'z', { ctrlKey: true });
            await render();
            expect(component.isEmpty()).toBe(true);
            expect(component.mode()).toBe('draw');
            expect(host.classList).toContain('p-signaturepad-disabled');
        });

        it('should hide the toolbar', async () => {
            fixture.componentRef.setInput('showToolbar', false);
            await render();
            expect(host.querySelector('[role="toolbar"]')).toBeNull();
        });

        it('should show the invalid state', async () => {
            fixture.componentRef.setInput('invalid', true);
            await render();
            expect(host.classList).toContain('p-signaturepad-invalid');
            expect(pad().getAttribute('aria-invalid')).toBe('true');
        });
    });

    describe('Forms', () => {
        it('should work with ngModel and required, in the points format', async () => {
            const hostFixture = TestBed.createComponent(NgModelHost);
            hostFixture.autoDetectChanges();
            await hostFixture.whenStable();
            await flush();
            const element: HTMLElement = hostFixture.nativeElement.querySelector('p-signature-pad');
            element.style.width = '400px';
            const ngForm = hostFixture.debugElement.children[0].injector.get(NgForm);
            expect(ngForm.valid).toBe(false);
            await flush(20);
            draw(element.querySelector('.p-signaturepad-pad')!, LINE);
            await hostFixture.whenStable();
            expect(hostFixture.componentInstance.value!.strokes.length).toBe(1);
            expect(ngForm.valid).toBe(true);
            expect(ngForm.controls['signature'].touched).toBe(true);

            const saved = hostFixture.componentInstance.value!;
            const pad = hostFixture.debugElement.query((d) => d.componentInstance instanceof SignaturePad).componentInstance as SignaturePad;
            ngForm.resetForm();
            await hostFixture.whenStable();
            expect(pad.isEmpty()).toBe(true);
            expect(ngForm.valid).toBe(false);

            ngForm.controls['signature'].setValue(saved);
            await hostFixture.whenStable();
            expect(pad.strokes().length).toBe(1);
            expect(pad.strokes()[0].points).toEqual(saved.strokes[0].points);
            expect(pad.canUndo()).toBe(false);
            hostFixture.destroy();
        });

        it('should work with reactive forms in the SVG format', async () => {
            const hostFixture = TestBed.createComponent(ReactiveHost);
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            await flush();
            const control = hostFixture.componentInstance.control;
            expect(control.valid).toBe(false);
            const element: HTMLElement = hostFixture.nativeElement.querySelector('p-signature-pad');
            draw(element.querySelector('.p-signaturepad-pad')!, LINE);
            expect(control.value).toMatch(/^<svg /);
            expect(control.valid).toBe(true);

            (element.querySelector('[data-p-action="clear"]') as HTMLButtonElement).click();
            expect(control.value).toBeNull();
            expect(control.valid).toBe(false);

            control.setValue('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><circle cx="5" cy="5" r="4"/></svg>');
            hostFixture.detectChanges();
            const pad = hostFixture.debugElement.query((d) => d.componentInstance instanceof SignaturePad).componentInstance as SignaturePad;
            expect(pad.image()).toMatch(/^data:image\/svg\+xml/);
            expect(pad.isEmpty()).toBe(false);

            control.disable();
            hostFixture.detectChanges();
            expect(pad.$disabled()).toBe(true);
            expect((element.querySelector('[data-p-mode="type"]') as HTMLButtonElement).disabled).toBe(true);
            hostFixture.destroy();
        });

        it('should work with Signal Forms', async () => {
            const hostFixture = TestBed.createComponent(SignalFormsHost);
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            await flush();
            const field = hostFixture.componentInstance.f.signature;
            expect(field().valid()).toBe(false);
            const element: HTMLElement = hostFixture.nativeElement.querySelector('p-signature-pad');
            draw(element.querySelector('.p-signaturepad-pad')!, LINE);
            hostFixture.detectChanges();
            expect(hostFixture.componentInstance.model().signature).toMatch(/^data:image\/png/);
            expect(field().valid()).toBe(true);
            expect(field().touched()).toBe(true);
            hostFixture.destroy();
        });

        it('should draw an image value under the new strokes', async () => {
            const source = document.createElement('canvas');
            source.width = 100;
            source.height = 40;
            source.getContext('2d')!.fillRect(0, 0, 100, 40);
            component.writeValue(source.toDataURL());
            await flush(50);
            await render();
            expect(component.image()).toMatch(/^data:image\/png/);
            expect(inkedPixels(canvas())).toBeGreaterThan(1000);
            draw(pad(), LINE);
            await render();
            expect(component.toSVG()).toContain('<image href="data:image/png');
            expect(component.toPoints()!.image).toBe(source.toDataURL());
            component.undo();
            await render();
            expect(component.image()).not.toBeNull();
        });

        it('should not reload the value it emitted', async () => {
            let value: any;
            component.registerOnChange((v: any) => (value = v));
            draw(pad(), LINE);
            draw(pad(), [
                [10, 10],
                [40, 40]
            ]);
            await render();
            component.writeValue(value);
            expect(component.canUndo()).toBe(true);
        });
    });

    describe('Pass Through and unstyled', () => {
        it('should pass attributes through pt', async () => {
            fixture.componentRef.setInput('pt', {
                root: { 'data-test': 'root' },
                tabList: { class: 'pt-tablist' },
                tab: { class: 'pt-tab' },
                panel: { class: 'pt-panel' },
                pad: { class: 'pt-pad' },
                canvas: { 'data-test': 'canvas' },
                placeholder: { class: 'pt-placeholder' },
                baseline: { class: 'pt-baseline' },
                toolbar: { class: 'pt-toolbar' },
                button: { class: 'pt-button' },
                buttonIcon: { class: 'pt-icon' }
            });
            await render();
            expect(host.getAttribute('data-test')).toBe('root');
            expect(host.querySelector('.pt-tablist')).not.toBeNull();
            expect(host.querySelectorAll('.pt-tab').length).toBe(2);
            expect(host.querySelector('.pt-panel')).not.toBeNull();
            expect(pad().classList).toContain('pt-pad');
            expect(canvas().getAttribute('data-test')).toBe('canvas');
            expect(host.querySelector('.pt-placeholder')).not.toBeNull();
            expect(host.querySelector('.pt-baseline')).not.toBeNull();
            expect(host.querySelector('.pt-toolbar')).not.toBeNull();
            expect(host.querySelectorAll('.pt-button').length).toBe(3);
            expect(host.querySelectorAll('.pt-icon').length).toBe(3);
        });

        it('should pass attributes to the typed field through pt', async () => {
            fixture.componentRef.setInput('pt', { typedField: { class: 'pt-field' }, typedLabel: { class: 'pt-label' }, typedInput: { 'data-test': 'typed' } });
            fixture.componentRef.setInput('mode', 'type');
            await render();
            expect(host.querySelector('.pt-field')).not.toBeNull();
            expect(host.querySelector('.pt-label')).not.toBeNull();
            expect(host.querySelector('[data-test="typed"]')).not.toBeNull();
        });

        it('should render without classes when unstyled', async () => {
            fixture.componentRef.setInput('unstyled', true);
            await render();
            expect(host.classList).not.toContain('p-signaturepad');
            expect(host.querySelector('.p-signaturepad-pad')).toBeNull();
            expect(host.querySelector('canvas')).not.toBeNull();
            expect(host.querySelector('[aria-live]')).not.toBeNull();
        });
    });

    describe('Cleanup', () => {
        it('should disconnect the observers on destroy', () => {
            const observer = (component as any).resizeObserver as ResizeObserver;
            const themeObserver = (component as any).themeObserver as MutationObserver;
            const disconnect = vi.spyOn(observer, 'disconnect');
            const themeDisconnect = vi.spyOn(themeObserver, 'disconnect');
            fixture.destroy();
            expect(disconnect).toHaveBeenCalled();
            expect(themeDisconnect).toHaveBeenCalled();
        });
    });
});
