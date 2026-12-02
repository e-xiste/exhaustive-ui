import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, contentChildren, HostAttributeToken, inject, input, NgModule, numberAttribute, TemplateRef, ViewEncapsulation } from '@angular/core';
import { PrimeTemplate, SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import type { ProgressCircleContentTemplateContext, ProgressCircleMode, ProgressCirclePassThrough, ProgressCircleSeverity, ProgressCircleSize } from '@exhaustive-ui/core/types/progresscircle';
import { ProgressCircleStyle } from './style/progresscirclestyle';

/** Length of every circle of the SVG, set with `pathLength`: dash lengths are percentages of the ring. */
const RING = 100;

/** Largest number of segments: beyond it the gaps eat the ring. */
const MAX_SEGMENTS = 100;

/** One arc of the ring: where it starts and how long its track and its filled part are, in percent of the ring. */
export interface ProgressCircleArc {
    start: number;
    length: number;
    filled: number;
}

const toOptionalNumber = (value: unknown): number | undefined => {
    if (value === null || value === undefined || value === '') return undefined;
    const n = numberAttribute(value);

    return Number.isFinite(n) ? n : undefined;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * ProgressCircle shows the progress of a task as a ring that fills up, with the value or any content in its center, steps as segments and an indeterminate mode.
 * @group Components
 */
@Component({
    selector: 'p-progress-circle, p-progresscircle',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule],
    template: `
        <svg [class]="cx('svg')" viewBox="0 0 100 100" aria-hidden="true" focusable="false" [pBind]="ptm('svg')">
            <g transform="rotate(-90 50 50)">
                @for (arc of arcs(); track $index) {
                    <circle
                        [class]="cx('track')"
                        cx="50"
                        cy="50"
                        [attr.r]="radius()"
                        [attr.pathLength]="ring"
                        fill="none"
                        stroke="currentColor"
                        stroke-opacity="0.2"
                        [attr.stroke-width]="stroke()"
                        [attr.stroke-linecap]="capOf(arc.length)"
                        [attr.stroke-dasharray]="segmented() ? arc.length + ' ' + ring : null"
                        [attr.stroke-dashoffset]="segmented() ? -arc.start : null"
                        [style.stroke]="trackColor()"
                        [pBind]="ptm('track')"
                    />
                }
                @for (arc of arcs(); track $index) {
                    <circle
                        [class]="cx('indicator')"
                        cx="50"
                        cy="50"
                        [attr.r]="radius()"
                        [attr.pathLength]="ring"
                        fill="none"
                        stroke="currentColor"
                        [attr.stroke-width]="stroke()"
                        [attr.stroke-linecap]="capOf(arc.filled)"
                        [style.stroke-dasharray]="indeterminate() ? null : arc.filled + ' ' + ring"
                        [attr.stroke-dashoffset]="-arc.start"
                        [style.stroke]="color()"
                        [attr.data-p-filled]="indeterminate() ? null : arc.filled > 0 && arc.filled >= arc.length - 0.0001"
                        [pBind]="ptm('indicator')"
                    />
                }
            </g>
        </svg>
        @if (hasContent()) {
            <div [class]="cx('label')" [pBind]="ptm('label')">
                @if (contentTemplate() || _contentTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template; context: contentContext()" />
                } @else {
                    {{ valueText() }}
                }
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [ProgressCircleStyle, { provide: PARENT_INSTANCE, useExisting: ProgressCircle }],
    host: {
        role: 'progressbar',
        '[attr.aria-valuemin]': 'min()',
        '[attr.aria-valuemax]': 'max()',
        '[attr.aria-valuenow]': 'indeterminate() ? null : clampedValue()',
        '[attr.aria-valuetext]': 'ariaValueTextResolved()',
        '[attr.aria-label]': 'ariaLabel() ?? hostAriaLabel',
        '[attr.aria-labelledby]': 'ariaLabelledBy() ?? hostAriaLabelledBy',
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class ProgressCircle extends BaseComponent<ProgressCirclePassThrough> {
    componentName = 'ProgressCircle';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(ProgressCircleStyle);

    /**
     * Static aria-label and aria-labelledby attributes written on the host, kept when the matching input is not set:
     * the host bindings of the inputs would otherwise remove them.
     */
    protected readonly hostAriaLabel = inject(new HostAttributeToken('aria-label'), { optional: true }) ?? undefined;

    protected readonly hostAriaLabelledBy = inject(new HostAttributeToken('aria-labelledby'), { optional: true }) ?? undefined;

    /**
     * Current value, between `min` and `max`. Values outside the range are clamped.
     * @group Props
     */
    readonly value = input<number | undefined, unknown>(undefined, { transform: toOptionalNumber });
    /**
     * Value of an empty ring.
     * @defaultValue 0
     * @group Props
     */
    readonly min = input<number, unknown>(0, { transform: (value: unknown) => toOptionalNumber(value) ?? 0 });
    /**
     * Value of a full ring.
     * @defaultValue 100
     * @group Props
     */
    readonly max = input<number, unknown>(100, { transform: (value: unknown) => toOptionalNumber(value) ?? 100 });
    /**
     * Defines the mode of the progress.
     * @defaultValue 'determinate'
     * @group Props
     */
    readonly mode = input<ProgressCircleMode>('determinate');
    /**
     * Whether to display the value in the center. The value is the rounded percentage when `unit` is `%`, the value itself followed by `unit` otherwise.
     * @defaultValue true
     * @group Props
     */
    readonly showValue = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Unit appended to the value.
     * @defaultValue '%'
     * @group Props
     */
    readonly unit = input<string>('%');
    /**
     * Preset size, `small` or `large`. Any other size is set with the `--p-progresscircle-size` CSS variable.
     * @group Props
     */
    readonly size = input<ProgressCircleSize | undefined>(undefined);
    /**
     * Width of the ring, in percent of the size of the circle, from 1 to 40.
     * @defaultValue 8
     * @group Props
     */
    readonly strokeWidth = input<number, unknown>(8, { transform: (value: unknown) => toOptionalNumber(value) ?? 8 });
    /**
     * Severity, the color of the indicator.
     * @group Props
     */
    readonly severity = input<ProgressCircleSeverity | undefined | null>(undefined);
    /**
     * CSS color of the indicator, in place of the severity and the design token.
     * @group Props
     */
    readonly color = input<string | undefined>(undefined);
    /**
     * CSS color of the track, the empty part of the ring.
     * @group Props
     */
    readonly trackColor = input<string | undefined>(undefined);
    /**
     * Whether the ends of the indicator are rounded.
     * @defaultValue true
     * @group Props
     */
    readonly rounded = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Splits the ring into this number of segments, for steps such as 3 of 5. Set `max` to the same number to fill one segment per step.
     * @group Props
     */
    readonly segments = input<number | undefined, unknown>(undefined, { transform: toOptionalNumber });
    /**
     * Gap between two segments, in degrees.
     * @defaultValue 6
     * @group Props
     */
    readonly segmentGap = input<number, unknown>(6, { transform: (value: unknown) => toOptionalNumber(value) ?? 6 });
    /**
     * Defines a string that labels the progress circle.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Establishes relationships between the progress circle and label(s) where its value should be one or more element IDs.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Text read by screen readers in place of the displayed value, such as "Step 3 of 5".
     * @group Props
     */
    readonly ariaValueText = input<string | undefined>();
    /**
     * Template of the center of the circle, in place of the value.
     * @param {ProgressCircleContentTemplateContext} context - content context.
     * @see {@link ProgressCircleContentTemplateContext}
     * @group Templates
     */
    readonly contentTemplate = contentChild<TemplateRef<ProgressCircleContentTemplateContext>>('content', { descendants: false });

    readonly templates = contentChildren(PrimeTemplate);

    readonly _contentTemplate = computed<TemplateRef<ProgressCircleContentTemplateContext> | undefined>(() => this.templates().find((t) => t.getType() === 'content' || !t.getType())?.template);

    protected readonly ring = RING;

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
    }

    readonly indeterminate = computed(() => this.mode() === 'indeterminate');

    /** Range bounds, swapped when min is above max. */
    readonly range = computed(() => {
        const min = this.min();
        const max = this.max();

        return min <= max ? { min, max } : { min: max, max: min };
    });

    /** Value clamped between min and max, undefined without value. */
    readonly clampedValue = computed(() => {
        const value = this.value();
        const { min, max } = this.range();

        return value === undefined ? undefined : clamp(value, min, max);
    });

    /** Progress from 0 to 100. */
    readonly percent = computed(() => {
        const value = this.clampedValue();
        const { min, max } = this.range();

        if (value === undefined || max === min) return value !== undefined && max === min ? 100 : 0;

        return ((value - min) / (max - min)) * 100;
    });

    readonly stroke = computed(() => clamp(this.strokeWidth(), 1, 40));

    readonly radius = computed(() => (100 - this.stroke()) / 2);

    readonly segmentCount = computed(() => {
        const segments = this.segments();

        return segments !== undefined && segments >= 2 && !this.indeterminate() ? Math.min(Math.floor(segments), MAX_SEGMENTS) : 0;
    });

    readonly segmented = computed(() => this.segmentCount() > 0);

    readonly completedSegments = computed(() => {
        const count = this.segmentCount();

        return count ? Math.floor((this.percent() * count) / 100 + 1e-9) : 0;
    });

    /** The arcs of the ring: one for a plain ring, one per segment otherwise. */
    readonly arcs = computed<ProgressCircleArc[]>(() => {
        const count = this.segmentCount();
        const percent = this.percent();

        if (!count) return [{ start: 0, length: RING, filled: this.indeterminate() ? 0 : percent }];

        const step = RING / count;
        const gap = clamp(this.segmentGap(), 0, 360 / count - 1) / 3.6;
        // A round cap sticks out by half the stroke width at each end: the segments are shortened so that the gaps stay visible.
        const cap = this.rounded() ? (this.stroke() / 2 / (2 * Math.PI * this.radius())) * RING : 0;
        const length = Math.max(step - gap - 2 * cap, 0.01);
        const filledSegments = (percent * count) / 100;

        return Array.from({ length: count }, (_, i) => ({
            start: i * step + gap / 2 + cap,
            length,
            filled: round(clamp(filledSegments - i, 0, 1) * length)
        }));
    });

    readonly hasContent = computed(() => !!(this.contentTemplate() || this._contentTemplate()) || (this.showValue() && !this.indeterminate() && this.clampedValue() !== undefined));

    /** Displayed value: the rounded percentage with the % unit, the value followed by the unit otherwise. */
    readonly valueText = computed(() => {
        const value = this.clampedValue();

        if (value === undefined || this.indeterminate()) return '';
        const unit = this.unit() ?? '';

        return unit === '%' ? `${Math.round(this.percent())}%` : `${value}${unit}`;
    });

    readonly ariaValueTextResolved = computed(() => {
        if (this.indeterminate()) return this.ariaValueText() ?? null;

        return this.ariaValueText() ?? (this.valueText() || null);
    });

    readonly contentContext = computed<ProgressCircleContentTemplateContext>(() => {
        const value = this.indeterminate() ? undefined : this.clampedValue();
        const { min, max } = this.range();

        return { $implicit: value, value, percent: this.indeterminate() ? 0 : this.percent(), min, max, completedSegments: this.completedSegments() };
    });

    readonly dataP = computed(() =>
        this.cn({
            determinate: !this.indeterminate(),
            indeterminate: this.indeterminate(),
            segmented: this.segmented(),
            [this.size() as string]: !!this.size(),
            [this.severity() as string]: !!this.severity()
        })
    );

    /** A round cap on an empty dash draws a dot: empty arcs get butt caps. */
    capOf(length: number): 'round' | 'butt' {
        return this.rounded() && (length > 0 || this.indeterminate()) ? 'round' : 'butt';
    }
}

function round(value: number): number {
    return Math.round(value * 10000) / 10000;
}

@NgModule({
    imports: [ProgressCircle, SharedModule],
    exports: [ProgressCircle, SharedModule]
})
export class ProgressCircleModule {}
