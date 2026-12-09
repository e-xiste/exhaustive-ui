import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { ImageEditorAnnotation, ImageEditorChangeEvent, ImageEditorSaveEvent, ImageEditorState } from '@exhaustive-ui/core/types/imageeditor';
import { ImageEditor } from './imageeditor';
import {
    annotationBounds,
    applyColorMatrix,
    colorMatrix,
    exportSize,
    hitTest,
    moveAnnotation,
    NEUTRAL_ADJUSTMENTS,
    normalizeAngle,
    operationSize,
    pipelineSize,
    renderState,
    resizeAnnotation,
    rotateAnnotation,
    rotatedSize,
    transformAnnotation,
    transformPoint
} from './imageeditor-engine';

const flush = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));

const factory = (width: number, height: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
};

/**
 * A canvas whose left half is red and right half blue.
 */
const makeCanvas = (width = 400, height = 300) => {
    const canvas = factory(width, height);
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#ff0000';
    context.fillRect(0, 0, width / 2, height);
    context.fillStyle = '#0000ff';
    context.fillRect(width / 2, 0, width / 2, height);
    return canvas;
};

const makeImage = (width = 400, height = 300): Promise<Blob> => new Promise((resolve) => makeCanvas(width, height).toBlob((blob) => resolve(blob!), 'image/png'));

const pixel = (canvas: HTMLCanvasElement, x: number, y: number) => Array.from(canvas.getContext('2d')!.getImageData(x, y, 1, 1).data);

const blobPixels = async (blob: Blob) => {
    const bitmap = await createImageBitmap(blob);
    const canvas = factory(bitmap.width, bitmap.height);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
    return { width: bitmap.width, height: bitmap.height, pixel: (x: number, y: number) => pixel(canvas, x, y) };
};

const key = (el: Element, k: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init });
    el.dispatchEvent(event);
    return event;
};

const pointer = (el: Element, type: string, x: number, y: number, pointerId = 1, init: PointerEventInit = {}) => {
    const event = new PointerEvent(type, { clientX: x, clientY: y, pointerId, bubbles: true, cancelable: true, button: 0, pointerType: 'mouse', isPrimary: pointerId === 1, ...init });
    el.dispatchEvent(event);
    return event;
};

const near = (value: number, expected: number, delta = 0.5) => expect(Math.abs(value - expected)).toBeLessThanOrEqual(delta);

describe('ImageEditor engine', () => {
    it('should compute the size after each operation', () => {
        const size = { width: 400, height: 300 };
        expect(operationSize(size, { type: 'crop', x: 10, y: 20, width: 100.4, height: 50 })).toEqual({ width: 100, height: 50 });
        expect(operationSize(size, { type: 'rotate', angle: 90 })).toEqual({ width: 300, height: 400 });
        expect(operationSize(size, { type: 'rotate', angle: -180 })).toEqual({ width: 400, height: 300 });
        expect(operationSize(size, { type: 'flip', direction: 'horizontal' })).toEqual(size);
        expect(operationSize(size, { type: 'resize', width: 200, height: 150 })).toEqual({ width: 200, height: 150 });
        const diagonal = rotatedSize(size, 45);
        expect(diagonal.width).toBe(Math.round(700 * Math.SQRT1_2));
        expect(diagonal.height).toBe(Math.round(700 * Math.SQRT1_2));
        expect(
            pipelineSize(size, [
                { type: 'rotate', angle: 90 },
                { type: 'crop', x: 0, y: 0, width: 100, height: 200 },
                { type: 'resize', width: 50, height: 100 }
            ])
        ).toEqual({ width: 50, height: 100 });
    });

    it('should normalize angles', () => {
        expect(normalizeAngle(270)).toBe(-90);
        expect(normalizeAngle(-180)).toBe(180);
        expect(normalizeAngle(360)).toBe(0);
        expect(normalizeAngle(45)).toBe(45);
    });

    it('should move points with the operations', () => {
        const size = { width: 400, height: 300 };
        expect(transformPoint({ x: 0, y: 0 }, { type: 'rotate', angle: 90 }, size)).toEqual({ x: 300, y: 0 });
        expect(transformPoint({ x: 0, y: 0 }, { type: 'rotate', angle: -90 }, size)).toEqual({ x: 0, y: 400 });
        expect(transformPoint({ x: 10, y: 20 }, { type: 'flip', direction: 'horizontal' }, size)).toEqual({ x: 390, y: 20 });
        expect(transformPoint({ x: 10, y: 20 }, { type: 'flip', direction: 'vertical' }, size)).toEqual({ x: 10, y: 280 });
        expect(transformPoint({ x: 110, y: 70 }, { type: 'crop', x: 100, y: 50, width: 50, height: 50 }, size)).toEqual({ x: 10, y: 20 });
        expect(transformPoint({ x: 100, y: 100 }, { type: 'resize', width: 200, height: 600 }, size)).toEqual({ x: 50, y: 200 });
    });

    it('should rotate, flip and scale box annotations', () => {
        const size = { width: 400, height: 300 };
        const box: ImageEditorAnnotation = { id: 'a', type: 'rect', x: 0, y: 0, width: 100, height: 50, rotation: 0, color: '#000', strokeWidth: 4 };
        const rotated = transformAnnotation(box, { type: 'rotate', angle: 90 }, size);
        expect(rotated.rotation).toBe(90);
        expect(rotated.width).toBe(100);
        // the center (50, 25) lands at (275, 50)
        near(rotated.x! + rotated.width! / 2, 275);
        near(rotated.y! + rotated.height! / 2, 50);
        const back = rotateAnnotation(rotated, -90, { width: 300, height: 400 }, size);
        near(back.x!, 0);
        near(back.y!, 0);
        expect(back.rotation).toBe(0);
        const flipped = transformAnnotation({ ...box, rotation: 30 }, { type: 'flip', direction: 'horizontal' }, size);
        expect(flipped.rotation).toBe(-30);
        near(flipped.x!, 300);
        const scaled = transformAnnotation({ ...box, type: 'text', fontSize: 20 }, { type: 'resize', width: 200, height: 150 }, size);
        expect(scaled.width).toBe(50);
        expect(scaled.fontSize).toBe(10);
        expect(scaled.strokeWidth).toBe(2);
    });

    it('should hit, move and resize annotations', () => {
        const line: ImageEditorAnnotation = {
            id: 'l',
            type: 'line',
            points: [
                { x: 0, y: 0 },
                { x: 100, y: 0 }
            ],
            color: '#000',
            strokeWidth: 2
        };
        expect(hitTest(line, { x: 50, y: 3 }, 3)).toBe(true);
        expect(hitTest(line, { x: 50, y: 20 }, 3)).toBe(false);
        const rect: ImageEditorAnnotation = { id: 'r', type: 'rect', x: 0, y: 0, width: 100, height: 100, rotation: 0, color: '#000', strokeWidth: 2 };
        expect(hitTest(rect, { x: 1, y: 50 }, 3)).toBe(true);
        expect(hitTest(rect, { x: 50, y: 50 }, 3)).toBe(false);
        expect(hitTest({ ...rect, fill: '#ff000059' }, { x: 50, y: 50 }, 3)).toBe(true);
        expect(moveAnnotation(rect, 5, 6)).toMatchObject({ x: 5, y: 6 });
        expect(moveAnnotation(line, 5, 6).points).toEqual([
            { x: 5, y: 6 },
            { x: 105, y: 6 }
        ]);
        expect(resizeAnnotation(rect, 'se', 20, 10)).toMatchObject({ x: 0, y: 0, width: 120, height: 110 });
        expect(resizeAnnotation(rect, 'nw', 20, 10)).toMatchObject({ x: 20, y: 10, width: 80, height: 90 });
        expect(resizeAnnotation(rect, 'w', 200, 0).width).toBe(4);
        expect(resizeAnnotation(line, 'end', 0, 50).points![1]).toEqual({ x: 100, y: 50 });
        expect(annotationBounds(line)).toEqual({ x: 0, y: 0, width: 100, height: 0 });
    });

    it('should build color matrices', () => {
        expect(colorMatrix(NEUTRAL_ADJUSTMENTS)).toBeNull();
        const gray = new Uint8ClampedArray([255, 0, 0, 255]);
        applyColorMatrix(gray, colorMatrix({ ...NEUTRAL_ADJUSTMENTS, grayscale: 100 })!);
        expect(gray[0]).toBe(gray[1]);
        expect(gray[1]).toBe(gray[2]);
        expect(gray[3]).toBe(255);
        const bright = new Uint8ClampedArray([100, 100, 100, 128]);
        applyColorMatrix(bright, colorMatrix({ ...NEUTRAL_ADJUSTMENTS, brightness: 50 })!);
        expect(Array.from(bright)).toEqual([140, 140, 140, 128]);
        const warm = new Uint8ClampedArray([100, 100, 100, 255]);
        applyColorMatrix(warm, colorMatrix({ ...NEUTRAL_ADJUSTMENTS, temperature: 100 })!);
        expect(warm[0]).toBeGreaterThan(warm[2]);
    });

    it('should fit export sizes', () => {
        const size = { width: 400, height: 300 };
        expect(exportSize(size)).toEqual(size);
        expect(exportSize(size, { width: 200 })).toEqual({ width: 200, height: 150 });
        expect(exportSize(size, { height: 60 })).toEqual({ width: 80, height: 60 });
        expect(exportSize(size, { scale: 0.5 })).toEqual({ width: 200, height: 150 });
        expect(exportSize(size, { maxWidth: 100 })).toEqual({ width: 100, height: 75 });
        expect(exportSize(size, { width: 50, height: 50 })).toEqual({ width: 50, height: 50 });
    });

    it('should render the pipeline on canvases', () => {
        const source = makeCanvas();
        const size = { width: 400, height: 300 };
        const state = (patch: Partial<ImageEditorState>): ImageEditorState => ({ operations: [], adjustments: { ...NEUTRAL_ADJUSTMENTS }, annotations: [], ...patch });
        const flipped = renderState(source, size, state({ operations: [{ type: 'flip', direction: 'horizontal' }] }), null, factory);
        expect(pixel(flipped, 10, 10).slice(0, 3)).toEqual([0, 0, 255]);
        const rotated = renderState(source, size, state({ operations: [{ type: 'rotate', angle: 90 }] }), null, factory);
        expect([rotated.width, rotated.height]).toEqual([300, 400]);
        // the left half, red, is now on top
        expect(pixel(rotated, 150, 10).slice(0, 3)).toEqual([255, 0, 0]);
        expect(pixel(rotated, 150, 390).slice(0, 3)).toEqual([0, 0, 255]);
        const circle = renderState(source, size, state({ operations: [{ type: 'crop', x: 0, y: 0, width: 100, height: 100, shape: 'circle' }] }), null, factory);
        expect(pixel(circle, 1, 1)[3]).toBe(0);
        expect(pixel(circle, 50, 50)).toEqual([255, 0, 0, 255]);
        const half = renderState(source, size, state({ operations: [{ type: 'resize', width: 200, height: 150 }] }), null, factory);
        expect([half.width, half.height]).toEqual([200, 150]);
        const mono = renderState(source, size, state({ adjustments: { ...NEUTRAL_ADJUSTMENTS, grayscale: 100 } }), { width: 40, height: 30 }, factory);
        const [r, g, b] = pixel(mono, 5, 5);
        expect(r).toBe(g);
        expect(g).toBe(b);
        const annotated = renderState(source, size, state({ annotations: [{ id: 'x', type: 'rect', x: 10, y: 10, width: 50, height: 50, rotation: 0, color: '#00ff00', strokeWidth: 6, fill: '#00ff00' }] }), null, factory);
        expect(pixel(annotated, 35, 35).slice(0, 3)).toEqual([0, 255, 0]);
        const jpegBackground = renderState(circle, { width: 100, height: 100 }, state({}), null, factory, undefined, '#ffffff');
        expect(pixel(jpegBackground, 1, 1)).toEqual([255, 255, 255, 255]);
    });
});

@Component({
    standalone: true,
    imports: [ImageEditor],
    template: `
        <p-image-editor [src]="src()" [toolbar]="toolbar" [labels]="{ crop: 'Recadrer' }" style="width: 640px; height: 420px">
            <ng-template #toolbaritem let-item let-editor="editor">
                <button type="button" class="custom-item" (click)="clicked = item">{{ item }}</button>
            </ng-template>
            <ng-template #empty><span class="custom-empty">Pick a photo</span></ng-template>
        </p-image-editor>
    `
})
class TemplateHost {
    src = signal<Blob | null>(null);
    toolbar = ['crop', 'separator', 'publish', 'undo'];
    clicked = '';
}

describe('ImageEditor', () => {
    let fixture: ComponentFixture<ImageEditor>;
    let component: ImageEditor;
    let host: HTMLElement;
    let image: Blob;
    let changes: ImageEditorChangeEvent[];

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        fixture.detectChanges();
    };

    const waitFor = async (predicate: () => boolean, timeout = 3000) => {
        const start = Date.now();
        while (!predicate()) {
            if (Date.now() - start > timeout) throw new Error('waitFor timed out');
            await flush(10);
            fixture.detectChanges();
        }
        await render();
    };

    const load = async (src: Blob | string = image) => {
        fixture.componentRef.setInput('src', src);
        await render();
        await waitFor(() => component.status() === 'loaded' || component.status() === 'error');
    };

    const toolbarButton = (id: string) => host.querySelector<HTMLButtonElement>(`.p-imageeditor-toolbar [data-p-item="${id}"]`)!;
    const stage = () => host.querySelector<HTMLElement>('.p-imageeditor-stage')!;
    const live = () => {
        fixture.detectChanges();
        return host.querySelector('[aria-live]')!.textContent!.trim();
    };
    const panelButton = (text: string) => Array.from(host.querySelectorAll<HTMLButtonElement>('.p-imageeditor-panel button')).find((button) => button.textContent!.trim() === text || button.getAttribute('aria-label') === text)!;
    const openTool = async (tool: string) => {
        toolbarButton(tool).click();
        await render();
    };
    const operations = () => component.current().operations;
    const annotations = () => component.current().annotations;
    const stagePoint = (x: number, y: number) => {
        // client coordinates of a point of the image
        const rect = stage().getBoundingClientRect();
        const size = component.editedSize()!;
        const scale = component.viewScale();
        return { x: rect.left + rect.width / 2 + (x - size.width / 2) * scale, y: rect.top + rect.height / 2 + (y - size.height / 2) * scale };
    };

    beforeAll(async () => {
        image = await makeImage();
    });

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ImageEditor, TemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(ImageEditor);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        host.style.width = '800px';
        host.style.height = '500px';
        changes = [];
        component.onChange.subscribe((event) => changes.push(event));
        document.body.appendChild(host);
        await render();
    });

    afterEach(() => {
        fixture.destroy();
        host.remove();
    });

    describe('Rendering', () => {
        it('should render the toolbar and the empty drop zone without an image', () => {
            expect(host.classList).toContain('p-imageeditor');
            expect(component.status()).toBe('empty');
            const toolbar = host.querySelector('.p-imageeditor-toolbar')!;
            expect(toolbar.getAttribute('role')).toBe('toolbar');
            expect(toolbar.getAttribute('aria-label')).toBe('Image editor tools');
            expect(host.querySelector('.p-imageeditor-empty')!.textContent).toContain('Drop an image here or open a file');
            expect(toolbarButton('crop').getAttribute('aria-disabled')).toBe('true');
            expect(toolbarButton('open').getAttribute('aria-disabled')).toBeNull();
            expect(stage().getAttribute('tabindex')).toBe('-1');
        });

        it('should load a Blob, emit onImageLoad and describe the image', async () => {
            const loads: any[] = [];
            component.onImageLoad.subscribe((event) => loads.push(event));
            fixture.componentRef.setInput('alt', 'Two colors');
            await load();
            expect(loads).toEqual([{ width: 400, height: 300 }]);
            expect(component.editedSize()).toEqual({ width: 400, height: 300 });
            expect(host.getAttribute('data-p')).toContain('loaded');
            expect(stage().getAttribute('role')).toBe('application');
            expect(stage().getAttribute('aria-label')).toBe('Image');
            expect(stage().getAttribute('tabindex')).toBe('0');
            const describedBy = stage().getAttribute('aria-describedby')!.split(' ');
            expect(host.querySelector(`[id="${describedBy[0]}"]`)!.textContent).toBe('Two colors Edited image, 400 by 300 pixels.');
            expect(host.querySelector(`[id="${describedBy[1]}"]`)!.textContent).toContain('Control Z undoes');
            expect(live()).toBe('Image loaded, 400 × 300 pixels');
        });

        it('should load a data URL and a File', async () => {
            const dataUrl = makeCanvas(40, 30).toDataURL('image/png');
            await load(dataUrl);
            expect(component.editedSize()).toEqual({ width: 40, height: 30 });
            await load(new File([image], 'photo.png', { type: 'image/png' }));
            expect(component.editedSize()).toEqual({ width: 400, height: 300 });
        });

        it('should draw the image on the canvas', async () => {
            await load();
            await frame();
            const canvas = host.querySelector('canvas')!;
            expect(canvas.width).toBeGreaterThan(0);
            const rect = canvas.getBoundingClientRect();
            const ratio = canvas.width / rect.width;
            // the middle of the left half of the image is red
            const point = stagePoint(100, 150);
            const data = pixel(canvas, Math.round((point.x - rect.left) * ratio), Math.round((point.y - rect.top) * ratio));
            expect(data).toEqual([255, 0, 0, 255]);
        });

        it('should show an error for a broken image and reload', async () => {
            const errors: any[] = [];
            component.onImageError.subscribe((event) => errors.push(event));
            await load(new Blob(['not an image'], { type: 'image/png' }));
            expect(component.status()).toBe('error');
            const error = host.querySelector('.p-imageeditor-error')!;
            expect(error.getAttribute('role')).toBe('alert');
            expect(error.textContent).toContain('The image could not be loaded');
            expect(errors[0].reason).toBe('load');
            (error.querySelector('button') as HTMLButtonElement).click();
            await render();
            await waitFor(() => component.status() === 'error');
            expect(errors.length).toBe(2);
        });

        it('should report a tainted canvas', async () => {
            const original = CanvasRenderingContext2D.prototype.getImageData;
            CanvasRenderingContext2D.prototype.getImageData = function () {
                throw new DOMException('The canvas has been tainted by cross-origin data.', 'SecurityError');
            };
            const errors: any[] = [];
            component.onImageError.subscribe((event) => errors.push(event));
            try {
                await load();
            } finally {
                CanvasRenderingContext2D.prototype.getImageData = original;
            }
            expect(component.status()).toBe('error');
            expect(errors[0].reason).toBe('tainted');
            expect(host.querySelector('.p-imageeditor-error')!.textContent).toContain('CORS');
        });

        it('should load a dropped image file', async () => {
            const transfer = new DataTransfer();
            transfer.items.add(new File([image], 'drop.png', { type: 'image/png' }));
            const over = new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: transfer });
            stage().dispatchEvent(over);
            fixture.detectChanges();
            expect(over.defaultPrevented).toBe(true);
            expect(host.getAttribute('data-p')).toContain('dragover');
            expect(host.querySelector('.p-imageeditor-empty')!.textContent).toContain('Drop the image to edit it');
            stage().dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }));
            await waitFor(() => component.status() === 'loaded');
            expect(component.editedSize()).toEqual({ width: 400, height: 300 });
        });

        it('should open the file dialog with the open button', async () => {
            const input = host.querySelector<HTMLInputElement>('input[type="file"]')!;
            const click = vi.spyOn(input, 'click').mockImplementation(() => undefined);
            toolbarButton('open').click();
            expect(click).toHaveBeenCalled();
            expect(input.getAttribute('accept')).toBe('image/*');
            click.mockRestore();
        });
    });

    describe('Toolbar', () => {
        it('should keep one item in the tab sequence and move with the arrow keys', async () => {
            await load();
            const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>('.p-imageeditor-toolbar button'));
            expect(buttons.filter((button) => button.getAttribute('tabindex') === '0').length).toBe(1);
            buttons[0].focus();
            key(buttons[0], 'ArrowRight');
            expect(document.activeElement).toBe(buttons[1]);
            expect(buttons[1].getAttribute('tabindex')).toBe('0');
            expect(buttons[0].getAttribute('tabindex')).toBe('-1');
            key(buttons[1], 'End');
            expect(document.activeElement).toBe(buttons[buttons.length - 1]);
            key(buttons[buttons.length - 1], 'ArrowRight');
            expect(document.activeElement).toBe(buttons[0]);
            key(buttons[0], 'ArrowLeft');
            expect(document.activeElement).toBe(buttons[buttons.length - 1]);
            key(buttons[buttons.length - 1], 'Home');
            expect(document.activeElement).toBe(buttons[0]);
        });

        it('should toggle a tool panel with aria-pressed and close it with Escape', async () => {
            await load();
            await openTool('adjust');
            expect(toolbarButton('adjust').getAttribute('aria-pressed')).toBe('true');
            const panel = host.querySelector('.p-imageeditor-panel')!;
            expect(panel.getAttribute('role')).toBe('group');
            expect(host.querySelector(`[id="${panel.getAttribute('aria-labelledby')}"]`)!.textContent).toBe('Adjust');
            key(panel.querySelector('button')!, 'Escape');
            await render();
            expect(component.tool()).toBeNull();
            expect(host.querySelector('.p-imageeditor-panel')).toBeNull();
            expect(document.activeElement).toBe(toolbarButton('adjust'));
        });

        it('should follow the toolbar input and render custom items', async () => {
            const hostFixture = TestBed.createComponent(TemplateHost);
            hostFixture.detectChanges();
            const element: HTMLElement = hostFixture.nativeElement;
            const items = Array.from(element.querySelectorAll('.p-imageeditor-toolbar > *'));
            expect(items.length).toBe(4);
            expect(items[0].getAttribute('data-p-item')).toBe('crop');
            expect(items[0].getAttribute('aria-label')).toBe('Recadrer');
            expect(items[1].getAttribute('role')).toBe('separator');
            expect(items[2].classList).toContain('custom-item');
            items[2].dispatchEvent(new MouseEvent('click'));
            expect(hostFixture.componentInstance.clicked).toBe('publish');
            expect(element.querySelector('.custom-empty')!.textContent).toBe('Pick a photo');
            hostFixture.destroy();
        });

        it('should hide the toolbar with an empty list', async () => {
            fixture.componentRef.setInput('toolbar', []);
            await render();
            expect(host.querySelector('.p-imageeditor-toolbar')).toBeNull();
        });
    });

    describe('Transform', () => {
        it('should rotate with the panel buttons and merge consecutive rotations', async () => {
            await load();
            await openTool('transform');
            panelButton('Rotate right').click();
            await render();
            expect(operations()).toEqual([{ type: 'rotate', angle: 90 }]);
            expect(component.editedSize()).toEqual({ width: 300, height: 400 });
            expect(live()).toBe('Rotated 90°');
            panelButton('Rotate right').click();
            await render();
            expect(operations()).toEqual([{ type: 'rotate', angle: 180 }]);
            panelButton('Rotate left').click();
            panelButton('Rotate left').click();
            await render();
            expect(operations()).toEqual([]);
            expect(component.editedSize()).toEqual({ width: 400, height: 300 });
        });

        it('should straighten with a fine angle on top of quarter turns', async () => {
            await load();
            component.rotate(90);
            component.straighten(10);
            expect(operations()).toEqual([{ type: 'rotate', angle: 100 }]);
            expect(component.fineAngle()).toBe(10);
            component.straighten(-5);
            expect(operations()).toEqual([{ type: 'rotate', angle: 85 }]);
            // the slider moves make a single step of the history
            component.undo();
            expect(operations()).toEqual([{ type: 'rotate', angle: 90 }]);
        });

        it('should flip, and cancel a flip done twice', async () => {
            await load();
            component.flip('horizontal');
            expect(operations()).toEqual([{ type: 'flip', direction: 'horizontal' }]);
            expect(live()).toBe('Flipped horizontally');
            component.flip('horizontal');
            expect(operations()).toEqual([]);
            const blob = await (component.flip('vertical'), component.toBlob());
            const pixels = await blobPixels(blob);
            expect(pixels.pixel(10, 10).slice(0, 3)).toEqual([255, 0, 0]);
        });

        it('should resize with the lock ratio', async () => {
            await load();
            await openTool('resize');
            component.setResizeWidth(200);
            expect(component.resizeHeight()).toBe(150);
            component.lockRatio.set(false);
            component.setResizeHeight(100);
            expect(component.resizeWidth()).toBe(200);
            await render();
            panelButton('Apply').click();
            await render();
            expect(operations()).toEqual([{ type: 'resize', width: 200, height: 100 }]);
            expect(live()).toBe('Resized to 200 × 100');
            const blob = await component.toBlob();
            expect((await blobPixels(blob)).width).toBe(200);
        });
    });

    describe('Crop', () => {
        it('should crop with the image cropper and a preset', async () => {
            await load();
            await openTool('crop');
            await waitFor(() => !!host.querySelector('p-image-cropper img'));
            const cropper = host.querySelector('p-image-cropper')!;
            expect(stage().hidden).toBe(true);
            await waitFor(() => !!component.cropRect());
            const initial = component.cropRect()!;
            near(initial.x, 0, 1);
            near(initial.y, 0, 1);
            near(initial.width, 400, 1);
            near(initial.height, 300, 1);
            const radios = Array.from(host.querySelectorAll<HTMLElement>('.p-imageeditor-panel [role="radio"]'));
            expect(radios.map((radio) => radio.textContent!.trim())).toEqual(['Free', 'Original', 'Square', '4:3', '3:2', '16:9', '3:4', '9:16', 'Circle']);
            expect(radios[0].getAttribute('aria-checked')).toBe('true');
            radios[0].focus();
            key(radios[0], 'ArrowRight');
            key(radios[1], 'ArrowRight');
            await render();
            expect(component.cropPresetIndex()).toBe(2);
            await waitFor(() => component.cropRect()!.width === component.cropRect()!.height);
            expect(cropper.querySelector('.p-imagecropper-crop-area')).not.toBeNull();
            panelButton('Apply').click();
            await render();
            expect(component.tool()).toBeNull();
            const op = operations()[0] as any;
            expect(op.type).toBe('crop');
            expect(op.width).toBe(op.height);
            near(op.width, 300, 2);
            expect(live()).toContain('Crop');
            expect(component.editedSize()!.width).toBe(op.width);
        });

        it('should crop to a circle', async () => {
            await load();
            component.crop({ x: 0, y: 0, width: 100, height: 100 }, 'circle');
            expect(live()).toBe('Crop 100 × 100');
            const pixels = await blobPixels(await component.toBlob());
            expect(pixels.pixel(1, 1)[3]).toBe(0);
            expect(pixels.pixel(50, 50)).toEqual([255, 0, 0, 255]);
        });

        it('should move the annotations with a crop', async () => {
            await load();
            component.addAnnotation({ type: 'rect', x: 150, y: 100, width: 20, height: 20, rotation: 0, color: '#000000', strokeWidth: 2 });
            component.crop({ x: 100, y: 50, width: 200, height: 200 });
            expect(annotations()[0]).toMatchObject({ x: 50, y: 50 });
        });
    });

    describe('Adjustments and filters', () => {
        it('should merge the moves of one slider into one step of the history', async () => {
            await load();
            await openTool('adjust');
            expect(host.querySelectorAll('.p-imageeditor-panel p-slider').length).toBe(10);
            const label = host.querySelector('.p-imageeditor-panel .p-imageeditor-label')!;
            expect(label.textContent).toBe('Brightness');
            expect(host.querySelector('.p-imageeditor-panel [role="slider"]')!.getAttribute('aria-labelledby')).toBe(label.id);
            component.setAdjustment('brightness', 10);
            component.setAdjustment('brightness', 20);
            component.setAdjustment('contrast', 5);
            expect(component.history().entries.length).toBe(3);
            expect(component.current().adjustments).toMatchObject({ brightness: 20, contrast: 5 });
            component.undo();
            expect(component.current().adjustments).toMatchObject({ brightness: 20, contrast: 0 });
            component.undo();
            expect(component.current().adjustments.brightness).toBe(0);
        });

        it('should apply a filter preset as a radio group with thumbnails', async () => {
            await load();
            await openTool('filters');
            await waitFor(() => !!host.querySelector('.p-imageeditor-filter img'));
            const radios = Array.from(host.querySelectorAll<HTMLElement>('.p-imageeditor-filter'));
            expect(radios.length).toBe(9);
            expect(radios[0].getAttribute('aria-checked')).toBe('true');
            const mono = radios.find((radio) => radio.textContent!.trim() === 'Mono')!;
            mono.click();
            await render();
            expect(component.current().filter).toBe('mono');
            expect(component.current().adjustments.grayscale).toBe(100);
            expect(live()).toBe('Filter Mono');
            const pixels = await blobPixels(await component.toBlob());
            const [r, g, b] = pixels.pixel(10, 10);
            expect(r).toBe(g);
            expect(g).toBe(b);
        });

        it('should reset the adjustments', async () => {
            await load();
            component.applyFilter('vivid');
            component.resetAdjustments();
            expect(component.current().adjustments).toEqual(NEUTRAL_ADJUSTMENTS);
            expect(component.current().filter).toBeNull();
        });
    });

    describe('Annotations', () => {
        beforeEach(async () => {
            await load();
            await openTool('annotate');
        });

        it('should offer the drawing modes as a radio group', () => {
            const radios = Array.from(host.querySelectorAll<HTMLElement>('.p-imageeditor-options-icons [role="radio"]'));
            expect(radios.map((radio) => radio.getAttribute('aria-label'))).toEqual(['Select', 'Pen', 'Line', 'Arrow', 'Rectangle', 'Ellipse', 'Text', 'Redact']);
            radios[0].focus();
            key(radios[0], 'ArrowDown');
            expect(component.drawMode()).toBe('pen');
        });

        it('should add, move, resize and delete an annotation with the keyboard', async () => {
            component.drawMode.set('rect');
            stage().focus();
            key(stage(), 'Enter');
            await render();
            expect(annotations().length).toBe(1);
            const added = annotations()[0];
            expect(added.type).toBe('rect');
            expect(component.selectedId()).toBe(added.id);
            expect(live()).toBe('Rectangle added');
            const step = 8 / component.viewScale();
            key(stage(), 'ArrowRight');
            key(stage(), 'ArrowRight', { shiftKey: true });
            near(annotations()[0].x!, added.x! + step * 11, 0.01);
            expect(live()).toMatch(/^Moved to \d+, \d+$/);
            // a burst of moves is one step of the history
            expect(component.history().entries.length).toBe(3);
            key(stage(), 'ArrowDown', { altKey: true });
            near(annotations()[0].height!, added.height! + step, 0.01);
            expect(live()).toMatch(/^Size \d+ × \d+$/);
            key(stage(), 'Escape');
            expect(component.selectedId()).toBeNull();
            key(stage(), ']');
            expect(component.selectedId()).toBe(added.id);
            expect(live()).toMatch(/^Rectangle selected at/);
            key(stage(), 'Delete');
            expect(annotations().length).toBe(0);
            expect(live()).toBe('Rectangle deleted');
            key(stage(), 'z', { ctrlKey: true });
            expect(annotations().length).toBe(1);
        });

        it('should say that the pen needs a pointer', async () => {
            component.drawMode.set('pen');
            key(stage(), 'Enter');
            expect(annotations().length).toBe(0);
            expect(live()).toBe('The pen draws with the mouse, a pen or a finger');
        });

        it('should draw a rectangle and an arrow with the pointer', async () => {
            component.drawMode.set('rect');
            await render();
            let a = stagePoint(50, 50);
            let b = stagePoint(150, 100);
            pointer(stage(), 'pointerdown', a.x, a.y);
            pointer(stage(), 'pointermove', b.x, b.y);
            expect(component.draft()!.annotations.length).toBe(1);
            pointer(stage(), 'pointerup', b.x, b.y);
            expect(annotations().length).toBe(1);
            const rect = annotations()[0];
            near(rect.x!, 50, 1);
            near(rect.width!, 100, 1);
            near(rect.height!, 50, 1);
            component.drawMode.set('arrow');
            a = stagePoint(200, 200);
            b = stagePoint(300, 210);
            pointer(stage(), 'pointerdown', a.x, a.y);
            pointer(stage(), 'pointermove', b.x, b.y, 1, { shiftKey: true });
            pointer(stage(), 'pointerup', b.x, b.y);
            const arrow = annotations()[1];
            expect(arrow.type).toBe('arrow');
            // Shift snaps it to a horizontal line
            near(arrow.points![1].y, 200, 0.01);
            expect(component.history().entries.length).toBe(3);
        });

        it('should draw with the pen and add text', async () => {
            component.drawMode.set('pen');
            const points = [stagePoint(10, 10), stagePoint(30, 40), stagePoint(60, 20)];
            pointer(stage(), 'pointerdown', points[0].x, points[0].y);
            pointer(stage(), 'pointermove', points[1].x, points[1].y);
            pointer(stage(), 'pointermove', points[2].x, points[2].y);
            pointer(stage(), 'pointerup', points[2].x, points[2].y);
            expect(annotations()[0].points!.length).toBe(3);
            component.drawMode.set('text');
            const at = stagePoint(100, 100);
            pointer(stage(), 'pointerdown', at.x, at.y);
            pointer(stage(), 'pointerup', at.x, at.y);
            await render();
            const text = annotations()[1];
            expect(text.type).toBe('text');
            expect(text.text).toBe('Text');
            expect(text.width).toBeGreaterThan(0);
            const field = host.querySelector<HTMLTextAreaElement>('.p-imageeditor-text-input')!;
            field.value = 'Hello\nworld';
            field.dispatchEvent(new Event('input'));
            await render();
            expect(annotations()[1].text).toBe('Hello\nworld');
            expect(annotations()[1].height).toBeGreaterThan(text.height!);
            expect(host.querySelector('.p-imageeditor-layers')!.textContent).toContain('Text "Hello world"');
        });

        it('should select, move and resize an annotation with the pointer', async () => {
            const id = component.addAnnotation({ type: 'rect', x: 100, y: 100, width: 100, height: 60, rotation: 0, color: '#000000', strokeWidth: 4 });
            component.selectedId.set(null);
            component.drawMode.set('select');
            await render();
            let a = stagePoint(100, 130);
            let b = stagePoint(120, 150);
            pointer(stage(), 'pointerdown', a.x, a.y);
            expect(component.selectedId()).toBe(id);
            pointer(stage(), 'pointermove', b.x, b.y);
            pointer(stage(), 'pointerup', b.x, b.y);
            near(annotations()[0].x!, 120, 1);
            near(annotations()[0].y!, 120, 1);
            a = stagePoint(220, 180);
            b = stagePoint(260, 200);
            pointer(stage(), 'pointerdown', a.x, a.y);
            pointer(stage(), 'pointermove', b.x, b.y);
            pointer(stage(), 'pointerup', b.x, b.y);
            near(annotations()[0].width!, 140, 1);
            near(annotations()[0].height!, 80, 1);
            // clicking the empty image unselects
            a = stagePoint(20, 20);
            pointer(stage(), 'pointerdown', a.x, a.y);
            pointer(stage(), 'pointerup', a.x, a.y);
            expect(component.selectedId()).toBeNull();
        });

        it('should restyle the selected annotation and list the annotations', async () => {
            const id = component.addAnnotation({ type: 'ellipse', x: 10, y: 10, width: 50, height: 50, rotation: 0, color: '#000000', strokeWidth: 4 });
            await render();
            component.setStyle({ color: '#00ff00' });
            component.setStyle({ strokeWidth: 12 });
            component.setStyle({ fill: true });
            expect(annotations()[0]).toMatchObject({ color: '#00ff00', strokeWidth: 12, fill: '#00ff0059' });
            await render();
            const layer = host.querySelector('.p-imageeditor-layer')!;
            expect(layer.querySelector('.p-imageeditor-layer-button')!.getAttribute('aria-pressed')).toBe('true');
            const remove = layer.querySelector<HTMLButtonElement>('.p-imageeditor-icon-button')!;
            expect(remove.getAttribute('aria-label')).toBe('Delete Ellipse 1');
            remove.click();
            await render();
            expect(annotations().find((annotation) => annotation.id === id)).toBeUndefined();
            expect(host.querySelector('.p-imageeditor-hint')!.textContent).toBe('No annotations yet.');
        });

        it('should rotate the annotations with the image', async () => {
            component.addAnnotation({
                type: 'line',
                points: [
                    { x: 0, y: 0 },
                    { x: 10, y: 0 }
                ],
                color: '#000000',
                strokeWidth: 2
            });
            component.rotate(90);
            expect(annotations()[0].points).toEqual([
                { x: 300, y: 0 },
                { x: 300, y: 10 }
            ]);
            component.rotate(-90);
            expect(annotations()[0].points![0].x).toBeCloseTo(0);
            expect(annotations()[0].points![1].x).toBeCloseTo(10);
        });

        it('should redact a region', async () => {
            // red up to x 201, blue after: the pixel blocks across the border mix both
            await load(await makeImage(402, 300));
            component.addAnnotation({ type: 'redact', x: 150, y: 0, width: 100, height: 300, rotation: 0, color: '#000000', strokeWidth: 0 });
            const pixels = await blobPixels(await component.toBlob());
            expect(pixels.pixel(100, 150).slice(0, 3)).toEqual([255, 0, 0]);
            const [r, , b] = pixels.pixel(204, 150);
            expect(r).toBeGreaterThan(0);
            expect(b).toBeGreaterThan(0);
        });
    });

    describe('History', () => {
        it('should undo and redo with the keyboard and the toolbar', async () => {
            await load();
            expect(toolbarButton('undo').getAttribute('aria-disabled')).toBe('true');
            component.rotate(90);
            component.flip('vertical');
            await render();
            expect(toolbarButton('undo').getAttribute('aria-disabled')).toBeNull();
            const event = key(stage(), 'z', { ctrlKey: true });
            expect(event.defaultPrevented).toBe(true);
            expect(operations()).toEqual([{ type: 'rotate', angle: 90 }]);
            expect(live()).toBe('Undone: Flip vertically');
            key(stage(), 'z', { metaKey: true });
            expect(operations()).toEqual([]);
            key(stage(), 'z', { ctrlKey: true, shiftKey: true });
            expect(operations()).toEqual([{ type: 'rotate', angle: 90 }]);
            expect(live()).toBe('Redone: Rotate right');
            key(stage(), 'y', { ctrlKey: true });
            expect(operations().length).toBe(2);
            await render();
            toolbarButton('undo').click();
            expect(operations().length).toBe(1);
            toolbarButton('redo').click();
            expect(operations().length).toBe(2);
            expect(changes.map((change) => change.action)).toContain('Undone: Flip vertically');
        });

        it('should not undo inside a text field', async () => {
            await load();
            component.rotate(90);
            const input = document.createElement('input');
            host.appendChild(input);
            key(input, 'z', { ctrlKey: true });
            expect(operations().length).toBe(1);
            input.remove();
        });

        it('should drop the redo steps after a new edit', async () => {
            await load();
            component.rotate(90);
            component.undo();
            component.flip('horizontal');
            expect(component.canRedo()).toBe(false);
            expect(component.history().entries.length).toBe(2);
        });

        it('should reset as an undoable step', async () => {
            await load();
            component.rotate(90);
            component.setAdjustments({ contrast: 30 });
            toolbarButton('reset').click();
            await render();
            expect(operations()).toEqual([]);
            expect(component.current().adjustments.contrast).toBe(0);
            expect(live()).toBe('All edits removed');
            component.undo();
            expect(component.current().adjustments.contrast).toBe(30);
        });

        it('should keep the history within its limit', async () => {
            fixture.componentRef.setInput('historyLimit', 3);
            await load();
            for (let i = 0; i < 6; i++) component.flip(i % 2 ? 'horizontal' : 'vertical');
            expect(component.history().entries.length).toBe(4);
        });
    });

    describe('State', () => {
        it('should apply a state set from outside and emit the changes', async () => {
            fixture.componentRef.setInput('state', { operations: [{ type: 'rotate', angle: 90 }], adjustments: { brightness: 10 }, annotations: [] });
            await load();
            expect(component.editedSize()).toEqual({ width: 300, height: 400 });
            expect(component.current().adjustments).toMatchObject({ brightness: 10, contrast: 0 });
            expect(component.canUndo()).toBe(false);
            component.flip('horizontal');
            expect(changes.at(-1)!.state.operations.length).toBe(2);
            expect(component.state()!.operations.length).toBe(2);
            fixture.componentRef.setInput('state', { operations: [], adjustments: {}, annotations: [] });
            await render();
            expect(component.editedSize()).toEqual({ width: 400, height: 300 });
        });
    });

    describe('Zoom', () => {
        it('should zoom with the buttons and the keyboard, and announce it', async () => {
            await load();
            const fit = component.viewScale();
            toolbarButton('zoomIn').click();
            await render();
            near(component.viewScale(), fit * 1.25, 0.001);
            expect(live()).toBe(`Zoom ${Math.round(fit * 125)}%`);
            expect(host.querySelector('.p-imageeditor-zoom-level')!.textContent).toBe(`${Math.round(fit * 125)}%`);
            toolbarButton('actualSize').click();
            expect(component.viewScale()).toBe(1);
            key(stage(), '+');
            expect(component.viewScale()).toBe(1.25);
            key(stage(), '-');
            expect(component.viewScale()).toBe(1);
            key(stage(), '0');
            expect(component.zoomMode()).toBe('fit');
        });

        it('should zoom with Ctrl and the wheel, and pan with the arrow keys when zoomed in', async () => {
            await load();
            const fit = component.viewScale();
            const center = stagePoint(200, 150);
            const wheel = new WheelEvent('wheel', { deltaY: -500, ctrlKey: true, clientX: center.x, clientY: center.y, bubbles: true, cancelable: true });
            stage().dispatchEvent(wheel);
            expect(wheel.defaultPrevented).toBe(true);
            expect(component.viewScale()).toBeGreaterThan(fit);
            component.zoomTo(4);
            key(stage(), 'ArrowRight');
            expect(component.pan().x).toBe(-40);
        });

        it('should pinch to zoom', async () => {
            await load();
            const fit = component.viewScale();
            const c = stagePoint(200, 150);
            pointer(stage(), 'pointerdown', c.x - 20, c.y, 1, { pointerType: 'touch' });
            pointer(stage(), 'pointerdown', c.x + 20, c.y, 2, { pointerType: 'touch' });
            pointer(stage(), 'pointermove', c.x + 60, c.y, 2, { pointerType: 'touch' });
            pointer(stage(), 'pointerup', c.x + 60, c.y, 2, { pointerType: 'touch' });
            pointer(stage(), 'pointerup', c.x - 20, c.y, 1, { pointerType: 'touch' });
            near(component.viewScale(), fit * 2, 0.01);
        });
    });

    describe('Export', () => {
        it('should export a Blob, a data URL and a canvas at a size', async () => {
            await load();
            const jpeg = await component.toBlob('image/jpeg', 0.8, { width: 200 });
            expect(jpeg.type).toBe('image/jpeg');
            const pixels = await blobPixels(jpeg);
            expect([pixels.width, pixels.height]).toEqual([200, 150]);
            expect(component.toDataURL()).toMatch(/^data:image\/png;base64,/);
            expect(component.toCanvas({ scale: 0.25 }).width).toBe(100);
        });

        it('should reject without an image', async () => {
            await expect(component.toBlob()).rejects.toThrow('no loaded image');
            expect(() => component.toDataURL()).toThrow();
        });

        it('should download the image with a file name', async () => {
            await load();
            let downloaded = '';
            const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
                downloaded = this.download;
            });
            try {
                await component.download('photo', 'image/jpeg');
                expect(downloaded).toBe('photo.jpg');
                fixture.componentRef.setInput('filename', 'edited');
                await component.download();
                expect(downloaded).toBe('edited.png');
            } finally {
                click.mockRestore();
            }
        });

        it('should emit onSave with the export options', async () => {
            fixture.componentRef.setInput('toolbar', ['save']);
            fixture.componentRef.setInput('exportOptions', { type: 'image/webp', quality: 0.7, maxWidth: 100 });
            await load();
            const saved = new Promise<ImageEditorSaveEvent>((resolve) => component.onSave.subscribe(resolve));
            toolbarButton('save').click();
            const event = await saved;
            expect(event.width).toBe(100);
            expect(event.height).toBe(75);
            expect(event.blob.size).toBeGreaterThan(0);
            expect(event.state.operations).toEqual([]);
        });
    });

    describe('Texts, pass-through and states', () => {
        it('should merge the labels with the translation', async () => {
            const config = TestBed.inject(Exhaustive);
            const previous = config.translation;
            config.setTranslation({ imageEditor: { crop: 'Rogner', undo: 'Annuler' } } as any);
            try {
                fixture.componentRef.setInput('labels', { undo: 'Défaire' });
                await render();
                expect(toolbarButton('crop').getAttribute('aria-label')).toBe('Rogner');
                expect(toolbarButton('undo').getAttribute('aria-label')).toBe('Défaire');
                expect(toolbarButton('undo').getAttribute('title')).toBe('Défaire');
            } finally {
                config.setTranslation(previous);
            }
        });
        it('should update the texts live when the translation changes after start', async () => {
            const config = TestBed.inject(Exhaustive);
            const previous = config.translation;
            try {
                expect(toolbarButton('crop').getAttribute('aria-label')).toBe('Crop');
                config.setTranslation({ imageEditor: { crop: 'Rogner' } });
                await render();
                expect(toolbarButton('crop').getAttribute('aria-label')).toBe('Rogner');
                config.setTranslation({ imageEditor: { crop: 'Zuschneiden' } });
                await render();
                expect(toolbarButton('crop').getAttribute('aria-label')).toBe('Zuschneiden');
            } finally {
                config.setTranslation(previous);
            }
        });

        it('should count the annotations of the description with the plural rules of the locale', async () => {
            const config = TestBed.inject(Exhaustive);
            const previous = config.translation;
            await load();
            await openTool('annotate');
            component.drawMode.set('rect');
            stage().focus();
            key(stage(), 'Enter');
            await render();
            expect(component.description()).toMatch(/ 1 annotation: [^,]+\.$/);
            key(stage(), 'Escape');
            key(stage(), 'Enter');
            await render();
            expect(component.description()).toMatch(/ 2 annotations: [^,]+, [^,]+\.$/);
            try {
                // Polish: 2 is "few", where English would pick "other"
                config.locale.set('pl');
                config.setTranslation({ imageEditor: { annotationsDescription: '{count, plural, one {# adnotacja: {list}.} few {# adnotacje: {list}.} other {# adnotacji: {list}.}}' } });
                await render();
                expect(component.description()).toMatch(/ 2 adnotacje: [^,]+ i [^,]+\.$/);
                // the labels input wins, and an older {0} {1} text keeps working
                fixture.componentRef.setInput('labels', { annotationsDescription: '{0} Anmerkungen: {1}.' });
                await render();
                expect(component.description()).toMatch(/ 2 Anmerkungen: [^,]+ i [^,]+\.$/);
            } finally {
                config.locale.set(undefined);
                config.setTranslation(previous);
            }
        });

        it('should translate the names of the default fonts', async () => {
            expect(component.fontOptions().map((font) => font.label)).toEqual(['Sans serif', 'Serif', 'Monospace', 'Handwriting']);
            fixture.componentRef.setInput('labels', { fontSansSerif: 'Sans empattement', fontHandwriting: 'Manuscrite' });
            await render();
            expect(component.fontOptions().map((font) => font.label)).toEqual(['Sans empattement', 'Serif', 'Monospace', 'Manuscrite']);
            fixture.componentRef.setInput('fonts', [{ label: 'Brand', value: 'Brand, sans-serif' }]);
            await render();
            expect(component.fontOptions()).toEqual([{ label: 'Brand', value: 'Brand, sans-serif' }]);
        });

        it('should use ariaLabel and ariaLabelledBy on the stage', async () => {
            fixture.componentRef.setInput('ariaLabel', 'Profile photo');
            await render();
            expect(stage().getAttribute('aria-label')).toBe('Profile photo');
            fixture.componentRef.setInput('ariaLabelledBy', 'title');
            await render();
            expect(stage().getAttribute('aria-label')).toBeNull();
            expect(stage().getAttribute('aria-labelledby')).toBe('title');
        });

        it('should apply pass-through attributes', async () => {
            fixture.componentRef.setInput('pt', { root: { 'data-test': 'root' }, toolbar: { class: 'my-toolbar' }, stage: { 'data-test': 'stage' } });
            await render();
            expect(host.getAttribute('data-test')).toBe('root');
            expect(host.querySelector('.p-imageeditor-toolbar')!.classList).toContain('my-toolbar');
            expect(stage().getAttribute('data-test')).toBe('stage');
        });

        it('should drop the classes when unstyled', async () => {
            fixture.componentRef.setInput('unstyled', true);
            await render();
            expect(host.classList).not.toContain('p-imageeditor');
            expect(host.querySelector('.p-imageeditor-toolbar')).toBeNull();
        });

        it('should not edit when disabled', async () => {
            fixture.componentRef.setInput('disabled', true);
            await load();
            expect(stage().getAttribute('tabindex')).toBe('-1');
            expect(toolbarButton('crop').getAttribute('aria-disabled')).toBe('true');
            toolbarButton('crop').click();
            expect(component.tool()).toBeNull();
            key(stage(), 'z', { ctrlKey: true });
            expect(host.querySelector('.p-imageeditor-empty')).toBeNull();
        });
    });
});
