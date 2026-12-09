import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, effect, inject, input, NgModule, numberAttribute, output, TemplateRef, untracked, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { injectLabels } from '@exhaustive-ui/core/config';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { ExclamationTriangleIcon } from '@exhaustive-ui/core/icons';
import type { BarcodeErrorEvent, BarcodeErrorTemplateContext, BarcodeExportType, BarcodeFormat, BarcodeLabels, BarcodePassThrough } from '@exhaustive-ui/core/types/barcode';
import { $dt } from '@exhaustive-ui/styled';
import { BARCODE_FORMAT_NAMES, BarcodeEncodeError, BarcodeSymbol, encodeBarcode } from './barcodeencode';
import { BarcodeLayout, layoutBarcode } from './barcoderender';
import { BarcodeStyle } from './style/barcodestyle';

/**
 * Default texts of Barcode.
 * @group Constants
 */
export const BARCODE_DEFAULT_LABELS: BarcodeLabels = {
    barcode: 'Barcode',
    invalid: 'Invalid barcode value',
    invalidCharacter: 'It has a character this format cannot encode.',
    invalidLength: 'It does not have a length this format accepts.',
    invalidCheckDigit: 'Its check digit is wrong.',
    invalidFormat: 'The barcode format is unknown.'
};

const DEFAULT_FONT_FAMILY = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

interface BarcodeColors {
    foreground: string;
    background: string;
    fontFamily: string;
}

const numberOrUndefined = (value: unknown) => (value == null || value === '' ? undefined : numberAttribute(value));

/**
 * Barcode draws a linear barcode as SVG: Code 128, EAN-13, EAN-8, UPC-A, UPC-E, Code 39, ITF-14, Interleaved 2 of 5 or Codabar, with the human-readable text, computed check digits and PNG or SVG export.
 * @group Components
 */
@Component({
    selector: 'p-barcode',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule, ExclamationTriangleIcon],
    template: `
        @if (layout(); as l) {
            <svg
                xmlns="http://www.w3.org/2000/svg"
                [class]="cx('svg')"
                role="img"
                [attr.aria-label]="label()"
                [attr.aria-labelledby]="ariaLabelledBy()"
                [attr.viewBox]="'0 0 ' + l.width + ' ' + l.height"
                [attr.width]="l.width"
                [attr.height]="l.height"
                [pBind]="ptm('svg')"
            >
                <rect [class]="cx('background')" x="0" y="0" [attr.width]="l.width" [attr.height]="l.height" fill="#ffffff" [style.fill]="background()" [pBind]="ptm('background')" />
                <path [class]="cx('bars')" fill="#000000" shape-rendering="crispEdges" [style.fill]="color()" [attr.d]="l.barsPath" [pBind]="ptm('bars')" />
                @if (l.bearersPath) {
                    <path [class]="cx('bearer')" fill="#000000" shape-rendering="crispEdges" [style.fill]="color()" [attr.d]="l.bearersPath" [pBind]="ptm('bearer')" />
                }
                @for (line of l.texts; track $index) {
                    <text
                        [class]="cx('text')"
                        fill="#000000"
                        [attr.font-family]="defaultFontFamily"
                        [style.fill]="color()"
                        [attr.x]="line.x.join(' ')"
                        [attr.y]="line.y"
                        [attr.font-size]="line.fontSize"
                        [attr.text-anchor]="line.anchor"
                        [textContent]="line.text"
                        [pBind]="ptm('text')"
                    ></text>
                }
            </svg>
        } @else if (error(); as e) {
            <div [class]="cx('error')" [attr.data-p-reason]="e.reason" [pBind]="ptm('error')">
                @if (errorTemplate()) {
                    <ng-container *ngTemplateOutlet="errorTemplate()!; context: errorContext()" />
                } @else {
                    <svg data-p-icon="exclamation-triangle" [class]="cx('errorIcon')" aria-hidden="true" [pBind]="ptm('errorIcon')" />
                    <span [class]="cx('errorTitle')" [pBind]="ptm('errorTitle')">{{ labelOf('invalid') }}</span>
                    <span [class]="cx('errorMessage')" [pBind]="ptm('errorMessage')">{{ reasonText() }}</span>
                }
            </div>
        }
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>
    `,
    providers: [BarcodeStyle, { provide: PARENT_INSTANCE, useExisting: Barcode }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class Barcode extends BaseComponent<BarcodePassThrough> {
    componentName = 'Barcode';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(BarcodeStyle);

    readonly defaultFontFamily = DEFAULT_FONT_FAMILY;

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        effect(() => {
            const error = this.error();

            if (error) untracked(() => this.onError.emit(error));
        });
    }

    /******************** Inputs ********************/

    /**
     * Data to encode. EAN, UPC and ITF-14 take the digits with or without the check digit: it is computed when missing and validated when given.
     * @defaultValue ''
     * @group Props
     */
    readonly value = input<string, unknown>('', { transform: (value: unknown) => (value == null ? '' : String(value)) });
    /**
     * Symbology of the barcode.
     * @defaultValue 'code128'
     * @group Props
     */
    readonly format = input<BarcodeFormat>('code128');
    /**
     * Width of the narrowest bar, a module, in pixels.
     * @defaultValue 2
     * @group Props
     */
    readonly width = input<number, unknown>(2, { transform: numberAttribute });
    /**
     * Height of the bars, in pixels, without the text.
     * @defaultValue 80
     * @group Props
     */
    readonly height = input<number, unknown>(80, { transform: numberAttribute });
    /**
     * Whether the human-readable value is printed under the bars. EAN and UPC have their guard bars extended and their digits grouped as on products.
     * @defaultValue true
     * @group Props
     */
    readonly displayValue = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Size of the human-readable text, in pixels.
     * @defaultValue 16
     * @group Props
     */
    readonly fontSize = input<number, unknown>(16, { transform: numberAttribute });
    /**
     * Quiet zone, the light space on the left and the right of the bars that scanners need, in modules. Defaults to the size the format recommends: 10 for Code 128, Code 39, ITF and Codabar, 11 and 7 for EAN-13, 7 for EAN-8, 9 for UPC-A, 9 and 7 for UPC-E.
     * @group Props
     */
    readonly margin = input<number | undefined, unknown>(undefined, { transform: numberOrUndefined });
    /**
     * Color of the bars and the text, any CSS color. Defaults to the `barcode.foreground` design token.
     * @group Props
     */
    readonly color = input<string | undefined>();
    /**
     * Color of the background and the quiet zones, any CSS color. Defaults to the `barcode.background` design token.
     * @group Props
     */
    readonly background = input<string | undefined>();
    /**
     * Whether to add the optional check character of Code 39 (modulo 43) and ITF (modulo 10). EAN, UPC, ITF-14 and Code 128 always have their check digit.
     * @defaultValue false
     * @group Props
     */
    readonly checksum = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Accessible name of the barcode. Defaults to the `barcode` label followed by the format and the value, for example "Barcode EAN-13: 4006381333931".
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Id of the element that labels the barcode.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Texts of the component. They win over the `barcode` section of the translation; missing keys keep the translated or default text.
     * @group Props
     */
    readonly labels = input<Partial<BarcodeLabels> | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the value cannot be encoded in the format: nothing is drawn and the error state is displayed.
     * @param {BarcodeErrorEvent} event - Custom error event.
     * @group Emits
     */
    readonly onError = output<BarcodeErrorEvent>();

    /******************** Templates ********************/

    /**
     * Custom content displayed in place of the barcode when the value is invalid.
     * @param {BarcodeErrorTemplateContext} context - error context.
     * @group Templates
     */
    readonly errorTemplate = contentChild<TemplateRef<BarcodeErrorTemplateContext>>('error', { descendants: false });

    /******************** State ********************/

    private readonly encoding = computed<{ symbol: BarcodeSymbol | null; error: BarcodeErrorEvent | null }>(() => {
        const value = this.value();
        const format = this.format() ?? 'code128';

        if (!value) return { symbol: null, error: null };

        try {
            return { symbol: encodeBarcode(value, format, this.checksum()), error: null };
        } catch (error) {
            const reason = error instanceof BarcodeEncodeError ? error.reason : 'invalid-character';
            const name = BARCODE_FORMAT_NAMES[format] ?? format;

            return { symbol: null, error: { reason, message: `${name}: ${(error as Error)?.message}`, value, format } };
        }
    });

    /** The encoded symbol, null when the value is empty or invalid. */
    readonly symbol = computed(() => this.encoding().symbol);

    /** Why the value cannot be encoded, null when it can. */
    readonly error = computed(() => this.encoding().error);

    readonly layout = computed<BarcodeLayout | null>(() => {
        const symbol = this.symbol();

        return symbol
            ? layoutBarcode(symbol, {
                  moduleWidth: this.width(),
                  height: this.height(),
                  displayValue: this.displayValue(),
                  fontSize: this.fontSize(),
                  margin: this.margin()
              })
            : null;
    });

    /**
     * The texts in use: the `labels` input, then the `barcode` section of the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<BarcodeLabels>('barcode', BARCODE_DEFAULT_LABELS, this.labels);

    readonly formatName = computed(() => BARCODE_FORMAT_NAMES[this.format()] ?? String(this.format()));

    readonly label = computed(() => {
        if (this.ariaLabelledBy()) return null;
        if (this.ariaLabel()) return this.ariaLabel();

        return `${this.labelOf('barcode')} ${this.formatName()}: ${this.symbol()?.text ?? ''}`;
    });

    readonly reasonText = computed(() => {
        switch (this.error()?.reason) {
            case 'invalid-character':
                return this.labelOf('invalidCharacter');
            case 'invalid-length':
                return this.labelOf('invalidLength');
            case 'invalid-check-digit':
                return this.labelOf('invalidCheckDigit');
            case 'invalid-format':
                return this.labelOf('invalidFormat');
            default:
                return '';
        }
    });

    readonly announcement = computed(() => (this.error() ? `${this.labelOf('invalid')}. ${this.reasonText()}` : ''));

    readonly errorContext = computed<BarcodeErrorTemplateContext>(() => {
        const error = this.error()!;

        return { $implicit: error, reason: error?.reason, message: error?.message };
    });

    readonly dataP = computed(() =>
        this.cn({
            [this.format()]: true,
            invalid: !!this.error()
        })
    );

    /******************** Public methods ********************/

    /**
     * Returns the barcode as an SVG document, with the colors displayed and the text font. Empty when there is nothing to draw.
     * @returns {string} The SVG markup.
     * @group Method
     */
    toSVG(): string {
        const layout = this.layout();

        return layout ? this.toSvgMarkup(layout, this.resolveColors()) : '';
    }

    /**
     * Returns the barcode as a data URL: a PNG image, `scale` times the size displayed, or an SVG document.
     * @param {BarcodeExportType} type - Image format.
     * @param {number} scale - Pixels of the PNG image per pixel displayed, 2 for a sharper image.
     * @returns {Promise<string>} The data URL.
     * @group Method
     */
    async toDataURL(type: BarcodeExportType = 'png', scale: number = 1): Promise<string> {
        if (!isPlatformBrowser(this.platformId)) throw new Error('Barcode: toDataURL() is only available in the browser.');
        const layout = this.layout();

        if (!layout) throw new Error(`Barcode: ${this.error()?.message ?? 'nothing to export.'}`);
        const colors = this.resolveColors();

        if (type === 'svg') return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(this.toSvgMarkup(layout, colors));

        const ratio = scale > 0 ? scale : 1;
        const canvas = this.document.createElement('canvas');

        canvas.width = Math.max(1, Math.round(layout.width * ratio));
        canvas.height = Math.max(1, Math.round(layout.height * ratio));
        const context = canvas.getContext('2d');

        if (!context) throw new Error('Barcode: the canvas is not available.');
        context.scale(canvas.width / layout.width, canvas.height / layout.height);
        context.fillStyle = colors.background;
        context.fillRect(0, 0, layout.width, layout.height);
        context.fillStyle = colors.foreground;
        for (const rect of [...layout.bars, ...layout.bearers]) context.fillRect(rect.x, rect.y, rect.width, rect.height);

        for (const line of layout.texts) {
            context.font = `${line.fontSize}px ${colors.fontFamily}`;
            context.textBaseline = 'alphabetic';

            if (line.x.length > 1) {
                context.textAlign = 'center';
                Array.from(line.text).forEach((char, i) => context.fillText(char, line.x[i], line.y));
            } else {
                context.textAlign = line.anchor === 'middle' ? 'center' : line.anchor === 'end' ? 'right' : 'left';
                context.fillText(line.text, line.x[0], line.y);
            }
        }

        return canvas.toDataURL('image/png');
    }

    /**
     * Downloads the barcode as a PNG or SVG file.
     * @param {string} filename - Name of the file, the extension is added when it is missing.
     * @param {BarcodeExportType} type - Image format.
     * @param {number} scale - Pixels of the PNG image per pixel displayed.
     * @group Method
     */
    async download(filename: string = 'barcode', type: BarcodeExportType = 'png', scale?: number): Promise<void> {
        const url = await this.toDataURL(type, scale);
        const link = this.document.createElement('a');

        link.href = url;
        link.download = filename.toLowerCase().endsWith(`.${type}`) ? filename : `${filename}.${type}`;
        link.style.display = 'none';
        this.document.body.appendChild(link);
        link.click();
        link.remove();
    }

    /******************** Template helpers ********************/

    labelOf(key: keyof BarcodeLabels): string {
        return this.mergedLabels()[key];
    }

    /******************** Export ********************/

    /** Colors and font to export with: the inputs, else the design tokens, resolved to values a canvas accepts. */
    resolveColors(): BarcodeColors {
        return {
            foreground: this.resolveColor(this.color(), $dt('barcode.foreground').name, '#000000'),
            background: this.resolveColor(this.background(), $dt('barcode.background').name, '#ffffff'),
            fontFamily: this.resolveFontFamily()
        };
    }

    private resolveFontFamily(): string {
        const view = isPlatformBrowser(this.platformId) ? this.document.defaultView : null;
        const text = (this.el.nativeElement as HTMLElement).querySelector?.('text');

        return (view && text && view.getComputedStyle(text).fontFamily) || DEFAULT_FONT_FAMILY;
    }

    private resolveColor(value: string | undefined, variable: string, fallback: string): string {
        const host = this.el.nativeElement as HTMLElement;
        const view = isPlatformBrowser(this.platformId) ? this.document.defaultView : null;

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

    private toSvgMarkup(layout: BarcodeLayout, colors: BarcodeColors): string {
        const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const label = this.label() ?? `${this.labelOf('barcode')} ${this.formatName()}: ${this.symbol()?.text ?? ''}`;
        const texts = layout.texts
            .map((line) => `<text x="${line.x.join(' ')}" y="${line.y}" font-size="${line.fontSize}" text-anchor="${line.anchor}" font-family="${escape(colors.fontFamily)}" fill="${escape(colors.foreground)}">${escape(line.text)}</text>`)
            .join('');
        const bearers = layout.bearersPath ? `<path fill="${escape(colors.foreground)}" d="${layout.bearersPath}"/>` : '';

        return (
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${layout.width} ${layout.height}" width="${layout.width}" height="${layout.height}" role="img" aria-label="${escape(label)}">` +
            `<rect width="${layout.width}" height="${layout.height}" fill="${escape(colors.background)}"/>` +
            `<path fill="${escape(colors.foreground)}" shape-rendering="crispEdges" d="${layout.barsPath}"/>` +
            bearers +
            texts +
            `</svg>`
        );
    }
}

@NgModule({
    imports: [Barcode, SharedModule],
    exports: [Barcode, SharedModule]
})
export class BarcodeModule {}
