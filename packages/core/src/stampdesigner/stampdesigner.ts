import { isPlatformBrowser } from '@angular/common';
import { afterNextRender, booleanAttribute, ChangeDetectionStrategy, Component, computed, forwardRef, inject, input, NgModule, numberAttribute, output, signal, viewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { SharedModule } from '@exhaustive-ui/core/api';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { BaseEditableHolder } from '@exhaustive-ui/core/baseeditableholder';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { ButtonDirective } from '@exhaustive-ui/core/button';
import { injectLabels } from '@exhaustive-ui/core/config';
import { ColorPicker } from '@exhaustive-ui/core/colorpicker';
import { DateAdapter } from '@exhaustive-ui/core/date';
import { DatePicker } from '@exhaustive-ui/core/datepicker';
import { Fluid } from '@exhaustive-ui/core/fluid';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { Select } from '@exhaustive-ui/core/select';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { Slider } from '@exhaustive-ui/core/slider';
import { ToggleSwitch } from '@exhaustive-ui/core/toggleswitch';
import type { StampConfig, StampDesignerChangeEvent, StampDesignerExportEvent, StampDesignerLabels, StampDesignerPassThrough, StampExportOptions, StampExportType, StampInk, StampTemplate } from '@exhaustive-ui/core/types/stampdesigner';
import { uuid } from '@exhaustive-ui/utils';
import { Stamp, STAMPDESIGNER_DEFAULT_LABELS } from './stamp';
import { downloadStampFile, formatStampDate, normalizeStampConfig, parseStampDate, STAMP_FONTS, STAMP_INKS, STAMP_TEMPLATES, stampInkColor, stampIsoDate, stampToBlob, stampToDataURL, stampToSVG } from './stamprender';
import { StampDesignerStyle } from './style/stampdesignerstyle';

export const STAMPDESIGNER_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => StampDesigner),
    multi: true
};

/**
 * Default date formats offered by StampDesigner.
 * @group Constants
 */
export const STAMPDESIGNER_DATE_FORMATS = ['dd/MM/yyyy', 'MM/dd/yyyy', 'yyyy-MM-dd', 'd MMM yyyy', 'MMMM d, yyyy'];

const ICONS = {
    up: 'M12 19V5M5 12l7-7 7 7',
    down: 'M12 5v14M19 12l-7 7-7-7',
    remove: 'M18 6 6 18M6 6l12 12'
};

const INKS = Object.keys(STAMP_INKS) as StampInk[];

const format = (text: string, ...values: (string | number)[]) => values.reduce<string>((acc, value, index) => acc.replace(`{${index}}`, String(value)), text);

let keySequence = 0;

const nextKey = () => `l${++keySequence}`;

type LineAction = 'up' | 'down' | 'remove';

/**
 * StampDesigner is an editor of official and company rubber stamps: the user types the texts, picks a shape, a border and an ink, sees a live preview and downloads a PNG or an SVG. Its value is the description of the stamp, in template-driven forms, reactive forms and Signal Forms.
 * @group Components
 */
@Component({
    selector: 'p-stamp-designer, p-stampdesigner',
    standalone: true,
    imports: [FormsModule, SharedModule, BindModule, Stamp, InputText, SelectButton, Select, Slider, ToggleSwitch, ColorPicker, DatePicker, ButtonDirective],
    template: `
        <div [class]="cx('content')" [pBind]="ptm('content')">
            <div [class]="cx('form')" [pBind]="ptm('form')">
                @if (showTemplates() && templates().length) {
                    <fieldset [class]="cx('section')" [disabled]="$disabled()" [pBind]="ptm('section')">
                        <legend [class]="cx('legend')" [pBind]="ptm('legend')">{{ labelOf('templates') }}</legend>
                        <div [class]="cx('templates')" [pBind]="ptm('templates')">
                            @for (template of templates(); track template.id) {
                                <button
                                    pButton
                                    type="button"
                                    size="small"
                                    severity="secondary"
                                    [outlined]="true"
                                    [class]="cx('templateButton')"
                                    [attr.data-p-template]="template.id"
                                    [label]="templateName(template)"
                                    [disabled]="$disabled()"
                                    [pButtonUnstyled]="unstyled()"
                                    (click)="applyTemplate(template)"
                                    [pBind]="ptm('templateButton')"
                                ></button>
                            }
                        </div>
                    </fieldset>
                }

                <fieldset [class]="cx('section')" [pBind]="ptm('section')">
                    <legend [class]="cx('legend')" [pBind]="ptm('legend')">{{ labelOf('text') }}</legend>
                    <div [class]="cx('field')" [pBind]="ptm('field')">
                        <label [class]="cx('label')" [attr.for]="id('top')" [pBind]="ptm('label')">{{ labelOf('topText') }}</label>
                        <input
                            pInputText
                            type="text"
                            [attr.id]="id('top')"
                            [value]="value().topText"
                            [disabled]="$disabled()"
                            [pSize]="size()"
                            [variant]="$variant()"
                            [fluid]="true"
                            maxlength="120"
                            autocomplete="off"
                            [pInputTextUnstyled]="unstyled()"
                            (input)="patch({ topText: inputValue($event) })"
                            (blur)="onModelTouched()"
                        />
                    </div>
                    <div [class]="cx('field')" [pBind]="ptm('field')">
                        <span [class]="cx('label')" [attr.id]="id('lines')" [pBind]="ptm('label')">{{ labelOf('lines') }}</span>
                        <ol [class]="cx('lineList')" [attr.aria-labelledby]="id('lines')" [pBind]="ptm('lineList')">
                            @for (line of lineItems(); track line.key; let i = $index, first = $first, last = $last) {
                                <li [class]="cx('lineItem')" [pBind]="ptm('lineItem')">
                                    <label [class]="cx('lineLabel')" [attr.for]="lineId(i)">{{ lineLabel(i) }}</label>
                                    <input
                                        pInputText
                                        type="text"
                                        [class]="cx('lineInput')"
                                        [attr.id]="lineId(i)"
                                        [attr.data-p-line]="i"
                                        [attr.aria-describedby]="id('linesHint')"
                                        [value]="line.text"
                                        [disabled]="$disabled()"
                                        [pSize]="size()"
                                        [variant]="$variant()"
                                        maxlength="120"
                                        autocomplete="off"
                                        [pInputTextUnstyled]="unstyled()"
                                        (input)="setLine(i, inputValue($event))"
                                        (keydown)="onLineKeydown($event, i)"
                                        (blur)="onModelTouched()"
                                    />
                                    @for (action of lineActions; track action) {
                                        <button
                                            type="button"
                                            [class]="cx('lineButton', { action })"
                                            [attr.data-p-line-action]="action"
                                            [attr.aria-label]="lineActionLabel(action, i)"
                                            [attr.title]="lineActionLabel(action, i)"
                                            [disabled]="$disabled() || (action === 'up' && first) || (action === 'down' && last)"
                                            (click)="onLineAction(action, i)"
                                            [pBind]="ptm('lineButton')"
                                        >
                                            <svg [class]="cx('lineButtonIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                                <path [attr.d]="icons[action]" />
                                            </svg>
                                        </button>
                                    }
                                </li>
                            }
                        </ol>
                        <span [class]="cx('hint')" [attr.id]="id('linesHint')">{{ labelOf('linesHint') }}</span>
                        <button
                            pButton
                            type="button"
                            size="small"
                            severity="secondary"
                            [outlined]="true"
                            [class]="cx('addButton')"
                            data-p-add-line
                            [label]="labelOf('addLine')"
                            [disabled]="$disabled() || value().lines.length >= maxLines()"
                            [pButtonUnstyled]="unstyled()"
                            (click)="addLine()"
                            [pBind]="ptm('addButton')"
                        ></button>
                    </div>
                    <div [class]="cx('field')" [pBind]="ptm('field')">
                        <label [class]="cx('label')" [attr.for]="id('bottom')" [pBind]="ptm('label')">{{ labelOf('bottomText') }}</label>
                        <input
                            pInputText
                            type="text"
                            [attr.id]="id('bottom')"
                            [value]="value().bottomText"
                            [disabled]="$disabled()"
                            [pSize]="size()"
                            [variant]="$variant()"
                            [fluid]="true"
                            maxlength="120"
                            autocomplete="off"
                            [pInputTextUnstyled]="unstyled()"
                            (input)="patch({ bottomText: inputValue($event) })"
                            (blur)="onModelTouched()"
                        />
                    </div>
                    <div [class]="cx('switchField')" [pBind]="ptm('field')">
                        <p-toggle-switch [inputId]="id('showDate')" [ngModel]="hasDate()" [ngModelOptions]="{ standalone: true }" [disabled]="$disabled()" [unstyled]="unstyled()" (ngModelChange)="toggleDate($event)" />
                        <label [class]="cx('label')" [attr.for]="id('showDate')" [pBind]="ptm('label')">{{ labelOf('showDate') }}</label>
                    </div>
                    @if (hasDate()) {
                        <div [class]="cx('row')">
                            <div [class]="cx('field')" [pBind]="ptm('field')">
                                <label [class]="cx('label')" [attr.for]="id('date')" [pBind]="ptm('label')">{{ labelOf('date') }}</label>
                                <p-date-picker
                                    [inputId]="id('date')"
                                    [ngModel]="dateValue()"
                                    [ngModelOptions]="{ standalone: true }"
                                    dateFormat="yy-mm-dd"
                                    appendTo="body"
                                    [fluid]="true"
                                    [disabled]="$disabled()"
                                    [unstyled]="unstyled()"
                                    (ngModelChange)="onDatePicked($event)"
                                />
                            </div>
                            <div [class]="cx('field')" [pBind]="ptm('field')">
                                <label [class]="cx('label')" [attr.for]="id('dateFormat')" [pBind]="ptm('label')">{{ labelOf('dateFormat') }}</label>
                                <p-select
                                    [inputId]="id('dateFormat')"
                                    [options]="dateFormatOptions()"
                                    optionLabel="label"
                                    optionValue="value"
                                    [ngModel]="value().dateFormat"
                                    [ngModelOptions]="{ standalone: true }"
                                    appendTo="body"
                                    [fluid]="true"
                                    [disabled]="$disabled()"
                                    [unstyled]="unstyled()"
                                    (ngModelChange)="patch({ dateFormat: $event })"
                                />
                            </div>
                        </div>
                        <div [class]="cx('field')" [pBind]="ptm('field')">
                            <label [class]="cx('label')" [attr.for]="id('dateLabel')" [pBind]="ptm('label')">{{ labelOf('dateLabel') }}</label>
                            <input
                                pInputText
                                type="text"
                                [attr.id]="id('dateLabel')"
                                [value]="value().dateLabel"
                                [disabled]="$disabled()"
                                [pSize]="size()"
                                [variant]="$variant()"
                                [fluid]="true"
                                maxlength="60"
                                autocomplete="off"
                                [pInputTextUnstyled]="unstyled()"
                                (input)="patch({ dateLabel: inputValue($event) })"
                                (blur)="onModelTouched()"
                            />
                        </div>
                    }
                </fieldset>

                <fieldset [class]="cx('section')" [pBind]="ptm('section')">
                    <legend [class]="cx('legend')" [pBind]="ptm('legend')">{{ labelOf('shape') }}</legend>
                    <div [class]="cx('field')" [pBind]="ptm('field')">
                        <span [class]="cx('label')" [attr.id]="id('shape')" [pBind]="ptm('label')">{{ labelOf('shape') }}</span>
                        <p-select-button
                            [options]="shapeOptions()"
                            optionLabel="label"
                            optionValue="value"
                            [allowEmpty]="false"
                            [ariaLabelledBy]="id('shape')"
                            [ngModel]="value().shape"
                            [ngModelOptions]="{ standalone: true }"
                            [size]="size()"
                            [disabled]="$disabled()"
                            [unstyled]="unstyled()"
                            (ngModelChange)="patch({ shape: $event })"
                        />
                    </div>
                    <div [class]="cx('field')" [pBind]="ptm('field')">
                        <span [class]="cx('label')" [attr.id]="id('borderStyle')" [pBind]="ptm('label')">{{ labelOf('borderStyle') }}</span>
                        <p-select-button
                            [options]="borderOptions()"
                            optionLabel="label"
                            optionValue="value"
                            [allowEmpty]="false"
                            [ariaLabelledBy]="id('borderStyle')"
                            [ngModel]="value().borderStyle"
                            [ngModelOptions]="{ standalone: true }"
                            [size]="size()"
                            [disabled]="$disabled()"
                            [unstyled]="unstyled()"
                            (ngModelChange)="patch({ borderStyle: $event })"
                        />
                    </div>
                    <div [class]="cx('field')" [pBind]="ptm('field')">
                        <span [class]="cx('label')" [attr.id]="id('separator')" [pBind]="ptm('label')">{{ labelOf('separator') }}</span>
                        <p-select-button
                            [options]="separatorOptions()"
                            optionLabel="label"
                            optionValue="value"
                            [allowEmpty]="false"
                            [ariaLabelledBy]="id('separator')"
                            [ngModel]="value().separator"
                            [ngModelOptions]="{ standalone: true }"
                            [size]="size()"
                            [disabled]="$disabled()"
                            [unstyled]="unstyled()"
                            (ngModelChange)="patch({ separator: $event })"
                        />
                    </div>
                    <div [class]="cx('field')" [pBind]="ptm('field')">
                        <label [class]="cx('label')" [attr.for]="id('font')" [pBind]="ptm('label')">{{ labelOf('font') }}</label>
                        <p-select
                            [inputId]="id('font')"
                            [options]="fontOptions()"
                            optionLabel="label"
                            optionValue="value"
                            [ngModel]="value().fontFamily"
                            [ngModelOptions]="{ standalone: true }"
                            appendTo="body"
                            [fluid]="true"
                            [disabled]="$disabled()"
                            [unstyled]="unstyled()"
                            (ngModelChange)="patch({ fontFamily: $event })"
                        />
                    </div>
                    <div [class]="cx('sliderField')" [pBind]="ptm('field')">
                        <span [class]="cx('label')" [attr.id]="id('textScale')" [pBind]="ptm('label')">{{ labelOf('textSize') }}</span>
                        <span [class]="cx('sliderValue')" aria-hidden="true">{{ percent(value().textScale) }}</span>
                        <p-slider
                            [ngModel]="value().textScale * 100"
                            [ngModelOptions]="{ standalone: true }"
                            [min]="50"
                            [max]="150"
                            [step]="5"
                            [ariaLabelledBy]="id('textScale')"
                            [disabled]="$disabled()"
                            [unstyled]="unstyled()"
                            (ngModelChange)="patch({ textScale: $event / 100 })"
                        />
                    </div>
                    <div [class]="cx('sliderField')" [pBind]="ptm('field')">
                        <span [class]="cx('label')" [attr.id]="id('borderWidth')" [pBind]="ptm('label')">{{ labelOf('borderWidth') }}</span>
                        <span [class]="cx('sliderValue')" aria-hidden="true">{{ value().borderWidth }}</span>
                        <p-slider
                            [ngModel]="value().borderWidth"
                            [ngModelOptions]="{ standalone: true }"
                            [min]="1"
                            [max]="8"
                            [step]="0.5"
                            [ariaLabelledBy]="id('borderWidth')"
                            [disabled]="$disabled()"
                            [unstyled]="unstyled()"
                            (ngModelChange)="patch({ borderWidth: $event })"
                        />
                    </div>
                    @if (value().shape === 'rectangle') {
                        <div [class]="cx('sliderField')" [pBind]="ptm('field')">
                            <span [class]="cx('label')" [attr.id]="id('cornerRadius')" [pBind]="ptm('label')">{{ labelOf('cornerRadius') }}</span>
                            <span [class]="cx('sliderValue')" aria-hidden="true">{{ value().cornerRadius }}</span>
                            <p-slider
                                [ngModel]="value().cornerRadius"
                                [ngModelOptions]="{ standalone: true }"
                                [min]="0"
                                [max]="40"
                                [step]="1"
                                [ariaLabelledBy]="id('cornerRadius')"
                                [disabled]="$disabled()"
                                [unstyled]="unstyled()"
                                (ngModelChange)="patch({ cornerRadius: $event })"
                            />
                        </div>
                    }
                </fieldset>

                <fieldset [class]="cx('section')" [pBind]="ptm('section')">
                    <legend [class]="cx('legend')" [pBind]="ptm('legend')">{{ labelOf('ink') }}</legend>
                    <div [class]="cx('field')" [pBind]="ptm('field')">
                        <span [class]="cx('label')" [attr.id]="id('color')" [pBind]="ptm('label')">{{ labelOf('color') }}</span>
                        <div [class]="cx('swatches')" role="radiogroup" [attr.aria-labelledby]="id('color')" [attr.aria-disabled]="$disabled() || undefined" (keydown)="onSwatchKeydown($event)" [pBind]="ptm('swatches')">
                            @for (ink of inks; track ink) {
                                <button
                                    type="button"
                                    role="radio"
                                    [class]="cx('swatch', { ink })"
                                    [attr.data-p-ink]="ink"
                                    [attr.aria-checked]="value().color === ink"
                                    [attr.aria-label]="labelOf(ink)"
                                    [attr.title]="labelOf(ink)"
                                    [attr.tabindex]="ink === rovingInk() ? 0 : -1"
                                    [style.background-color]="inkColors[ink]"
                                    [disabled]="$disabled()"
                                    (click)="patch({ color: ink })"
                                    [pBind]="ptm('swatch')"
                                ></button>
                            }
                        </div>
                    </div>
                    <div [class]="cx('switchField')" [pBind]="ptm('field')">
                        <p-color-picker [inputId]="id('customColor')" [ngModel]="inkHex()" [ngModelOptions]="{ standalone: true }" appendTo="body" [disabled]="$disabled()" [unstyled]="unstyled()" (ngModelChange)="patch({ color: $event })" />
                        <label [class]="cx('label')" [attr.for]="id('customColor')" [pBind]="ptm('label')">{{ labelOf('customColor') }}</label>
                    </div>
                    <div [class]="cx('sliderField')" [pBind]="ptm('field')">
                        <span [class]="cx('label')" [attr.id]="id('opacity')" [pBind]="ptm('label')">{{ labelOf('opacity') }}</span>
                        <span [class]="cx('sliderValue')" aria-hidden="true">{{ percent(value().opacity) }}</span>
                        <p-slider
                            [ngModel]="value().opacity * 100"
                            [ngModelOptions]="{ standalone: true }"
                            [min]="20"
                            [max]="100"
                            [step]="5"
                            [ariaLabelledBy]="id('opacity')"
                            [disabled]="$disabled()"
                            [unstyled]="unstyled()"
                            (ngModelChange)="patch({ opacity: $event / 100 })"
                        />
                    </div>
                    <div [class]="cx('sliderField')" [pBind]="ptm('field')">
                        <span [class]="cx('label')" [attr.id]="id('rotation')" [pBind]="ptm('label')">{{ labelOf('rotation') }}</span>
                        <span [class]="cx('sliderValue')" aria-hidden="true">{{ value().rotation }}°</span>
                        <p-slider
                            [ngModel]="value().rotation"
                            [ngModelOptions]="{ standalone: true }"
                            [min]="-30"
                            [max]="30"
                            [step]="1"
                            [ariaLabelledBy]="id('rotation')"
                            [disabled]="$disabled()"
                            [unstyled]="unstyled()"
                            (ngModelChange)="patch({ rotation: $event })"
                        />
                    </div>
                    <div [class]="cx('switchField')" [pBind]="ptm('field')">
                        <p-toggle-switch [inputId]="id('texture')" [ngModel]="value().texture" [ngModelOptions]="{ standalone: true }" [disabled]="$disabled()" [unstyled]="unstyled()" (ngModelChange)="patch({ texture: $event })" />
                        <label [class]="cx('label')" [attr.for]="id('texture')" [pBind]="ptm('label')">{{ labelOf('texture') }}</label>
                    </div>
                    @if (value().texture) {
                        <div [class]="cx('sliderField')" [pBind]="ptm('field')">
                            <span [class]="cx('label')" [attr.id]="id('textureIntensity')" [pBind]="ptm('label')">{{ labelOf('textureIntensity') }}</span>
                            <span [class]="cx('sliderValue')" aria-hidden="true">{{ percent(value().textureIntensity) }}</span>
                            <p-slider
                                [ngModel]="value().textureIntensity * 100"
                                [ngModelOptions]="{ standalone: true }"
                                [min]="0"
                                [max]="100"
                                [step]="5"
                                [ariaLabelledBy]="id('textureIntensity')"
                                [disabled]="$disabled()"
                                [unstyled]="unstyled()"
                                (ngModelChange)="patch({ textureIntensity: $event / 100 })"
                            />
                        </div>
                    }
                </fieldset>
            </div>

            <div [class]="cx('aside')" [pBind]="ptm('aside')">
                <div [class]="cx('preview')" [pBind]="ptm('preview')">
                    <p-stamp #stamp [value]="shownValue()" [labels]="mergedLabels()" [pt]="ptm('pcStamp')" [unstyled]="unstyled()" />
                </div>
                @if (showExport()) {
                    <div [class]="cx('exports')" role="group" [attr.aria-label]="labelOf('export')" [pBind]="ptm('exports')">
                        <button
                            pButton
                            type="button"
                            size="small"
                            [class]="cx('exportButton')"
                            data-p-export="png"
                            [label]="labelOf('downloadPng')"
                            [disabled]="$disabled()"
                            [pButtonUnstyled]="unstyled()"
                            (click)="download('png')"
                            [pBind]="ptm('exportButton')"
                        ></button>
                        <button
                            pButton
                            type="button"
                            size="small"
                            severity="secondary"
                            [outlined]="true"
                            [class]="cx('exportButton')"
                            data-p-export="svg"
                            [label]="labelOf('downloadSvg')"
                            [disabled]="$disabled()"
                            [pButtonUnstyled]="unstyled()"
                            (click)="download('svg')"
                            [pBind]="ptm('exportButton')"
                        ></button>
                    </div>
                }
            </div>
        </div>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
    `,
    providers: [STAMPDESIGNER_VALUE_ACCESSOR, StampDesignerStyle, { provide: PARENT_INSTANCE, useExisting: StampDesigner }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        role: 'group',
        '[attr.aria-label]': 'ariaLabelledBy() ? undefined : ariaLabel() || labelOf("designer")',
        '[attr.aria-labelledby]': 'ariaLabelledBy()',
        '[attr.aria-invalid]': '$invalid() || undefined'
    },
    hostDirectives: [Bind]
})
export class StampDesigner extends BaseEditableHolder<StampDesignerPassThrough> {
    componentName = 'StampDesigner';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(StampDesignerStyle);

    private readonly dateAdapter = inject(DateAdapter);

    pcFluid: Fluid | null = inject(Fluid, { optional: true, host: true, skipSelf: true });

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
    }

    /******************** Inputs ********************/

    /**
     * Ready-made stamps offered above the fields.
     * @group Props
     */
    readonly templates = input<StampTemplate[]>(STAMP_TEMPLATES);
    /**
     * Whether the templates are shown.
     * @defaultValue true
     * @group Props
     */
    readonly showTemplates = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the download buttons are shown under the preview.
     * @defaultValue true
     * @group Props
     */
    readonly showExport = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Width of the downloaded images, in CSS pixels.
     * @defaultValue 512
     * @group Props
     */
    readonly exportSize = input<number, unknown>(512, { transform: numberAttribute });
    /**
     * Pixel density of the downloaded PNG image: 2 gives a 1024 pixel wide image for a 512 export size.
     * @defaultValue 2
     * @group Props
     */
    readonly exportScale = input<number, unknown>(2, { transform: numberAttribute });
    /**
     * Name of the downloaded files, without the extension.
     * @defaultValue 'stamp'
     * @group Props
     */
    readonly filename = input<string>('stamp');
    /**
     * Maximum number of centre lines.
     * @defaultValue 8
     * @group Props
     */
    readonly maxLines = input<number, unknown>(8, { transform: numberAttribute });
    /**
     * Date formats offered in the date format list.
     * @group Props
     */
    readonly dateFormats = input<string[]>(STAMPDESIGNER_DATE_FORMATS);
    /**
     * Size of the fields.
     * @group Props
     */
    readonly size = input<'small' | 'large' | undefined>();
    /**
     * Specifies the input variant of the fields.
     * @group Props
     */
    readonly variant = input<'filled' | 'outlined' | undefined>();
    /**
     * Spans 100% width of the container when enabled.
     * @defaultValue undefined
     * @group Props
     */
    readonly fluid = input(undefined, { transform: booleanAttribute });
    /**
     * Texts of the component, merged with the `stampDesigner` section of the translation and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<StampDesignerLabels> | undefined>();
    /**
     * Accessible name of the component, used instead of the Stamp designer label.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the component.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the stamp changes.
     * @param {StampDesignerChangeEvent} event - Custom change event.
     * @group Emits
     */
    readonly onChange = output<StampDesignerChangeEvent>();
    /**
     * Callback to invoke when the stamp is downloaded with a button of the component or with download().
     * @param {StampDesignerExportEvent} event - Custom export event.
     * @group Emits
     */
    readonly onExport = output<StampDesignerExportEvent>();

    readonly stampViewChild = viewChild<Stamp>('stamp');

    /******************** State ********************/

    /**
     * The description of the stamp being designed, with every property set.
     */
    readonly value = signal<Required<StampConfig>>(normalizeStampConfig(null));

    /** Stable keys of the centre lines, for the rendering and the focus. */
    readonly keys = signal<string[]>([]);

    readonly announcement = signal('');

    /** The centre lines with their stable keys. */
    readonly lineItems = computed(() => {
        const keys = this.keys();
        return this.value().lines.map((text, index) => ({ key: keys[index] ?? `i${index}`, text }));
    });

    readonly uid = uuid('pn_id_');

    readonly icons = ICONS;

    readonly inks = INKS;

    readonly inkColors = STAMP_INKS;

    readonly lineActions: LineAction[] = ['up', 'down', 'remove'];

    /**
     * Texts of the component: the labels input, then the `stampDesigner` section of the translation, then English.
     */
    readonly mergedLabels = injectLabels<StampDesignerLabels>('stampDesigner', STAMPDESIGNER_DEFAULT_LABELS, this.labels);

    readonly fontOptions = computed(() => {
        const labels = this.mergedLabels() as unknown as Record<string, string | undefined>;
        return Object.entries(STAMP_FONTS).map(([value, font]) => ({ value, label: labels[`font${value.charAt(0).toUpperCase()}${value.slice(1)}`] ?? font.label }));
    });

    readonly shapeOptions = computed(() => (['round', 'oval', 'rectangle'] as const).map((value) => ({ value, label: this.labelOf(value) })));

    readonly borderOptions = computed(() => (['single', 'double', 'dashed'] as const).map((value) => ({ value, label: this.labelOf(value) })));

    readonly separatorOptions = computed(() => (['none', 'star', 'dot', 'diamond'] as const).map((value) => ({ value, label: this.labelOf(value) })));

    readonly dateFormatOptions = computed(() => {
        const sample = this.shownValue().date ?? stampIsoDate(new Date(2026, 11, 2));
        return this.dateFormats().map((value) => ({ value, label: formatStampDate(sample, value, this.value().dateLocale) }));
    });

    readonly hasDate = computed(() => !!parseStampDate(this.shownValue().date));

    /** The date for the DatePicker: midnight of the stamped day in the display zone of the DateAdapter. */
    readonly dateValue = computed(() => {
        const date = parseStampDate(this.shownValue().date);
        return date ? this.dateAdapter.fromParts({ year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() }) : null;
    });

    /** The value as the stamp shows it: a date with a time (a Date, an ISO instant, a value of the DateAdapter) becomes its calendar day in the display zone. */
    readonly shownValue = computed<Required<StampConfig>>(() => {
        const value = this.value();
        const day = this.calendarDay(value.date);
        return day === value.date ? value : { ...value, date: day };
    });

    readonly inkHex = computed(() => {
        const color = stampInkColor(this.value().color);
        return /^#[0-9a-f]{6}$/i.test(color) ? color : STAMP_INKS.blue;
    });

    /** The swatch in the tab sequence: the checked one, or the first. */
    readonly rovingInk = computed(() => (INKS.includes(this.value().color as StampInk) ? (this.value().color as StampInk) : INKS[0]));

    readonly $variant = computed(() => this.variant() || this.config.inputVariant());

    get hasFluid() {
        return this.fluid() ?? !!this.pcFluid;
    }

    readonly dataP = computed(() =>
        this.cn({
            [this.value().shape]: true,
            invalid: this.$invalid(),
            disabled: this.$disabled(),
            fluid: this.hasFluid,
            [this.size() as string]: !!this.size()
        })
    );

    /******************** Template helpers ********************/

    labelOf(key: keyof StampDesignerLabels): string {
        return this.mergedLabels()[key];
    }

    id(name: string): string {
        return `${this.uid}_${name}`;
    }

    lineId(index: number): string {
        return `${this.uid}_line_${index}`;
    }

    lineLabel(index: number): string {
        return format(this.labelOf('line'), index + 1);
    }

    lineActionLabel(action: LineAction, index: number): string {
        return format(this.labelOf(action === 'up' ? 'moveUp' : action === 'down' ? 'moveDown' : 'removeLine'), index + 1);
    }

    templateName(template: StampTemplate): string {
        return (this.mergedLabels() as unknown as Record<string, string>)[template.id] ?? template.label;
    }

    percent(value: number): string {
        return `${Math.round(value * 100)}%`;
    }

    inputValue(event: Event): string {
        return (event.target as HTMLInputElement).value;
    }

    /******************** Public methods ********************/

    /**
     * Changes some properties of the stamp and updates the value.
     * @param {Partial<StampConfig>} changes - The new properties.
     * @group Method
     */
    patch(changes: Partial<StampConfig>) {
        if (this.$disabled()) return;
        this.commit({ ...this.value(), ...changes });
    }

    /**
     * Replaces the stamp by a template; a dated template gets the date of the day.
     * @param {StampTemplate | string} template - The template or its id.
     * @group Method
     */
    applyTemplate(template: StampTemplate | string) {
        const found = typeof template === 'string' ? this.templates().find((item) => item.id === template) : template;
        if (!found || this.$disabled()) return;
        const config = { ...normalizeStampConfig(null), ...found.config, date: found.dated ? this.today() : (found.config.date ?? null) };
        this.keys.set((config.lines ?? []).map(() => nextKey()));
        this.commit(config);
        this.announce(format(this.labelOf('templateApplied'), this.templateName(found)));
    }

    /**
     * Adds an empty centre line and moves the focus to it.
     * @param {number} index - Position of the new line, at the end by default.
     * @group Method
     */
    addLine(index?: number) {
        const lines = this.value().lines;
        if (this.$disabled() || lines.length >= this.maxLines()) return;
        const at = index == null ? lines.length : Math.max(0, Math.min(index, lines.length));
        const next = [...lines];
        next.splice(at, 0, '');
        const keys = [...this.syncedKeys()];
        keys.splice(at, 0, nextKey());
        this.keys.set(keys);
        this.commit({ ...this.value(), lines: next });
        this.announce(format(this.labelOf('lineAdded'), at + 1));
        this.focusLater(`[data-p-line="${at}"]`);
    }

    /**
     * Removes a centre line.
     * @param {number} index - Position of the line.
     * @group Method
     */
    removeLine(index: number) {
        const lines = this.value().lines;
        if (this.$disabled() || index < 0 || index >= lines.length) return;
        const keys = [...this.syncedKeys()];
        keys.splice(index, 1);
        this.keys.set(keys);
        this.commit({ ...this.value(), lines: lines.filter((_, i) => i !== index) });
        this.announce(format(this.labelOf('lineRemoved'), index + 1));
    }

    /**
     * Moves a centre line up or down.
     * @param {number} index - Position of the line.
     * @param {number} offset - -1 to move it up, 1 to move it down.
     * @group Method
     */
    moveLine(index: number, offset: number): number {
        const lines = [...this.value().lines];
        const target = index + offset;
        if (this.$disabled() || index < 0 || index >= lines.length || target < 0 || target >= lines.length) return index;
        const keys = [...this.syncedKeys()];
        [lines[index], lines[target]] = [lines[target], lines[index]];
        [keys[index], keys[target]] = [keys[target], keys[index]];
        this.keys.set(keys);
        this.commit({ ...this.value(), lines });
        this.announce(format(this.labelOf('lineMoved'), target + 1, lines.length));
        return target;
    }

    /**
     * The stamp as an SVG document.
     * @param {StampExportOptions} options - Width and background.
     * @group Method
     */
    toSVG(options: Pick<StampExportOptions, 'size' | 'background'> = {}): string {
        return stampToSVG(this.shownValue(), { size: this.exportSize(), ...options });
    }

    /**
     * The stamp as a data URL: an SVG document, or a PNG image with a transparent background, in the browser only.
     * @param {StampExportType} type - Image format.
     * @param {StampExportOptions} options - Width, pixel density and background.
     * @group Method
     */
    toDataURL(type: StampExportType = 'png', options: StampExportOptions = {}): Promise<string> {
        if (type === 'png' && !isPlatformBrowser(this.platformId)) return Promise.reject(new Error('StampDesigner: PNG export is only available in the browser.'));
        return stampToDataURL(this.shownValue(), type, { size: this.exportSize(), scale: this.exportScale(), ...options });
    }

    /**
     * The stamp as a Blob, to upload: an SVG document, or a PNG image with a transparent background, in the browser only.
     * @param {StampExportType} type - Image format.
     * @param {StampExportOptions} options - Width, pixel density and background.
     * @group Method
     */
    toBlob(type: StampExportType = 'png', options: StampExportOptions = {}): Promise<Blob> {
        if (type === 'png' && !isPlatformBrowser(this.platformId)) return Promise.reject(new Error('StampDesigner: PNG export is only available in the browser.'));
        return stampToBlob(this.shownValue(), type, { size: this.exportSize(), scale: this.exportScale(), ...options });
    }

    /**
     * Downloads the stamp as a PNG or SVG file and emits onExport.
     * @param {StampExportType} type - Image format.
     * @param {StampExportOptions} options - Width, pixel density and background.
     * @group Method
     */
    async download(type: StampExportType = 'png', options: StampExportOptions = {}): Promise<void> {
        const dataUrl = await this.toDataURL(type, options);
        const filename = `${this.filename() || 'stamp'}.${type}`;
        downloadStampFile(this.document, dataUrl, filename);
        this.announce(format(this.labelOf('exported'), filename));
        this.onExport.emit({ type, filename, dataUrl, value: this.value() });
    }

    /******************** Events ********************/

    setLine(index: number, text: string) {
        const lines = [...this.value().lines];
        lines[index] = text;
        this.patch({ lines });
    }

    toggleDate(on: boolean) {
        this.patch({ date: on ? (this.value().date ?? this.today()) : null });
        this.onModelTouched();
    }

    /** Stores the picked day (a Date, an ISO text or a value of the DateAdapter) as yyyy-MM-dd, read in the display zone. */
    onDatePicked(date: unknown) {
        const read = this.dateAdapter.deserialize(date);
        if (read !== null) {
            this.patch({ date: this.dateAdapter.toIsoDate(read) });
        }
    }

    /** Today in the display zone of the DateAdapter, as yyyy-MM-dd. */
    private today(): string {
        return this.dateAdapter.toIsoDate(this.dateAdapter.now());
    }

    /** The calendar day of a stamp date in the display zone: a yyyy-MM-dd text is kept, a date with a time is read by the DateAdapter. */
    private calendarDay(date: unknown): string | Date | null {
        if (date === null || date === undefined || date === '') return null;
        if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date.trim())) return date;
        const read = this.dateAdapter.deserialize(date);
        return read === null ? (date as string | Date) : this.dateAdapter.toIsoDate(read);
    }

    onLineAction(action: LineAction, index: number) {
        if (action === 'remove') {
            this.removeLine(index);
            const count = this.value().lines.length;
            this.focusLater(count ? `[data-p-line="${Math.min(index, count - 1)}"]` : '[data-p-add-line]');
            return;
        }
        const target = this.moveLine(index, action === 'up' ? -1 : 1);
        if (target === index) return;
        const count = this.value().lines.length;
        const stillEnabled = action === 'up' ? target > 0 : target < count - 1;
        const button = stillEnabled ? action : action === 'up' ? 'down' : 'up';
        this.focusLater(`li:nth-child(${target + 1}) [data-p-line-action="${button}"]`);
        this.onModelTouched();
    }

    onLineKeydown(event: KeyboardEvent, index: number) {
        const input = event.target as HTMLInputElement;
        if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey) {
            event.preventDefault();
            this.addLine(index + 1);
        } else if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
            event.preventDefault();
            const target = this.moveLine(index, event.key === 'ArrowUp' ? -1 : 1);
            if (target !== index) this.focusLater(`[data-p-line="${target}"]`);
        } else if (event.key === 'Backspace' && input.value === '' && this.value().lines.length > 1) {
            event.preventDefault();
            this.removeLine(index);
            this.focusLater(`[data-p-line="${Math.max(0, index - 1)}"]`);
        }
    }

    onSwatchKeydown(event: KeyboardEvent) {
        const current = INKS.indexOf(this.rovingInk());
        const rtl = this.isRtl();
        let next: number;
        switch (event.key) {
            case 'ArrowRight':
                next = rtl ? current - 1 : current + 1;
                break;
            case 'ArrowDown':
                next = current + 1;
                break;
            case 'ArrowLeft':
                next = rtl ? current + 1 : current - 1;
                break;
            case 'ArrowUp':
                next = current - 1;
                break;
            case 'Home':
                next = 0;
                break;
            case 'End':
                next = INKS.length - 1;
                break;
            default:
                return;
        }
        event.preventDefault();
        const ink = INKS[(next + INKS.length) % INKS.length];
        this.patch({ color: ink });
        this.focusLater(`[data-p-ink="${ink}"]`);
    }

    /******************** Forms ********************/

    writeControlValue(value: any, setModelValue: (value: any) => void): void {
        const config = normalizeStampConfig(value && typeof value === 'object' ? value : null);
        this.value.set(config);
        this.keys.set(config.lines.map(() => nextKey()));
        setModelValue(value ?? null);
    }

    /******************** Internals ********************/

    private syncedKeys(): string[] {
        const keys = this.keys();
        const count = this.value().lines.length;
        return keys.length === count ? keys : Array.from({ length: count }, (_, i) => keys[i] ?? nextKey());
    }

    private commit(next: StampConfig) {
        const value = normalizeStampConfig(next);
        if (this.keys().length !== value.lines.length) {
            this.keys.set(Array.from({ length: value.lines.length }, (_, i) => this.keys()[i] ?? nextKey()));
        }
        this.value.set(value);
        this.writeModelValue(value);
        this.onModelChange(value);
        this.onChange.emit({ value });
    }

    private announce(message: string) {
        this.announcement.set(this.announcement() === message ? `${message} ` : message);
    }

    private focusLater(selector: string) {
        if (!isPlatformBrowser(this.platformId)) return;
        afterNextRender(
            () => {
                (this.el.nativeElement as HTMLElement).querySelector<HTMLElement>(selector)?.focus();
            },
            { injector: this.injector }
        );
    }

    private isRtl(): boolean {
        const view = this.document.defaultView;
        return !!view && view.getComputedStyle(this.el.nativeElement).direction === 'rtl';
    }
}

@NgModule({
    imports: [StampDesigner, Stamp, SharedModule],
    exports: [StampDesigner, Stamp, SharedModule]
})
export class StampDesignerModule {}
