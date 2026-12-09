import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    afterRenderEffect,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    effect,
    ElementRef,
    inject,
    input,
    NgModule,
    numberAttribute,
    output,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { injectLabels } from '@exhaustive-ui/core/config';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { Button } from '@exhaustive-ui/core/button';
import { CheckIcon, RefreshIcon, SpinnerIcon } from '@exhaustive-ui/core/icons';
import type {
    QRCodeErrorCorrectionLevel,
    QRCodeExportType,
    QRCodeFinderStyle,
    QRCodeIconTemplateContext,
    QRCodeLabels,
    QRCodeModuleStyle,
    QRCodePassThrough,
    QRCodeRefreshEvent,
    QRCodeRenderType,
    QRCodeStatus,
    QRCodeStatusTemplateContext
} from '@exhaustive-ui/core/types/qrcode';
import { $dt } from '@exhaustive-ui/styled';
import { uuid } from '@exhaustive-ui/utils';
import { encodeQRCode, excavateQRCode, findersPath, modulesPath, QRCodeMatrix } from './qrcoderender';
import { QRCodeStyle } from './style/qrcodestyle';

/**
 * Default texts of QRCode.
 * @group Constants
 */
export const QRCODE_DEFAULT_LABELS: QRCodeLabels = {
    qrcode: 'QR code',
    loading: 'Loading',
    expired: 'QR code expired',
    scanned: 'Scanned',
    refresh: 'Refresh'
};

/** Largest icon, as a share of the width of the code, that keeps the code readable with the H level. */
const MAX_ICON_RATIO = 0.3;

/** Default icon, as a share of the width of the code. */
const DEFAULT_ICON_RATIO = 0.22;

interface QRCodeColors {
    foreground: string;
    background: string;
}

/**
 * QRCode encodes a text or an URL into a QR code, drawn as SVG or on a canvas, with an optional icon in the center and a status overlay.
 * @group Components
 */
@Component({
    selector: 'p-qr-code, p-qrcode',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule, Button, SpinnerIcon, RefreshIcon, CheckIcon],
    template: `
        @if (matrix(); as m) {
            @if (type() === 'canvas') {
                <canvas
                    #code
                    [class]="cx('canvas')"
                    role="img"
                    tabindex="-1"
                    [attr.aria-label]="label()"
                    [attr.aria-labelledby]="ariaLabelledBy()"
                    [attr.aria-describedby]="describedBy()"
                    [attr.aria-busy]="status() === 'loading' || null"
                    [attr.width]="pixelSize()"
                    [attr.height]="pixelSize()"
                    [pBind]="ptm('canvas')"
                ></canvas>
            } @else {
                <svg
                    #code
                    xmlns="http://www.w3.org/2000/svg"
                    [class]="cx('svg')"
                    role="img"
                    tabindex="-1"
                    [attr.aria-label]="label()"
                    [attr.aria-labelledby]="ariaLabelledBy()"
                    [attr.aria-describedby]="describedBy()"
                    [attr.aria-busy]="status() === 'loading' || null"
                    [attr.viewBox]="'0 0 ' + total() + ' ' + total()"
                    [attr.width]="size()"
                    [attr.height]="size()"
                    [attr.shape-rendering]="crisp() ? 'crispEdges' : null"
                    [pBind]="ptm('svg')"
                >
                    <rect [class]="cx('background')" x="0" y="0" [attr.width]="total()" [attr.height]="total()" fill="#ffffff" [style.fill]="background()" [pBind]="ptm('background')" />
                    <path [class]="cx('finders')" fill-rule="evenodd" fill="#000000" [style.fill]="foreground()" [attr.d]="findersD()" [pBind]="ptm('finders')" />
                    <path [class]="cx('modules')" fill="#000000" [style.fill]="foreground()" [attr.d]="modulesD()" [pBind]="ptm('modules')" />
                    @if (iconBox(); as box) {
                        @if (icon() && !iconTemplate()) {
                            <image [class]="cx('image')" [attr.href]="icon()" [attr.x]="box.x" [attr.y]="box.y" [attr.width]="box.size" [attr.height]="box.size" preserveAspectRatio="xMidYMid meet" [pBind]="ptm('image')" />
                        }
                    }
                </svg>
            }
            @if (iconTemplate() && iconPixelSize() > 0) {
                <div [class]="cx('icon')" [style.width.px]="iconPixelSize()" [style.height.px]="iconPixelSize()" aria-hidden="true" [pBind]="ptm('icon')">
                    <ng-container *ngTemplateOutlet="iconTemplate()!; context: iconContext()" />
                </div>
            }
        }
        @if (status() !== 'active') {
            <div #overlay [class]="cx('overlay')" [attr.data-p-status]="status()" [pBind]="ptm('overlay')">
                @if (statusTemplate()) {
                    <ng-container *ngTemplateOutlet="statusTemplate()!; context: statusContext()" />
                } @else {
                    @switch (status()) {
                        @case ('loading') {
                            <svg data-p-icon="spinner" [spin]="true" [class]="cx('statusIcon')" aria-hidden="true" [pBind]="ptm('statusIcon')" />
                            <span [id]="statusTextId" [class]="cx('statusText')" class="p-hidden-accessible" aria-hidden="true" [pBind]="ptm('statusText')">{{ statusMessage() }}</span>
                        }
                        @case ('scanned') {
                            <svg data-p-icon="check" [class]="cx('statusIcon')" aria-hidden="true" [pBind]="ptm('statusIcon')" />
                            <span [id]="statusTextId" [class]="cx('statusText')" aria-hidden="true" [pBind]="ptm('statusText')">{{ statusMessage() }}</span>
                        }
                        @default {
                            <span [id]="statusTextId" [class]="cx('statusText')" aria-hidden="true" [pBind]="ptm('statusText')">{{ statusMessage() }}</span>
                            <p-button [class]="cx('pcRefreshButton')" size="small" [label]="labelOf('refresh')" (onClick)="refresh($event)" [pt]="ptm('pcRefreshButton')" [unstyled]="unstyled()">
                                <ng-template #icon>
                                    <svg data-p-icon="refresh" />
                                </ng-template>
                            </p-button>
                        }
                    }
                }
            </div>
        }
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>
    `,
    providers: [QRCodeStyle, { provide: PARENT_INSTANCE, useExisting: QRCode }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[style.width.px]': 'size()',
        '[style.height.px]': 'size()',
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class QRCode extends BaseComponent<QRCodePassThrough> {
    componentName = 'QRCode';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(QRCodeStyle);

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        effect(() => {
            const error = this.encodingError();

            if (error) untracked(() => console.warn(`QRCode: ${error}`));
        });

        // The refresh button disappears with the expired status: the focus moves to the code instead of being lost.
        effect(() => {
            const status = this.status();

            untracked(() => {
                const overlay = this.overlayViewChild()?.nativeElement;
                const hadFocus = !!overlay && isPlatformBrowser(this.platformId) && overlay.contains(this.document.activeElement);

                if (hadFocus && status !== this.previousStatus) {
                    afterNextRender(
                        () => {
                            const code = this.codeViewChild()?.nativeElement;

                            if (code && !this.overlayViewChild()?.nativeElement.contains(this.document.activeElement)) code.focus({ preventScroll: true });
                        },
                        { injector: this.injector }
                    );
                }

                this.previousStatus = status;
            });
        });

        effect((onCleanup) => {
            const url = this.icon();

            if (!url || this.type() !== 'canvas' || !isPlatformBrowser(this.platformId)) {
                this.iconImage.set(null);

                return;
            }

            let cancelled = false;

            untracked(() =>
                this.loadImage(url, false)
                    .then((image) => !cancelled && this.iconImage.set(image))
                    .catch(() => !cancelled && this.iconImage.set(null))
            );
            onCleanup(() => (cancelled = true));
        });

        afterRenderEffect({
            write: () => {
                const canvas = this.codeViewChild()?.nativeElement;

                if (!(canvas instanceof HTMLCanvasElement)) return;
                this.draw(canvas, this.pixelSize(), this.resolveColors(), this.iconImage());
            }
        });

        if (isPlatformBrowser(this.platformId)) {
            afterNextRender(() => this.dpr.set(Math.max(1, Math.ceil(this.document.defaultView?.devicePixelRatio ?? 1))));
        }
    }

    /******************** Inputs ********************/

    /**
     * Text or URL to encode. Digits only are encoded in numeric mode, upper case letters, digits and ` $%*+-./:` in alphanumeric mode, anything else as UTF-8 bytes.
     * @defaultValue ''
     * @group Props
     */
    readonly value = input<string, unknown>('', { transform: (value: unknown) => (value == null ? '' : String(value)) });
    /**
     * Error correction level: the share of the code that can be damaged or hidden. A higher level makes a denser code. It is always `H` when there is an icon. The encoder uses a higher level when it fits in the same size.
     * @defaultValue 'M'
     * @group Props
     */
    readonly errorCorrectionLevel = input<QRCodeErrorCorrectionLevel>('M');
    /**
     * Width and height of the code, quiet zone included, in pixels.
     * @defaultValue 160
     * @group Props
     */
    readonly size = input<number, unknown>(160, { transform: numberAttribute });
    /**
     * Width of the quiet zone, the light border around the code, in modules. Scanners need 4, many read the code with 2.
     * @defaultValue 4
     * @group Props
     */
    readonly margin = input<number, unknown>(4, { transform: numberAttribute });
    /**
     * Color of the dark modules, any CSS color. Defaults to the `qrcode.foreground` design token.
     * @group Props
     */
    readonly foreground = input<string | undefined>();
    /**
     * Color of the light modules and the quiet zone, any CSS color. Defaults to the `qrcode.background` design token.
     * @group Props
     */
    readonly background = input<string | undefined>();
    /**
     * How the code is drawn: an inline SVG, also rendered on the server, or a canvas drawn in the browser.
     * @defaultValue 'svg'
     * @group Props
     */
    readonly type = input<QRCodeRenderType>('svg');
    /**
     * Shape of the data modules.
     * @defaultValue 'square'
     * @group Props
     */
    readonly moduleStyle = input<QRCodeModuleStyle>('square');
    /**
     * Shape of the three finder patterns in the corners.
     * @defaultValue 'square'
     * @group Props
     */
    readonly finderStyle = input<QRCodeFinderStyle>('square');
    /**
     * URL of an image displayed in the center of the code. The modules behind it are removed and the error correction level is `H`.
     * @group Props
     */
    readonly icon = input<string | undefined>();
    /**
     * Width and height of the icon, in pixels, at most 30% of the size. Defaults to 22% of the size.
     * @group Props
     */
    readonly iconSize = input<number | undefined, unknown>(undefined, { transform: (value: unknown) => (value == null || value === '' ? undefined : numberAttribute(value)) });
    /**
     * State of the code: every status but `active` covers it with an overlay that is announced to screen readers.
     * @defaultValue 'active'
     * @group Props
     */
    readonly status = input<QRCodeStatus>('active');
    /**
     * Accessible name of the code. Defaults to the `qrcode` label, followed by the value with `includeValueInLabel`.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Id of the element that labels the code.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Whether the accessible name ends with the encoded value, for example "QR code: https://exhaustive-ui.com". Leave it off for secrets or long values.
     * @defaultValue false
     * @group Props
     */
    readonly includeValueInLabel = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Texts of the component. They win over the `qrCode` section of the translation; missing keys keep the translated or default text.
     * @group Props
     */
    readonly labels = input<Partial<QRCodeLabels> | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the refresh button of an expired code is clicked.
     * @param {QRCodeRefreshEvent} event - Custom refresh event.
     * @group Emits
     */
    readonly onRefresh = output<QRCodeRefreshEvent>();

    /******************** Templates ********************/

    /**
     * Custom content of the status overlay.
     * @param {QRCodeStatusTemplateContext} context - status context.
     * @group Templates
     */
    readonly statusTemplate = contentChild<TemplateRef<QRCodeStatusTemplateContext>>('status', { descendants: false });
    /**
     * Custom icon in the center of the code, in place of the icon URL. It is not part of the exported images.
     * @param {QRCodeIconTemplateContext} context - icon context.
     * @group Templates
     */
    readonly iconTemplate = contentChild<TemplateRef<QRCodeIconTemplateContext>>('icon', { descendants: false });

    readonly codeViewChild = viewChild<ElementRef<SVGSVGElement | HTMLCanvasElement>>('code');

    readonly overlayViewChild = viewChild<ElementRef<HTMLDivElement>>('overlay');

    /******************** State ********************/

    readonly statusTextId = uuid('pn_id_') + '_status';

    private previousStatus: QRCodeStatus | undefined;

    /** Device pixel ratio of the canvas, 1 on the server. */
    private readonly dpr = signal(1);

    /** Icon loaded for the canvas. */
    private readonly iconImage = signal<HTMLImageElement | null>(null);

    readonly hasIcon = computed(() => !!this.icon() || !!this.iconTemplate());

    /** Error correction level used: H with an icon. */
    readonly level = computed<QRCodeErrorCorrectionLevel>(() => (this.hasIcon() ? 'H' : (this.errorCorrectionLevel() ?? 'M')));

    private readonly encoding = computed<{ matrix: QRCodeMatrix | null; error: string | null }>(() => {
        try {
            return { matrix: encodeQRCode(this.value(), this.level()), error: null };
        } catch (error) {
            return { matrix: null, error: `the value does not fit in a QR code at the ${this.level()} level (${(error as Error)?.message}).` };
        }
    });

    readonly encodingError = computed(() => this.encoding().error);

    readonly quietZone = computed(() => Math.max(0, Math.round(this.margin() || 0)));

    /** Width of the code in modules, quiet zone included. */
    readonly total = computed(() => (this.encoding().matrix?.size ?? 0) + 2 * this.quietZone());

    /** Width and height of the icon, in pixels. */
    readonly iconPixelSize = computed(() => {
        if (!this.hasIcon()) return 0;
        const size = this.size();
        const requested = this.iconSize() ?? Math.round(size * DEFAULT_ICON_RATIO);

        return Math.max(0, Math.min(requested, Math.floor(size * MAX_ICON_RATIO)));
    });

    /** The encoded modules, with the area behind the icon removed. */
    readonly matrix = computed<QRCodeMatrix | null>(() => {
        const matrix = this.encoding().matrix;

        if (!matrix) return null;
        const iconModules = this.total() > 0 ? (this.iconPixelSize() * this.total()) / this.size() : 0;

        return excavateQRCode(matrix, iconModules);
    });

    /** Position and size of the icon in the SVG, in modules. */
    readonly iconBox = computed(() => {
        const matrix = this.matrix();

        if (!matrix?.excavation || !this.hasIcon()) return null;
        const size = (this.iconPixelSize() * this.total()) / this.size();
        const offset = this.quietZone() + (matrix.size - size) / 2;

        return { x: Math.round(offset * 1000) / 1000, y: Math.round(offset * 1000) / 1000, size: Math.round(size * 1000) / 1000 };
    });

    readonly modulesD = computed(() => {
        const matrix = this.matrix();

        return matrix ? modulesPath(matrix, this.moduleStyle() ?? 'square', this.quietZone()) : '';
    });

    readonly findersD = computed(() => {
        const matrix = this.matrix();

        return matrix ? findersPath(matrix.size, this.finderStyle() ?? 'square', this.quietZone()) : '';
    });

    readonly crisp = computed(() => this.moduleStyle() === 'square' && this.finderStyle() === 'square');

    /** Width and height of the canvas, in device pixels. */
    readonly pixelSize = computed(() => Math.round(this.size() * this.dpr()));

    /**
     * The texts in use: the `labels` input, then the `qrCode` section of the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<QRCodeLabels>('qrCode', QRCODE_DEFAULT_LABELS, this.labels);

    readonly label = computed(() => {
        if (this.ariaLabelledBy()) return null;
        if (this.ariaLabel()) return this.ariaLabel();
        const label = this.labelOf('qrcode');

        return this.includeValueInLabel() && this.value() ? `${label}: ${this.value()}` : label;
    });

    readonly statusMessage = computed(() => {
        switch (this.status()) {
            case 'loading':
                return this.labelOf('loading');
            case 'expired':
                return this.labelOf('expired');
            case 'scanned':
                return this.labelOf('scanned');
            default:
                return '';
        }
    });

    readonly announcement = computed(() => this.statusMessage());

    readonly describedBy = computed(() => (this.status() !== 'active' && !this.statusTemplate() ? this.statusTextId : null));

    readonly statusContext = computed<QRCodeStatusTemplateContext>(() => ({ $implicit: this.status(), status: this.status(), refresh: (event?: Event) => this.refresh(event) }));

    readonly iconContext = computed<QRCodeIconTemplateContext>(() => ({ $implicit: this.iconPixelSize(), size: this.iconPixelSize() }));

    readonly dataP = computed(() =>
        this.cn({
            [this.status()]: true,
            [this.type()]: true
        })
    );

    /******************** Public methods ********************/

    /**
     * Emits `onRefresh`, as the refresh button of an expired code does.
     * @param {Event} event - Browser event.
     * @group Method
     */
    refresh(event?: Event) {
        this.onRefresh.emit({ originalEvent: event, value: this.value() });
    }

    /**
     * Returns the code as a data URL: a PNG image of `size` pixels, or an SVG document. The colors are the ones displayed; the `icon` URL is included when the server allows it (same origin or CORS), the icon template is not.
     * @param {QRCodeExportType} type - Image format.
     * @param {number} size - Width and height of the PNG image, in pixels. Defaults to the size of the component.
     * @returns {Promise<string>} The data URL.
     * @group Method
     */
    async toDataURL(type: QRCodeExportType = 'png', size?: number): Promise<string> {
        if (!isPlatformBrowser(this.platformId)) throw new Error('QRCode: toDataURL() is only available in the browser.');
        const matrix = this.matrix();

        if (!matrix) throw new Error(`QRCode: ${this.encodingError() ?? 'nothing to export.'}`);
        const colors = this.resolveColors();
        const iconUrl = this.icon();

        if (type === 'svg') {
            const iconHref = iconUrl ? await this.toInlineUrl(iconUrl) : null;

            return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(this.toSvgMarkup(colors, iconHref, size ?? this.size()));
        }

        const pixels = Math.max(1, Math.round(size ?? this.size()));
        const canvas = this.document.createElement('canvas');
        const image = iconUrl ? await this.loadImage(iconUrl, true).catch(() => null) : null;

        canvas.width = pixels;
        canvas.height = pixels;
        this.draw(canvas, pixels, colors, image);

        return canvas.toDataURL('image/png');
    }

    /**
     * Downloads the code as a PNG or SVG file.
     * @param {string} filename - Name of the file, the extension is added when it is missing.
     * @param {QRCodeExportType} type - Image format.
     * @param {number} size - Width and height of the PNG image, in pixels. Defaults to the size of the component.
     * @group Method
     */
    async download(filename: string = 'qrcode', type: QRCodeExportType = 'png', size?: number): Promise<void> {
        const url = await this.toDataURL(type, size);
        const link = this.document.createElement('a');

        link.href = url;
        link.download = filename.toLowerCase().endsWith(`.${type}`) ? filename : `${filename}.${type}`;
        link.style.display = 'none';
        this.document.body.appendChild(link);
        link.click();
        link.remove();
    }

    /******************** Template helpers ********************/

    labelOf(key: keyof QRCodeLabels): string {
        return this.mergedLabels()[key];
    }

    /******************** Drawing ********************/

    /** Colors to paint with: the inputs, else the design tokens, resolved to values a canvas accepts. */
    resolveColors(): QRCodeColors {
        return {
            foreground: this.resolveColor(this.foreground(), $dt('qrcode.foreground').name, '#000000'),
            background: this.resolveColor(this.background(), $dt('qrcode.background').name, '#ffffff')
        };
    }

    private resolveColor(value: string | undefined, variable: string, fallback: string): string {
        const host = this.el.nativeElement as HTMLElement;
        const view = this.document.defaultView;

        if (!view) return value || fallback;
        let color = value;

        if (!color) {
            color = this.$unstyled() ? '' : view.getComputedStyle(host).getPropertyValue(variable).trim();
            if (!color) return fallback;
        }

        if (!color.includes('var(')) return color;
        const probe = this.document.createElement('span');

        probe.style.display = 'none';
        probe.style.color = fallback;
        probe.style.color = color;
        host.appendChild(probe);
        const resolved = view.getComputedStyle(probe).color;

        probe.remove();

        return resolved || fallback;
    }

    private draw(canvas: HTMLCanvasElement, pixels: number, colors: QRCodeColors, image: HTMLImageElement | null) {
        const context = canvas.getContext('2d');
        const matrix = this.matrix();
        const total = this.total();

        if (!context || !matrix || !total) return;
        const scale = pixels / total;

        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = colors.background;
        context.fillRect(0, 0, pixels, pixels);
        context.setTransform(scale, 0, 0, scale, 0, 0);
        context.fillStyle = colors.foreground;
        context.fill(new Path2D(this.findersD()), 'evenodd');
        context.fill(new Path2D(this.modulesD()));

        const box = this.iconBox();

        if (image && box && !this.iconTemplate()) {
            const ratio = image.naturalWidth && image.naturalHeight ? image.naturalWidth / image.naturalHeight : 1;
            const width = ratio >= 1 ? box.size : box.size * ratio;
            const height = ratio >= 1 ? box.size / ratio : box.size;

            context.drawImage(image, box.x + (box.size - width) / 2, box.y + (box.size - height) / 2, width, height);
        }

        context.setTransform(1, 0, 0, 1, 0, 0);
    }

    private toSvgMarkup(colors: QRCodeColors, iconHref: string | null, size: number): string {
        const total = this.total();
        const box = this.iconBox();
        const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
        const crisp = this.crisp() ? ' shape-rendering="crispEdges"' : '';
        const image = iconHref && box && !this.iconTemplate() ? `<image href="${escape(iconHref)}" x="${box.x}" y="${box.y}" width="${box.size}" height="${box.size}" preserveAspectRatio="xMidYMid meet"/>` : '';

        return (
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}"${crisp}>` +
            `<rect width="${total}" height="${total}" fill="${escape(colors.background)}"/>` +
            `<path fill="${escape(colors.foreground)}" fill-rule="evenodd" d="${this.findersD()}"/>` +
            `<path fill="${escape(colors.foreground)}" d="${this.modulesD()}"/>` +
            image +
            `</svg>`
        );
    }

    private loadImage(url: string, cors: boolean): Promise<HTMLImageElement> {
        return new Promise((resolve, reject) => {
            const image = new Image();

            if (cors) image.crossOrigin = 'anonymous';
            image.onload = () => resolve(image);
            image.onerror = () => reject(new Error(`QRCode: the icon ${url} could not be loaded.`));
            image.src = url;
        });
    }

    /** The icon as a data URL, so that the exported SVG has no external reference; the URL itself when it cannot be read. */
    private async toInlineUrl(url: string): Promise<string> {
        if (url.startsWith('data:')) return url;

        try {
            const response = await fetch(url, { mode: 'cors' });

            if (!response.ok) return url;
            const blob = await response.blob();

            return await new Promise<string>((resolve) => {
                const reader = new FileReader();

                reader.onload = () => resolve(String(reader.result));
                reader.onerror = () => resolve(url);
                reader.readAsDataURL(blob);
            });
        } catch {
            return url;
        }
    }
}

@NgModule({
    imports: [QRCode, SharedModule],
    exports: [QRCode, SharedModule]
})
export class QRCodeModule {}
