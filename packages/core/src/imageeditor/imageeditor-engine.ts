import type { ImageEditorAdjustments, ImageEditorAnnotation, ImageEditorOperation, ImageEditorPoint, ImageEditorRect, ImageEditorState } from '@exhaustive-ui/core/types/imageeditor';

/**
 * The pure part of ImageEditor: geometry of the operations, color matrices, and the drawing of the pipeline on canvases.
 * Nothing here touches the DOM except through the canvas factory given by the component.
 */

export type Size = { width: number; height: number };

export type CanvasFactory = (width: number, height: number) => HTMLCanvasElement;

export type Drawable = HTMLCanvasElement | ImageBitmap | HTMLImageElement;

const DEG = Math.PI / 180;

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const format = (text: string, ...values: (string | number)[]) => values.reduce<string>((acc, value, index) => acc.split(`{${index}}`).join(String(value)), text);

/**
 * Angle in degrees, between -180 (excluded) and 180.
 */
export const normalizeAngle = (degrees: number) => {
    let angle = degrees % 360;
    if (angle > 180) angle -= 360;
    if (angle <= -180) angle += 360;
    return Math.abs(angle) < 1e-9 ? 0 : angle;
};

export const NEUTRAL_ADJUSTMENTS: ImageEditorAdjustments = Object.freeze({
    brightness: 0,
    contrast: 0,
    saturation: 0,
    exposure: 0,
    temperature: 0,
    hue: 0,
    grayscale: 0,
    sepia: 0,
    blur: 0,
    sharpen: 0
});

export const ADJUSTMENT_RANGES: Record<keyof ImageEditorAdjustments, [number, number]> = {
    brightness: [-100, 100],
    contrast: [-100, 100],
    saturation: [-100, 100],
    exposure: [-100, 100],
    temperature: [-100, 100],
    hue: [-180, 180],
    grayscale: [0, 100],
    sepia: [0, 100],
    blur: [0, 100],
    sharpen: [0, 100]
};

export const emptyState = (): ImageEditorState => ({ operations: [], adjustments: { ...NEUTRAL_ADJUSTMENTS }, filter: null, annotations: [] });

/**
 * Fills the missing parts of a state given from outside.
 */
export const normalizeState = (state: Partial<ImageEditorState> | null | undefined): ImageEditorState => ({
    operations: Array.isArray(state?.operations) ? state!.operations : [],
    adjustments: { ...NEUTRAL_ADJUSTMENTS, ...(state?.adjustments ?? {}) },
    filter: state?.filter ?? null,
    annotations: Array.isArray(state?.annotations) ? state!.annotations : []
});

/******************** Geometry ********************/

const isQuarter = (angle: number) => Math.abs(angle / 90 - Math.round(angle / 90)) < 1e-9;

/**
 * Size of the bounding box of an image rotated by an angle.
 */
export const rotatedSize = (size: Size, angle: number): Size => {
    if (isQuarter(angle)) {
        return Math.abs(Math.round(angle / 90)) % 2 === 1 ? { width: size.height, height: size.width } : { width: size.width, height: size.height };
    }
    const cos = Math.abs(Math.cos(angle * DEG));
    const sin = Math.abs(Math.sin(angle * DEG));
    return { width: Math.max(1, Math.round(size.width * cos + size.height * sin)), height: Math.max(1, Math.round(size.width * sin + size.height * cos)) };
};

/**
 * Size of the image after an operation.
 */
export const operationSize = (size: Size, op: ImageEditorOperation): Size => {
    switch (op.type) {
        case 'crop':
            return { width: Math.max(1, Math.round(op.width)), height: Math.max(1, Math.round(op.height)) };
        case 'rotate':
            return rotatedSize(size, op.angle);
        case 'resize':
            return { width: Math.max(1, Math.round(op.width)), height: Math.max(1, Math.round(op.height)) };
        default:
            return { width: size.width, height: size.height };
    }
};

/**
 * Size of the image after all the operations.
 */
export const pipelineSize = (size: Size, operations: ImageEditorOperation[]): Size => operations.reduce((acc, op) => operationSize(acc, op), size);

/**
 * Where a point of the image lands after an operation.
 */
export const transformPoint = (point: ImageEditorPoint, op: ImageEditorOperation, before: Size): ImageEditorPoint => {
    switch (op.type) {
        case 'crop':
            return { x: point.x - Math.round(op.x), y: point.y - Math.round(op.y) };
        case 'flip':
            return op.direction === 'horizontal' ? { x: before.width - point.x, y: point.y } : { x: point.x, y: before.height - point.y };
        case 'resize':
            return { x: (point.x * op.width) / before.width, y: (point.y * op.height) / before.height };
        case 'rotate':
            return rotatePoint(point, op.angle, before, rotatedSize(before, op.angle));
    }
};

/**
 * Rotates a point around the center of an image of size `from`, into an image of size `to` with the same center.
 */
export const rotatePoint = (point: ImageEditorPoint, angle: number, from: Size, to: Size): ImageEditorPoint => {
    const radians = angle * DEG;
    const cos = isQuarter(angle) ? Math.round(Math.cos(radians)) : Math.cos(radians);
    const sin = isQuarter(angle) ? Math.round(Math.sin(radians)) : Math.sin(radians);
    const dx = point.x - from.width / 2;
    const dy = point.y - from.height / 2;
    return { x: to.width / 2 + dx * cos - dy * sin, y: to.height / 2 + dx * sin + dy * cos };
};

export const isBoxAnnotation = (annotation: ImageEditorAnnotation) => annotation.type === 'rect' || annotation.type === 'ellipse' || annotation.type === 'text' || annotation.type === 'redact';

/**
 * Moves, rotates and scales an annotation with the image under an operation.
 */
export const transformAnnotation = (annotation: ImageEditorAnnotation, op: ImageEditorOperation, before: Size): ImageEditorAnnotation => {
    const next: ImageEditorAnnotation = { ...annotation };
    const scale = op.type === 'resize' ? Math.sqrt((op.width / before.width) * (op.height / before.height)) : 1;
    if (op.type === 'resize') {
        next.strokeWidth = annotation.strokeWidth * scale;
    }
    if (annotation.points) {
        next.points = annotation.points.map((point) => transformPoint(point, op, before));
    }
    if (isBoxAnnotation(annotation)) {
        let width = annotation.width ?? 0;
        let height = annotation.height ?? 0;
        const center = transformPoint({ x: (annotation.x ?? 0) + width / 2, y: (annotation.y ?? 0) + height / 2 }, op, before);
        let rotation = annotation.rotation ?? 0;
        if (op.type === 'resize') {
            width *= op.width / before.width;
            height *= op.height / before.height;
            if (annotation.fontSize) next.fontSize = annotation.fontSize * (op.height / before.height);
        } else if (op.type === 'rotate') {
            rotation = normalizeAngle(rotation + op.angle);
        } else if (op.type === 'flip') {
            rotation = normalizeAngle(-rotation);
        }
        next.x = center.x - width / 2;
        next.y = center.y - height / 2;
        next.width = width;
        next.height = height;
        next.rotation = rotation;
    }
    return next;
};

/**
 * Rotates an annotation with its image, from an image of size `from` to one of size `to` with the same center.
 */
export const rotateAnnotation = (annotation: ImageEditorAnnotation, angle: number, from: Size, to: Size): ImageEditorAnnotation => {
    const next: ImageEditorAnnotation = { ...annotation };
    if (annotation.points) next.points = annotation.points.map((point) => rotatePoint(point, angle, from, to));
    if (isBoxAnnotation(annotation)) {
        const width = annotation.width ?? 0;
        const height = annotation.height ?? 0;
        const center = rotatePoint({ x: (annotation.x ?? 0) + width / 2, y: (annotation.y ?? 0) + height / 2 }, angle, from, to);
        next.x = center.x - width / 2;
        next.y = center.y - height / 2;
        next.rotation = normalizeAngle((annotation.rotation ?? 0) + angle);
    }
    return next;
};

/**
 * The corners of a box annotation, rotated.
 */
export const boxCorners = (annotation: ImageEditorAnnotation): ImageEditorPoint[] => {
    const width = annotation.width ?? 0;
    const height = annotation.height ?? 0;
    const cx = (annotation.x ?? 0) + width / 2;
    const cy = (annotation.y ?? 0) + height / 2;
    const radians = (annotation.rotation ?? 0) * DEG;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    return [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
    ].map(([sx, sy]) => {
        const dx = (sx * width) / 2;
        const dy = (sy * height) / 2;
        return { x: cx + dx * cos - dy * sin, y: cy + dx * sin + dy * cos };
    });
};

/**
 * Axis aligned bounds of an annotation.
 */
export const annotationBounds = (annotation: ImageEditorAnnotation): ImageEditorRect => {
    const points = isBoxAnnotation(annotation) ? boxCorners(annotation) : (annotation.points ?? []);
    if (!points.length) return { x: 0, y: 0, width: 0, height: 0 };
    const xs = points.map((point) => point.x);
    const ys = points.map((point) => point.y);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
};

/**
 * Converts a point of the image to the frame of a box annotation: origin at its center, unrotated.
 */
export const toLocal = (annotation: ImageEditorAnnotation, point: ImageEditorPoint): ImageEditorPoint => {
    const width = annotation.width ?? 0;
    const height = annotation.height ?? 0;
    const dx = point.x - ((annotation.x ?? 0) + width / 2);
    const dy = point.y - ((annotation.y ?? 0) + height / 2);
    const radians = -(annotation.rotation ?? 0) * DEG;
    return { x: dx * Math.cos(radians) - dy * Math.sin(radians), y: dx * Math.sin(radians) + dy * Math.cos(radians) };
};

const distanceToSegment = (point: ImageEditorPoint, a: ImageEditorPoint, b: ImageEditorPoint) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = dx * dx + dy * dy;
    const t = length ? clamp(((point.x - a.x) * dx + (point.y - a.y) * dy) / length, 0, 1) : 0;
    return Math.hypot(point.x - (a.x + t * dx), point.y - (a.y + t * dy));
};

/**
 * Whether a point of the image touches an annotation, within a tolerance in pixels of the image.
 */
export const hitTest = (annotation: ImageEditorAnnotation, point: ImageEditorPoint, tolerance: number): boolean => {
    const reach = tolerance + annotation.strokeWidth / 2;
    if (isBoxAnnotation(annotation)) {
        const local = toLocal(annotation, point);
        const halfWidth = (annotation.width ?? 0) / 2;
        const halfHeight = (annotation.height ?? 0) / 2;
        const inside = Math.abs(local.x) <= halfWidth + reach && Math.abs(local.y) <= halfHeight + reach;
        if (!inside) return false;
        if (annotation.type !== 'rect' && annotation.type !== 'ellipse') return true;
        if (annotation.fill) return true;
        // an outline is hit near its stroke only
        if (annotation.type === 'rect') {
            return Math.abs(local.x) >= halfWidth - reach || Math.abs(local.y) >= halfHeight - reach;
        }
        const rx = Math.max(halfWidth, 1);
        const ry = Math.max(halfHeight, 1);
        const norm = Math.hypot(local.x / rx, local.y / ry);
        return Math.abs(norm - 1) * Math.min(rx, ry) <= reach;
    }
    const points = annotation.points ?? [];
    if (points.length === 1) return Math.hypot(point.x - points[0].x, point.y - points[0].y) <= reach;
    for (let i = 1; i < points.length; i++) {
        if (distanceToSegment(point, points[i - 1], points[i]) <= reach) return true;
    }
    return false;
};

/**
 * Moves an annotation by a distance in pixels of the image.
 */
export const moveAnnotation = (annotation: ImageEditorAnnotation, dx: number, dy: number): ImageEditorAnnotation => {
    const next = { ...annotation };
    if (annotation.points) next.points = annotation.points.map((point) => ({ x: point.x + dx, y: point.y + dy }));
    if (isBoxAnnotation(annotation)) {
        next.x = (annotation.x ?? 0) + dx;
        next.y = (annotation.y ?? 0) + dy;
    }
    return next;
};

export type Handle = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw' | 'start' | 'end';

export const BOX_HANDLES: Handle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

/**
 * Positions of the resize handles of an annotation, in pixels of the image.
 */
export const annotationHandles = (annotation: ImageEditorAnnotation): { handle: Handle; point: ImageEditorPoint }[] => {
    if (annotation.type === 'line' || annotation.type === 'arrow') {
        const points = annotation.points ?? [];
        return points.length >= 2
            ? [
                  { handle: 'start', point: points[0] },
                  { handle: 'end', point: points[points.length - 1] }
              ]
            : [];
    }
    if (!isBoxAnnotation(annotation)) return [];
    const width = annotation.width ?? 0;
    const height = annotation.height ?? 0;
    const cx = (annotation.x ?? 0) + width / 2;
    const cy = (annotation.y ?? 0) + height / 2;
    const radians = (annotation.rotation ?? 0) * DEG;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    const offsets: Record<string, [number, number]> = { nw: [-1, -1], n: [0, -1], ne: [1, -1], e: [1, 0], se: [1, 1], s: [0, 1], sw: [-1, 1], w: [-1, 0] };
    return BOX_HANDLES.map((handle) => {
        const [sx, sy] = offsets[handle];
        const dx = (sx * width) / 2;
        const dy = (sy * height) / 2;
        return { handle, point: { x: cx + dx * cos - dy * sin, y: cy + dx * sin + dy * cos } };
    });
};

/**
 * Resizes an annotation by dragging one of its handles by a distance in pixels of the image.
 */
export const resizeAnnotation = (annotation: ImageEditorAnnotation, handle: Handle, dx: number, dy: number, minSize = 4): ImageEditorAnnotation => {
    if (handle === 'start' || handle === 'end') {
        const points = [...(annotation.points ?? [])];
        const index = handle === 'start' ? 0 : points.length - 1;
        if (index < 0) return annotation;
        points[index] = { x: points[index].x + dx, y: points[index].y + dy };
        return { ...annotation, points };
    }
    if (!isBoxAnnotation(annotation)) return annotation;
    const width = annotation.width ?? 0;
    const height = annotation.height ?? 0;
    const radians = (annotation.rotation ?? 0) * DEG;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    // the drag in the frame of the box
    const lx = dx * cos + dy * sin;
    const ly = -dx * sin + dy * cos;
    let left = -width / 2;
    let right = width / 2;
    let top = -height / 2;
    let bottom = height / 2;
    if (handle.includes('e')) right = Math.max(left + minSize, right + lx);
    if (handle.includes('w')) left = Math.min(right - minSize, left + lx);
    if (handle.includes('s')) bottom = Math.max(top + minSize, bottom + ly);
    if (handle.includes('n')) top = Math.min(bottom - minSize, top + ly);
    const ox = (left + right) / 2;
    const oy = (top + bottom) / 2;
    const cx = (annotation.x ?? 0) + width / 2 + ox * cos - oy * sin;
    const cy = (annotation.y ?? 0) + height / 2 + ox * sin + oy * cos;
    const nextWidth = right - left;
    const nextHeight = bottom - top;
    const next: ImageEditorAnnotation = { ...annotation, x: cx - nextWidth / 2, y: cy - nextHeight / 2, width: nextWidth, height: nextHeight };
    if (annotation.type === 'text' && annotation.fontSize && height > 0) {
        next.fontSize = Math.max(4, (annotation.fontSize * nextHeight) / height);
    }
    return next;
};

/**
 * Scales a pen stroke from the top left corner of its bounds.
 */
export const scaleStroke = (annotation: ImageEditorAnnotation, dw: number, dh: number): ImageEditorAnnotation => {
    const bounds = annotationBounds(annotation);
    const sx = bounds.width > 0 ? Math.max(4, bounds.width + dw) / bounds.width : 1;
    const sy = bounds.height > 0 ? Math.max(4, bounds.height + dh) / bounds.height : 1;
    return { ...annotation, points: (annotation.points ?? []).map((point) => ({ x: bounds.x + (point.x - bounds.x) * sx, y: bounds.y + (point.y - bounds.y) * sy })) };
};

/******************** Colors ********************/

type Matrix = number[]; // 4 rows of 5: r, g, b, a and an offset in 0..255

const IDENTITY: Matrix = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];

/**
 * a after b.
 */
const multiply = (a: Matrix, b: Matrix): Matrix => {
    const out: Matrix = new Array(20).fill(0);
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 5; col++) {
            let sum = col === 4 ? a[row * 5 + 4] : 0;
            for (let k = 0; k < 4; k++) {
                sum += a[row * 5 + k] * b[k * 5 + col];
            }
            out[row * 5 + col] = sum;
        }
    }
    return out;
};

const LR = 0.2126;
const LG = 0.7152;
const LB = 0.0722;

const saturationMatrix = (s: number): Matrix => [LR + (1 - LR) * s, LG - LG * s, LB - LB * s, 0, 0, LR - LR * s, LG + (1 - LG) * s, LB - LB * s, 0, 0, LR - LR * s, LG - LG * s, LB + (1 - LB) * s, 0, 0, 0, 0, 0, 1, 0];

const hueMatrix = (degrees: number): Matrix => {
    const radians = degrees * DEG;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    return [
        0.213 + cos * 0.787 - sin * 0.213,
        0.715 - cos * 0.715 - sin * 0.715,
        0.072 - cos * 0.072 + sin * 0.928,
        0,
        0,
        0.213 - cos * 0.213 + sin * 0.143,
        0.715 + cos * 0.285 + sin * 0.14,
        0.072 - cos * 0.072 - sin * 0.283,
        0,
        0,
        0.213 - cos * 0.213 - sin * 0.787,
        0.715 - cos * 0.715 + sin * 0.715,
        0.072 + cos * 0.928 + sin * 0.072,
        0,
        0,
        0,
        0,
        0,
        1,
        0
    ];
};

const scaleMatrix = (r: number, g: number, b: number, offset = 0): Matrix => [r, 0, 0, 0, offset, 0, g, 0, 0, offset, 0, 0, b, 0, offset, 0, 0, 0, 1, 0];

const mix = (a: Matrix, b: Matrix, amount: number): Matrix => a.map((value, index) => value + (b[index] - value) * amount);

const SEPIA: Matrix = [0.393, 0.769, 0.189, 0, 0, 0.349, 0.686, 0.168, 0, 0, 0.272, 0.534, 0.131, 0, 0, 0, 0, 0, 1, 0];

/**
 * The color matrix of a set of adjustments, or null when they do not change the colors.
 */
export const colorMatrix = (adjustments: ImageEditorAdjustments): Matrix | null => {
    const a = { ...NEUTRAL_ADJUSTMENTS, ...adjustments };
    const steps: Matrix[] = [];
    if (a.exposure) {
        const factor = Math.pow(2, (a.exposure / 100) * 1.5);
        steps.push(scaleMatrix(factor, factor, factor));
    }
    if (a.brightness) {
        steps.push(scaleMatrix(1, 1, 1, (a.brightness / 100) * 80));
    }
    if (a.contrast) {
        const factor = a.contrast > 0 ? 1 + (a.contrast / 100) * 1.5 : 1 + a.contrast / 100;
        steps.push(scaleMatrix(factor, factor, factor, 128 * (1 - factor)));
    }
    if (a.temperature) {
        const t = (a.temperature / 100) * 0.2;
        steps.push(scaleMatrix(1 + t, 1 + t * 0.2, 1 - t));
    }
    if (a.saturation) {
        steps.push(saturationMatrix(1 + a.saturation / 100));
    }
    if (a.hue) {
        steps.push(hueMatrix(a.hue));
    }
    if (a.grayscale) {
        steps.push(saturationMatrix(1 - clamp(a.grayscale, 0, 100) / 100));
    }
    if (a.sepia) {
        steps.push(mix(IDENTITY, SEPIA, clamp(a.sepia, 0, 100) / 100));
    }
    if (!steps.length) return null;
    return steps.reduce((acc, step) => multiply(step, acc), IDENTITY);
};

/**
 * Applies a color matrix to the pixels, in place; the alpha is kept.
 */
export const applyColorMatrix = (data: Uint8ClampedArray, m: Matrix) => {
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        data[i] = m[0] * r + m[1] * g + m[2] * b + m[4];
        data[i + 1] = m[5] * r + m[6] * g + m[7] * b + m[9];
        data[i + 2] = m[10] * r + m[11] * g + m[12] * b + m[14];
    }
};

/**
 * Sharpens the pixels with a 3 x 3 kernel, amount from 0 to 1.
 */
export const applySharpen = (data: Uint8ClampedArray, width: number, height: number, amount: number) => {
    if (amount <= 0 || width < 3 || height < 3) return;
    const source = new Uint8ClampedArray(data);
    const center = 1 + 4 * amount;
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const i = (y * width + x) * 4;
            for (let c = 0; c < 3; c++) {
                const k = i + c;
                data[k] = center * source[k] - amount * (source[k - 4] + source[k + 4] + source[k - width * 4] + source[k + width * 4]);
            }
        }
    }
};

let filterSupport: boolean | undefined;

const supportsCanvasFilter = (canvas: HTMLCanvasElement) => {
    if (filterSupport === undefined) {
        const context = canvas.getContext('2d') as CanvasRenderingContext2D & { filter?: string };
        filterSupport =
            !!context &&
            'filter' in context &&
            (() => {
                const previous = context.filter;
                context.filter = 'blur(2px)';
                const supported = context.filter === 'blur(2px)';
                context.filter = previous ?? 'none';
                return supported;
            })();
    }
    return filterSupport;
};

/**
 * Radius of the blur in pixels of a canvas.
 */
export const blurRadius = (blur: number, size: Size) => (clamp(blur, 0, 100) / 100) * 0.02 * Math.min(size.width, size.height);

/******************** Canvas pipeline ********************/

const context2d = (canvas: HTMLCanvasElement) => {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('ImageEditor: the canvas is not supported.');
    return context;
};

/**
 * Draws a source scaled to a size, halving it step by step for a smooth downscale.
 */
export const drawScaled = (source: Drawable, sourceSize: Size, target: Size, factory: CanvasFactory): HTMLCanvasElement => {
    let current: Drawable = source;
    let size = sourceSize;
    while (size.width / 2 >= target.width && size.height / 2 >= target.height && size.width > 2 && size.height > 2) {
        const half = { width: Math.round(size.width / 2), height: Math.round(size.height / 2) };
        const step = factory(half.width, half.height);
        const context = context2d(step);
        context.imageSmoothingQuality = 'high';
        context.drawImage(current, 0, 0, half.width, half.height);
        current = step;
        size = half;
    }
    const canvas = factory(target.width, target.height);
    const context = context2d(canvas);
    context.imageSmoothingQuality = 'high';
    context.drawImage(current, 0, 0, target.width, target.height);
    return canvas;
};

/**
 * Applies a geometric operation to an image and gives a new canvas.
 */
export const applyOperation = (source: Drawable, size: Size, op: ImageEditorOperation, factory: CanvasFactory): HTMLCanvasElement => {
    const out = operationSize(size, op);
    if (op.type === 'resize') {
        return drawScaled(source, size, out, factory);
    }
    const canvas = factory(out.width, out.height);
    const context = context2d(canvas);
    context.imageSmoothingQuality = 'high';
    switch (op.type) {
        case 'crop':
            if (op.shape === 'circle') {
                context.beginPath();
                context.ellipse(out.width / 2, out.height / 2, out.width / 2, out.height / 2, 0, 0, Math.PI * 2);
                context.clip();
            }
            context.drawImage(source, -Math.round(op.x), -Math.round(op.y));
            break;
        case 'rotate':
            context.translate(out.width / 2, out.height / 2);
            context.rotate(op.angle * DEG);
            context.drawImage(source, -size.width / 2, -size.height / 2);
            break;
        case 'flip':
            if (op.direction === 'horizontal') {
                context.translate(out.width, 0);
                context.scale(-1, 1);
            } else {
                context.translate(0, out.height);
                context.scale(1, -1);
            }
            context.drawImage(source, 0, 0);
            break;
    }
    return canvas;
};

/**
 * Runs the geometric operations, reusing the canvases of the longest unchanged beginning of the list.
 */
export class OperationCache {
    private source?: Drawable;

    private steps: { op: ImageEditorOperation; canvas: HTMLCanvasElement; size: Size }[] = [];

    run(source: Drawable, size: Size, operations: ImageEditorOperation[], factory: CanvasFactory): { image: Drawable; size: Size } {
        if (source !== this.source) {
            this.source = source;
            this.steps = [];
        }
        let index = 0;
        while (index < operations.length && index < this.steps.length && this.steps[index].op === operations[index]) index++;
        this.steps.length = index;
        let image: Drawable = index ? this.steps[index - 1].canvas : source;
        let current = index ? this.steps[index - 1].size : size;
        for (; index < operations.length; index++) {
            const op = operations[index];
            const canvas = applyOperation(image, current, op, factory);
            current = operationSize(current, op);
            this.steps.push({ op, canvas, size: current });
            image = canvas;
        }
        return { image, size: current };
    }

    clear() {
        this.source = undefined;
        this.steps = [];
    }
}

/**
 * Draws an image at a size with the adjustments.
 */
export const renderAdjusted = (image: Drawable, size: Size, adjustments: ImageEditorAdjustments, target: Size, factory: CanvasFactory): HTMLCanvasElement => {
    const canvas = target.width === size.width && target.height === size.height ? factory(target.width, target.height) : drawScaled(image, size, target, factory);
    const context = context2d(canvas);
    if (target.width === size.width && target.height === size.height) {
        context.drawImage(image, 0, 0);
    }
    const a = { ...NEUTRAL_ADJUSTMENTS, ...adjustments };
    if (a.blur > 0) {
        const radius = blurRadius(a.blur, target);
        if (radius >= 0.3) {
            const copy = factory(target.width, target.height);
            context2d(copy).drawImage(canvas, 0, 0);
            if (supportsCanvasFilter(canvas)) {
                (context as CanvasRenderingContext2D & { filter: string }).filter = `blur(${radius}px)`;
                context.drawImage(copy, 0, 0);
                (context as CanvasRenderingContext2D & { filter: string }).filter = 'none';
            } else {
                // without canvas filters, a downscale and an upscale blur the image roughly
                const factor = Math.max(1, radius);
                const small = drawScaled(copy, target, { width: Math.max(1, Math.round(target.width / factor)), height: Math.max(1, Math.round(target.height / factor)) }, factory);
                context.imageSmoothingQuality = 'high';
                context.drawImage(small, 0, 0, target.width, target.height);
            }
        }
    }
    const matrix = colorMatrix(a);
    if (matrix || a.sharpen > 0) {
        const pixels = context.getImageData(0, 0, target.width, target.height);
        if (matrix) applyColorMatrix(pixels.data, matrix);
        if (a.sharpen > 0) applySharpen(pixels.data, target.width, target.height, clamp(a.sharpen, 0, 100) / 100);
        context.putImageData(pixels, 0, 0);
    }
    return canvas;
};

/**
 * A pixelated copy of an image, for the redact annotations.
 */
export const pixelate = (image: Drawable, size: Size, factory: CanvasFactory): HTMLCanvasElement => {
    const block = Math.max(4, Math.round(Math.min(size.width, size.height) / 40));
    const small = drawScaled(image, size, { width: Math.max(1, Math.ceil(size.width / block)), height: Math.max(1, Math.ceil(size.height / block)) }, factory);
    const canvas = factory(size.width, size.height);
    const context = context2d(canvas);
    context.imageSmoothingEnabled = false;
    context.drawImage(small, 0, 0, size.width, size.height);
    return canvas;
};

const lineHeight = 1.25;

export const fontOf = (annotation: Pick<ImageEditorAnnotation, 'fontSize' | 'fontFamily'>) => `${annotation.fontSize ?? 32}px ${annotation.fontFamily || 'sans-serif'}`;

/**
 * Size of the box of a text, measured with a canvas.
 */
export const measureText = (text: string, fontSize: number, fontFamily: string, factory: CanvasFactory): Size => {
    const context = factory(1, 1).getContext('2d');
    const lines = (text || ' ').split('\n');
    let width = 0;
    if (context) {
        context.font = fontOf({ fontSize, fontFamily });
        width = Math.max(...lines.map((line) => context.measureText(line || ' ').width));
    } else {
        width = Math.max(...lines.map((line) => line.length)) * fontSize * 0.6;
    }
    return { width: Math.max(fontSize / 2, Math.ceil(width)), height: Math.ceil(lines.length * fontSize * lineHeight) };
};

const strokePath = (context: CanvasRenderingContext2D, points: ImageEditorPoint[]) => {
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    if (points.length === 1) {
        context.lineTo(points[0].x + 0.01, points[0].y);
    }
    for (let i = 1; i < points.length - 1; i++) {
        const mid = { x: (points[i].x + points[i + 1].x) / 2, y: (points[i].y + points[i + 1].y) / 2 };
        context.quadraticCurveTo(points[i].x, points[i].y, mid.x, mid.y);
    }
    if (points.length > 1) {
        const last = points[points.length - 1];
        context.lineTo(last.x, last.y);
    }
    context.stroke();
};

/**
 * Draws one annotation in pixels of the image; `pixelated` is the pixelated image for the redactions.
 */
export type PixelSource = () => { image: Drawable; width: number; height: number } | null;

export const drawAnnotation = (context: CanvasRenderingContext2D, annotation: ImageEditorAnnotation, pixelated?: PixelSource) => {
    context.save();
    context.strokeStyle = annotation.color;
    context.fillStyle = annotation.color;
    context.lineWidth = Math.max(0.5, annotation.strokeWidth);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    const points = annotation.points ?? [];
    switch (annotation.type) {
        case 'pen':
            if (points.length) strokePath(context, points);
            break;
        case 'line':
        case 'arrow': {
            if (points.length < 2) break;
            const start = points[0];
            const end = points[points.length - 1];
            if (annotation.type === 'line') {
                strokePath(context, [start, end]);
                break;
            }
            const angle = Math.atan2(end.y - start.y, end.x - start.x);
            const head = Math.max(10, annotation.strokeWidth * 4);
            const spread = 28 * DEG;
            const back = { x: end.x - Math.cos(angle) * head * 0.8, y: end.y - Math.sin(angle) * head * 0.8 };
            strokePath(context, [start, Math.hypot(end.x - start.x, end.y - start.y) > head ? back : start]);
            context.beginPath();
            context.moveTo(end.x, end.y);
            context.lineTo(end.x - head * Math.cos(angle - spread), end.y - head * Math.sin(angle - spread));
            context.lineTo(end.x - head * Math.cos(angle + spread), end.y - head * Math.sin(angle + spread));
            context.closePath();
            context.fill();
            break;
        }
        default: {
            const width = annotation.width ?? 0;
            const height = annotation.height ?? 0;
            context.translate((annotation.x ?? 0) + width / 2, (annotation.y ?? 0) + height / 2);
            context.rotate((annotation.rotation ?? 0) * DEG);
            if (annotation.type === 'rect' || annotation.type === 'ellipse') {
                context.beginPath();
                if (annotation.type === 'rect') {
                    context.rect(-width / 2, -height / 2, width, height);
                } else {
                    context.ellipse(0, 0, Math.max(0.5, width / 2), Math.max(0.5, height / 2), 0, 0, Math.PI * 2);
                }
                if (annotation.fill) {
                    context.fillStyle = annotation.fill;
                    context.fill();
                }
                context.stroke();
            } else if (annotation.type === 'text') {
                context.font = fontOf(annotation);
                context.textBaseline = 'top';
                const size = annotation.fontSize ?? 32;
                (annotation.text ?? '').split('\n').forEach((line, index) => context.fillText(line, -width / 2, -height / 2 + index * size * lineHeight + size * (lineHeight - 1) * 0.5));
            } else if (annotation.type === 'redact') {
                context.beginPath();
                context.rect(-width / 2, -height / 2, width, height);
                const source = pixelated?.();
                if (source) {
                    context.clip();
                    // back to the frame of the image to draw the pixelated image where it belongs
                    context.rotate(-(annotation.rotation ?? 0) * DEG);
                    context.translate(-((annotation.x ?? 0) + width / 2), -((annotation.y ?? 0) + height / 2));
                    context.drawImage(source.image, 0, 0, source.width, source.height);
                } else {
                    context.fillStyle = '#000000';
                    context.fill();
                }
            }
        }
    }
    context.restore();
};

/**
 * The full render of a state at a size: the operations, the adjustments, then the annotations.
 */
export const renderState = (source: Drawable, sourceSize: Size, state: ImageEditorState, target: Size | null, factory: CanvasFactory, cache = new OperationCache(), background?: string): HTMLCanvasElement => {
    const base = cache.run(source, sourceSize, state.operations, factory);
    const size = target ?? base.size;
    const adjusted = renderAdjusted(base.image, base.size, state.adjustments, size, factory);
    let pixelated: HTMLCanvasElement | null = null;
    const needsPixels = state.annotations.some((annotation) => annotation.type === 'redact');
    if (needsPixels) pixelated = pixelate(adjusted, size, factory);
    let out = adjusted;
    if (background) {
        out = factory(size.width, size.height);
        const context = context2d(out);
        context.fillStyle = background;
        context.fillRect(0, 0, size.width, size.height);
        context.drawImage(adjusted, 0, 0);
    }
    if (state.annotations.length) {
        const context = context2d(out);
        context.save();
        context.scale(size.width / base.size.width, size.height / base.size.height);
        const pixels: PixelSource | undefined = pixelated ? () => ({ image: pixelated!, width: base.size.width, height: base.size.height }) : undefined;
        state.annotations.forEach((annotation) => drawAnnotation(context, annotation, pixels));
        context.restore();
    }
    return out;
};

/**
 * Size of an export: the edited size, scaled, fitted or forced.
 */
export const exportSize = (size: Size, options: { width?: number; height?: number; maxWidth?: number; maxHeight?: number; scale?: number } = {}): Size => {
    const ratio = size.width / size.height;
    let width = size.width;
    let height = size.height;
    if (options.scale && options.scale > 0) {
        width *= options.scale;
        height *= options.scale;
    }
    if (options.width && options.height) {
        width = options.width;
        height = options.height;
    } else if (options.width) {
        width = options.width;
        height = options.width / ratio;
    } else if (options.height) {
        height = options.height;
        width = options.height * ratio;
    }
    if (options.maxWidth && width > options.maxWidth) {
        height = (height * options.maxWidth) / width;
        width = options.maxWidth;
    }
    if (options.maxHeight && height > options.maxHeight) {
        width = (width * options.maxHeight) / height;
        height = options.maxHeight;
    }
    return { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) };
};
