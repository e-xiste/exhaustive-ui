import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { ImageCropperCrop, ImageCropperCropCompleteEvent } from '@exhaustive-ui/core/types/imagecropper';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { IMAGECROPPER_DEFAULT_LABELS, ImageCropper } from './imagecropper';

const flush = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * A PNG whose left half is red and right half blue.
 */
const makeImage = (width = 400, height = 300): Promise<Blob> => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#ff0000';
    context.fillRect(0, 0, width / 2, height);
    context.fillStyle = '#0000ff';
    context.fillRect(width / 2, 0, width / 2, height);
    return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob!), 'image/png'));
};

const blobToBitmapPixels = async (blob: Blob) => {
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d')!;
    context.drawImage(bitmap, 0, 0);
    return {
        width: bitmap.width,
        height: bitmap.height,
        pixel: (x: number, y: number) => Array.from(context.getImageData(x, y, 1, 1).data)
    };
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

@Component({
    standalone: true,
    imports: [ImageCropper],
    template: `
        <p-imagecropper [src]="src()" style="width: 400px; height: 300px">
            <ng-template #loading><span class="custom-loading">Please wait</span></ng-template>
            <ng-template #error let-source let-reload="reload"><span class="custom-error">Failed</span><button type="button" class="custom-retry" (click)="reload()">Retry</button></ng-template>
            <ng-template #empty><span class="custom-empty">Pick a photo</span></ng-template>
        </p-imagecropper>
    `
})
class TemplateHost {
    src = signal<string | Blob | null>(null);
}

describe('ImageCropper', () => {
    let fixture: ComponentFixture<ImageCropper>;
    let component: ImageCropper;
    let host: HTMLElement;
    let image: Blob;
    let completes: ImageCropperCropCompleteEvent[];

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

    const viewport = () => host.querySelector<HTMLElement>('.p-imagecropper-viewport')!;
    const cropArea = () => host.querySelector<HTMLElement>('.p-imagecropper-crop-area')!;
    const live = () => {
        fixture.detectChanges();
        return host.querySelector('[aria-live]')!.textContent!.trim();
    };
    const crop = () => component.crop()!;
    const center = () => {
        const rect = viewport().getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    };

    beforeAll(async () => {
        image = await makeImage();
    });

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ImageCropper, TemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(ImageCropper);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        host.style.width = '400px';
        host.style.height = '300px';
        fixture.componentRef.setInput('cropPadding', 0);
        completes = [];
        component.onCropComplete.subscribe((event) => completes.push(event));
        document.body.appendChild(host);
        await render();
    });

    afterEach(() => {
        fixture.destroy();
        host.remove();
    });

    describe('Rendering', () => {
        it('should render the empty message without an image', () => {
            expect(host.classList).toContain('p-imagecropper');
            expect(component.status()).toBe('empty');
            expect(host.querySelector('.p-imagecropper-empty')!.textContent).toContain('No image');
            expect(host.querySelector('.p-imagecropper-crop-area')).toBeNull();
            expect(host.querySelector('img')).toBeNull();
        });

        it('should show the loading message while the image loads', async () => {
            fixture.componentRef.setInput('src', image);
            fixture.detectChanges();
            expect(component.status()).toBe('loading');
            const loading = host.querySelector('.p-imagecropper-loading')!;
            expect(loading.getAttribute('role')).toBe('status');
            expect(loading.textContent).toContain('Loading the image');
            expect(loading.querySelector('svg[data-p-icon="spinner"]')).not.toBeNull();
            await waitFor(() => component.status() === 'loaded');
        });

        it('should load a Blob through an object URL', async () => {
            const loads: any[] = [];
            component.onImageLoad.subscribe((event) => loads.push(event));
            await load();
            const img = host.querySelector('img')!;
            expect(img.getAttribute('src')).toMatch(/^blob:/);
            expect(img.getAttribute('draggable')).toBe('false');
            expect(loads).toEqual([{ naturalWidth: 400, naturalHeight: 300 }]);
            expect(host.querySelector('.p-imagecropper-loading')).toBeNull();
            expect(host.getAttribute('data-p')).toContain('loaded');
        });

        it('should load an URL', async () => {
            const reader = new FileReader();
            const dataUrl = await new Promise<string>((resolve) => {
                reader.onload = () => resolve(reader.result as string);
                reader.readAsDataURL(image);
            });
            await load(dataUrl);
            expect(component.status()).toBe('loaded');
            expect(host.querySelector('img')!.getAttribute('src')).toBe(dataUrl);
        });

        it('should load a File', async () => {
            await load(new File([image], 'photo.png', { type: 'image/png' }));
            expect(component.status()).toBe('loaded');
        });

        it('should revoke the object URL when the source changes and when destroyed', async () => {
            const revoke = vi.spyOn(URL, 'revokeObjectURL');
            await load();
            const first = host.querySelector('img')!.getAttribute('src');
            await load(await makeImage(200, 200));
            expect(revoke).toHaveBeenCalledWith(first);
            const second = host.querySelector('img')!.getAttribute('src');
            fixture.destroy();
            expect(revoke).toHaveBeenCalledWith(second);
        });

        it('should show the error message and emit onImageError for a broken image', async () => {
            const errors: any[] = [];
            component.onImageError.subscribe((event) => errors.push(event));
            await load(new Blob(['not an image'], { type: 'image/png' }));
            expect(component.status()).toBe('error');
            const error = host.querySelector('.p-imagecropper-error')!;
            expect(error.getAttribute('role')).toBe('alert');
            expect(error.textContent).toContain('The image could not be loaded');
            expect(errors.length).toBe(1);
            expect(errors[0].originalEvent).toBeInstanceOf(Event);
            expect(host.querySelector('.p-imagecropper-crop-area')).toBeNull();
        });

        it('should go back to the empty state when the source is removed', async () => {
            await load();
            fixture.componentRef.setInput('src', null);
            await render();
            expect(component.status()).toBe('empty');
            expect(host.querySelector('img')).toBeNull();
        });

        it('should render the grid unless showGrid is false', async () => {
            await load();
            expect(host.querySelectorAll('.p-imagecropper-grid-line').length).toBe(4);
            expect(host.querySelector('.p-imagecropper-grid')!.getAttribute('aria-hidden')).toBe('true');
            fixture.componentRef.setInput('showGrid', false);
            await render();
            expect(host.querySelector('.p-imagecropper-grid')).toBeNull();
        });

        it('should render a round crop area', async () => {
            fixture.componentRef.setInput('cropShape', 'round');
            await load();
            expect(host.classList).toContain('p-imagecropper-round');
            expect(getComputedStyle(cropArea()).borderRadius).toBe('50%');
        });
    });

    describe('Crop', () => {
        it('should crop the whole image at zoom 1 with its own aspect ratio', async () => {
            await load();
            const box = cropArea().getBoundingClientRect();
            expect(Math.round(box.width)).toBe(400);
            expect(Math.round(box.height)).toBe(300);
            expect(crop()).toEqual({ x: 0, y: 0, width: 400, height: 300, percentages: { x: 0, y: 0, width: 100, height: 100 } });
        });

        it('should fit the crop area to the aspect ratio', async () => {
            fixture.componentRef.setInput('aspectRatio', 1);
            await load();
            expect(crop()).toMatchObject({ x: 50, y: 0, width: 300, height: 300 });
            expect(crop().percentages!.width).toBeCloseTo(75);
        });

        it('should keep the padding around the crop area', async () => {
            fixture.componentRef.setInput('cropPadding', 30);
            await load();
            const box = cropArea().getBoundingClientRect();
            expect(Math.round(box.height)).toBe(240);
            expect(Math.round(box.width)).toBe(320);
        });

        it('should crop a smaller area when zoomed in', async () => {
            await load();
            fixture.componentRef.setInput('zoom', 2);
            await render();
            expect(crop()).toMatchObject({ x: 100, y: 75, width: 200, height: 150 });
        });

        it('should clamp the zoom model to maxZoom and to the zoom that covers the crop area', async () => {
            await load();
            fixture.componentRef.setInput('zoom', 10);
            await render();
            expect(component.zoom()).toBe(3);
            fixture.componentRef.setInput('zoom', 0.2);
            await render();
            expect(component.zoom()).toBe(1);
        });

        it('should zoom out below 1 without restrictPosition', async () => {
            fixture.componentRef.setInput('restrictPosition', false);
            fixture.componentRef.setInput('minZoom', 0.5);
            await load();
            fixture.componentRef.setInput('zoom', 0.5);
            await render();
            expect(component.zoom()).toBe(0.5);
            expect(crop().width).toBe(800);
        });

        it('should limit the zoom with minCropSize and maxCropSize', async () => {
            fixture.componentRef.setInput('minCropSize', { width: 200 });
            fixture.componentRef.setInput('maxCropSize', { width: 300 });
            await load();
            expect(component.zoom()).toBeCloseTo(4 / 3);
            expect(crop().width).toBe(300);
            fixture.componentRef.setInput('zoom', 3);
            await render();
            expect(component.zoom()).toBeCloseTo(2);
            expect(crop().width).toBe(200);
        });

        it('should show a crop set from outside', async () => {
            await load();
            fixture.componentRef.setInput('crop', { x: 0, y: 0, width: 200, height: 150 });
            await render();
            expect(component.zoom()).toBeCloseTo(2);
            expect(crop()).toMatchObject({ x: 0, y: 0, width: 200, height: 150 });
        });

        it('should apply a crop given before the image loads', async () => {
            fixture.componentRef.setInput('crop', { x: 200, y: 150, width: 200, height: 150 });
            await load();
            expect(crop()).toMatchObject({ x: 200, y: 150, width: 200, height: 150 });
        });

        it('should keep the image over the crop area', async () => {
            await load();
            fixture.componentRef.setInput('crop', { x: -500, y: 900, width: 200, height: 150 });
            await render();
            expect(crop()).toMatchObject({ x: 0, y: 150, width: 200, height: 150 });
        });

        it('should swap the sides of the image when rotated a quarter turn', async () => {
            await load();
            fixture.componentRef.setInput('rotation', 90);
            await render();
            // the rotated image is 300 by 400 pixels, and the crop area keeps its 4:3 ratio
            expect(crop()).toMatchObject({ x: 0, y: 88, width: 300, height: 225 });
        });

        it('should zoom in to keep the crop area covered at any rotation', async () => {
            fixture.componentRef.setInput('aspectRatio', 1);
            await load();
            fixture.componentRef.setInput('rotation', 45);
            await render();
            expect(component.zoom()).toBeGreaterThan(1.4);
        });

        it('should keep the crop in pixels of the image when the component is resized', async () => {
            await load();
            fixture.componentRef.setInput('zoom', 2);
            await render();
            host.style.width = '200px';
            host.style.height = '150px';
            await flush(50);
            await render();
            expect(component.container()).toEqual({ width: 200, height: 150 });
            expect(crop()).toMatchObject({ x: 100, y: 75, width: 200, height: 150 });
        });

        it('should emit onCropComplete once the image is loaded', async () => {
            await load();
            await flush(150);
            expect(completes.length).toBe(1);
            expect(completes[0]).toEqual({
                crop: { x: 0, y: 0, width: 400, height: 300 },
                percentages: { x: 0, y: 0, width: 100, height: 100 },
                zoom: 1,
                rotation: 0,
                flipHorizontal: false,
                flipVertical: false
            });
        });

        it('should emit onCropComplete once after changes from outside', async () => {
            await load();
            await flush(150);
            fixture.componentRef.setInput('zoom', 1.5);
            await render();
            fixture.componentRef.setInput('zoom', 2);
            await render();
            await flush(150);
            expect(completes.length).toBe(2);
            expect(completes[1].zoom).toBe(2);
        });

        it('should emit onCropComplete when flipped', async () => {
            await load();
            await flush(150);
            fixture.componentRef.setInput('flipHorizontal', true);
            await render();
            await flush(150);
            expect(completes.length).toBe(2);
            expect(completes[1].flipHorizontal).toBe(true);
            expect(host.querySelector('img')!.style.transform).toContain('scale(-1, 1)');
        });

        it('should reset the zoom, rotation, flips and position', async () => {
            await load();
            fixture.componentRef.setInput('zoom', 2);
            await render();
            component.rotate(90);
            component.flipVertical.set(true);
            await render();
            component.reset();
            await render();
            expect(component.zoom()).toBe(1);
            expect(component.rotation()).toBe(0);
            expect(component.flipVertical()).toBe(false);
            expect(crop()).toMatchObject({ x: 0, y: 0, width: 400, height: 300 });
        });

        it('should keep the rotation between -180 and 180', async () => {
            await load();
            component.rotate(90);
            component.rotate(90);
            component.rotate(90);
            expect(component.rotation()).toBe(-90);
            component.rotate(-90);
            expect(component.rotation()).toBe(180);
        });
    });

    describe('Free aspect ratio', () => {
        beforeEach(() => {
            fixture.componentRef.setInput('aspectRatio', 'free');
        });

        it('should render the resize handles and start at 80% of the image', async () => {
            await load();
            expect(host.querySelectorAll('.p-imagecropper-handle').length).toBe(8);
            expect(host.querySelector('.p-imagecropper-handle')!.getAttribute('aria-hidden')).toBe('true');
            expect(crop()).toMatchObject({ width: 320, height: 240 });
            expect(host.querySelector('#' + component.uid + '_instructions')!.textContent).toContain('Alt with an arrow key resizes');
        });

        it('should resize with Alt and the arrow keys', async () => {
            await load();
            key(cropArea(), 'ArrowLeft', { altKey: true });
            await render();
            expect(crop().width).toBe(304);
            key(cropArea(), 'ArrowDown', { altKey: true });
            await render();
            expect(crop().height).toBe(224);
            expect(live()).toBe('Crop area 304 by 224 pixels');
        });

        it('should resize with a handle', async () => {
            await load();
            const handle = host.querySelector('[data-p-handle="e"]')!;
            const start = handle.getBoundingClientRect();
            pointer(handle, 'pointerdown', start.left + 5, start.top + 5);
            pointer(viewport(), 'pointermove', start.left - 15, start.top + 5);
            pointer(viewport(), 'pointerup', start.left - 15, start.top + 5);
            await render();
            expect(crop().width).toBe(280);
            expect(crop().height).toBe(240);
        });

        it('should not grow beyond the image', async () => {
            await load();
            key(cropArea(), 'ArrowRight', { altKey: true, shiftKey: true });
            key(cropArea(), 'ArrowRight', { altKey: true, shiftKey: true });
            await render();
            expect(crop().width).toBe(400);
        });

        it('should take the aspect ratio of a crop set from outside', async () => {
            await load();
            fixture.componentRef.setInput('crop', { x: 0, y: 0, width: 100, height: 100 });
            await render();
            expect(crop()).toMatchObject({ x: 0, y: 0, width: 100, height: 100 });
        });

        it('should ignore Alt and the arrow keys with a fixed aspect ratio', async () => {
            fixture.componentRef.setInput('aspectRatio', 1);
            await load();
            const event = key(cropArea(), 'ArrowLeft', { altKey: true });
            expect(event.defaultPrevented).toBe(false);
            expect(host.querySelectorAll('.p-imagecropper-handle').length).toBe(0);
        });
    });

    describe('Pointer', () => {
        it('should drag the image', async () => {
            await load();
            fixture.componentRef.setInput('zoom', 2);
            await render();
            await flush(150);
            completes = [];
            const { x, y } = center();
            pointer(viewport(), 'pointerdown', x, y);
            fixture.detectChanges();
            expect(host.classList).toContain('p-imagecropper-dragging');
            pointer(viewport(), 'pointermove', x - 50, y - 20);
            await render();
            // the image moves left and up, so the crop moves right and down on the image
            expect(crop()).toMatchObject({ x: 125, y: 85 });
            expect(completes.length).toBe(0);
            pointer(viewport(), 'pointerup', x - 50, y - 20);
            await render();
            expect(host.classList).not.toContain('p-imagecropper-dragging');
            expect(completes.length).toBe(1);
            expect(completes[0].crop).toMatchObject({ x: 125, y: 85 });
            await flush(150);
            expect(completes.length).toBe(1);
        });

        it('should focus the crop area when the image is grabbed', async () => {
            await load();
            const { x, y } = center();
            pointer(viewport(), 'pointerdown', x, y);
            pointer(viewport(), 'pointerup', x, y);
            expect(document.activeElement).toBe(cropArea());
        });

        it('should ignore the right mouse button', async () => {
            await load();
            const { x, y } = center();
            pointer(viewport(), 'pointerdown', x, y, 1, { button: 2 });
            expect(host.classList).not.toContain('p-imagecropper-dragging');
        });

        it('should zoom with a pinch', async () => {
            await load();
            const { x, y } = center();
            pointer(viewport(), 'pointerdown', x - 20, y, 1, { pointerType: 'touch' });
            pointer(viewport(), 'pointerdown', x + 20, y, 2, { pointerType: 'touch' });
            pointer(viewport(), 'pointermove', x + 40, y, 2, { pointerType: 'touch' });
            pointer(viewport(), 'pointermove', x - 40, y, 1, { pointerType: 'touch' });
            await render();
            expect(component.zoom()).toBeCloseTo(2);
            pointer(viewport(), 'pointerup', x - 40, y, 1, { pointerType: 'touch' });
            pointer(viewport(), 'pointerup', x + 40, y, 2, { pointerType: 'touch' });
            await render();
            expect(completes.at(-1)!.zoom).toBeCloseTo(2);
        });

        it('should zoom with the wheel around the pointer', async () => {
            await load();
            await flush(150);
            completes = [];
            const { x, y } = center();
            const event = new WheelEvent('wheel', { deltaY: -200, clientX: x - 100, clientY: y, bubbles: true, cancelable: true });
            viewport().dispatchEvent(event);
            await render();
            expect(event.defaultPrevented).toBe(true);
            expect(component.zoom()).toBeCloseTo(Math.exp(0.4));
            // the point under the pointer stays in place: the crop moves towards the left
            expect(crop().x).toBeLessThan(200 - crop().width / 2);
            expect(completes.length).toBe(0);
            await flush(300);
            expect(completes.length).toBe(1);
        });

        it('should not zoom with the wheel when zoomWithScroll is false', async () => {
            fixture.componentRef.setInput('zoomWithScroll', false);
            await load();
            const event = new WheelEvent('wheel', { deltaY: -200, bubbles: true, cancelable: true });
            viewport().dispatchEvent(event);
            expect(event.defaultPrevented).toBe(false);
            expect(component.zoom()).toBe(1);
        });

        it('should not move when disabled', async () => {
            fixture.componentRef.setInput('disabled', true);
            await load();
            fixture.componentRef.setInput('zoom', 2);
            await render();
            const { x, y } = center();
            pointer(viewport(), 'pointerdown', x, y);
            pointer(viewport(), 'pointermove', x - 50, y);
            pointer(viewport(), 'pointerup', x - 50, y);
            await render();
            expect(crop().x).toBe(100);
            expect(cropArea().getAttribute('tabindex')).toBe('-1');
            expect(cropArea().getAttribute('aria-disabled')).toBe('true');
        });
    });

    describe('Keyboard', () => {
        beforeEach(async () => {
            await load();
            fixture.componentRef.setInput('zoom', 2);
            await render();
        });

        it('should move the crop area with the arrow keys', async () => {
            const event = key(cropArea(), 'ArrowRight');
            await render();
            expect(event.defaultPrevented).toBe(true);
            expect(crop().x).toBe(104);
            key(cropArea(), 'ArrowUp', { shiftKey: true });
            await render();
            expect(crop().y).toBe(35);
            expect(live()).toBe('Crop area at 26% from the left and 12% from the top');
            expect(completes.at(-1)!.crop).toMatchObject({ x: 104, y: 35 });
        });

        it('should zoom with plus, minus, Page Up, Page Down, Home and End', async () => {
            key(cropArea(), '+');
            expect(component.zoom()).toBeCloseTo(2.1);
            expect(live()).toBe('Zoom 210%');
            key(cropArea(), 'PageDown');
            key(cropArea(), '-');
            expect(component.zoom()).toBeCloseTo(1.9);
            key(cropArea(), 'PageUp');
            expect(component.zoom()).toBeCloseTo(2);
            key(cropArea(), 'End');
            expect(component.zoom()).toBe(3);
            key(cropArea(), 'Home');
            expect(component.zoom()).toBe(1);
            expect(live()).toBe('Zoom 100%');
        });

        it('should rotate with the square brackets', async () => {
            key(cropArea(), ']');
            expect(component.rotation()).toBe(90);
            expect(live()).toBe('Rotation 90 degrees');
            key(cropArea(), '[');
            key(cropArea(), '[');
            expect(component.rotation()).toBe(-90);
            key(cropArea(), '}');
            expect(component.rotation()).toBe(-89);
            fixture.componentRef.setInput('rotationStep', 45);
            key(cropArea(), '{');
            key(cropArea(), '[');
            expect(component.rotation()).toBe(-135);
        });

        it('should animate keyboard changes', async () => {
            key(cropArea(), '+');
            await render();
            expect(host.querySelector('img')!.classList).toContain('p-imagecropper-image-animated');
            const { x, y } = center();
            pointer(viewport(), 'pointerdown', x, y);
            await render();
            expect(host.querySelector('img')!.classList).not.toContain('p-imagecropper-image-animated');
            pointer(viewport(), 'pointerup', x, y);
        });

        it('should ignore other keys and modifier shortcuts', () => {
            expect(key(cropArea(), 'a').defaultPrevented).toBe(false);
            expect(key(cropArea(), '+', { ctrlKey: true }).defaultPrevented).toBe(false);
            expect(component.zoom()).toBe(2);
        });

        it('should ignore the keyboard when disabled', async () => {
            fixture.componentRef.setInput('disabled', true);
            await render();
            key(cropArea(), 'ArrowRight');
            expect(crop().x).toBe(100);
        });
    });

    describe('Cropped image', () => {
        it('should give the cropped area at the resolution of the image', async () => {
            await load();
            const blob = await component.getCroppedImage();
            expect(blob.type).toBe('image/png');
            const result = await blobToBitmapPixels(blob);
            expect(result.width).toBe(400);
            expect(result.height).toBe(300);
        });

        it('should crop the pixels of the crop area', async () => {
            await load();
            fixture.componentRef.setInput('zoom', 2);
            await render();
            const result = await blobToBitmapPixels(await component.getCroppedImage());
            expect(result.width).toBe(200);
            expect(result.pixel(10, 75).slice(0, 3)).toEqual([255, 0, 0]);
            expect(result.pixel(190, 75).slice(0, 3)).toEqual([0, 0, 255]);
        });

        it('should flip the cropped image', async () => {
            fixture.componentRef.setInput('flipHorizontal', true);
            await load();
            const result = await blobToBitmapPixels(await component.getCroppedImage());
            expect(result.pixel(10, 150).slice(0, 3)).toEqual([0, 0, 255]);
            expect(result.pixel(390, 150).slice(0, 3)).toEqual([255, 0, 0]);
        });

        it('should rotate the cropped image', async () => {
            await load();
            fixture.componentRef.setInput('rotation', 90);
            await render();
            const result = await blobToBitmapPixels(await component.getCroppedImage());
            expect(result.width).toBe(300);
            expect(result.height).toBe(225);
            // a quarter turn clockwise puts the red left half at the top
            expect(result.pixel(150, 5).slice(0, 3)).toEqual([255, 0, 0]);
            expect(result.pixel(150, 220).slice(0, 3)).toEqual([0, 0, 255]);
        });

        it('should resize the cropped image', async () => {
            await load();
            let result = await blobToBitmapPixels(await component.getCroppedImage({ width: 100 }));
            expect([result.width, result.height]).toEqual([100, 75]);
            result = await blobToBitmapPixels(await component.getCroppedImage({ height: 30 }));
            expect([result.width, result.height]).toEqual([40, 30]);
            result = await blobToBitmapPixels(await component.getCroppedImage({ width: 50, height: 50 }));
            expect([result.width, result.height]).toEqual([50, 50]);
            result = await blobToBitmapPixels(await component.getCroppedImage({ maxWidth: 200 }));
            expect([result.width, result.height]).toEqual([200, 150]);
            result = await blobToBitmapPixels(await component.getCroppedImage({ maxHeight: 60 }));
            expect([result.width, result.height]).toEqual([80, 60]);
        });

        it('should encode the requested type', async () => {
            await load();
            const blob = await component.getCroppedImage({ type: 'image/jpeg', quality: 0.8 });
            expect(blob.type).toBe('image/jpeg');
        });

        it('should cut a round crop to an ellipse with transparent corners', async () => {
            fixture.componentRef.setInput('cropShape', 'round');
            await load();
            const result = await blobToBitmapPixels(await component.getCroppedImage());
            expect(result.pixel(1, 1)[3]).toBe(0);
            expect(result.pixel(100, 150)[3]).toBe(255);
            const square = await blobToBitmapPixels(await component.getCroppedImage({ round: false }));
            expect(square.pixel(1, 1)[3]).toBe(255);
        });

        it('should paint the background', async () => {
            fixture.componentRef.setInput('cropShape', 'round');
            await load();
            const result = await blobToBitmapPixels(await component.getCroppedImage({ background: '#00ff00' }));
            expect(result.pixel(1, 1)).toEqual([0, 0, 0, 0]);
            const flat = await blobToBitmapPixels(await component.getCroppedImage({ round: false, background: '#00ff00', width: 40 }));
            expect(flat.pixel(20, 15).slice(0, 3)).not.toEqual([0, 255, 0]);
        });

        it('should give a data URL', async () => {
            await load();
            const url = await component.getCroppedDataUrl({ type: 'image/png' });
            expect(url.startsWith('data:image/png;base64,')).toBe(true);
        });

        it('should reject without an image', async () => {
            await expect(component.getCroppedImage()).rejects.toThrow('there is no loaded image');
            await expect(component.getCroppedDataUrl()).rejects.toThrow('there is no loaded image');
        });
    });

    describe('Accessibility', () => {
        it('should make the crop area a focusable, labelled application', async () => {
            await load();
            const area = cropArea();
            expect(area.getAttribute('role')).toBe('application');
            expect(area.getAttribute('tabindex')).toBe('0');
            expect(area.getAttribute('aria-label')).toBe('Crop area');
            expect(area.getAttribute('aria-roledescription')).toBe('image cropper');
            const instructions = host.querySelector('#' + area.getAttribute('aria-describedby'))!;
            expect(instructions.textContent).toContain('arrow keys move the crop area');
            expect(instructions.textContent).not.toContain('Alt');
            expect(host.querySelector('[aria-live="polite"]')).not.toBeNull();
        });

        it('should use ariaLabel, ariaLabelledBy and alt', async () => {
            fixture.componentRef.setInput('ariaLabel', 'Profile picture');
            fixture.componentRef.setInput('alt', 'A photo');
            await load();
            expect(cropArea().getAttribute('aria-label')).toBe('Profile picture');
            expect(host.querySelector('img')!.getAttribute('alt')).toBe('A photo');
            fixture.componentRef.setInput('ariaLabelledBy', 'title');
            await render();
            expect(cropArea().getAttribute('aria-labelledby')).toBe('title');
            expect(cropArea().hasAttribute('aria-label')).toBe(false);
        });

        it('should replace the texts with labels', async () => {
            fixture.componentRef.setInput('labels', { cropArea: 'Zone de recadrage', zoom: 'Zoom à {0} %', empty: 'Aucune image' });
            await render();
            expect(host.querySelector('.p-imagecropper-empty')!.textContent).toContain('Aucune image');
            await load();
            expect(cropArea().getAttribute('aria-label')).toBe('Zone de recadrage');
            key(cropArea(), '+');
            await render();
            expect(live()).toBe('Zoom à 110 %');
        });

        it('should announce the same message twice', async () => {
            await load();
            fixture.componentRef.setInput('zoom', 2);
            await render();
            key(cropArea(), 'End');
            fixture.detectChanges();
            const first = host.querySelector('[aria-live]')!.textContent;
            key(cropArea(), 'End');
            fixture.detectChanges();
            expect(host.querySelector('[aria-live]')!.textContent).not.toBe(first);
            expect(live()).toBe('Zoom 300%');
        });
    });

    describe('Translation', () => {
        it('should read the imageCropper section of the translation and follow setTranslation', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ imageCropper: { empty: 'Aucune image', roleDescription: 'recadreur' } });
            await render();
            expect(host.querySelector('.p-imagecropper-empty')!.textContent).toContain('Aucune image');

            config.setTranslation({ imageCropper: { empty: 'Kein Bild' } });
            await render();
            expect(host.querySelector('.p-imagecropper-empty')!.textContent).toContain('Kein Bild');
            await load();
            expect(cropArea().getAttribute('aria-roledescription')).toBe('recadreur');
        });

        it('should prefer the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ imageCropper: { cropArea: 'Zone', empty: 'Aucune image' } });
            fixture.componentRef.setInput('labels', { cropArea: 'Bereich' });
            await render();
            expect(host.querySelector('.p-imagecropper-empty')!.textContent).toContain('Aucune image');
            await load();
            expect(cropArea().getAttribute('aria-label')).toBe('Bereich');
        });

        it('should announce the rotation and the size with the English plural rules', async () => {
            fixture.componentRef.setInput('aspectRatio', 'free');
            await load();
            key(cropArea(), '}');
            expect(live()).toBe('Rotation 1 degree');
            key(cropArea(), '}');
            expect(live()).toBe('Rotation 2 degrees');
            key(cropArea(), '{');
            key(cropArea(), '{');
            await render();
            key(cropArea(), 'ArrowLeft', { altKey: true });
            await render();
            expect(live()).toMatch(/^Crop area \d+ by \d+ pixels$/);
        });

        it('should choose the plural form of the locale and keep the positional placeholders working', async () => {
            TestBed.inject(Exhaustive).locale.set('pl');
            fixture.componentRef.setInput('aspectRatio', 'free');
            fixture.componentRef.setInput('labels', { rotation: 'Obrót {count, plural, one {# stopień} few {# stopnie} many {# stopni} other {# stopnia}}', size: '{0} × {1} px' });
            await load();
            key(cropArea(), '}');
            expect(live()).toBe('Obrót 1 stopień');
            key(cropArea(), '}');
            expect(live()).toBe('Obrót 2 stopnie');
            key(cropArea(), '}');
            key(cropArea(), '}');
            key(cropArea(), '}');
            expect(live()).toBe('Obrót 5 stopni');
            key(cropArea(), 'ArrowLeft', { altKey: true });
            await render();
            expect(live()).toMatch(/^\d+ × \d+ px$/);
        });

        it('should let every text be overridden', async () => {
            const labels = Object.fromEntries(Object.keys(IMAGECROPPER_DEFAULT_LABELS).map((name) => [name, `x-${name}`]));
            fixture.componentRef.setInput('labels', labels);
            await render();
            expect(host.querySelector('.p-imagecropper-empty')!.textContent!.trim()).toBe('x-empty');
            for (const name of Object.keys(IMAGECROPPER_DEFAULT_LABELS)) {
                expect(component.labelOf(name as keyof typeof IMAGECROPPER_DEFAULT_LABELS)).toBe(`x-${name}`);
            }
            fixture.componentRef.setInput('aspectRatio', 'free');
            await load();
            expect(cropArea().getAttribute('aria-label')).toBe('x-cropArea');
            expect(cropArea().getAttribute('aria-roledescription')).toBe('x-roleDescription');
            expect(host.querySelector('#' + component.uid + '_instructions')!.textContent).toBe('x-instructions x-resizeInstructions');
        });
    });

    describe('Templates', () => {
        it('should render the empty, loading and error templates', async () => {
            const templateFixture = TestBed.createComponent(TemplateHost);
            const element: HTMLElement = templateFixture.nativeElement;
            document.body.appendChild(element);
            templateFixture.detectChanges();
            await templateFixture.whenStable();
            expect(element.querySelector('.custom-empty')!.textContent).toBe('Pick a photo');
            expect(element.querySelector('.p-imagecropper-empty')!.textContent).not.toContain('No image');

            templateFixture.componentInstance.src.set(image);
            templateFixture.detectChanges();
            expect(element.querySelector('.custom-loading')).not.toBeNull();

            templateFixture.componentInstance.src.set(new Blob(['broken'], { type: 'image/png' }));
            templateFixture.detectChanges();
            const cropper = templateFixture.debugElement.children[0].componentInstance as ImageCropper;
            const start = Date.now();
            while (cropper.status() !== 'error' && Date.now() - start < 3000) {
                await flush(10);
                templateFixture.detectChanges();
            }
            templateFixture.detectChanges();
            expect(element.querySelector('.custom-error')!.textContent).toBe('Failed');
            (element.querySelector('.custom-retry') as HTMLButtonElement).click();
            templateFixture.detectChanges();
            expect(cropper.status()).toBe('loading');
            templateFixture.destroy();
            element.remove();
        });
    });

    describe('Pass Through and unstyled', () => {
        it('should pass attributes through pt', async () => {
            fixture.componentRef.setInput('aspectRatio', 'free');
            fixture.componentRef.setInput('pt', {
                root: { 'data-test': 'root' },
                viewport: { class: 'pt-viewport' },
                image: { 'data-test': 'image' },
                cropArea: { class: 'pt-crop' },
                grid: { class: 'pt-grid' },
                gridLine: { class: 'pt-line' },
                handle: { class: 'pt-handle' }
            });
            await load();
            expect(host.getAttribute('data-test')).toBe('root');
            expect(viewport().classList).toContain('pt-viewport');
            expect(host.querySelector('img')!.getAttribute('data-test')).toBe('image');
            expect(cropArea().classList).toContain('pt-crop');
            expect(host.querySelector('.p-imagecropper-grid')!.classList).toContain('pt-grid');
            expect(host.querySelectorAll('.pt-line').length).toBe(4);
            expect(host.querySelectorAll('.pt-handle').length).toBe(8);
        });

        it('should pass attributes to the messages through pt', async () => {
            fixture.componentRef.setInput('pt', { empty: { class: 'pt-empty' }, loading: { class: 'pt-loading' } });
            await render();
            expect(host.querySelector('.p-imagecropper-empty')!.classList).toContain('pt-empty');
            fixture.componentRef.setInput('src', image);
            fixture.detectChanges();
            expect(host.querySelector('.p-imagecropper-loading')!.classList).toContain('pt-loading');
            await waitFor(() => component.status() === 'loaded');
        });

        it('should render without classes when unstyled', async () => {
            fixture.componentRef.setInput('unstyled', true);
            await render();
            expect(host.classList).not.toContain('p-imagecropper');
            expect(host.querySelector('.p-imagecropper-viewport')).toBeNull();
            expect(host.querySelector('[aria-live]')).not.toBeNull();
        });
    });

    describe('Two-way binding', () => {
        @Component({
            standalone: true,
            imports: [ImageCropper],
            template: `<p-imagecropper [src]="src" [(crop)]="crop" [(zoom)]="zoom" [(rotation)]="rotation" [cropPadding]="0" style="display: block; width: 400px; height: 300px" />`
        })
        class BindingHost {
            src: Blob | null = null;
            crop: ImageCropperCrop | null = null;
            zoom = 1.5;
            rotation = 0;
        }

        it('should update the bound crop, zoom and rotation', async () => {
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({ imports: [BindingHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
            const bindingFixture = TestBed.createComponent(BindingHost);
            const element: HTMLElement = bindingFixture.nativeElement;
            document.body.appendChild(element);
            bindingFixture.componentInstance.src = image;
            bindingFixture.detectChanges();
            const cropper = bindingFixture.debugElement.children[0].componentInstance as ImageCropper;
            const start = Date.now();
            while (cropper.status() !== 'loaded' && Date.now() - start < 3000) {
                await flush(10);
                bindingFixture.detectChanges();
            }
            await bindingFixture.whenStable();
            bindingFixture.detectChanges();
            expect(bindingFixture.componentInstance.crop).toMatchObject({ width: 267, height: 200 });
            key(element.querySelector('.p-imagecropper-crop-area')!, ']');
            bindingFixture.detectChanges();
            await bindingFixture.whenStable();
            expect(bindingFixture.componentInstance.rotation).toBe(90);
            key(element.querySelector('.p-imagecropper-crop-area')!, 'End');
            bindingFixture.detectChanges();
            expect(bindingFixture.componentInstance.zoom).toBe(3);
            bindingFixture.destroy();
            element.remove();
        });
    });
});
