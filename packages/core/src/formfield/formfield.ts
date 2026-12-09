import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterEveryRender,
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    contentChildren,
    Directive,
    effect,
    ElementRef,
    inject,
    InjectionToken,
    input,
    NgModule,
    Provider,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { AbstractControl, FormGroupDirective, NgControl, NgForm, Validators } from '@angular/forms';
import { FormField as SignalFormField } from '@angular/forms/signals';
import { SharedModule } from '@exhaustive-ui/core/api';
import { formatMessage, injectLabels, injectLocale, injectTranslation } from '@exhaustive-ui/core/config';
import { BaseStyle } from '@exhaustive-ui/core/base';
import { DateAdapter } from '@exhaustive-ui/core/date';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { FloatLabelStyle } from '@exhaustive-ui/core/floatlabel';
import { IftaLabelStyle } from '@exhaustive-ui/core/iftalabel';
import { Theme, ThemeService } from '@exhaustive-ui/styled';
import type {
    FormFieldCounterTemplateContext,
    FormFieldErrorDirectiveContext,
    FormFieldErrorItem,
    FormFieldErrorTemplateContext,
    FormFieldHintTemplateContext,
    FormFieldLabels,
    FormFieldLabelTemplateContext,
    FormFieldMessages,
    FormFieldPassThrough,
    FormFieldRequiredIndicator,
    FormFieldShowErrors,
    FormFieldVariant
} from '@exhaustive-ui/core/types/formfield';
import { uuid } from '@exhaustive-ui/utils';
import { Subscription } from 'rxjs';
import { FORM_FIELD_MESSAGES, FORMFIELD_DEFAULT_LABELS, FormFieldDateFormatter, RawFormFieldError, readControlErrors, readSignalErrors, resolveError } from './messages';
import { FormFieldStyle } from './style/formfieldstyle';

/**
 * The contract a control can implement to tell FormField which element receives the label, the description and the invalid state, when FormField cannot find it by itself.
 * @group Interface
 */
export interface FormFieldControlRef {
    /**
     * The focusable element of the control.
     */
    formFieldElement(): HTMLElement | null | undefined;
}

/**
 * Provided by a control, or by the pFormFieldControl directive, to give FormField the element to wire.
 * @group Constants
 */
export const FORM_FIELD_CONTROL = new InjectionToken<FormFieldControlRef>('FORM_FIELD_CONTROL');

/**
 * Default variant of the label of every FormField below the injector that provides it, when the field has no `variant`.
 * @group Constants
 */
export const FORM_FIELD_VARIANT = new InjectionToken<FormFieldVariant>('FORM_FIELD_VARIANT');

/**
 * Provides the default variant of the label of FormField, such as `providers: [provideFormFieldVariant('over')]`.
 * @group Functions
 */
export function provideFormFieldVariant(variant: FormFieldVariant): Provider {
    return { provide: FORM_FIELD_VARIANT, useValue: variant };
}

/** Native elements that a label element can label with its for attribute. */
const LABELABLE = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

/** Text fields and selects, the main element of most controls. */
const TEXTUAL_SELECTOR = 'input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=reset]):not([type=image]):not([type=file]), textarea, select';

/** Composite widgets and custom elements that have a role. */
const ROLE_SELECTOR = '[role=combobox], [role=textbox], [role=searchbox], [role=spinbutton], [role=slider], [role=listbox], [role=switch], [role=radiogroup], [role=group], [role=tree], [role=grid], [contenteditable=""], [contenteditable=true]';

/** Text inputs that a floating label can sit in. */
const FLOATABLE_INPUT_SELECTOR = 'textarea, input:not([type]), input[type=text], input[type=email], input[type=password], input[type=search], input[type=tel], input[type=url], input[type=number]';

/** Controls whose look does not leave room for a label inside: the label stays above them. */
const NOT_FLOATABLE_SELECTOR = '.p-inputotp, .p-inputgroup, .p-phoneinput, .p-colorpicker, .p-knob, .p-slider, .p-listbox';

const CHECKBOX_SELECTOR = 'input[type=checkbox], [role=checkbox]';

const RADIO_SELECTOR = 'input[type=radio], [role=radio]';

/** Widgets whose checkboxes or radio buttons belong to them, not to a group of the field. */
const WIDGET_CONTAINER_SELECTOR = '[role=listbox], [role=option], [role=grid], [role=treegrid], [role=tree], [role=menu], [role=dialog], .p-overlay';

/** Roles that support aria-required. */
const REQUIRED_ROLES = new Set(['combobox', 'textbox', 'searchbox', 'spinbutton', 'listbox', 'radiogroup', 'checkbox', 'switch', 'tree', 'grid', 'gridcell']);

type ControlKind = 'native' | 'aria' | 'group';

interface ResolvedControl {
    element: HTMLElement | null;
    kind: ControlKind | null;
    groupRole: 'group' | 'radiogroup' | null;
}

interface ControlStatus {
    errors: RawFormFieldError[];
    touched: boolean;
    dirty: boolean;
    disabled: boolean;
    required: boolean;
    maxLength: number | undefined;
    value: unknown;
}

const EMPTY_STATUS: ControlStatus = { errors: [], touched: false, dirty: false, disabled: false, required: false, maxLength: undefined, value: undefined };

/**
 * Marks the element that FormField wires to its label, hint and errors, when it is not the first field of the content. Put it on the focusable element.
 * @group Components
 */
@Directive({
    selector: '[pFormFieldControl]',
    standalone: true,
    providers: [{ provide: FORM_FIELD_CONTROL, useExisting: FormFieldControl }]
})
export class FormFieldControl implements FormFieldControlRef {
    private readonly host = inject(ElementRef);

    formFieldElement(): HTMLElement {
        return this.host.nativeElement as HTMLElement;
    }
}

/**
 * A hint with custom markup, read with the control: it gets an id and joins its aria-describedby.
 * @group Components
 */
@Directive({
    selector: '[pFormFieldHint]',
    standalone: true,
    host: {
        '[attr.id]': 'id'
    }
})
export class FormFieldHint {
    /**
     * Id of the element: its own id, or a generated one.
     */
    readonly id: string = (inject(ElementRef).nativeElement as HTMLElement).id || uuid('pn_id_') + '_hint';
}

/**
 * A custom error. On an ng-template with a key, `<ng-template pFormFieldError="minlength" let-params>`, it renders the error of that key in place of its message, or every error without a key. On an element, it is an error of its own, shown while it is rendered, in the error region.
 * @group Components
 */
@Directive({
    selector: '[pFormFieldError]',
    standalone: true
})
export class FormFieldError {
    /**
     * Key of the error the template renders; empty for every error.
     * @group Props
     */
    readonly key = input<string | undefined>(undefined, { alias: 'pFormFieldError' });

    /**
     * Template of the error, when the directive is on an ng-template.
     */
    readonly template = inject<TemplateRef<FormFieldErrorDirectiveContext>>(TemplateRef, { optional: true });

    static ngTemplateContextGuard(_dir: FormFieldError, ctx: unknown): ctx is FormFieldErrorDirectiveContext {
        return true;
    }
}

/**
 * FormField gives any control a label, a hint and error messages, wired for assistive technologies without an id to write: the label names the control, the hint and the errors describe it, aria-invalid and aria-required follow the form. It reads the errors of Reactive forms, template-driven forms and Signal Forms, and turns their keys into localized messages.
 * @group Components
 */
@Component({
    selector: 'p-form-field, p-formfield',
    standalone: true,
    imports: [NgTemplateOutlet, BindModule, SharedModule],
    template: `
        <ng-template #labelElement>
            <label [id]="labelId" [attr.for]="labelFor()" [class]="cx('label')" [pBind]="ptm('label')" (click)="onLabelClick($event)">
                @if (labelTemplate()) {
                    <ng-container *ngTemplateOutlet="labelTemplate()!; context: labelContext()" />
                } @else {
                    {{ label() }}
                }
                @if ($required() && requiredIndicator() === 'asterisk') {
                    <span [class]="cx('required')" aria-hidden="true" [pBind]="ptm('required')">*</span>
                }
                @if ($required() && requiredIndicator() !== 'none' && groupRole() === 'group') {
                    <span class="p-hidden-accessible">{{ mergedLabels().required }}</span>
                }
                @if (!$required() && requiredIndicator() === 'optional') {
                    <span [class]="cx('optional')" [pBind]="ptm('optional')">({{ mergedLabels().optional }})</span>
                }
            </label>
        </ng-template>
        @if (hasLabel() && !inFieldLabel()) {
            <div [class]="cx('labelContainer')" [pBind]="ptm('labelContainer')">
                <ng-container *ngTemplateOutlet="labelElement" />
            </div>
        }
        <div [class]="cx('content')" [pBind]="ptm('content')">
            <div
                #controlWrapper
                [class]="cx('control')"
                [attr.role]="groupRole()"
                [attr.aria-labelledby]="groupRole() && hasLabel() ? labelId : null"
                [attr.aria-describedby]="groupRole() && describedBy().length ? describedBy().join(' ') : null"
                [attr.aria-invalid]="groupRole() === 'radiogroup' && $invalid() ? 'true' : null"
                [attr.aria-required]="groupRole() === 'radiogroup' && $required() ? 'true' : null"
                [pBind]="ptm('control')"
                (input)="onControlInput()"
            >
                <ng-content />
                @if (inFieldLabel()) {
                    <!-- after the control, so that the label is painted over it, as in FloatLabel and IftaLabel -->
                    <ng-container *ngTemplateOutlet="labelElement" />
                }
            </div>
            <div [class]="cx('footer')" [pBind]="ptm('footer')">
                <div [class]="cx('messages')">
                    @if (hasHint()) {
                        <div [id]="hintId" [class]="cx('hint')" [pBind]="ptm('hint')">
                            @if (hintTemplate()) {
                                <ng-container *ngTemplateOutlet="hintTemplate()!; context: { $implicit: hint() }" />
                            } @else {
                                {{ hint() }}
                            }
                        </div>
                    }
                    <ng-content select="[pFormFieldHint]" />
                    <div [id]="errorId" [class]="cx('error')" aria-live="polite" aria-atomic="true" [pBind]="ptm('error')">
                        @if (errors().length) {
                            @if (errorTemplate()) {
                                <ng-container *ngTemplateOutlet="errorTemplate()!; context: errorContext()" />
                            } @else {
                                @for (error of errors(); track error.key + $index) {
                                    <div [class]="cx('errorMessage')" [pBind]="ptm('errorMessage')">
                                        <svg [class]="cx('errorIcon')" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false" [pBind]="ptm('errorIcon')">
                                            <circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.5" />
                                            <path d="M8 4.75v3.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                                            <circle cx="8" cy="11" r="0.9" fill="currentColor" />
                                        </svg>
                                        <span>
                                            @if (errorTemplateFor(error.key); as template) {
                                                <ng-container *ngTemplateOutlet="template; context: { $implicit: error.params, error: error }" />
                                            } @else {
                                                {{ error.message }}
                                            }
                                        </span>
                                    </div>
                                }
                            }
                        }
                        <ng-content select="[pFormFieldError]" />
                    </div>
                </div>
                @if (showCounter()) {
                    <div [class]="cx('counter')" aria-hidden="true" [pBind]="ptm('counter')">
                        @if (counterTemplate()) {
                            <ng-container *ngTemplateOutlet="counterTemplate()!; context: { $implicit: valueLength(), max: $maxLength() }" />
                        } @else if ($maxLength() !== undefined) {
                            {{ valueLength() }} / {{ $maxLength() }}
                        } @else {
                            {{ valueLength() }}
                        }
                    </div>
                }
            </div>
            @if (showCounter()) {
                @if ($maxLength() !== undefined) {
                    <span [id]="counterId" class="p-hidden-accessible" [pBind]="ptm('counterDescription')">{{ characterLimitText() }}</span>
                }
                <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>
            }
        </div>
    `,
    providers: [FormFieldStyle, FloatLabelStyle, IftaLabelStyle, { provide: PARENT_INSTANCE, useExisting: UIFormField }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        '[style.--p-formfield-horizontal-label-width]': 'labelWidth() || null'
    },
    hostDirectives: [Bind]
})
export class UIFormField extends BaseComponent<FormFieldPassThrough> {
    componentName = 'FormField';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(FormFieldStyle);

    private readonly providedMessages = inject(FORM_FIELD_MESSAGES, { optional: true });

    private readonly providedVariant = inject(FORM_FIELD_VARIANT, { optional: true });

    private readonly floatLabelStyle = inject(FloatLabelStyle);

    private readonly iftaLabelStyle = inject(IftaLabelStyle);

    private readonly formDirective: FormGroupDirective | NgForm | null = inject(FormGroupDirective, { optional: true }) ?? inject(NgForm, { optional: true });

    private readonly translation = injectTranslation();

    private readonly locale = injectLocale();

    private readonly dateAdapter = inject(DateAdapter);

    /** Formats the dates of the error messages, such as the minimum date of a `mindate` error, in the display zone of the DateAdapter and the locale. */
    private readonly formatDate: FormFieldDateFormatter = (date) => {
        const value = this.dateAdapter.deserialize(date);
        return value === null ? date.toLocaleDateString() : this.dateAdapter.format(value, { year: 'numeric', month: 'numeric', day: 'numeric' }, this.locale());
    };

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        if (isPlatformBrowser(this.platformId)) {
            afterEveryRender({ write: () => this.sync() });
            afterNextRender(() => this.listenToForm());
        }

        // A Signal Forms field that is no longer touched has been reset: the submitted state goes with it.
        let touched = false;
        effect(() => {
            const field = this.signalField();
            const now = field ? field.state().touched() : false;
            if (touched && !now) {
                untracked(() => this.domSubmitted.set(false));
            }
            touched = now;
        });

        // the in-field variants use the styles and the design tokens of FloatLabel and IftaLabel
        effect((onCleanup) => {
            const variant = this.$variant();
            if (variant === 'top' || this.$unstyled()) {
                return;
            }
            const style = variant === 'ifta' ? this.iftaLabelStyle : this.floatLabelStyle;
            untracked(() => this.loadLabelStyle(style));
            const reload = () => this.loadLabelStyle(style);
            ThemeService.on('theme:change', reload);
            onCleanup(() => ThemeService.off('theme:change', reload));
        });
    }

    /******************** Inputs ********************/

    /**
     * Text of the label.
     * @group Props
     */
    readonly label = input<string | undefined>();
    /**
     * Text of the hint shown under the control and read with it.
     * @group Props
     */
    readonly hint = input<string | undefined>();
    /**
     * Error of your own, shown whatever the state of the control, such as an error returned by the server. An array shows several.
     * @group Props
     */
    readonly error = input<string | string[] | null | undefined>();
    /**
     * When the errors of the form control are shown.
     * @defaultValue 'touched'
     * @group Props
     */
    readonly showErrors = input<FormFieldShowErrors>('touched');
    /**
     * Whether all the errors are shown, instead of the first one.
     * @defaultValue false
     * @group Props
     */
    readonly showAllErrors = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Messages by error key for this field, such as `{ minlength: 'At least {requiredLength} characters.' }`. They come before the messages of the validators, of provideFormFieldMessages, of the translation and the defaults.
     * @group Props
     */
    readonly errorMessages = input<FormFieldMessages | null | undefined>();
    /**
     * Whether the field is required. By default it is read from the control: the required validator, the required state of a Signal Forms field, a required or aria-required attribute.
     * @group Props
     */
    readonly required = input<boolean | undefined, unknown>(undefined, { transform: (value: unknown) => (value == null ? undefined : booleanAttribute(value)) });
    /**
     * How the label marks required fields: an asterisk, an "(optional)" text on the fields that are not required, or nothing.
     * @defaultValue 'asterisk'
     * @group Props
     */
    readonly requiredIndicator = input<FormFieldRequiredIndicator>('asterisk');
    /**
     * Position of the label: above the control, or beside it. A horizontal field stacks when it is narrow.
     * @defaultValue 'vertical'
     * @group Props
     */
    readonly layout = input<'vertical' | 'horizontal'>('vertical');
    /**
     * Where the label goes: above the control, floating inside the field and moving up when the control is focused or filled (`over`, `in`, `on`, as in FloatLabel), or inside the field above the value (`ifta`, as in IftaLabel). The label stays above a control that has no room for it inside, such as a checkbox, a group of radio buttons, a toggle switch or a listbox. The in-field variants ignore `layout`.
     * @defaultValue 'top'
     * @group Props
     */
    readonly variant = input<FormFieldVariant | undefined>();
    /**
     * Width of the label in the horizontal layout, any CSS length.
     * @group Props
     */
    readonly labelWidth = input<string | undefined>();
    /**
     * Size of the texts: label, hint and errors.
     * @group Props
     */
    readonly size = input<'small' | 'large' | undefined>();
    /**
     * Whether the field looks disabled. By default it is read from the control.
     * @group Props
     */
    readonly disabled = input<boolean | undefined, unknown>(undefined, { transform: (value: unknown) => (value == null ? undefined : booleanAttribute(value)) });
    /**
     * Whether a character counter is shown under a text control. With a maxlength, or the maxLength of a Signal Forms field, it shows the limit and announces the characters remaining after a pause in typing.
     * @defaultValue false
     * @group Props
     */
    readonly counter = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Id given to the control when it has none. A generated one is used by default.
     * @group Props
     */
    readonly inputId = input<string | undefined>();
    /**
     * Texts of the component, merged with the `formField` section of the translation and the defaults.
     * @group Props
     */
    readonly labels = input<Partial<FormFieldLabels> | null | undefined>();

    /******************** Templates and content ********************/

    /**
     * Custom content of the label.
     * @param {FormFieldLabelTemplateContext} context - label context.
     * @see {@link FormFieldLabelTemplateContext}
     * @group Templates
     */
    readonly labelTemplate = contentChild<TemplateRef<FormFieldLabelTemplateContext>>('label', { descendants: false });
    /**
     * Custom content of the hint.
     * @param {FormFieldHintTemplateContext} context - hint context.
     * @see {@link FormFieldHintTemplateContext}
     * @group Templates
     */
    readonly hintTemplate = contentChild<TemplateRef<FormFieldHintTemplateContext>>('hint', { descendants: false });
    /**
     * Custom content of the error region, in place of the messages.
     * @param {FormFieldErrorTemplateContext} context - error context.
     * @see {@link FormFieldErrorTemplateContext}
     * @group Templates
     */
    readonly errorTemplate = contentChild<TemplateRef<FormFieldErrorTemplateContext>>('error', { descendants: false });
    /**
     * Custom content of the visible counter.
     * @param {FormFieldCounterTemplateContext} context - counter context.
     * @see {@link FormFieldCounterTemplateContext}
     * @group Templates
     */
    readonly counterTemplate = contentChild<TemplateRef<FormFieldCounterTemplateContext>>('counter', { descendants: false });

    readonly hintDirectives = contentChildren(FormFieldHint, { descendants: true });

    readonly errorDirectives = contentChildren(FormFieldError, { descendants: true });

    readonly controlDirective = contentChild(FORM_FIELD_CONTROL, { descendants: true });

    readonly ngControl = contentChild(NgControl, { descendants: true });

    readonly signalField = contentChild(SignalFormField, { descendants: true });

    readonly controlWrapper = viewChild<ElementRef<HTMLElement>>('controlWrapper');

    /******************** Ids ********************/

    private readonly baseId = uuid('pn_id_');

    readonly labelId = this.baseId + '_label';

    readonly hintId = this.baseId + '_hint';

    readonly errorId = this.baseId + '_error';

    readonly counterId = this.baseId + '_counter';

    /******************** State read from the DOM and the forms ********************/

    /** Bumped on every event of the NgControl, whose state is not made of signals. */
    private readonly controlTick = signal(0);

    /** Submitted state of the parent NgForm or FormGroupDirective. */
    private readonly formSubmitted = signal(false);

    /** Submit event of the parent form element, without a forms directive (Signal Forms, plain forms). */
    private readonly domSubmitted = signal(false);

    readonly groupRole = signal<'group' | 'radiogroup' | null>(null);

    /** Whether the control has room for a label inside; assumed until the control is found, so that a server-rendered page does not move. */
    private readonly floatable = signal(true);

    private readonly controlKind = signal<ControlKind | null>(null);

    private readonly controlId = signal<string | null>(null);

    private readonly domRequired = signal(false);

    private readonly domDisabled = signal(false);

    private readonly domMaxLength = signal<number | undefined>(undefined);

    readonly valueLength = signal(0);

    readonly announcement = signal('');

    private controlElement: HTMLElement | null = null;

    private readonly ownedTokens = new Map<string, string[]>();

    private readonly ownedAttributes = new Set<string>();

    private subscribedControl: AbstractControl | null = null;

    private controlSubscription?: Subscription;

    private subscribedForm: AbstractControl | null = null;

    private formSubscription?: Subscription;

    private formListeners: (() => void)[] = [];

    private announceTimer?: ReturnType<typeof setTimeout>;

    private announceToggle = false;

    /******************** Derived state ********************/

    /**
     * Texts of the component: the labels input, then the `formField` section of the translation, then the field keys of `aria` in the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<FormFieldLabels>('formField', FORMFIELD_DEFAULT_LABELS, () => {
        const translation = this.translation();
        const aria = translation.aria;
        const section = translation.formField ?? {};
        const legacy: Partial<FormFieldLabels> = {
            required: aria?.fieldRequired,
            optional: aria?.fieldOptional,
            characterLimit: aria?.characterLimit,
            charactersRemaining: aria?.charactersRemaining,
            charactersOver: aria?.charactersOver
        };
        const own: Partial<FormFieldLabels> = {};
        for (const [key, value] of Object.entries(legacy) as [keyof FormFieldLabels, string | undefined][]) {
            if (value && section[key] === undefined) {
                own[key] = value;
            }
        }
        for (const [key, value] of Object.entries(this.labels() ?? {}) as [keyof FormFieldLabels, string | undefined][]) {
            if (value !== undefined) {
                own[key] = value;
            }
        }
        return own;
    });

    readonly hasLabel = computed(() => !!this.label() || !!this.labelTemplate());

    /**
     * Variant of the label in use: the variant asked for, or `top` when the field has no label or its control has no room for a label inside.
     */
    readonly $variant = computed<FormFieldVariant>(() => {
        const variant = this.variant() ?? this.providedVariant ?? 'top';
        return variant !== 'top' && this.hasLabel() && this.floatable() ? variant : 'top';
    });

    /** Whether the label is rendered inside the field, after the control. */
    readonly inFieldLabel = computed(() => this.$variant() !== 'top');

    readonly hasHint = computed(() => !!this.hint() || !!this.hintTemplate());

    /**
     * State of the projected form control, from Signal Forms or from an NgControl.
     */
    readonly controlStatus = computed<ControlStatus>(() => {
        const field = this.signalField();
        if (field) {
            const state = field.state();
            return {
                errors: readSignalErrors(state.errors()),
                touched: state.touched(),
                dirty: state.dirty(),
                disabled: state.disabled(),
                required: state.required(),
                maxLength: state.maxLength?.(),
                value: state.value()
            };
        }
        this.controlTick();
        const control = this.ngControl()?.control;
        if (control) {
            return {
                errors: readControlErrors(control.errors),
                touched: control.touched,
                dirty: control.dirty,
                disabled: control.disabled,
                required: control.hasValidator(Validators.required) || control.hasValidator(Validators.requiredTrue),
                maxLength: undefined,
                value: control.value
            };
        }
        return EMPTY_STATUS;
    });

    readonly submitted = computed(() => this.formSubmitted() || this.domSubmitted());

    /**
     * Whether the errors of the control are shown, from showErrors and the state of the control.
     */
    readonly showControlErrors = computed(() => {
        const status = this.controlStatus();
        if (!status.errors.length || status.disabled) {
            return false;
        }
        const submitted = this.submitted();
        switch (this.showErrors()) {
            case 'always':
                return true;
            case 'dirty':
                return status.dirty || submitted;
            case 'submitted':
                return submitted;
            default:
                return status.touched || submitted;
        }
    });

    /**
     * Errors shown, with their messages.
     * @group Props
     */
    readonly errors = computed<FormFieldErrorItem[]>(() => {
        const own = this.error();
        const label = this.label();
        const list: FormFieldErrorItem[] = (Array.isArray(own) ? own : own ? [own] : []).filter((message) => !!message).map((message) => ({ key: 'custom', message, params: {} }));
        if (this.showControlErrors()) {
            const sources = { field: this.errorMessages(), provided: this.providedMessages, translation: this.translation()?.formErrors };
            for (const raw of this.controlStatus().errors) {
                list.push(resolveError(raw, sources, label, this.formatDate, this.locale()));
            }
        }
        return this.showAllErrors() ? list : list.slice(0, 1);
    });

    private readonly elementErrors = computed(() => this.errorDirectives().some((directive) => !directive.template));

    /**
     * Whether the field shows an error.
     * @group Props
     */
    readonly $invalid = computed(() => this.errors().length > 0 || this.elementErrors());

    readonly $required = computed(() => this.required() ?? (this.controlStatus().required || this.domRequired()));

    readonly $disabled = computed(() => this.disabled() ?? (this.controlStatus().disabled || this.domDisabled()));

    readonly $maxLength = computed(() => this.controlStatus().maxLength ?? this.domMaxLength());

    readonly showCounter = computed(() => this.counter() && this.groupRole() === null);

    readonly characterLimitText = computed(() => formatMessage(this.mergedLabels().characterLimit, { max: this.$maxLength() }, this.locale()));

    /**
     * Ids of the elements that describe the control: the hints, the errors when shown, the character limit.
     */
    readonly describedBy = computed<string[]>(() => {
        const ids: string[] = [];
        if (this.hasHint()) {
            ids.push(this.hintId);
        }
        for (const hint of this.hintDirectives()) {
            ids.push(hint.id);
        }
        if (this.$invalid()) {
            ids.push(this.errorId);
        }
        if (this.showCounter() && this.$maxLength() !== undefined) {
            ids.push(this.counterId);
        }
        return ids;
    });

    readonly labelFor = computed(() => (this.controlKind() === 'native' ? this.controlId() : null));

    readonly labelContext = computed<FormFieldLabelTemplateContext>(() => ({ $implicit: this.label(), required: this.$required() }));

    readonly errorContext = computed<FormFieldErrorTemplateContext>(() => {
        const errors = this.errors();
        return { $implicit: errors, errors, messages: errors.map((error) => error.message) };
    });

    readonly dataP = computed(() =>
        this.cn({
            invalid: this.$invalid(),
            disabled: this.$disabled(),
            required: this.$required(),
            horizontal: this.layout() === 'horizontal' && !this.inFieldLabel(),
            [this.$variant()]: this.inFieldLabel(),
            [this.size() as string]: this.size()
        })
    );

    errorTemplateFor(key: string): TemplateRef<FormFieldErrorDirectiveContext> | null {
        const directives = this.errorDirectives();
        const keyed = directives.find((directive) => directive.template && directive.key() && (directive.key() === key || directive.key()!.toLowerCase() === key.toLowerCase()));
        return keyed?.template ?? directives.find((directive) => directive.template && !directive.key())?.template ?? null;
    }

    /******************** Methods ********************/

    /**
     * Moves the focus to the control.
     * @group Method
     */
    focus() {
        const element = this.controlElement;
        if (!element) {
            return;
        }
        const target = this.groupRole() ? (element.querySelector<HTMLElement>('input:checked:not(:disabled)') ?? element.querySelector<HTMLElement>('input:not(:disabled), [tabindex="0"]')) : element;
        target?.focus();
    }

    onLabelClick(event: MouseEvent) {
        // a label element already focuses a native field
        if (this.controlKind() !== 'native' && !this.$disabled()) {
            event.preventDefault();
            this.focus();
        }
    }

    onControlInput() {
        if (!this.showCounter()) {
            return;
        }
        this.readValueLength();
        const max = this.$maxLength();
        if (max === undefined) {
            return;
        }
        clearTimeout(this.announceTimer);
        this.announceTimer = setTimeout(() => {
            const remaining = max - this.valueLength();
            const labels = this.mergedLabels();
            const text = remaining >= 0 ? formatMessage(labels.charactersRemaining, { remaining }, this.locale()) : formatMessage(labels.charactersOver, { over: -remaining }, this.locale());
            // a trailing space alternates so that the same message is announced again
            this.announceToggle = !this.announceToggle;
            this.announcement.set(text + (this.announceToggle ? '' : ' '));
        }, 1000);
    }

    /******************** DOM wiring ********************/

    /**
     * Finds the control: the pFormFieldControl element, a group of checkboxes or radio buttons, a text field or select, an element with a widget role, a single checkbox or radio button.
     */
    private resolveControl(wrapper: HTMLElement): ResolvedControl {
        const explicit = this.controlDirective()?.formFieldElement();
        if (explicit) {
            return { element: explicit, kind: LABELABLE.has(explicit.tagName) ? 'native' : 'aria', groupRole: null };
        }
        // the control found once is kept, so that the options of an open overlay do not turn it into a group
        const cached = this.controlElement;
        if (cached === wrapper && this.groupRole()) {
            return { element: wrapper, kind: 'group', groupRole: this.groupRole() };
        }
        if (cached && cached !== wrapper && cached.isConnected && wrapper.contains(cached)) {
            return { element: cached, kind: this.controlKind(), groupRole: null };
        }
        if (this.countToggles(wrapper, RADIO_SELECTOR) > 1) {
            return { element: wrapper, kind: 'group', groupRole: 'radiogroup' };
        }
        if (this.countToggles(wrapper, CHECKBOX_SELECTOR) > 1) {
            return { element: wrapper, kind: 'group', groupRole: 'group' };
        }
        const textual = wrapper.querySelector<HTMLElement>(TEXTUAL_SELECTOR);
        if (textual) {
            return { element: textual, kind: 'native', groupRole: null };
        }
        const widget = wrapper.querySelector<HTMLElement>(ROLE_SELECTOR);
        if (widget) {
            return { element: widget, kind: LABELABLE.has(widget.tagName) ? 'native' : 'aria', groupRole: null };
        }
        const toggle = wrapper.querySelector<HTMLElement>(`${CHECKBOX_SELECTOR}, ${RADIO_SELECTOR}`);
        if (toggle) {
            return { element: toggle, kind: LABELABLE.has(toggle.tagName) ? 'native' : 'aria', groupRole: null };
        }
        return { element: null, kind: null, groupRole: null };
    }

    /**
     * Writes the label, description, invalid and required state on the control, and reads back what the DOM knows: required, disabled, maxlength, length of the value.
     */
    private sync() {
        const wrapper = this.controlWrapper()?.nativeElement;
        if (!wrapper) {
            return;
        }
        const { element, kind, groupRole } = this.resolveControl(wrapper);
        if (element !== this.controlElement) {
            this.release(this.controlElement);
            this.controlElement = element;
        }
        this.groupRole.set(groupRole);
        this.controlKind.set(kind);
        this.floatable.set(this.isFloatable(wrapper, element, groupRole));

        // what the DOM says about the control
        const fields = groupRole ? Array.from(wrapper.querySelectorAll<HTMLInputElement>('input')) : element ? [element as HTMLInputElement] : [];
        this.domRequired.set(fields.some((field) => field.required === true || (field.getAttribute('aria-required') === 'true' && !(field === element && this.ownedAttributes.has('aria-required')))));
        this.domDisabled.set(fields.length > 0 && fields.every((field) => field.disabled === true || field.getAttribute('aria-disabled') === 'true'));
        const maxLength = !groupRole && element && typeof (element as HTMLInputElement).maxLength === 'number' && (element as HTMLInputElement).maxLength > 0 ? (element as HTMLInputElement).maxLength : undefined;
        this.domMaxLength.set(maxLength);
        if (this.showCounter()) {
            this.readValueLength();
        }

        if (element && kind !== 'group') {
            if (!element.id) {
                element.id = this.inputId() || this.baseId + '_control';
            }
            this.controlId.set(element.id);
            this.applyTokens(element, 'aria-labelledby', kind === 'aria' && this.hasLabel() ? [this.labelId] : [], true);
            this.applyTokens(element, 'aria-describedby', this.describedBy(), false);
            this.applyAttribute(element, 'aria-invalid', this.$invalid() ? 'true' : null);
            this.applyAttribute(element, 'aria-required', this.$required() && this.supportsRequired(element) ? 'true' : null);
        } else {
            this.controlId.set(null);
        }

        this.subscribeToControl(this.signalField() ? null : (this.ngControl()?.control ?? null));
        this.subscribeToForm();
    }

    /**
     * Counts the checkboxes or radio buttons of the content that are options of the field, not the ones inside a widget such as a listbox or a table.
     */
    private countToggles(wrapper: HTMLElement, selector: string): number {
        return Array.from(wrapper.querySelectorAll<HTMLElement>(selector)).filter((toggle) => {
            const widget = toggle.parentElement?.closest(WIDGET_CONTAINER_SELECTOR);
            return !widget || !wrapper.contains(widget);
        }).length;
    }

    /**
     * Whether a label fits inside the control: a text field, or a control with the look of one (an element of a p-inputwrapper, such as Select, DatePicker or InputNumber).
     */
    private isFloatable(wrapper: HTMLElement, element: HTMLElement | null, groupRole: string | null): boolean {
        if (!element || groupRole) {
            return false;
        }
        const excluded = element.closest(NOT_FLOATABLE_SELECTOR);
        if (excluded && wrapper.contains(excluded)) {
            return false;
        }
        const inputWrapper = element.closest('.p-inputwrapper');
        return element.matches(FLOATABLE_INPUT_SELECTOR) || (!!inputWrapper && wrapper.contains(inputWrapper));
    }

    /**
     * Loads the styles and the design tokens of FloatLabel or IftaLabel, as these components do, when they are not loaded yet.
     */
    private loadLabelStyle(style: BaseStyle) {
        if (this.config?.theme() === 'none' || !style.name) {
            return;
        }
        const options = this.$styleOptions;
        if (!Theme.isStyleNameLoaded(style.name)) {
            const { css, style: themeStyle } = style.getComponentTheme?.(undefined) || {};
            style.load(css, { name: `${style.name}-variables`, ...options });
            style.loadStyle({ name: `${style.name}-style`, ...options }, themeStyle);
            Theme.setLoadedStyleName(style.name);
        }
    }

    private supportsRequired(element: HTMLElement): boolean {
        const role = element.getAttribute('role');
        return role ? REQUIRED_ROLES.has(role) : LABELABLE.has(element.tagName);
    }

    /**
     * Merges ids into a token list attribute, keeping the ids written by the control or the application.
     */
    private applyTokens(element: HTMLElement, name: string, next: string[], onlyWhenEmpty: boolean) {
        const previous = this.ownedTokens.get(name) ?? [];
        const current = (element.getAttribute(name) ?? '').split(/\s+/).filter(Boolean);
        const foreign = current.filter((token) => !previous.includes(token) && !next.includes(token));
        const own = onlyWhenEmpty && foreign.length ? [] : next;
        const value = [...foreign, ...own].join(' ');
        if (value) {
            if (element.getAttribute(name) !== value) {
                element.setAttribute(name, value);
            }
        } else if (element.hasAttribute(name)) {
            element.removeAttribute(name);
        }
        this.ownedTokens.set(name, own);
    }

    /**
     * Writes an attribute, or removes it when this component wrote it.
     */
    private applyAttribute(element: HTMLElement, name: string, value: string | null) {
        const current = element.getAttribute(name);
        if (value !== null) {
            if (current !== value) {
                element.setAttribute(name, value);
                this.ownedAttributes.add(name);
            }
        } else if (this.ownedAttributes.has(name)) {
            element.removeAttribute(name);
            this.ownedAttributes.delete(name);
        }
    }

    /**
     * Removes what this component wrote on a control it no longer wires.
     */
    private release(element: HTMLElement | null) {
        if (element && element !== this.controlWrapper()?.nativeElement) {
            for (const [name, tokens] of this.ownedTokens) {
                const rest = (element.getAttribute(name) ?? '').split(/\s+/).filter((token) => token && !tokens.includes(token));
                rest.length ? element.setAttribute(name, rest.join(' ')) : element.removeAttribute(name);
            }
            for (const name of this.ownedAttributes) {
                element.removeAttribute(name);
            }
        }
        this.ownedTokens.clear();
        this.ownedAttributes.clear();
    }

    private readValueLength() {
        const value = this.controlStatus().value;
        const element = this.controlElement as HTMLInputElement | null;
        const length = typeof value === 'string' ? value.length : typeof element?.value === 'string' ? element.value.length : (element?.textContent?.length ?? 0);
        this.valueLength.set(length);
    }

    private subscribeToControl(control: AbstractControl | null) {
        if (control === this.subscribedControl) {
            return;
        }
        this.controlSubscription?.unsubscribe();
        this.subscribedControl = control;
        this.controlSubscription = control?.events.subscribe(() => this.controlTick.update((tick) => tick + 1));
        this.controlTick.update((tick) => tick + 1);
    }

    private subscribeToForm() {
        const directive = this.formDirective;
        const form = directive?.form ?? null;
        if (!directive || form === this.subscribedForm) {
            return;
        }
        this.formSubscription?.unsubscribe();
        this.subscribedForm = form;
        this.formSubmitted.set(directive.submitted);
        // the directive updates its submitted state after the reset event of the form
        this.formSubscription = form?.events.subscribe(() => queueMicrotask(() => this.formSubmitted.set(directive.submitted)));
    }

    /**
     * Without a forms directive, the submit and reset events of the form element give the submitted state.
     */
    private listenToForm() {
        if (this.formDirective) {
            return;
        }
        const form = (this.el.nativeElement as HTMLElement).closest('form');
        if (form) {
            this.formListeners.push(
                this.renderer.listen(form, 'submit', () => this.domSubmitted.set(true)),
                this.renderer.listen(form, 'reset', () => this.domSubmitted.set(false))
            );
        }
    }

    onDestroy() {
        clearTimeout(this.announceTimer);
        this.controlSubscription?.unsubscribe();
        this.formSubscription?.unsubscribe();
        this.formListeners.forEach((unlisten) => unlisten());
        this.formListeners = [];
    }
}

@NgModule({
    imports: [UIFormField, FormFieldHint, FormFieldError, FormFieldControl, SharedModule],
    exports: [UIFormField, FormFieldHint, FormFieldError, FormFieldControl, SharedModule]
})
export class FormFieldModule {}
