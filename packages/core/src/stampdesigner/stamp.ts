import { isPlatformBrowser } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, inject, input, NgModule, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { formatMessage, injectLabels } from '@exhaustive-ui/core/config';
import type { StampConfig, StampDesignerLabels, StampExportOptions, StampExportType, StampPassThrough } from '@exhaustive-ui/core/types/stampdesigner';
import { uuid } from '@exhaustive-ui/utils';
import { downloadStampFile, stampLayout, stampTexts, stampToBlob, stampToDataURL, stampToSVG } from './stamprender';
import { StampStyle } from './style/stampdesignerstyle';

/**
 * Default texts of Stamp and StampDesigner.
 * @group Constants
 */
export const STAMPDESIGNER_DEFAULT_LABELS: StampDesignerLabels = {
    stamp: 'Stamp',
    stampName: '{0}: {1}',
    emptyStamp: 'Empty stamp',
    designer: 'Stamp designer',
    preview: 'Preview',
    templates: 'Templates',
    company: 'Company',
    paid: 'Paid',
    received: 'Received',
    approved: 'Approved',
    confidential: 'Confidential',
    templateApplied: 'Template applied: {0}',
    text: 'Text',
    topText: 'Top text',
    bottomText: 'Bottom text',
    lines: 'Centre lines',
    line: 'Line {0}',
    addLine: 'Add line',
    removeLine: 'Remove line {0}',
    moveUp: 'Move line {0} up',
    moveDown: 'Move line {0} down',
    lineAdded: 'Line {0} added',
    lineRemoved: 'Line {0} removed',
    lineMoved: 'Line moved to position {0} of {1}',
    linesHint: 'Enter adds a line, Alt with the up or down arrow moves it.',
    date: 'Date',
    showDate: 'Add a date',
    dateLabel: 'Date text',
    dateFormat: 'Date format',
    shape: 'Shape',
    round: 'Round',
    oval: 'Oval',
    rectangle: 'Rectangle',
    separator: 'Separator',
    none: 'None',
    star: 'Star',
    dot: 'Dot',
    diamond: 'Diamond',
    border: 'Border',
    borderStyle: 'Border style',
    single: 'Single',
    double: 'Double',
    dashed: 'Dashed',
    borderWidth: 'Border width',
    cornerRadius: 'Corner radius',
    font: 'Font',
    fontSans: 'Sans serif',
    fontSerif: 'Serif',
    fontMono: 'Typewriter',
    fontRounded: 'Wide',
    fontCondensed: 'Condensed',
    fontSlab: 'Slab',
    textSize: 'Text size',
    ink: 'Ink',
    color: 'Ink color',
    blue: 'Blue',
    red: 'Red',
    black: 'Black',
    green: 'Green',
    violet: 'Violet',
    customColor: 'Custom color',
    rotation: 'Rotation',
    opacity: 'Opacity',
    texture: 'Worn ink',
    textureIntensity: 'Wear',
    export: 'Export',
    downloadPng: 'Download PNG',
    downloadSvg: 'Download SVG',
    exported: '{0} downloaded'
};

/**
 * Stamp draws an official or company rubber stamp from a description, in SVG: a round, oval or rectangular border, texts curved along the arcs, centre lines, a date and an ink color, fitted so that no text overflows. It renders on the server and exports to SVG and PNG.
 * @group Components
 */
@Component({
    selector: 'p-stamp',
    standalone: true,
    imports: [SharedModule, BindModule],
    template: `
        <svg [class]="cx('svg')" xmlns="http://www.w3.org/2000/svg" [attr.viewBox]="layout().viewBox" [attr.width]="layout().width" [attr.height]="layout().height" aria-hidden="true" focusable="false" [pBind]="ptm('svg')">
            <defs>
                @if (layout().filter; as filter) {
                    <filter [attr.id]="filter.id" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
                        <feTurbulence type="fractalNoise" [attr.baseFrequency]="filter.frequency" numOctaves="3" [attr.seed]="filter.seed" result="noise" />
                        <feColorMatrix in="noise" type="matrix" [attr.values]="'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ' + filter.slope + ' 0 0 0 ' + filter.intercept" result="mask" />
                        <feComposite in="SourceGraphic" in2="mask" operator="in" result="worn" />
                        <feDisplacementMap in="worn" in2="noise" [attr.scale]="filter.displacement" xChannelSelector="R" yChannelSelector="G" />
                    </filter>
                }
                @for (arc of layout().arcs; track arc.id) {
                    <path [attr.id]="arc.id" [attr.d]="arc.d" fill="none" />
                }
            </defs>
            <g [attr.transform]="layout().transform" [attr.filter]="layout().filter ? 'url(#' + layout().filter!.id + ')' : null" [attr.opacity]="layout().opacity">
                @for (shape of layout().shapes; track $index) {
                    @switch (shape.kind) {
                        @case ('ellipse') {
                            <ellipse
                                [attr.cx]="$any(shape).cx"
                                [attr.cy]="$any(shape).cy"
                                [attr.rx]="$any(shape).rx"
                                [attr.ry]="$any(shape).ry"
                                fill="none"
                                [attr.stroke]="layout().color"
                                [attr.stroke-width]="$any(shape).strokeWidth"
                                [attr.stroke-dasharray]="$any(shape).dash"
                            />
                        }
                        @case ('rect') {
                            <rect
                                [attr.x]="$any(shape).x"
                                [attr.y]="$any(shape).y"
                                [attr.width]="$any(shape).width"
                                [attr.height]="$any(shape).height"
                                [attr.rx]="$any(shape).rx"
                                fill="none"
                                [attr.stroke]="layout().color"
                                [attr.stroke-width]="$any(shape).strokeWidth"
                                [attr.stroke-dasharray]="$any(shape).dash"
                            />
                        }
                        @case ('line') {
                            <line [attr.x1]="$any(shape).x1" [attr.y1]="$any(shape).y1" [attr.x2]="$any(shape).x2" [attr.y2]="$any(shape).y2" [attr.stroke]="layout().color" [attr.stroke-width]="$any(shape).strokeWidth" />
                        }
                        @default {
                            <path [attr.d]="$any(shape).d" [attr.fill]="layout().color" />
                        }
                    }
                }
                @for (text of layout().texts; track $index) {
                    @if (text.pathId) {
                        <text
                            [attr.data-p-role]="text.role"
                            [attr.font-family]="layout().fontFamily"
                            [attr.font-size]="text.fontSize"
                            [attr.font-weight]="text.fontWeight"
                            [attr.fill]="layout().color"
                            text-anchor="middle"
                            [attr.direction]="text.rtl ? 'rtl' : null"
                        >
                            <textPath [attr.href]="'#' + text.pathId" startOffset="50%" [attr.textLength]="text.textLength" [attr.lengthAdjust]="text.lengthAdjust">{{ text.value }}</textPath>
                        </text>
                    } @else {
                        <!-- prettier-ignore -->
                        <text
                            [attr.data-p-role]="text.role"
                            [attr.x]="text.x"
                            [attr.y]="text.y"
                            [attr.font-family]="layout().fontFamily"
                            [attr.font-size]="text.fontSize"
                            [attr.font-weight]="text.fontWeight"
                            [attr.fill]="layout().color"
                            text-anchor="middle"
                            [attr.direction]="text.rtl ? 'rtl' : null"
                            [attr.textLength]="text.textLength"
                            [attr.lengthAdjust]="text.lengthAdjust"
                        >{{ text.value }}</text>
                    }
                }
            </g>
        </svg>
    `,
    providers: [StampStyle, { provide: PARENT_INSTANCE, useExisting: Stamp }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.role]': "decorative() ? null : 'img'",
        '[attr.aria-label]': 'decorative() ? null : accessibleName()',
        '[attr.aria-hidden]': 'decorative() || null',
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class Stamp extends BaseComponent<StampPassThrough> {
    componentName = 'Stamp';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(StampStyle);

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
    }

    /**
     * Description of the stamp: shape, texts, border, font and ink.
     * @group Props
     */
    readonly value = input<StampConfig | null | undefined>();
    /**
     * Accessible name of the stamp. Defaults to "Stamp" followed by its texts.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Whether the stamp is decoration only, hidden from assistive technologies.
     * @defaultValue false
     * @group Props
     */
    readonly decorative = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Texts of the accessible name, merged with the `stampDesigner` section of the translation and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<StampDesignerLabels> | undefined>();

    readonly uid = uuid('pn_id_');

    /**
     * The computed drawing of the stamp.
     */
    readonly layout = computed(() => stampLayout(this.value(), this.uid));

    /**
     * Texts of the component: the labels input, then the `stampDesigner` section of the translation, then English.
     */
    readonly mergedLabels = injectLabels<StampDesignerLabels>('stampDesigner', STAMPDESIGNER_DEFAULT_LABELS, this.labels);

    readonly accessibleName = computed(() => {
        if (this.ariaLabel()) return this.ariaLabel();
        const labels = this.mergedLabels();
        const texts = stampTexts(this.value() ?? {});
        return texts.length ? formatMessage(labels.stampName, [labels.stamp, texts.join(', ')]) : labels.emptyStamp;
    });

    readonly dataP = computed(() => this.cn({ [this.value()?.shape ?? 'round']: true }));

    /**
     * The stamp as an SVG document, available on the server too.
     * @param {StampExportOptions} options - Width and background.
     * @group Method
     */
    toSVG(options: Pick<StampExportOptions, 'size' | 'background'> = {}): string {
        return stampToSVG(this.value(), options);
    }

    /**
     * The stamp as a data URL: an SVG document, or a PNG image with a transparent background, in the browser only.
     * @param {StampExportType} type - Image format.
     * @param {StampExportOptions} options - Width, pixel density and background.
     * @group Method
     */
    toDataURL(type: StampExportType = 'png', options: StampExportOptions = {}): Promise<string> {
        if (type === 'png' && !isPlatformBrowser(this.platformId)) return Promise.reject(new Error('Stamp: PNG export is only available in the browser.'));
        return stampToDataURL(this.value(), type, options);
    }

    /**
     * The stamp as a Blob, to upload: an SVG document, or a PNG image with a transparent background, in the browser only.
     * @param {StampExportType} type - Image format.
     * @param {StampExportOptions} options - Width, pixel density and background.
     * @group Method
     */
    toBlob(type: StampExportType = 'png', options: StampExportOptions = {}): Promise<Blob> {
        if (type === 'png' && !isPlatformBrowser(this.platformId)) return Promise.reject(new Error('Stamp: PNG export is only available in the browser.'));
        return stampToBlob(this.value(), type, options);
    }

    /**
     * Downloads the stamp as a PNG or SVG file.
     * @param {string} filename - Name of the file, the extension is added when it is missing.
     * @param {StampExportType} type - Image format.
     * @param {StampExportOptions} options - Width, pixel density and background.
     * @group Method
     */
    async download(filename: string = 'stamp', type: StampExportType = 'png', options: StampExportOptions = {}): Promise<string> {
        const url = await this.toDataURL(type, options);
        downloadStampFile(this.document, url, filename.toLowerCase().endsWith(`.${type}`) ? filename : `${filename}.${type}`);
        return url;
    }
}

@NgModule({
    imports: [Stamp, SharedModule],
    exports: [Stamp, SharedModule]
})
export class StampModule {}
