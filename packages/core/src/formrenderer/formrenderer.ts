import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChildren,
    Directive,
    effect,
    ElementRef,
    inject,
    input,
    model,
    NgModule,
    numberAttribute,
    output,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { SharedModule } from '@exhaustive-ui/core/api';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { BaseComponent } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { Exhaustive, formatMessage, injectLabels, injectLocale, injectTranslation } from '@exhaustive-ui/core/config';
import { Button } from '@exhaustive-ui/core/button';
import { Checkbox } from '@exhaustive-ui/core/checkbox';
import { ColorPicker } from '@exhaustive-ui/core/colorpicker';
import { DateAdapter } from '@exhaustive-ui/core/date';
import { DatePicker } from '@exhaustive-ui/core/datepicker';
import { FileInput } from '@exhaustive-ui/core/fileinput';
import { FORM_FIELD_MESSAGES, readControlErrors, renderMessage, resolveError, UIFormField } from '@exhaustive-ui/core/formfield';
import { PlusIcon, TrashIcon } from '@exhaustive-ui/core/icons';
import { InputNumber } from '@exhaustive-ui/core/inputnumber';
import { InputOtp } from '@exhaustive-ui/core/inputotp';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { MultiSelect } from '@exhaustive-ui/core/multiselect';
import { Password } from '@exhaustive-ui/core/password';
import { PhoneInput } from '@exhaustive-ui/core/phoneinput';
import { RadioButton } from '@exhaustive-ui/core/radiobutton';
import { Rating } from '@exhaustive-ui/core/rating';
import { Select } from '@exhaustive-ui/core/select';
import { Slider } from '@exhaustive-ui/core/slider';
import { Step, StepList, StepPanel, StepPanels, Stepper } from '@exhaustive-ui/core/stepper';
import { Textarea } from '@exhaustive-ui/core/textarea';
import { ToggleSwitch } from '@exhaustive-ui/core/toggleswitch';
import type { FormFieldMessages, FormFieldRequiredIndicator, FormFieldShowErrors, FormFieldVariant } from '@exhaustive-ui/core/types/formfield';
import type {
    FormRendererError,
    FormRendererFieldTemplateContext,
    FormRendererInvalidSubmitEvent,
    FormRendererLabels,
    FormRendererLoaderFn,
    FormRendererPassThrough,
    FormRendererStepChangeEvent,
    FormRendererSubmitEvent,
    FormRendererValidatorFn,
    FormRendererValue,
    FormSchema,
    FormSchemaField,
    FormSchemaOption,
    FormSchemaSection,
    FormSchemaStep
} from '@exhaustive-ui/core/types/formrenderer';
import { uuid } from '@exhaustive-ui/utils';
import { from, isObservable, Observable, Subscription } from 'rxjs';
import {
    FORM_RENDERER_LOADERS,
    FORM_RENDERER_VALIDATORS,
    FORMRENDERER_DEFAULT_LABELS,
    FORMRENDERER_DEFAULT_MESSAGES,
    formRendererFormat,
    formSchemaConditionFields,
    formSchemaEmptyValue,
    formSchemaEvaluate,
    formSchemaFields,
    formSchemaInitialValue,
    formSchemaOptions,
    formSchemaOptionsSource,
    formSchemaSteps,
    normalizeOptions
} from './formrenderer.utils';
import { FormRendererStyle } from './style/formrendererstyle';

/** State of a field, from its settings, its conditions and the inputs of the renderer. */
interface FieldState {
    visible: boolean;
    disabled: boolean;
    required: boolean;
    readonly: boolean;
}

const VISIBLE: FieldState = { visible: true, disabled: false, required: false, readonly: false };

/** Built-in types rendered with their label beside the control. */
const INLINE_TYPES = new Set(['checkbox', 'toggle']);

/** Built-in types whose control has no read-only mode: they are disabled instead. */
const NO_READONLY_TYPES = new Set(['radio', 'date', 'daterange', 'time', 'color', 'slider', 'file']);

/** Elements that can take the focus in a field, in the order they are tried. */
const FOCUSABLE = 'input:not([type=hidden]):not(:disabled):not([tabindex="-1"]), textarea:not(:disabled), select:not(:disabled), [tabindex="0"], button:not(:disabled)';

/** Empty for the required rule: nothing, a blank text, an empty list, or off for a checkbox and a toggle. */
function isEmpty(value: unknown, type: string): boolean {
    if (type === 'checkbox' || type === 'toggle') return value !== true;
    if (value === null || value === undefined) return true;
    if (typeof value === 'string') return value.trim() === '';
    if (Array.isArray(value)) return value.length === 0 || value.every((item) => item === null || item === undefined);
    return false;
}

function stableJson(value: unknown): string {
    try {
        return JSON.stringify(value) ?? '';
    } catch {
        return String(Math.random());
    }
}

function valueAt(value: unknown, path: string): any {
    return path.split('.').reduce<any>((current, key) => (current !== null && current !== undefined ? current[key] : undefined), value);
}

/**
 * A custom field type of FormRenderer, `<ng-template pFormRendererField="signature" let-field let-control="control" let-id="id">`. The template is rendered inside a FormField that gives it the label, the hint and the errors; bind the control with `[formControl]="control"` and give the focusable element the `id`.
 * A template with the name of a built-in type replaces it.
 * @group Components
 */
@Directive({
    selector: 'ng-template[pFormRendererField]',
    standalone: true
})
export class FormRendererField {
    /**
     * Name of the field type the template renders.
     * @group Props
     */
    readonly type = input.required<string>({ alias: 'pFormRendererField' });

    readonly template = inject<TemplateRef<FormRendererFieldTemplateContext>>(TemplateRef);

    static ngTemplateContextGuard(_dir: FormRendererField, context: unknown): context is FormRendererFieldTemplateContext {
        return true;
    }
}

/**
 * FormRenderer renders a form from a plain JSON schema with the controls of the library, each inside a FormField: labels, hints and localized error messages, validation, conditional fields, sections, columns, steps and repeatable groups.
 * The form state is a Reactive Forms FormGroup, built from the schema; the value is bound with `[(value)]`.
 * @group Components
 */
@Component({
    selector: 'p-form-renderer, p-formrenderer',
    standalone: true,
    imports: [
        NgTemplateOutlet,
        ReactiveFormsModule,
        SharedModule,
        BindModule,
        UIFormField,
        Button,
        InputText,
        Password,
        InputNumber,
        Textarea,
        Select,
        MultiSelect,
        RadioButton,
        Checkbox,
        ToggleSwitch,
        DatePicker,
        ColorPicker,
        Rating,
        Slider,
        InputOtp,
        PhoneInput,
        FileInput,
        Stepper,
        StepList,
        Step,
        StepPanels,
        StepPanel,
        PlusIcon,
        TrashIcon
    ],
    template: `
        @if (embedded()) {
            <div [class]="cx('form')" role="group" [attr.aria-labelledby]="schema().title ? titleId : null" [attr.aria-label]="schema().title ? null : ariaLabel()" [pBind]="ptm('form')">
                <ng-container *ngTemplateOutlet="formContent" />
            </div>
        } @else {
            <form #formElement [class]="cx('form')" novalidate [attr.aria-labelledby]="schema().title ? titleId : null" [attr.aria-label]="schema().title ? null : ariaLabel()" [pBind]="ptm('form')" (submit)="onNativeSubmit($event)">
                <ng-container *ngTemplateOutlet="formContent" />
            </form>
        }
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>

        <ng-template #formContent>
            @if (schema().title) {
                <div [id]="titleId" role="heading" [attr.aria-level]="headingLevel()" [class]="cx('title')" [pBind]="ptm('title')">{{ schema().title }}</div>
            }
            @if (schema().description) {
                <p [class]="cx('description')" [pBind]="ptm('description')">{{ schema().description }}</p>
            }
            @if (summaryErrors().length) {
                <div #summary [id]="summaryId" [class]="cx('errorSummary')" tabindex="-1" [attr.aria-labelledby]="summaryId + '_title'" [pBind]="ptm('errorSummary')">
                    <div [id]="summaryId + '_title'" role="heading" [attr.aria-level]="headingLevel() + 1" [class]="cx('errorSummaryTitle')" [pBind]="ptm('errorSummaryTitle')">{{ mergedLabels().errorSummaryTitle }}</div>
                    <ul [class]="cx('errorSummaryList')" [pBind]="ptm('errorSummaryList')">
                        @for (error of summaryErrors(); track error.path + ':' + error.key) {
                            <li>
                                <a [href]="'#' + idOf(error.path)" [class]="cx('errorSummaryLink')" (click)="onSummaryClick($event, error.path)"
                                    ><bdi>{{ error.label }}</bdi
                                    >: {{ error.message }}</a
                                >
                            </li>
                        }
                    </ul>
                </div>
            }
            @if (steps().length > 1) {
                <p-stepper #stepper [value]="activeStep() + 1" (valueChange)="onStepperChange($event)" [pt]="ptm('pcStepper')" [unstyled]="unstyled()">
                    <p-step-list [attr.aria-label]="mergedLabels().stepsLabel">
                        @for (step of steps(); track step.id; let index = $index) {
                            <p-step [value]="index + 1">{{ step.title }}</p-step>
                        }
                    </p-step-list>
                    <p-step-panels>
                        @for (step of steps(); track step.id; let index = $index) {
                            <p-step-panel [value]="index + 1">
                                <ng-template #content>
                                    <div [id]="stepHeadingId(index)" role="heading" [attr.aria-level]="headingLevel() + 1" tabindex="-1" [class]="cx('stepTitle')">{{ step.title }}</div>
                                    @if (step.description) {
                                        <p [class]="cx('description')">{{ step.description }}</p>
                                    }
                                    <ng-container *ngTemplateOutlet="sectionsTemplate; context: { $implicit: step.sections }" />
                                </ng-template>
                            </p-step-panel>
                        }
                    </p-step-panels>
                </p-stepper>
            } @else if (steps().length === 1) {
                <ng-container *ngTemplateOutlet="sectionsTemplate; context: { $implicit: steps()[0].sections }" />
            }
            @if (showActions()) {
                <div [class]="cx('actions')" [pBind]="ptm('actions')">
                    @if (steps().length > 1 && activeStep() > 0) {
                        <p-button type="button" [label]="mergedLabels().previous" severity="secondary" [outlined]="true" [size]="size()" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="previous()" />
                    }
                    @if (showReset()) {
                        <p-button type="button" [label]="schema().resetLabel || mergedLabels().reset" severity="secondary" [text]="true" [size]="size()" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="reset()" />
                    }
                    <span [class]="cx('actionsSpacer')"></span>
                    @if (steps().length > 1 && activeStep() < steps().length - 1) {
                        <p-button type="button" [label]="mergedLabels().next" [size]="size()" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="next()" />
                    } @else {
                        <p-button
                            [type]="embedded() ? 'button' : 'submit'"
                            [label]="schema().submitLabel || mergedLabels().submit"
                            [disabled]="disabled()"
                            [size]="size()"
                            [pt]="ptm('actionButton')"
                            [unstyled]="unstyled()"
                            (onClick)="embedded() && submit()"
                        />
                    }
                </div>
            }
        </ng-template>

        <ng-template #sectionsTemplate let-sections>
            @for (section of sections; track section.id) {
                @if (sectionVisible(section)) {
                    @if (section.title) {
                        <fieldset [class]="cx('section')" [pBind]="ptm('section')">
                            <legend [class]="cx('legend')" [pBind]="ptm('legend')">{{ section.title }}</legend>
                            @if (section.description) {
                                <p [class]="cx('sectionDescription')" [pBind]="ptm('sectionDescription')">{{ section.description }}</p>
                            }
                            <ng-container *ngTemplateOutlet="fieldsTemplate; context: { $implicit: section.fields, prefix: '', columns: section.columns }" />
                        </fieldset>
                    } @else {
                        <div [class]="cx('sectionPlain')">
                            <ng-container *ngTemplateOutlet="fieldsTemplate; context: { $implicit: section.fields, prefix: '', columns: section.columns }" />
                        </div>
                    }
                }
            }
        </ng-template>

        <ng-template #fieldsTemplate let-fields let-prefix="prefix" let-columns="columns">
            <div [class]="cx('grid')" [style.--p-formrenderer-columns]="columns || schema().columns || 1" [pBind]="ptm('grid')">
                @for (field of fields; track field.key) {
                    @let path = prefix + field.key;
                    @let state = stateOf(path);
                    @if (state.visible && controlAt(path)) {
                        <div [class]="cx('field', { inline: isInline(field) })" [attr.data-p-field]="path" [style.--p-formrenderer-span]="spanOf(field, columns)" [pBind]="ptm('field')">
                            @switch (kindOf(field)) {
                                @case ('group') {
                                    <fieldset [class]="cx('group')" [attr.aria-describedby]="field.hint ? idOf(path) + '_hint' : null" [pBind]="ptm('group')">
                                        <legend [class]="cx('legend')" [pBind]="ptm('legend')">{{ field.label || field.key }}</legend>
                                        @if (field.hint) {
                                            <p [id]="idOf(path) + '_hint'" [class]="cx('sectionDescription')">{{ field.hint }}</p>
                                        }
                                        <ng-container *ngTemplateOutlet="fieldsTemplate; context: { $implicit: field.fields ?? [], prefix: path + '.', columns: field.props?.columns }" />
                                    </fieldset>
                                }
                                @case ('array') {
                                    @let items = arrayItems(path);
                                    @let arrayError = groupErrorOf(path, field);
                                    <fieldset
                                        [class]="cx('group')"
                                        [attr.aria-describedby]="(field.hint ? idOf(path) + '_hint ' : '') + (arrayError ? idOf(path) + '_error' : '') || null"
                                        [attr.aria-invalid]="arrayError ? 'true' : null"
                                        [pBind]="ptm('group')"
                                    >
                                        <legend [class]="cx('legend')" [pBind]="ptm('legend')">{{ field.label || field.key }}</legend>
                                        @if (field.hint) {
                                            <p [id]="idOf(path) + '_hint'" [class]="cx('sectionDescription')">{{ field.hint }}</p>
                                        }
                                        @for (item of items; track item; let index = $index) {
                                            <fieldset [class]="cx('arrayItem')" [attr.data-p-item]="path + '.' + index" [pBind]="ptm('arrayItem')">
                                                <legend [class]="cx('arrayItemLegend')">{{ itemName(field, index) }}</legend>
                                                <ng-container *ngTemplateOutlet="fieldsTemplate; context: { $implicit: field.fields ?? [], prefix: path + '.' + index + '.', columns: field.props?.columns }" />
                                                @if (!state.disabled && !state.readonly) {
                                                    <p-button
                                                        type="button"
                                                        [ariaLabel]="format(mergedLabels().removeItem, itemName(field, index))"
                                                        severity="danger"
                                                        [text]="true"
                                                        size="small"
                                                        [disabled]="items.length <= (field.minItems ?? 0)"
                                                        [styleClass]="cx('removeButton')"
                                                        [attr.data-p-remove]="path + '.' + index"
                                                        [pt]="ptm('arrayButton')"
                                                        [unstyled]="unstyled()"
                                                        (onClick)="removeItem(path, index)"
                                                    >
                                                        <ng-template #icon><svg data-p-icon="trash" aria-hidden="true" /></ng-template>
                                                    </p-button>
                                                }
                                            </fieldset>
                                        }
                                        @if (arrayError) {
                                            <div [id]="idOf(path) + '_error'" [class]="cx('groupError')" [pBind]="ptm('groupError')">{{ arrayError }}</div>
                                        }
                                        @if (!state.disabled && !state.readonly) {
                                            <p-button
                                                type="button"
                                                [label]="format(mergedLabels().addItem, itemNoun(field))"
                                                severity="secondary"
                                                [outlined]="true"
                                                size="small"
                                                [disabled]="field.maxItems !== undefined && items.length >= field.maxItems"
                                                [attr.data-p-add]="path"
                                                [pt]="ptm('arrayButton')"
                                                [unstyled]="unstyled()"
                                                (onClick)="addItem(path)"
                                            >
                                                <ng-template #icon><svg data-p-icon="plus" aria-hidden="true" /></ng-template>
                                            </p-button>
                                        }
                                    </fieldset>
                                }
                                @default {
                                    <ng-container *ngTemplateOutlet="controlTemplate; context: { $implicit: field, path: path, state: state }" />
                                }
                            }
                        </div>
                    }
                }
            </div>
        </ng-template>

        <ng-template #controlTemplate let-field let-path="path" let-state="state">
            @let control = formControlAt(path);
            @let id = idOf(path);
            @let custom = customTemplate(field.type);
            @let invalid = showInvalid(path);
            @let inline = isInline(field);
            <p-form-field
                [label]="inline ? undefined : field.label"
                [hint]="field.hint"
                [variant]="labelVariant()"
                [layout]="layout()"
                [labelWidth]="labelWidth()"
                [size]="size()"
                [required]="state.required"
                [requiredIndicator]="requiredIndicator()"
                [showErrors]="errorsMode()"
                [errorMessages]="messagesOf(field)"
                [error]="custom ? customErrors(path) : null"
                [inputId]="id"
                [pt]="ptm('pcFormField')"
                [unstyled]="unstyled()"
            >
                @if (custom) {
                    <ng-container
                        *ngTemplateOutlet="
                            custom;
                            context: { $implicit: field, field: field, control: control, id: id, path: path, invalid: invalid, disabled: control.disabled, readonly: state.readonly, required: state.required, options: optionsOf(path, field) }
                        "
                    />
                } @else {
                    @switch (field.type) {
                        @case ('password') {
                            <p-password
                                [formControl]="control"
                                [inputId]="id"
                                [placeholder]="field.placeholder"
                                [feedback]="field.props?.feedback ?? false"
                                [toggleMask]="field.props?.toggleMask ?? true"
                                [autocomplete]="field.props?.autocomplete ?? 'off'"
                                [readonly]="state.readonly"
                                [invalid]="invalid"
                                [size]="size()"
                                [fluid]="true"
                                [appendTo]="appendTo()"
                            />
                        }
                        @case ('number') {
                            <p-input-number
                                [formControl]="control"
                                [inputId]="id"
                                [placeholder]="field.placeholder"
                                [min]="numberOf(field.minimum)"
                                [max]="numberOf(field.maximum)"
                                [step]="field.props?.step ?? 1"
                                [mode]="field.props?.mode ?? 'decimal'"
                                [currency]="field.props?.currency"
                                [prefix]="field.props?.prefix"
                                [suffix]="field.props?.suffix"
                                [minFractionDigits]="field.props?.minFractionDigits"
                                [maxFractionDigits]="field.props?.maxFractionDigits"
                                [showButtons]="field.props?.showButtons ?? false"
                                [readonly]="state.readonly"
                                [invalid]="invalid"
                                [size]="size()"
                                [fluid]="true"
                            />
                        }
                        @case ('textarea') {
                            <textarea
                                pTextarea
                                [formControl]="control"
                                [rows]="field.props?.rows ?? 3"
                                [attr.placeholder]="field.placeholder || null"
                                [readonly]="state.readonly"
                                [invalid]="invalid"
                                [pSize]="size()"
                                [fluid]="true"
                                [autoResize]="field.props?.autoResize ?? false"
                            ></textarea>
                        }
                        @case ('select') {
                            <p-select
                                [formControl]="control"
                                [inputId]="id"
                                [options]="optionsOf(path, field)"
                                optionLabel="label"
                                optionValue="value"
                                optionDisabled="disabled"
                                [placeholder]="field.placeholder"
                                [filter]="field.props?.filter ?? false"
                                [showClear]="!state.required && !state.readonly"
                                [loading]="loadingOf(path)"
                                [readonly]="state.readonly"
                                [invalid]="invalid"
                                [size]="size()"
                                [fluid]="true"
                                [appendTo]="appendTo()"
                            />
                        }
                        @case ('multiselect') {
                            <p-multi-select
                                [formControl]="control"
                                [inputId]="id"
                                [options]="optionsOf(path, field)"
                                optionLabel="label"
                                optionValue="value"
                                optionDisabled="disabled"
                                [placeholder]="field.placeholder"
                                [filter]="field.props?.filter ?? false"
                                [display]="field.props?.display ?? 'comma'"
                                [loading]="loadingOf(path)"
                                [readonly]="state.readonly"
                                [invalid]="invalid"
                                [size]="size()"
                                [fluid]="true"
                                [appendTo]="appendTo()"
                            />
                        }
                        @case ('radio') {
                            <div [class]="cx('options', { inline: field.props?.inline })">
                                @for (option of optionsOf(path, field); track $index) {
                                    <div [class]="cx('option')">
                                        <p-radio-button [formControl]="control" [value]="option.value" [inputId]="id + '_' + $index" [name]="id" [invalid]="invalid" [size]="size()" />
                                        <label [for]="id + '_' + $index">{{ option.label }}</label>
                                    </div>
                                }
                            </div>
                        }
                        @case ('checkbox') {
                            <div [class]="cx('inlineControl')">
                                <p-checkbox [formControl]="control" [binary]="true" [inputId]="id" [readonly]="state.readonly" [invalid]="invalid" [size]="size()" />
                                <label [for]="id" [class]="cx('inlineLabel')"
                                    >{{ field.label }}
                                    @if (state.required && requiredIndicator() === 'asterisk') {
                                        <span [class]="cx('required')" aria-hidden="true">*</span>
                                    }
                                </label>
                            </div>
                        }
                        @case ('toggle') {
                            <div [class]="cx('inlineControl')">
                                <p-toggle-switch [formControl]="control" [inputId]="id" [readonly]="state.readonly" [invalid]="invalid" />
                                <label [for]="id" [class]="cx('inlineLabel')"
                                    >{{ field.label }}
                                    @if (state.required && requiredIndicator() === 'asterisk') {
                                        <span [class]="cx('required')" aria-hidden="true">*</span>
                                    }
                                </label>
                            </div>
                        }
                        @case ('date') {
                            <p-date-picker
                                [formControl]="control"
                                [inputId]="id"
                                [placeholder]="field.placeholder"
                                [showIcon]="true"
                                [minDate]="dateOf(field.minimum)"
                                [maxDate]="dateOf(field.maximum)"
                                [showTime]="field.props?.showTime ?? false"
                                [dateFormat]="field.props?.dateFormat ?? dateFormat()"
                                [invalid]="invalid"
                                [size]="size()"
                                [fluid]="true"
                                [appendTo]="appendTo()"
                            />
                        }
                        @case ('daterange') {
                            <p-date-picker
                                [formControl]="control"
                                [inputId]="id"
                                selectionMode="range"
                                [presets]="field.props?.presets ?? defaultPresets"
                                [placeholder]="field.placeholder"
                                [showIcon]="true"
                                [minDate]="dateOf(field.minimum)"
                                [maxDate]="dateOf(field.maximum)"
                                [dateFormat]="field.props?.dateFormat ?? dateFormat()"
                                [invalid]="invalid"
                                [size]="size()"
                                [fluid]="true"
                                [appendTo]="appendTo()"
                            />
                        }
                        @case ('time') {
                            <p-date-picker
                                [formControl]="control"
                                [inputId]="id"
                                [timeOnly]="true"
                                [hourFormat]="field.props?.hourFormat ?? '24'"
                                [placeholder]="field.placeholder"
                                [showIcon]="true"
                                [invalid]="invalid"
                                [size]="size()"
                                [fluid]="true"
                                [appendTo]="appendTo()"
                            />
                        }
                        @case ('color') {
                            <p-color-picker [formControl]="control" [inputId]="id" [appendTo]="appendTo()" />
                        }
                        @case ('rating') {
                            <p-rating [formControl]="control" [stars]="field.props?.stars ?? numberOf(field.maximum) ?? 5" [readonly]="state.readonly" />
                        }
                        @case ('slider') {
                            <div [class]="cx('sliderControl')">
                                <p-slider [formControl]="control" [min]="numberOf(field.minimum) ?? 0" [max]="numberOf(field.maximum) ?? 100" [step]="field.props?.step ?? 1" />
                                <span [class]="cx('sliderValue')" aria-hidden="true">{{ control.value ?? '' }}</span>
                            </div>
                        }
                        @case ('otp') {
                            <p-input-otp [formControl]="control" [length]="field.props?.length ?? 6" [integerOnly]="field.props?.integerOnly ?? true" [readonly]="state.readonly" [invalid]="invalid" [size]="size()" />
                        }
                        @case ('phone') {
                            <p-phone-input
                                [formControl]="control"
                                [fluid]="true"
                                [inputId]="id"
                                [defaultCountry]="field.props?.defaultCountry"
                                [placeholder]="field.placeholder"
                                [readonly]="state.readonly"
                                [invalid]="invalid"
                                [appendTo]="appendTo()"
                            />
                        }
                        @case ('file') {
                            <p-file-input
                                [formControl]="control"
                                [inputId]="id"
                                [multiple]="field.props?.multiple ?? false"
                                [accept]="field.props?.accept"
                                [maxFileSize]="field.props?.maxFileSize"
                                [maxFiles]="field.maxItems"
                                [invalid]="invalid"
                                [size]="size()"
                            />
                        }
                        @default {
                            <input
                                pInputText
                                [formControl]="control"
                                [type]="field.type === 'email' ? 'email' : 'text'"
                                [attr.placeholder]="field.placeholder || null"
                                [attr.autocomplete]="field.props?.autocomplete ?? null"
                                [attr.inputmode]="field.props?.inputmode ?? null"
                                [readonly]="state.readonly"
                                [invalid]="invalid"
                                [pSize]="size()"
                                [fluid]="true"
                            />
                        }
                    }
                }
            </p-form-field>
        </ng-template>
    `,
    providers: [
        FormRendererStyle,
        { provide: PARENT_INSTANCE, useExisting: FormRenderer },
        {
            provide: FORM_FIELD_MESSAGES,
            useFactory: () => {
                // the messages of the errors added by the renderer, translated with formErrors, below the messages provided by the application
                const parent = inject(FORM_FIELD_MESSAGES, { optional: true, skipSelf: true });
                const config = inject(Exhaustive);
                const own: FormFieldMessages = {};
                for (const key of Object.keys(FORMRENDERER_DEFAULT_MESSAGES)) {
                    own[key] = (context) => renderMessage(config.translation?.formErrors?.[key] ?? FORMRENDERER_DEFAULT_MESSAGES[key], context);
                }
                return { ...own, ...(parent ?? {}) };
            }
        }
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class FormRenderer extends BaseComponent<FormRendererPassThrough> {
    componentName = 'FormRenderer';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(FormRendererStyle);

    private readonly dateAdapter = inject(DateAdapter);

    /** Options of the conditions: dates compared by calendar day in the display zone of the DateAdapter. */
    private readonly conditionOptions = { dateAdapter: this.dateAdapter };

    private readonly providedValidators = inject(FORM_RENDERER_VALIDATORS, { optional: true });

    private readonly providedLoaders = inject(FORM_RENDERER_LOADERS, { optional: true });

    private readonly formFieldMessages = inject(FORM_FIELD_MESSAGES, { optional: true });

    private readonly translation = injectTranslation();

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // the form is built again when the schema or the FormGroup given changes
        effect(() => {
            const schema = this.schema();
            const group = this.form();
            untracked(() => this.build(schema, group));
        });

        // a value set from outside is written in the form
        effect(() => {
            const value = this.value();
            untracked(() => {
                if (this.built && stableJson(value ?? {}) !== this.lastEmitted) {
                    this.writeValue(value ?? {}, false);
                }
            });
        });

        // the conditions enable, disable and require the controls
        effect(() => {
            const states = this.states();
            untracked(() => this.applyStates(states));
        });

        // the options loaders run again when the fields they depend on change
        effect(() => {
            this.rawValue();
            this.schema();
            untracked(() => this.loadOptions());
        });
    }

    /******************** Inputs ********************/

    /**
     * The schema of the form.
     * @group Props
     */
    readonly schema = input<FormSchema, FormSchema | null | undefined>({ version: 1, fields: [] }, { transform: (schema: FormSchema | null | undefined) => schema ?? { version: 1, fields: [] } });
    /**
     * The value of the form, by field key, bound two-way. Hidden fields are left out of it.
     * @group Props
     */
    readonly value = model<FormRendererValue | null | undefined>();
    /**
     * A FormGroup to fill with the controls of the schema, for an application that works with Reactive Forms; the renderer owns its controls. Without it, the renderer creates its own FormGroup, read with `formGroup()`.
     * @group Props
     */
    readonly form = input<FormGroup | null | undefined>();
    /**
     * Where the labels go, as the `variant` of FormField: above the control, or inside it (`over`, `in`, `on`, `ifta`).
     * @group Props
     */
    readonly labelVariant = input<FormFieldVariant | undefined>();
    /**
     * Position of the labels: above the controls, or beside them.
     * @defaultValue 'vertical'
     * @group Props
     */
    readonly layout = input<'vertical' | 'horizontal'>('vertical');
    /**
     * Width of the labels in the horizontal layout, any CSS length.
     * @group Props
     */
    readonly labelWidth = input<string | undefined>();
    /**
     * Size of the controls and the texts.
     * @group Props
     */
    readonly size = input<'small' | 'large' | undefined>();
    /**
     * How the labels mark the required fields.
     * @defaultValue 'asterisk'
     * @group Props
     */
    readonly requiredIndicator = input<FormFieldRequiredIndicator>('asterisk');
    /**
     * When the errors of a field are shown, before the form is submitted.
     * @defaultValue 'touched'
     * @group Props
     */
    readonly showErrors = input<FormFieldShowErrors>('touched');
    /**
     * Whether every field is disabled.
     * @defaultValue false
     * @group Props
     */
    readonly disabled = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether every field is read-only; the controls without a read-only mode are disabled.
     * @defaultValue false
     * @group Props
     */
    readonly readonly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Custom validators by name, merged with the ones of provideFormRendererValidators.
     * @group Props
     */
    readonly validators = input<Record<string, FormRendererValidatorFn> | null | undefined>();
    /**
     * Options loaders by name, merged with the ones of provideFormRendererLoaders.
     * @group Props
     */
    readonly loaders = input<Record<string, FormRendererLoaderFn> | null | undefined>();
    /**
     * Whether an invalid submit shows the list of the errors above the form, each linked to its field.
     * @defaultValue true
     * @group Props
     */
    readonly errorSummary = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the buttons of the form are shown: submit, and back and next in a multi-step form.
     * @defaultValue true
     * @group Props
     */
    readonly showActions = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether a reset button is shown.
     * @defaultValue false
     * @group Props
     */
    readonly showReset = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the renderer is part of a form of the application: it renders no form element, and the submit button calls `submit()`.
     * @defaultValue false
     * @group Props
     */
    readonly embedded = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Level of the heading of the title; the steps and the error summary are one level below.
     * @defaultValue 2
     * @group Props
     */
    readonly headingLevel = input<number, unknown>(2, { transform: (value: unknown) => Math.min(5, Math.max(1, numberAttribute(value, 2))) });
    /**
     * Format of the dates, such as `dd/mm/yy`; the locale format when not set.
     * @group Props
     */
    readonly dateFormat = input<string | undefined>();
    /**
     * Target element to attach the overlays to, `'body'` or `'self'`.
     * @group Props
     */
    readonly appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>(undefined);
    /**
     * Accessible name of the form when the schema has no title.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Texts of the component, merged with the translation (`formRenderer`) and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<FormRendererLabels> | null | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke on submit, when the form is valid.
     * @param {FormRendererSubmitEvent} event - Custom submit event.
     * @group Emits
     */
    readonly onSubmit = output<FormRendererSubmitEvent>();
    /**
     * Callback to invoke on submit, when the form is invalid.
     * @param {FormRendererInvalidSubmitEvent} event - Custom invalid submit event.
     * @group Emits
     */
    readonly onInvalidSubmit = output<FormRendererInvalidSubmitEvent>();
    /**
     * Callback to invoke when the form is reset.
     * @group Emits
     */
    readonly onReset = output<void>();
    /**
     * Callback to invoke when another step is shown.
     * @param {FormRendererStepChangeEvent} event - Custom step change event.
     * @group Emits
     */
    readonly onStepChange = output<FormRendererStepChangeEvent>();

    /******************** Templates ********************/

    readonly fieldTemplates = contentChildren(FormRendererField);

    readonly formElement = viewChild<ElementRef<HTMLFormElement>>('formElement');

    readonly stepper = viewChild<Stepper>('stepper');

    /******************** State ********************/

    private readonly baseId = uuid('pn_id_');

    readonly titleId = this.baseId + '_title';

    readonly summaryId = this.baseId + '_summary';

    readonly defaultPresets = ['today', 'last7Days', 'last30Days', 'thisMonth', 'lastMonth', 'thisYear'];

    /**
     * The FormGroup of the form: the one given with `form`, or the one built by the renderer.
     * @group Props
     */
    readonly formGroup = signal<FormGroup>(new FormGroup({}));

    /** The raw value of the form, hidden and disabled fields included. */
    readonly rawValue = signal<FormRendererValue>({});

    /** Bumped on every event of the form: touched, status. */
    private readonly statusTick = signal(0);

    readonly activeStep = signal(0);

    /** Whether submit was tried; the errors of every field are then shown. */
    private readonly submitted = signal(false);

    /** The steps on which next was tried. */
    private readonly attemptedSteps = signal<ReadonlySet<number>>(new Set());

    /** Whether the error summary is shown. */
    private readonly summaryShown = signal(false);

    readonly announcement = signal('');

    private readonly loaded = signal<Record<string, { loading: boolean; options: FormSchemaOption[] }>>({});

    private readonly loaderRuns = new Map<string, { key: string; subscription?: Subscription }>();

    private readonly requiredControls = new WeakSet<AbstractControl>();

    private readonly fieldsOfControls = new WeakMap<AbstractControl, FormSchemaField>();

    private formSubscription?: Subscription;

    private ownGroup: FormGroup | null = null;

    private built = false;

    private lastEmitted = '';

    private announceToggle = false;

    /** Texts in use: the `labels` input, then the `formRenderer` section of the translation, then the English defaults. */
    readonly mergedLabels = injectLabels<FormRendererLabels>('formRenderer', FORMRENDERER_DEFAULT_LABELS, this.labels);

    /** Locale of the plural rules of the messages: the `locale` of `provideExhaustive`, then the `LOCALE_ID`. */
    private readonly messageLocale = injectLocale();

    readonly steps = computed<FormSchemaStep[]>(() => formSchemaSteps(this.schema()));

    readonly conditionFields = computed(() => formSchemaConditionFields(this.schema()));

    private readonly customTemplates = computed(() => {
        const map = new Map<string, TemplateRef<FormRendererFieldTemplateContext>>();
        for (const directive of this.fieldTemplates()) {
            map.set(directive.type(), directive.template);
        }
        return map;
    });

    /**
     * The state of every field by path: shown, disabled, required, read-only.
     */
    readonly states = computed<Map<string, FieldState>>(() => {
        const raw = this.rawValue();
        const conditionFields = this.conditionFields();
        const disabledAll = this.disabled();
        const readonlyAll = this.readonly();
        const states = new Map<string, FieldState>();
        const visit = (fields: FormSchemaField[] | undefined, prefix: string, scope: FormRendererValue, parent: FieldState) => {
            for (const field of fields ?? []) {
                const path = prefix + field.key;
                const visible = parent.visible && formSchemaEvaluate(field.visibleWhen, scope, conditionFields, true, this.conditionOptions);
                const readonly = parent.readonly || readonlyAll || !!field.readOnly;
                const state: FieldState = {
                    visible,
                    readonly,
                    disabled: parent.disabled || disabledAll || !!field.disabled || formSchemaEvaluate(field.disabledWhen, scope, conditionFields, false, this.conditionOptions),
                    required: !!field.required || formSchemaEvaluate(field.requiredWhen, scope, conditionFields, false, this.conditionOptions)
                };
                states.set(path, state);
                if (field.type === 'group') {
                    const own = valueAt(raw, path);
                    visit(field.fields, path + '.', { ...scope, ...(own && typeof own === 'object' ? own : {}) }, state);
                } else if (field.type === 'array') {
                    const items = valueAt(raw, path);
                    (Array.isArray(items) ? items : []).forEach((item, index) => visit(field.fields, `${path}.${index}.`, { ...scope, ...(item && typeof item === 'object' ? item : {}) }, state));
                }
            }
        };
        for (const step of this.steps()) {
            for (const section of step.sections) {
                const visible = formSchemaEvaluate(section.visibleWhen, raw, conditionFields, true, this.conditionOptions);
                visit(section.fields, '', raw, { ...VISIBLE, visible });
            }
        }
        return states;
    });

    /**
     * The value of the form without its hidden fields.
     */
    readonly outputValue = computed<FormRendererValue>(() => this.strip(this.rawValue(), this.states()));

    readonly errorsMode = computed<FormFieldShowErrors>(() => (this.submitted() || this.attemptedSteps().has(this.activeStep()) ? 'always' : this.showErrors()));

    /**
     * The errors listed in the error summary.
     */
    readonly summaryErrors = computed<FormRendererError[]>(() => {
        if (!this.summaryShown() || !this.errorSummary()) return [];
        this.statusTick();
        this.rawValue();
        return this.collectErrors(this.submitted() ? null : this.activeStep());
    });

    readonly dataP = computed(() => this.cn({ disabled: this.disabled(), readonly: this.readonly(), [this.size() as string]: this.size(), steps: this.steps().length > 1 }));

    /******************** Template helpers ********************/

    stateOf(path: string): FieldState {
        return this.states().get(path) ?? VISIBLE;
    }

    controlAt(path: string): AbstractControl | null {
        this.statusTick();
        return this.formGroup().get(path);
    }

    formControlAt(path: string): FormControl {
        return this.formGroup().get(path) as FormControl;
    }

    idOf(path: string): string {
        return `${this.baseId}_${path.replace(/[^\w-]/g, '_')}`;
    }

    stepHeadingId(index: number): string {
        return `${this.baseId}_step_${index}`;
    }

    format(text: string, ...values: unknown[]): string {
        return formRendererFormat(text, ...values);
    }

    /** The announcement of an invalid submit, with the plural form of the locale; `{0}` still works in older translations. */
    errorsMessage(count: number): string {
        return formatMessage(this.mergedLabels().errorsMessage, { 0: count, count }, this.messageLocale());
    }

    kindOf(field: FormSchemaField): 'group' | 'array' | 'control' {
        if (this.customTemplates().has(field.type)) return 'control';
        return field.type === 'group' ? 'group' : field.type === 'array' ? 'array' : 'control';
    }

    isInline(field: FormSchemaField): boolean {
        return INLINE_TYPES.has(field.type) && !this.customTemplates().has(field.type);
    }

    customTemplate(type: string): TemplateRef<FormRendererFieldTemplateContext> | null {
        return this.customTemplates().get(type) ?? null;
    }

    spanOf(field: FormSchemaField, columns: number | undefined): number {
        const total = columns || this.schema().columns || 1;
        return Math.max(1, Math.min(total, field.colSpan ?? (field.type === 'group' || field.type === 'array' ? total : 1)));
    }

    sectionVisible(section: FormSchemaSection): boolean {
        return formSchemaEvaluate(section.visibleWhen, this.rawValue(), this.conditionFields(), true, this.conditionOptions);
    }

    arrayItems(path: string): AbstractControl[] {
        this.statusTick();
        this.rawValue();
        const array = this.formGroup().get(path);
        return array instanceof FormArray ? [...array.controls] : [];
    }

    itemNoun(field: FormSchemaField): string {
        const label = field.props?.itemLabel ? formRendererFormat(field.props.itemLabel, '').trim() : field.label || field.key;
        return label.toLocaleLowerCase();
    }

    itemName(field: FormSchemaField, index: number): string {
        return field.props?.itemLabel ? formRendererFormat(field.props.itemLabel, index + 1) : formRendererFormat(this.mergedLabels().itemLabel, index + 1, field.label || field.key);
    }

    numberOf(value: unknown): number | undefined {
        return typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' && !isNaN(Number(value)) ? Number(value) : undefined;
    }

    /** A date of the schema (a minimum, a maximum), as a value of the DateAdapter for the DatePicker. */
    dateOf(value: unknown): any {
        return this.readDate(value);
    }

    /** A Date, an ISO 8601 text or a value of the DateAdapter read by the adapter; other values, such as timestamps, are not dates of the schema. */
    private readDate(value: unknown): unknown {
        if (value === null || value === undefined || typeof value === 'number' || typeof value === 'boolean') return null;
        return this.dateAdapter.deserialize(value);
    }

    /** The date and time of a value on the wall clock of the display zone, to compare it with the minimum and the maximum. */
    private wallClockOf(value: unknown): Date | null {
        const date = this.readDate(value);
        return date === null ? null : this.dateAdapter.toWallClockDate(date);
    }

    /** A date written in a control: what the DateAdapter serializes, or the value as it is when it is not a date. */
    private toControlDate(value: unknown): unknown {
        const date = this.readDate(value);
        return date === null ? value : this.dateAdapter.serialize(date);
    }

    optionsOf(path: string, field: FormSchemaField): FormSchemaOption[] {
        if (formSchemaOptionsSource(field)) {
            return this.loaded()[path]?.options ?? [];
        }
        return formSchemaOptions(field);
    }

    loadingOf(path: string): boolean {
        return !!this.loaded()[path]?.loading;
    }

    messagesOf(field: FormSchemaField): FormFieldMessages | null {
        const messages: FormFieldMessages = { ...(field.messages ?? {}) };
        for (const ref of field.validators ?? []) {
            if (typeof ref === 'object' && ref.message && !messages[ref.name]) messages[ref.name] = ref.message;
        }
        return Object.keys(messages).length ? messages : null;
    }

    /**
     * Whether the control of a field shows its invalid state.
     */
    showInvalid(path: string): boolean {
        this.statusTick();
        const control = this.formGroup().get(path);
        if (!control || control.valid || control.disabled) return false;
        const mode = this.errorsMode();
        return mode === 'always' || (mode === 'dirty' ? control.dirty : mode === 'touched' ? control.touched : false);
    }

    /**
     * The messages of a custom field, which FormField cannot read from the control of a template declared outside.
     */
    customErrors(path: string): string[] | null {
        if (!this.showInvalid(path)) return null;
        const control = this.formGroup().get(path)!;
        const field = this.fieldsOfControls.get(control);
        const error = this.firstError(control, field);
        return error ? [error.message] : null;
    }

    groupErrorOf(path: string, field: FormSchemaField): string | null {
        this.statusTick();
        const control = this.formGroup().get(path);
        if (!control || !control.errors || control.disabled) return null;
        if (!(this.errorsMode() === 'always' || control.touched)) return null;
        return this.firstError(control, field)?.message ?? null;
    }

    /******************** Building ********************/

    private build(schema: FormSchema, external: FormGroup | null | undefined) {
        const previous = this.built ? this.formGroup().getRawValue() : null;
        const group = external ?? (this.ownGroup ??= new FormGroup({}));
        const initial = this.mergeValues(this.defaultsOf(formSchemaFields(schema)), previous ?? {}, this.value() ?? {});
        for (const key of Object.keys(group.controls)) {
            group.removeControl(key, { emitEvent: false });
        }
        for (const field of formSchemaFields(schema)) {
            group.addControl(field.key, this.createControl(field, initial[field.key]), { emitEvent: false });
        }
        group.updateValueAndValidity({ emitEvent: false });

        this.formSubscription?.unsubscribe();
        this.formSubscription = group.events.subscribe(() => this.onFormEvent(group));
        this.built = true;
        this.formGroup.set(group);
        this.rawValue.set(group.getRawValue());
        if (this.activeStep() >= this.steps().length) this.activeStep.set(Math.max(0, this.steps().length - 1));
        this.statusTick.update((tick) => tick + 1);
    }

    private onFormEvent(group: FormGroup) {
        const raw = group.getRawValue();
        if (stableJson(raw) !== stableJson(this.rawValue())) {
            this.rawValue.set(raw);
        }
        this.statusTick.update((tick) => tick + 1);
    }

    private defaultsOf(fields: FormSchemaField[] | undefined): FormRendererValue {
        const value: FormRendererValue = {};
        for (const field of fields ?? []) {
            if (field.type === 'group' && !this.customTemplates().has(field.type)) value[field.key] = this.defaultsOf(field.fields);
            else if (field.type === 'array')
                value[field.key] = Array.isArray(field.default)
                    ? field.default.map((item) => this.mergeValues(this.defaultsOf(field.fields), item ?? {}))
                    : Array.from({ length: Math.max(0, field.minItems ?? 0) }, () => this.defaultsOf(field.fields));
            else value[field.key] = this.incoming(field, undefined);
        }
        return value;
    }

    /** Merges values over the defaults, by key; arrays are replaced. */
    private mergeValues(base: FormRendererValue, ...values: FormRendererValue[]): FormRendererValue {
        const result: FormRendererValue = { ...base };
        for (const value of values) {
            if (!value || typeof value !== 'object') continue;
            for (const key of Object.keys(value)) {
                const current = result[key];
                const next = value[key];
                result[key] =
                    current && next && typeof current === 'object' && typeof next === 'object' && !Array.isArray(current) && !Array.isArray(next) && !(current instanceof Date) && !(next instanceof Date) ? this.mergeValues(current, next) : next;
            }
        }
        return result;
    }

    private createControl(field: FormSchemaField, value: any): AbstractControl {
        let control: AbstractControl;
        if (field.type === 'group' && !this.customTemplates().has('group')) {
            const group = new FormGroup({});
            for (const child of field.fields ?? []) {
                group.addControl(child.key, this.createControl(child, value?.[child.key]), { emitEvent: false });
            }
            control = group;
        } else if (field.type === 'array' && !this.customTemplates().has('array')) {
            const items: any[] = Array.isArray(value) ? value : [];
            control = new FormArray(
                items.map((item) => this.createItem(field, item)),
                this.arrayValidators(field)
            );
        } else {
            control = new FormControl(this.incoming(field, value), this.controlValidators(field));
        }
        this.fieldsOfControls.set(control, field);
        return control;
    }

    private createItem(field: FormSchemaField, value: any): FormGroup {
        const item = this.mergeValues(this.defaultsOf(field.fields), value ?? {});
        const group = new FormGroup({});
        for (const child of field.fields ?? []) {
            group.addControl(child.key, this.createControl(child, item[child.key]), { emitEvent: false });
        }
        return group;
    }

    /** A value written in a control: dates read from their strings, the empty value of the type for nothing. */
    private incoming(field: FormSchemaField, value: any): any {
        const dated = field.type === 'date' || field.type === 'time' || field.type === 'daterange';
        if (value === undefined) {
            if (!dated || field.default === undefined) return formSchemaInitialValue(field);
            value = field.default;
        }
        if (field.type === 'date' || field.type === 'time') return this.toControlDate(value);
        if (field.type === 'daterange' && Array.isArray(value)) return value.map((item) => this.toControlDate(item));
        return value;
    }

    private controlValidators(field: FormSchemaField): ValidatorFn[] {
        const validators: ValidatorFn[] = [(control) => (this.requiredControls.has(control) && isEmpty(control.value, field.type) ? { required: true } : null)];
        const isNumber = field.type === 'number' || field.type === 'rating' || field.type === 'slider';
        const isDate = field.type === 'date' || field.type === 'daterange';
        if (field.type === 'email') validators.push(Validators.email);
        if (field.minLength !== undefined) validators.push(Validators.minLength(field.minLength));
        if (field.maxLength !== undefined) validators.push(Validators.maxLength(field.maxLength));
        if (field.pattern) validators.push(Validators.pattern(field.pattern));
        if (isNumber && this.numberOf(field.minimum) !== undefined) validators.push(Validators.min(this.numberOf(field.minimum)!));
        if (isNumber && this.numberOf(field.maximum) !== undefined) validators.push(Validators.max(this.numberOf(field.maximum)!));
        if (isDate && this.wallClockOf(field.minimum)) {
            const min = this.wallClockOf(field.minimum)!;
            validators.push((control) => (this.datesOf(control.value).some((date) => date < min) ? { mindate: { minDate: min } } : null));
        }
        if (isDate && this.wallClockOf(field.maximum)) {
            const max = this.wallClockOf(field.maximum)!;
            const end = new Date(max.getFullYear(), max.getMonth(), max.getDate() + 1);
            validators.push((control) => (this.datesOf(control.value).some((date) => date >= end) ? { maxdate: { maxDate: max } } : null));
        }
        if (field.minItems !== undefined || field.maxItems !== undefined) validators.push(this.countValidator(field));
        if (field.equals) {
            const key = field.equals;
            validators.push((control) => {
                const other = this.sibling(control, key);
                if (!other || isEmpty(control.value, field.type)) return null;
                const otherField = this.fieldsOfControls.get(other);
                return stableJson(other.value) === stableJson(control.value) ? null : { equals: { field: key, fieldLabel: otherField?.label || key } };
            });
        }
        for (const ref of field.validators ?? []) {
            const name = typeof ref === 'string' ? ref : ref.name;
            const params = typeof ref === 'string' ? undefined : ref.params;
            validators.push((control) => {
                const fn = this.validators()?.[name] ?? this.providedValidators?.[name];
                if (!fn || control.value === null || control.value === undefined || control.value === '') return null;
                const result = fn(control.value, params, { field, control, formValue: this.formGroup().getRawValue() });
                if (result === null || result === undefined) return null;
                return { [name]: typeof result === 'string' ? result : { ...(params && typeof params === 'object' ? params : {}), ...result } };
            });
        }
        return validators;
    }

    private arrayValidators(field: FormSchemaField): ValidatorFn[] {
        return field.minItems !== undefined || field.maxItems !== undefined ? [this.countValidator(field)] : [];
    }

    private countValidator(field: FormSchemaField): ValidatorFn {
        return (control) => {
            const count = control instanceof FormArray ? control.length : Array.isArray(control.value) ? control.value.length : 0;
            if (count === 0 && !(control instanceof FormArray)) return null;
            if (field.minItems !== undefined && count < field.minItems) return { minitems: { min: field.minItems, actual: count } };
            if (field.maxItems !== undefined && count > field.maxItems) return { maxitems: { max: field.maxItems, actual: count } };
            return null;
        };
    }

    /** The dates of a control value, on the wall clock of the display zone. */
    private datesOf(value: unknown): Date[] {
        return (Array.isArray(value) ? value : [value]).map((item) => this.wallClockOf(item)).filter((date): date is Date => date !== null);
    }

    /** The control of a key: a sibling in the same group or item, or a path from the root. */
    private sibling(control: AbstractControl, key: string): AbstractControl | null {
        return control.parent?.get(key) ?? this.formGroup().get(key);
    }

    /******************** Conditions ********************/

    private applyStates(states: Map<string, FieldState>) {
        const group = this.formGroup();
        let changed = false;
        // parents first, as enabling a group enables its children
        for (const [path, state] of states) {
            const control = group.get(path);
            if (!control) continue;
            const field = this.fieldsOfControls.get(control);
            const off = !state.visible || state.disabled || (state.readonly && !!field && NO_READONLY_TYPES.has(field.type));
            if (off && control.enabled) {
                control.disable({ emitEvent: false });
                changed = true;
            } else if (!off && control.disabled) {
                control.enable({ emitEvent: false });
                changed = true;
            }
            const required = state.required && state.visible;
            if (required !== this.requiredControls.has(control)) {
                required ? this.requiredControls.add(control) : this.requiredControls.delete(control);
                control.updateValueAndValidity({ emitEvent: false });
                changed = true;
            }
        }
        // the equals validators read another control
        for (const [path] of states) {
            const control = group.get(path);
            const field = control ? this.fieldsOfControls.get(control) : null;
            if (control && field?.equals && control.enabled) {
                const before = stableJson(control.errors);
                control.updateValueAndValidity({ emitEvent: false });
                changed ||= before !== stableJson(control.errors);
            }
        }
        if (changed) {
            group.updateValueAndValidity({ emitEvent: false });
            this.statusTick.update((tick) => tick + 1);
        }
        this.emitValue();
    }

    private strip(raw: FormRendererValue, states: Map<string, FieldState>): FormRendererValue {
        const visit = (fields: FormSchemaField[] | undefined, value: any, prefix: string): FormRendererValue => {
            const result: FormRendererValue = {};
            for (const field of fields ?? []) {
                const path = prefix + field.key;
                if (!(states.get(path) ?? VISIBLE).visible) continue;
                const own = value?.[field.key];
                if (field.type === 'group' && !this.customTemplates().has('group')) result[field.key] = visit(field.fields, own, path + '.');
                else if (field.type === 'array' && !this.customTemplates().has('array')) result[field.key] = (Array.isArray(own) ? own : []).map((item, index) => visit(field.fields, item, `${path}.${index}.`));
                else result[field.key] = own === undefined ? null : own;
            }
            return result;
        };
        return visit(formSchemaFields(this.schema()), raw, '');
    }

    private emitValue() {
        const value = this.outputValue();
        const json = stableJson(value);
        if (json !== this.lastEmitted) {
            this.lastEmitted = json;
            this.value.set(value);
        }
    }

    /**
     * Writes a value in the form: repeatable groups get the number of items of the value.
     */
    private writeValue(value: FormRendererValue, reset: boolean) {
        const group = this.formGroup();
        const fit = (fields: FormSchemaField[] | undefined, container: AbstractControl | null, data: any) => {
            for (const field of fields ?? []) {
                const control = container?.get(field.key);
                const own = data?.[field.key];
                if (control instanceof FormArray) {
                    const items: any[] = Array.isArray(own) ? own : [];
                    while (control.length > items.length) control.removeAt(control.length - 1, { emitEvent: false });
                    while (control.length < items.length) control.push(this.createItem(field, items[control.length]), { emitEvent: false });
                    items.forEach((item, index) => fit(field.fields, control.at(index), item));
                } else if (control instanceof FormGroup && field.type === 'group') {
                    fit(field.fields, control, own);
                }
            }
        };
        const fields = formSchemaFields(this.schema());
        fit(fields, group, value);
        const incoming = this.convertIncoming(fields, value);
        if (reset) {
            group.reset(incoming);
        } else {
            group.patchValue(incoming);
        }
        this.onFormEvent(group);
    }

    private convertIncoming(fields: FormSchemaField[] | undefined, value: any): any {
        const result: FormRendererValue = {};
        for (const field of fields ?? []) {
            if (!value || !(field.key in value)) continue;
            const own = value[field.key];
            if (field.type === 'group') result[field.key] = this.convertIncoming(field.fields, own);
            else if (field.type === 'array') result[field.key] = (Array.isArray(own) ? own : []).map((item) => this.convertIncoming(field.fields, item));
            else result[field.key] = own === undefined ? formSchemaEmptyValue(field) : this.incoming(field, own);
        }
        return result;
    }

    /******************** Options ********************/

    private loadOptions() {
        if (!isPlatformBrowser(this.platformId) && !this.built) return;
        const raw = this.rawValue();
        const seen = new Set<string>();
        const visit = (fields: FormSchemaField[] | undefined, prefix: string, scope: FormRendererValue) => {
            for (const field of fields ?? []) {
                const path = prefix + field.key;
                if (field.type === 'group') visit(field.fields, path + '.', { ...scope, ...(valueAt(raw, path) ?? {}) });
                else if (field.type === 'array') (valueAt(raw, path) ?? []).forEach((item: any, index: number) => visit(field.fields, `${path}.${index}.`, { ...scope, ...(item ?? {}) }));
                const source = formSchemaOptionsSource(field);
                if (!source) continue;
                seen.add(path);
                const depends: Record<string, any> = {};
                for (const key of source.dependsOn ?? []) depends[key] = valueAt(scope, key);
                const key = stableJson([source.loader, source.params, depends]);
                const run = this.loaderRuns.get(path);
                if (run?.key === key) continue;
                run?.subscription?.unsubscribe();
                const loader = this.loaders()?.[source.loader] ?? this.providedLoaders?.[source.loader];
                if (!loader) continue;
                const first = !run;
                const entry: { key: string; subscription?: Subscription } = { key };
                this.loaderRuns.set(path, entry);
                this.loaded.update((state) => ({ ...state, [path]: { loading: true, options: state[path]?.options ?? [] } }));
                const result = loader({ field, params: source.params ?? {}, depends, formValue: raw });
                const stream: Observable<unknown[]> = Array.isArray(result) ? from([result]) : isObservable(result) ? (result as Observable<unknown[]>) : from(result as Promise<unknown[]>);
                entry.subscription = stream.subscribe({
                    next: (options) => {
                        const normalized = normalizeOptions(options);
                        this.loaded.update((state) => ({ ...state, [path]: { loading: false, options: normalized } }));
                        // a value that the new options no longer hold is cleared, such as a city of another country
                        const control = this.formGroup().get(path);
                        if (!first && control && !isEmpty(control.value, field.type)) {
                            const values = Array.isArray(control.value) ? control.value : [control.value];
                            if (values.some((value: unknown) => !normalized.some((option) => stableJson(option.value) === stableJson(value)))) {
                                control.setValue(formSchemaEmptyValue(field));
                            }
                        }
                    },
                    error: () => this.loaded.update((state) => ({ ...state, [path]: { loading: false, options: [] } }))
                });
            }
        };
        visit(formSchemaFields(this.schema()), '', raw);
        for (const [path, run] of this.loaderRuns) {
            if (!seen.has(path)) {
                run.subscription?.unsubscribe();
                this.loaderRuns.delete(path);
            }
        }
    }

    /******************** Errors ********************/

    private firstError(control: AbstractControl, field: FormSchemaField | undefined): { key: string; message: string } | null {
        const raw = readControlErrors(control.errors)[0];
        if (!raw) return null;
        const item = resolveError(raw, { field: field ? this.messagesOf(field) : null, provided: this.formFieldMessages, translation: this.translation().formErrors }, field?.label || field?.key);
        return { key: item.key, message: item.message };
    }

    /**
     * The errors of the visible fields, in the order of the form, of one step or of all.
     */
    private collectErrors(stepIndex: number | null): FormRendererError[] {
        const group = this.formGroup();
        const states = this.states();
        const errors: FormRendererError[] = [];
        const visit = (fields: FormSchemaField[] | undefined, prefix: string, context: string) => {
            for (const field of fields ?? []) {
                const path = prefix + field.key;
                const state = states.get(path) ?? VISIBLE;
                const control = group.get(path);
                if (!state.visible || !control || control.disabled) continue;
                const label = (field.label || field.key) + context;
                if (field.type === 'group' && !this.customTemplates().has('group')) {
                    visit(field.fields, path + '.', context);
                    continue;
                }
                if (field.type === 'array' && control instanceof FormArray && !this.customTemplates().has('array')) {
                    const error = this.firstError(control, field);
                    if (error) errors.push({ path, label, ...error });
                    control.controls.forEach((_, index) => visit(field.fields, `${path}.${index}.`, ` (${this.itemName(field, index)})`));
                    continue;
                }
                const error = this.firstError(control, field);
                if (error) errors.push({ path, label, ...error });
            }
        };
        this.steps().forEach((step, index) => {
            if (stepIndex !== null && index !== stepIndex) return;
            for (const section of step.sections) {
                if (this.sectionVisible(section)) visit(section.fields, '', '');
            }
        });
        return errors;
    }

    /******************** Actions ********************/

    onNativeSubmit(event: Event) {
        event.preventDefault();
        // FormField would mark every field of every step as submitted; the renderer shows the errors itself
        event.stopImmediatePropagation();
        if (this.steps().length > 1 && this.activeStep() < this.steps().length - 1) {
            this.next();
        } else {
            this.submit();
        }
    }

    /**
     * Validates the form and emits onSubmit with its value when it is valid; otherwise marks every field as touched, shows the errors and moves the focus to the first invalid field.
     * @returns Whether the form was valid.
     * @group Method
     */
    submit(): boolean {
        if (this.disabled()) return false;
        const group = this.formGroup();
        group.markAllAsTouched();
        group.updateValueAndValidity();
        this.submitted.set(true);
        const errors = this.collectErrors(null);
        if (errors.length || group.invalid) {
            this.summaryShown.set(true);
            this.announce(this.errorsMessage(errors.length));
            if (errors.length) this.focusField(errors[0].path);
            this.onInvalidSubmit.emit({ errors, form: group });
            return false;
        }
        this.summaryShown.set(false);
        this.onSubmit.emit({ value: this.outputValue(), form: group });
        return true;
    }

    /**
     * Resets the form to the defaults of the schema, or to a value, and goes back to the first step.
     * @group Method
     */
    reset(value?: FormRendererValue) {
        this.writeValue(value ?? this.defaultsOf(formSchemaFields(this.schema())), true);
        this.submitted.set(false);
        this.attemptedSteps.set(new Set());
        this.summaryShown.set(false);
        this.setStep(0, false);
        this.announce(this.mergedLabels().resetMessage);
        this.onReset.emit();
    }

    /**
     * Goes to the next step when the fields of the current step are valid; otherwise shows their errors.
     * @returns Whether the next step is shown.
     * @group Method
     */
    next(): boolean {
        const index = this.activeStep();
        if (index >= this.steps().length - 1) return false;
        if (!this.validateStep(index)) return false;
        this.setStep(index + 1, true);
        return true;
    }

    /**
     * Goes to the previous step.
     * @group Method
     */
    previous() {
        if (this.activeStep() > 0) this.setStep(this.activeStep() - 1, true);
    }

    /**
     * Whether the visible fields of a step are valid; marks them as touched and shows their errors when they are not.
     * @group Method
     */
    validateStep(index: number): boolean {
        const errors = this.collectErrors(index);
        if (!errors.length) return true;
        for (const error of errors) this.formGroup().get(error.path)?.markAsTouched();
        this.attemptedSteps.update((steps) => new Set([...steps, index]));
        this.summaryShown.set(true);
        if (this.activeStep() !== index) this.setStep(index, false);
        this.announce(this.errorsMessage(errors.length));
        this.focusField(errors[0].path);
        this.statusTick.update((tick) => tick + 1);
        return false;
    }

    onStepperChange(value: number | undefined) {
        const target = (value ?? 1) - 1;
        const current = this.activeStep();
        if (target === current) return;
        if (target > current) {
            for (let index = current; index < target; index++) {
                if (!this.validateStep(index)) {
                    // the Stepper already moved: bring it back
                    this.stepper()?.value.set(index + 1);
                    return;
                }
            }
        }
        this.setStep(target, true);
    }

    private setStep(index: number, focus: boolean) {
        const steps = this.steps();
        if (index === this.activeStep() || !steps[index]) {
            this.activeStep.set(Math.min(index, steps.length - 1));
            return;
        }
        this.activeStep.set(index);
        if (!this.submitted()) this.summaryShown.set(false);
        if (steps.length > 1) {
            this.announce(formRendererFormat(this.mergedLabels().stepMessage, index + 1, steps.length, steps[index].title));
            this.onStepChange.emit({ index, step: steps[index] });
            if (focus && isPlatformBrowser(this.platformId)) {
                afterNextRender(() => (this.el.nativeElement as HTMLElement).querySelector<HTMLElement>('#' + this.stepHeadingId(index))?.focus(), { injector: this.injector });
            }
        }
    }

    /**
     * Moves the focus to a field, by its path, showing its step first.
     * @group Method
     */
    focusField(path: string) {
        if (!isPlatformBrowser(this.platformId)) return;
        const root = path.split('.')[0];
        const stepIndex = this.steps().findIndex((step) => step.sections.some((section) => section.fields?.some((field) => field.key === root)));
        if (stepIndex >= 0 && stepIndex !== this.activeStep()) this.setStep(stepIndex, false);
        const focus = () => {
            const cell = (this.el.nativeElement as HTMLElement).querySelector<HTMLElement>(`[data-p-field="${CSS.escape(path)}"]`);
            const target = cell?.querySelector<HTMLElement>(`#${CSS.escape(this.idOf(path))}`) ?? cell?.querySelector<HTMLElement>(FOCUSABLE);
            target?.focus();
        };
        afterNextRender(focus, { injector: this.injector });
        focus();
    }

    onSummaryClick(event: MouseEvent, path: string) {
        event.preventDefault();
        this.focusField(path);
    }

    /**
     * Adds an item to a repeatable group, by its path, and moves the focus to its first field.
     * @group Method
     */
    addItem(path: string, value?: FormRendererValue) {
        const array = this.formGroup().get(path);
        const field = array ? this.fieldsOfControls.get(array) : undefined;
        if (!(array instanceof FormArray) || !field) return;
        if (field.maxItems !== undefined && array.length >= field.maxItems) return;
        const item = this.createItem(field, value);
        array.push(item);
        array.markAsTouched();
        const index = array.length - 1;
        this.announce(formRendererFormat(this.mergedLabels().itemAddedMessage, this.itemName(field, index)));
        if (isPlatformBrowser(this.platformId)) {
            afterNextRender(
                () => {
                    const element = (this.el.nativeElement as HTMLElement).querySelector<HTMLElement>(`[data-p-item="${CSS.escape(`${path}.${index}`)}"]`);
                    element?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
                },
                { injector: this.injector }
            );
        }
    }

    /**
     * Removes an item of a repeatable group, by the path of the group and its index; the focus moves to the next item, or to the add button.
     * @group Method
     */
    removeItem(path: string, index: number) {
        const array = this.formGroup().get(path);
        const field = array ? this.fieldsOfControls.get(array) : undefined;
        if (!(array instanceof FormArray) || !field || index < 0 || index >= array.length) return;
        const name = this.itemName(field, index);
        array.removeAt(index);
        array.markAsTouched();
        this.announce(formRendererFormat(this.mergedLabels().itemRemovedMessage, name));
        if (isPlatformBrowser(this.platformId)) {
            afterNextRender(
                () => {
                    const host = this.el.nativeElement as HTMLElement;
                    const next = Math.min(index, array.length - 1);
                    const target = next >= 0 ? host.querySelector<HTMLElement>(`[data-p-remove="${CSS.escape(`${path}.${next}`)}"] button`) : null;
                    (target ?? host.querySelector<HTMLElement>(`[data-p-add="${CSS.escape(path)}"] button`))?.focus();
                },
                { injector: this.injector }
            );
        }
    }

    private announce(text: string) {
        // a trailing space alternates so that the same message is announced again
        this.announceToggle = !this.announceToggle;
        this.announcement.set(text + (this.announceToggle ? '' : ' '));
    }

    onDestroy() {
        this.formSubscription?.unsubscribe();
        for (const run of this.loaderRuns.values()) run.subscription?.unsubscribe();
        this.loaderRuns.clear();
    }
}

@NgModule({
    imports: [FormRenderer, FormRendererField, SharedModule],
    exports: [FormRenderer, FormRendererField, SharedModule]
})
export class FormRendererModule {}
