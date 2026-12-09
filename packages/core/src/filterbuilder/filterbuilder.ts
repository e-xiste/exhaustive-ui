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
    forwardRef,
    inject,
    input,
    NgModule,
    numberAttribute,
    output,
    signal,
    TemplateRef,
    untracked,
    ViewEncapsulation
} from '@angular/core';
import { AbstractControl, FormsModule, NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from '@angular/forms';
import { SharedModule } from '@exhaustive-ui/core/api';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { DeepPartial, injectLabels } from '@exhaustive-ui/core/config';
import { BaseInput } from '@exhaustive-ui/core/baseinput';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { Button } from '@exhaustive-ui/core/button';
import { DateAdapter } from '@exhaustive-ui/core/date';
import { DatePicker } from '@exhaustive-ui/core/datepicker';
import { PlusIcon, TrashIcon } from '@exhaustive-ui/core/icons';
import { InputNumber } from '@exhaustive-ui/core/inputnumber';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { MultiSelect } from '@exhaustive-ui/core/multiselect';
import { Select } from '@exhaustive-ui/core/select';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { ToggleButton } from '@exhaustive-ui/core/togglebutton';
import { ToggleSwitch } from '@exhaustive-ui/core/toggleswitch';
import type {
    FilterBuilderChangeEvent,
    FilterBuilderEditorTemplateContext,
    FilterBuilderExpression,
    FilterBuilderField,
    FilterBuilderFieldType,
    FilterBuilderFilter,
    FilterBuilderLabels,
    FilterBuilderLogic,
    FilterBuilderOperator,
    FilterBuilderOption,
    FilterBuilderPassThrough
} from '@exhaustive-ui/core/types/filterbuilder';
import { equals, uuid } from '@exhaustive-ui/utils';
import {
    FILTERBUILDER_DEFAULT_LABELS,
    filterBuilderFieldType,
    filterBuilderIncomplete,
    filterBuilderIsGroup,
    filterBuilderIsRuleComplete,
    filterBuilderOperatorLabel,
    filterBuilderOperatorsOf,
    filterBuilderOptionsOf,
    filterBuilderPrune,
    FilterBuilderValueKind,
    filterBuilderValueKind
} from './filterbuilder.utils';
import { FilterBuilderStyle } from './style/filterbuilderstyle';

export const FILTERBUILDER_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => FilterBuilder),
    multi: true
};

export const FILTERBUILDER_VALIDATOR: any = {
    provide: NG_VALIDATORS,
    useExisting: forwardRef(() => FilterBuilder),
    multi: true
};

/** A rule of the tree shown, with a key for the rendering and the focus. */
interface RuleNode {
    kind: 'rule';
    id: string;
    field: string | null;
    operator: FilterBuilderOperator | null;
    value: any;
}

/** A group of the tree shown, with a key for the rendering and the focus. */
interface GroupNode {
    kind: 'group';
    id: string;
    logic: FilterBuilderLogic;
    not: boolean;
    children: TreeNode[];
}

type TreeNode = RuleNode | GroupNode;

type EditorKind = 'none' | 'custom' | 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multiselect';

interface GroupView {
    number: string;
    depth: number;
    label: string;
    logicId: string;
    logicLabel: string;
    notLabel: string;
    addRuleLabel: string;
    addGroupLabel: string;
    removeLabel: string;
    canAddGroup: boolean;
    connector: string;
}

interface RuleView {
    number: number;
    groupNumber: string;
    label: string;
    fieldLabel: string;
    operatorLabel: string;
    valueLabel: string;
    startLabel: string;
    endLabel: string;
    duplicateLabel: string;
    removeLabel: string;
    field: FilterBuilderField | undefined;
    type: FilterBuilderFieldType;
    operators: { label: string; value: FilterBuilderOperator }[];
    kind: FilterBuilderValueKind;
    editor: EditorKind;
    options: FilterBuilderOption[];
    placeholder: string;
    value: any;
    start: any;
    end: any;
    complete: boolean;
    invalid: boolean;
    messageId: string;
    template: TemplateRef<FilterBuilderEditorTemplateContext> | undefined;
    context: FilterBuilderEditorTemplateContext | undefined;
}

const format = (text: string, ...values: (string | number)[]) => values.reduce<string>((acc, value, index) => acc.split(`{${index}}`).join(String(value)), text);

/** A Date for the DatePicker from a stored date, which can be an ISO string after a JSON round trip. */
const toDate = (value: unknown): Date | null => {
    if (value === null || value === undefined || value === '') return null;
    if (value instanceof Date) return value;
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [year, month, day] = value.split('-').map(Number);
        return new Date(year, month - 1, day);
    }
    const date = new Date(value as string | number);
    return isNaN(date.getTime()) ? null : date;
};

const cloneValue = (value: any): any => (Array.isArray(value) ? value.map(cloneValue) : value);

const FOCUSABLE = 'input:not([disabled]):not([type="hidden"]), button:not([disabled]), [tabindex]:not([tabindex="-1"])';

let nextId = 0;

/**
 * Replaces the value editor of FilterBuilder for the fields it names, such as `<ng-template pFilterBuilderEditor="rating" let-value let-setValue="setValue">`; without a field name it replaces the editor of every field.
 * @group Components
 */
@Directive({
    selector: 'ng-template[pFilterBuilderEditor]',
    standalone: true
})
export class FilterBuilderEditor {
    /**
     * Name or names of the fields whose editor the template replaces; every field when empty.
     * @group Props
     */
    readonly pFilterBuilderEditor = input<string | string[] | undefined | ''>();

    readonly template = inject<TemplateRef<FilterBuilderEditorTemplateContext>>(TemplateRef);

    static ngTemplateContextGuard(_dir: FilterBuilderEditor, context: unknown): context is FilterBuilderEditorTemplateContext {
        return true;
    }

    matches(field: string): boolean {
        const names = this.pFilterBuilderEditor();
        if (!names || (Array.isArray(names) && !names.length)) return true;
        return Array.isArray(names) ? names.includes(field) : names.split(',').some((name) => name.trim() === field);
    }

    get isGeneric(): boolean {
        const names = this.pFilterBuilderEditor();
        return !names || (Array.isArray(names) && !names.length);
    }
}

/**
 * FilterBuilder builds a filter as a tree of conditions: groups joined by AND or OR, optionally negated, holding rules (a field, an operator and a value) and sub-groups.
 * Each field type has its operators and its value editor, the value is a serializable expression, and `filterBuilderToPredicate` filters an array in memory.
 * @group Components
 */
@Component({
    selector: 'p-filter-builder, p-filterbuilder',
    standalone: true,
    imports: [NgTemplateOutlet, FormsModule, SharedModule, BindModule, Select, MultiSelect, InputText, InputNumber, DatePicker, ToggleSwitch, SelectButton, ToggleButton, Button, PlusIcon, TrashIcon],
    template: `
        <ng-container *ngTemplateOutlet="groupTemplate; context: { $implicit: root() }" />
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>

        <ng-template #groupTemplate let-group>
            @let view = groupView(group.id);
            <div
                [class]="cx('group', { depth: view.depth, negated: group.not })"
                role="group"
                [attr.aria-label]="view.depth === 1 && ariaLabelledBy() ? null : view.depth === 1 && ariaLabel() ? ariaLabel() : view.label"
                [attr.aria-labelledby]="view.depth === 1 ? ariaLabelledBy() : null"
                [attr.data-p-depth]="view.depth"
                [attr.data-p-negated]="group.not"
                [pBind]="ptm('group')"
            >
                <div [class]="cx('groupHeader')" [pBind]="ptm('groupHeader')">
                    <span [id]="view.logicId" class="p-hidden-accessible">{{ view.logicLabel }}</span>
                    @if (showNot()) {
                        <p-toggle-button
                            [class]="cx('notButton')"
                            [ngModel]="group.not"
                            (ngModelChange)="setNot(group.id, $event)"
                            [ngModelOptions]="{ standalone: true }"
                            [onLabel]="labelOf('not')"
                            [offLabel]="labelOf('not')"
                            [ariaLabel]="view.notLabel"
                            [disabled]="$disabled()"
                            [size]="buttonSize()"
                            [pt]="ptm('notButton')"
                            [unstyled]="unstyled()"
                        />
                    }
                    <p-select-button
                        [class]="cx('pcLogic')"
                        [options]="logicOptions()"
                        optionLabel="label"
                        optionValue="value"
                        [allowEmpty]="false"
                        [ngModel]="group.logic"
                        (ngModelChange)="setLogic(group.id, $event)"
                        [ngModelOptions]="{ standalone: true }"
                        [ariaLabelledBy]="view.logicId"
                        [disabled]="$disabled()"
                        [size]="buttonSize()"
                        [pt]="ptm('pcLogic')"
                        [unstyled]="unstyled()"
                    />
                    <span [class]="cx('groupActions')">
                        <p-button
                            [label]="labelOf('addRule')"
                            [ariaLabel]="view.addRuleLabel"
                            [text]="true"
                            size="small"
                            [disabled]="$disabled()"
                            [styleClass]="cx('actionButton')"
                            [attr.data-p-focus-key]="'add-rule-' + group.id"
                            [pt]="ptm('actionButton')"
                            [unstyled]="unstyled()"
                            (onClick)="addRule(group.id)"
                        >
                            <ng-template #icon><svg data-p-icon="plus" aria-hidden="true" /></ng-template>
                        </p-button>
                        @if (view.canAddGroup) {
                            <p-button
                                [label]="labelOf('addGroup')"
                                [ariaLabel]="view.addGroupLabel"
                                [text]="true"
                                size="small"
                                [disabled]="$disabled()"
                                [styleClass]="cx('actionButton')"
                                [pt]="ptm('actionButton')"
                                [unstyled]="unstyled()"
                                (onClick)="addGroup(group.id)"
                            >
                                <ng-template #icon><svg data-p-icon="plus" aria-hidden="true" /></ng-template>
                            </p-button>
                        }
                        @if (view.depth > 1) {
                            <p-button
                                [ariaLabel]="view.removeLabel"
                                [text]="true"
                                severity="danger"
                                size="small"
                                [disabled]="$disabled()"
                                [styleClass]="cx('actionButton')"
                                [pt]="ptm('actionButton')"
                                [unstyled]="unstyled()"
                                (onClick)="remove(group.id)"
                            >
                                <ng-template #icon><svg data-p-icon="trash" aria-hidden="true" /></ng-template>
                            </p-button>
                        }
                    </span>
                </div>
                @if (group.children.length) {
                    <ul [class]="cx('groupContent')" [pBind]="ptm('groupContent')">
                        @for (child of group.children; track child.id; let first = $first) {
                            <li [class]="cx('item')" [pBind]="ptm('item')">
                                @if (!first) {
                                    <span [class]="cx('connector')" aria-hidden="true" [pBind]="ptm('connector')">{{ view.connector }}</span>
                                }
                                @if (child.kind === 'group') {
                                    <ng-container *ngTemplateOutlet="groupTemplate; context: { $implicit: child }" />
                                } @else {
                                    <ng-container *ngTemplateOutlet="ruleTemplate; context: { $implicit: child }" />
                                }
                            </li>
                        }
                    </ul>
                } @else if (view.depth === 1) {
                    <div [class]="cx('emptyMessage')" [pBind]="ptm('emptyMessage')">{{ labelOf('emptyMessage') }}</div>
                }
            </div>
        </ng-template>

        <ng-template #ruleTemplate let-rule>
            @let view = ruleView(rule.id);
            <div
                [class]="cx('rule', { invalid: view.invalid })"
                role="group"
                [attr.aria-label]="view.label"
                [attr.aria-describedby]="view.invalid ? view.messageId : null"
                [attr.data-p-invalid]="view.invalid"
                [pBind]="ptm('rule')"
                (focusout)="onRuleFocusOut($event, rule.id)"
            >
                <p-select
                    [class]="cx('pcField')"
                    [options]="fieldOptions()"
                    optionLabel="label"
                    optionValue="name"
                    [ngModel]="rule.field"
                    (ngModelChange)="setField(rule.id, $event)"
                    [ngModelOptions]="{ standalone: true }"
                    [placeholder]="labelOf('fieldPlaceholder')"
                    [ariaLabel]="view.fieldLabel"
                    [invalid]="view.invalid && !view.field"
                    [disabled]="$disabled()"
                    [size]="size()"
                    [variant]="$variant()"
                    [appendTo]="appendTo()"
                    [attr.data-p-focus-key]="'field-' + rule.id"
                    [pt]="ptm('pcField')"
                    [unstyled]="unstyled()"
                />
                <p-select
                    [class]="cx('pcOperator')"
                    [options]="view.operators"
                    optionLabel="label"
                    optionValue="value"
                    [ngModel]="rule.operator"
                    (ngModelChange)="setOperator(rule.id, $event)"
                    [ngModelOptions]="{ standalone: true }"
                    [placeholder]="labelOf('operatorPlaceholder')"
                    [ariaLabel]="view.operatorLabel"
                    [disabled]="$disabled() || !view.field"
                    [size]="size()"
                    [variant]="$variant()"
                    [appendTo]="appendTo()"
                    [pt]="ptm('pcOperator')"
                    [unstyled]="unstyled()"
                />
                @if (view.editor !== 'none') {
                    <div [class]="cx('value', { range: view.kind === 'range' && view.editor !== 'custom' })" [pBind]="ptm('value')">
                        @if (view.editor === 'custom') {
                            <ng-container *ngTemplateOutlet="view.template!; context: view.context!" />
                        } @else if (view.kind === 'range') {
                            <ng-container *ngTemplateOutlet="editorTemplate; context: { $implicit: rule, view: view, value: view.start, part: 0, label: view.startLabel }" />
                            <span [class]="cx('rangeSeparator')" aria-hidden="true" [pBind]="ptm('rangeSeparator')">{{ labelOf('rangeSeparator') }}</span>
                            <ng-container *ngTemplateOutlet="editorTemplate; context: { $implicit: rule, view: view, value: view.end, part: 1, label: view.endLabel }" />
                        } @else {
                            <ng-container *ngTemplateOutlet="editorTemplate; context: { $implicit: rule, view: view, value: view.value, part: -1, label: view.valueLabel }" />
                        }
                    </div>
                }
                <span [class]="cx('ruleActions')">
                    <p-button
                        [ariaLabel]="view.duplicateLabel"
                        [text]="true"
                        severity="secondary"
                        size="small"
                        [disabled]="$disabled()"
                        [styleClass]="cx('actionButton')"
                        [pt]="ptm('actionButton')"
                        [unstyled]="unstyled()"
                        (onClick)="duplicate(rule.id)"
                    >
                        <ng-template #icon>
                            <svg class="p-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                <rect x="9" y="9" width="13" height="13" rx="2" />
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                        </ng-template>
                    </p-button>
                    <p-button [ariaLabel]="view.removeLabel" [text]="true" severity="danger" size="small" [disabled]="$disabled()" [styleClass]="cx('actionButton')" [pt]="ptm('actionButton')" [unstyled]="unstyled()" (onClick)="remove(rule.id)">
                        <ng-template #icon><svg data-p-icon="trash" aria-hidden="true" /></ng-template>
                    </p-button>
                </span>
                @if (view.invalid) {
                    <span [id]="view.messageId" [class]="cx('ruleMessage')" [pBind]="ptm('ruleMessage')">{{ labelOf('incompleteMessage') }}</span>
                }
            </div>
        </ng-template>

        <ng-template #editorTemplate let-rule let-view="view" let-value="value" let-part="part" let-label="label">
            @switch (view.editor) {
                @case ('number') {
                    <p-input-number
                        [class]="cx('editor')"
                        [ngModel]="value"
                        (ngModelChange)="setValue(rule.id, $event, part)"
                        [ngModelOptions]="{ standalone: true }"
                        [ariaLabel]="label"
                        [placeholder]="view.placeholder"
                        [invalid]="view.invalid && value === null"
                        [disabled]="$disabled()"
                        [size]="size()"
                        [variant]="$variant()"
                        [useGrouping]="false"
                        [maxFractionDigits]="10"
                        [pt]="ptm('pcInputNumber')"
                        [unstyled]="unstyled()"
                    />
                }
                @case ('date') {
                    <p-date-picker
                        [class]="cx('editor')"
                        [ngModel]="value"
                        (ngModelChange)="setValue(rule.id, $event, part)"
                        [ngModelOptions]="{ standalone: true }"
                        [ariaLabel]="label"
                        [placeholder]="view.placeholder"
                        [dateFormat]="dateFormat()"
                        [invalid]="view.invalid && !value"
                        [disabled]="$disabled()"
                        [size]="size()"
                        [variant]="$variant()"
                        [appendTo]="appendTo()"
                        [pt]="ptm('pcDatePicker')"
                        [unstyled]="unstyled()"
                    />
                }
                @case ('boolean') {
                    <span [class]="cx('switch')">
                        <p-toggle-switch
                            [ngModel]="!!value"
                            (ngModelChange)="setValue(rule.id, $event, part)"
                            [ngModelOptions]="{ standalone: true }"
                            [ariaLabel]="label"
                            [disabled]="$disabled()"
                            [pt]="ptm('pcToggleSwitch')"
                            [unstyled]="unstyled()"
                        />
                        <span aria-hidden="true">{{ value ? labelOf('yes') : labelOf('no') }}</span>
                    </span>
                }
                @case ('select') {
                    @if (view.kind === 'list') {
                        <p-multi-select
                            [class]="cx('editor')"
                            [options]="view.options"
                            optionLabel="label"
                            optionValue="value"
                            [ngModel]="value"
                            (ngModelChange)="setValue(rule.id, $event, part)"
                            [ngModelOptions]="{ standalone: true }"
                            [ariaLabel]="label"
                            [placeholder]="view.placeholder"
                            [filter]="view.options.length > 8"
                            [invalid]="view.invalid && !value?.length"
                            [disabled]="$disabled()"
                            [size]="size()"
                            [variant]="$variant()"
                            [appendTo]="appendTo()"
                            [pt]="ptm('pcMultiSelect')"
                            [unstyled]="unstyled()"
                        />
                    } @else {
                        <p-select
                            [class]="cx('editor')"
                            [options]="view.options"
                            optionLabel="label"
                            optionValue="value"
                            [ngModel]="value"
                            (ngModelChange)="setValue(rule.id, $event, part)"
                            [ngModelOptions]="{ standalone: true }"
                            [ariaLabel]="label"
                            [placeholder]="view.placeholder"
                            [filter]="view.options.length > 8"
                            [invalid]="view.invalid && (value === null || value === undefined)"
                            [disabled]="$disabled()"
                            [size]="size()"
                            [variant]="$variant()"
                            [appendTo]="appendTo()"
                            [pt]="ptm('pcSelect')"
                            [unstyled]="unstyled()"
                        />
                    }
                }
                @case ('multiselect') {
                    <p-multi-select
                        [class]="cx('editor')"
                        [options]="view.options"
                        optionLabel="label"
                        optionValue="value"
                        [ngModel]="value"
                        (ngModelChange)="setValue(rule.id, $event, part)"
                        [ngModelOptions]="{ standalone: true }"
                        [ariaLabel]="label"
                        [placeholder]="view.placeholder"
                        [filter]="view.options.length > 8"
                        [invalid]="view.invalid && !value?.length"
                        [disabled]="$disabled()"
                        [size]="size()"
                        [variant]="$variant()"
                        [appendTo]="appendTo()"
                        [pt]="ptm('pcMultiSelect')"
                        [unstyled]="unstyled()"
                    />
                }
                @default {
                    <input
                        pInputText
                        type="text"
                        [class]="cx('editor')"
                        [value]="value ?? ''"
                        (input)="setValue(rule.id, $any($event.target).value, part)"
                        [attr.aria-label]="label"
                        [attr.placeholder]="view.placeholder"
                        [attr.aria-invalid]="view.invalid && !value ? true : null"
                        [disabled]="$disabled()"
                        [pSize]="size()"
                        [variant]="$variant()"
                        [invalid]="view.invalid && !value"
                        [pInputTextPT]="ptm('pcInputText')"
                        [pInputTextUnstyled]="unstyled()"
                    />
                }
            }
        </ng-template>
    `,
    providers: [FILTERBUILDER_VALUE_ACCESSOR, FILTERBUILDER_VALIDATOR, FilterBuilderStyle, { provide: PARENT_INSTANCE, useExisting: FilterBuilder }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        '[attr.data-p-invalid]': '$invalid()',
        '[attr.data-p-disabled]': '$disabled()',
        '(focusin)': 'onFocusIn($event)',
        '(focusout)': 'onFocusOut($event)'
    },
    hostDirectives: [Bind]
})
export class FilterBuilder extends BaseInput<FilterBuilderPassThrough> implements Validator {
    componentName = 'FilterBuilder';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(FilterBuilderStyle);

    private readonly dateAdapter = inject(DateAdapter);

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // The validation of the form control depends on the fields.
        effect(() => {
            this.fields();
            untracked(() => this.onValidatorChange());
        });
    }

    /******************** Inputs ********************/

    /**
     * Fields the rules can filter on, with their label, type, options and operators.
     * @group Props
     */
    readonly fields = input<FilterBuilderField[]>([]);
    /**
     * Operators of each field type, replacing the defaults; the operators of a field take precedence.
     * @group Props
     */
    readonly operators = input<Partial<Record<FilterBuilderFieldType, FilterBuilderOperator[]>> | undefined>();
    /**
     * Maximum depth of the groups, the root group being at depth 1: 1 allows no sub-group.
     * @defaultValue 3
     * @group Props
     */
    readonly maxDepth = input<number, unknown>(3, { transform: (value: unknown) => Math.max(1, numberAttribute(value, 3)) });
    /**
     * Whether the groups have a NOT toggle that negates them.
     * @defaultValue true
     * @group Props
     */
    readonly showNot = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Logic of the new groups.
     * @defaultValue 'and'
     * @group Props
     */
    readonly defaultLogic = input<FilterBuilderLogic>('and');
    /**
     * Format of the dates in the DatePicker, such as `dd/mm/yy`; the locale format when not set.
     * @group Props
     */
    readonly dateFormat = input<string | undefined>();
    /**
     * Target element to attach the overlays of the Selects and DatePickers to, `'body'` or `'self'`.
     * @group Props
     */
    readonly appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>(undefined);
    /**
     * Accessible name of the root group; the groupLabel text when not set.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the root group.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Texts of the component, merged with the `filterBuilder` section of the translation and the English defaults. The `operators` and `multiselectOperators` groups are merged key by key.
     * @group Props
     */
    readonly labels = input<DeepPartial<FilterBuilderLabels> | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the expression changes.
     * @param {FilterBuilderChangeEvent} event - Custom change event.
     * @group Emits
     */
    readonly onChange = output<FilterBuilderChangeEvent>();
    /**
     * Callback to invoke when the complete part of the expression changes: the expression without its incomplete rules and empty groups, ready to apply. A rule being typed or a field picked without a value does not emit it.
     * @param {FilterBuilderExpression} expression - The expression with its complete rules only.
     * @group Emits
     */
    readonly onlyValid = output<FilterBuilderExpression>();
    /**
     * Callback to invoke when the component receives the focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    readonly onFocus = output<FocusEvent>();
    /**
     * Callback to invoke when the component loses the focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    readonly onBlur = output<FocusEvent>();

    /******************** Templates ********************/

    /**
     * Custom value editors, declared with `<ng-template pFilterBuilderEditor="fieldName">`.
     * @group Templates
     */
    readonly editorTemplates = contentChildren(FilterBuilderEditor);

    /******************** State ********************/

    private readonly uid = uuid('pn_fb_');

    /** The tree shown; its nodes are updated in place and the signal is set again after each change. */
    readonly root = signal<GroupNode>(this.createGroup('and', []), { equal: () => false });

    readonly announcement = signal('');

    readonly focused = signal(false);

    /** Rules the focus left, which show their missing parts. */
    private readonly touchedRules = signal<ReadonlySet<string>>(new Set());

    private lastValue: FilterBuilderExpression | null = null;

    private lastValid: FilterBuilderExpression | null = { logic: 'and', filters: [] };

    private onValidatorChange: () => void = () => {};

    /**
     * Texts of the component: the labels input, then the `filterBuilder` section of the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<FilterBuilderLabels>('filterBuilder', FILTERBUILDER_DEFAULT_LABELS, this.labels);

    readonly fieldOptions = computed(() => this.fields().map((field) => ({ name: field.name, label: field.label })));

    readonly logicOptions = computed(() => [
        { label: this.labelOf('and'), value: 'and' },
        { label: this.labelOf('or'), value: 'or' }
    ]);

    readonly buttonSize = computed<'small' | 'large' | undefined>(() => this.size() ?? 'small');

    /**
     * The value: the expression built, without the keys of the rendering.
     * @group Props
     */
    readonly value = computed<FilterBuilderExpression>(() => this.toExpression(this.root()) as FilterBuilderExpression);

    /**
     * Number of incomplete rules.
     * @group Props
     */
    readonly incomplete = computed(() => filterBuilderIncomplete(this.value(), this.fields()));

    /**
     * Whether every rule is complete.
     * @group Props
     */
    readonly valid = computed(() => this.incomplete() === 0);

    /** Numbers, labels and editors of the groups and the rules, by key. */
    private readonly views = computed(() => {
        const labels = this.mergedLabels();
        const fields = this.fields();
        const operators = this.operators();
        const touched = this.touchedRules();
        const showAll = this.touched() === true;
        const templates = this.editorTemplates();
        const maxDepth = this.maxDepth();
        const groups = new Map<string, GroupView>();
        const rules = new Map<string, RuleView>();

        const visit = (group: GroupNode, number: string, depth: number) => {
            groups.set(group.id, {
                number,
                depth,
                label: format(labels.groupLabel, number),
                logicId: `${group.id}_logic`,
                logicLabel: format(labels.logicLabel, number),
                notLabel: format(labels.notLabel, number),
                addRuleLabel: format(labels.addRuleLabel, number),
                addGroupLabel: format(labels.addGroupLabel, number),
                removeLabel: format(labels.removeGroupLabel, number),
                canAddGroup: depth < maxDepth,
                connector: group.logic === 'or' ? labels.or : labels.and
            });
            let ruleCount = 0;
            let groupCount = 0;
            for (const child of group.children) {
                if (child.kind === 'group') {
                    visit(child, `${number}.${++groupCount}`, depth + 1);
                    continue;
                }
                const ruleNumber = ++ruleCount;
                const field = fields.find((item) => item.name === child.field);
                const type = filterBuilderFieldType(field);
                const kind = filterBuilderValueKind(child.operator, type);
                const template = field ? (templates.find((item) => !item.isGeneric && item.matches(field.name)) ?? templates.find((item) => item.isGeneric))?.template : undefined;
                const editor: EditorKind = !field || !child.operator || kind === 'none' ? 'none' : template ? 'custom' : type;
                const complete = filterBuilderIsRuleComplete(child, fields);
                const invalid = !complete && (showAll || touched.has(child.id));
                const values = (index: number) => {
                    const raw = Array.isArray(child.value) ? child.value[index] : undefined;
                    return type === 'date' ? this.toPickerDate(raw) : (raw ?? null);
                };
                const valueLabel = format(labels.valueLabel, ruleNumber, number);
                const view: RuleView = {
                    number: ruleNumber,
                    groupNumber: number,
                    label: format(labels.ruleLabel, ruleNumber, number),
                    fieldLabel: format(labels.fieldLabel, ruleNumber, number),
                    operatorLabel: format(labels.operatorLabel, ruleNumber, number),
                    valueLabel,
                    startLabel: format(labels.startValueLabel, ruleNumber, number),
                    endLabel: format(labels.endValueLabel, ruleNumber, number),
                    duplicateLabel: format(labels.duplicateRuleLabel, ruleNumber, number),
                    removeLabel: format(labels.removeRuleLabel, ruleNumber, number),
                    field,
                    type,
                    operators: filterBuilderOperatorsOf(field, operators).map((operator) => ({ label: filterBuilderOperatorLabel(operator, type, labels), value: operator })),
                    kind,
                    editor,
                    options: filterBuilderOptionsOf(field),
                    placeholder: field?.placeholder ?? labels.valuePlaceholder,
                    value: kind === 'list' ? (Array.isArray(child.value) ? child.value : []) : type === 'date' ? this.toPickerDate(child.value) : (child.value ?? null),
                    start: values(0),
                    end: values(1),
                    complete,
                    invalid,
                    messageId: `${child.id}_message`,
                    template,
                    context: undefined
                };
                if (editor === 'custom' && field && child.operator) {
                    const id = child.id;
                    view.context = {
                        $implicit: child.value,
                        value: child.value,
                        field,
                        operator: child.operator,
                        setValue: (value: any) => this.setValue(id, value),
                        ariaLabel: valueLabel,
                        invalid,
                        disabled: !!this.$disabled()
                    };
                }
                rules.set(child.id, view);
            }
        };
        visit(this.root(), '1', 1);
        return { groups, rules };
    });

    readonly dataP = computed(() =>
        this.cn({
            invalid: this.$invalid(),
            disabled: this.$disabled(),
            focus: this.focused(),
            empty: this.root().children.length === 0,
            [this.size() as string]: !!this.size()
        })
    );

    /******************** Template helpers ********************/

    labelOf(key: Exclude<keyof FilterBuilderLabels, 'operators' | 'multiselectOperators'>): string {
        return this.mergedLabels()[key];
    }

    groupView(id: string): GroupView {
        return this.views().groups.get(id)!;
    }

    ruleView(id: string): RuleView {
        return this.views().rules.get(id)!;
    }

    /******************** Public methods ********************/

    /**
     * Adds an empty rule at the end of a group, the root group by default, and moves the focus to its field.
     * @param {string} groupId - Key of the group; the root group when not set.
     * @group Method
     */
    addRule(groupId?: string) {
        const group = this.findGroup(groupId ?? this.root().id);
        if (!group || this.$disabled()) return;
        const rule = this.createRule();
        group.children.push(rule);
        this.commit();
        const view = this.ruleView(rule.id);
        this.announce(format(this.labelOf('ruleAddedMessage'), view.number, view.groupNumber));
        this.focusLater(`field-${rule.id}`);
    }

    /**
     * Adds a sub-group with an empty rule at the end of a group, the root group by default, when the maximum depth allows it.
     * @param {string} groupId - Key of the group; the root group when not set.
     * @group Method
     */
    addGroup(groupId?: string) {
        const group = this.findGroup(groupId ?? this.root().id);
        if (!group || this.$disabled() || !this.groupView(group.id).canAddGroup) return;
        const rule = this.createRule();
        const child = this.createGroup(this.defaultLogic(), [rule]);
        group.children.push(child);
        this.commit();
        this.announce(format(this.labelOf('groupAddedMessage'), this.groupView(child.id).number));
        this.focusLater(`field-${rule.id}`);
    }

    /**
     * Adds a copy of a rule just after it.
     * @param {string} ruleId - Key of the rule.
     * @group Method
     */
    duplicate(ruleId: string) {
        const found = this.findParent(ruleId);
        if (!found || found.node.kind !== 'rule' || this.$disabled()) return;
        const source = found.node;
        const copy: RuleNode = { ...this.createRule(), field: source.field, operator: source.operator, value: cloneValue(source.value) };
        found.parent.children.splice(found.index + 1, 0, copy);
        this.commit();
        const view = this.ruleView(copy.id);
        this.announce(format(this.labelOf('ruleDuplicatedMessage'), view.number, view.groupNumber));
        this.focusLater(`field-${copy.id}`);
    }

    /**
     * Removes a rule or a sub-group, and moves the focus to the next item, the previous one or the add rule button of the group.
     * @param {string} id - Key of the rule or of the group.
     * @group Method
     */
    remove(id: string) {
        const found = this.findParent(id);
        if (!found || this.$disabled()) return;
        const { parent, index, node } = found;
        const message = node.kind === 'rule' ? format(this.labelOf('ruleRemovedMessage'), this.ruleView(id).number, this.ruleView(id).groupNumber) : format(this.labelOf('groupRemovedMessage'), this.groupView(id).number);
        parent.children.splice(index, 1);
        this.forgetTouched(node);
        this.commit();
        this.announce(message);
        const next = parent.children[index] ?? parent.children[index - 1];
        this.focusLater(next ? this.focusKeyOf(next) : `add-rule-${parent.id}`);
    }

    /**
     * Removes every rule and group.
     * @group Method
     */
    clear() {
        if (this.$disabled()) return;
        this.root.set(this.createGroup(this.defaultLogic(), []));
        this.touchedRules.set(new Set());
        this.emitValue();
    }

    /**
     * Shows the missing parts of every incomplete rule, as when the form is submitted.
     * @group Method
     */
    markAllAsTouched() {
        const ids = new Set<string>();
        const visit = (group: GroupNode) => group.children.forEach((child) => (child.kind === 'group' ? visit(child) : ids.add(child.id)));
        visit(this.root());
        this.touchedRules.set(ids);
    }

    /**
     * Moves the focus to the first control of the component.
     * @group Method
     */
    focus() {
        const element = (this.el.nativeElement as HTMLElement).querySelector<HTMLElement>(FOCUSABLE);
        element?.focus();
    }

    /******************** Changes ********************/

    setLogic(groupId: string, logic: FilterBuilderLogic | null) {
        const group = this.findGroup(groupId);
        if (!group || !logic || group.logic === logic) return;
        group.logic = logic;
        this.commit();
    }

    setNot(groupId: string, not: boolean) {
        const group = this.findGroup(groupId);
        if (!group || group.not === !!not) return;
        group.not = !!not;
        this.commit();
    }

    setField(ruleId: string, name: string | null) {
        const rule = this.findRule(ruleId);
        if (!rule || rule.field === name) return;
        const field = this.fields().find((item) => item.name === name);
        const operators = filterBuilderOperatorsOf(field, this.operators());
        rule.field = name ?? null;
        rule.operator = field ? (field.defaultOperator && operators.includes(field.defaultOperator) ? field.defaultOperator : (operators[0] ?? null)) : null;
        rule.value = this.initialValue(filterBuilderFieldType(field), rule.operator);
        this.commit();
    }

    setOperator(ruleId: string, operator: FilterBuilderOperator | null) {
        const rule = this.findRule(ruleId);
        if (!rule || rule.operator === operator) return;
        const type = filterBuilderFieldType(this.fields().find((item) => item.name === rule.field));
        const before = filterBuilderValueKind(rule.operator, type);
        const after = filterBuilderValueKind(operator, type);
        rule.operator = operator;
        if (before !== after) {
            // The value is kept when it fits the new operator: the first value of a list or a range becomes the single value, and back.
            const value = rule.value;
            const single = Array.isArray(value) ? (value.find((item) => item !== null && item !== undefined) ?? null) : (value ?? null);
            rule.value = after === 'none' ? undefined : after === 'range' ? [single, null] : after === 'list' ? (single === null || single === undefined ? [] : [single]) : type === 'boolean' ? !!single : single;
        }
        this.commit();
    }

    /** The value of the DatePicker for a stored date: a value of the DateAdapter, read from a Date, an ISO text or a value of the adapter. */
    toPickerDate(value: unknown): unknown {
        const read = this.dateAdapter.deserialize(value);
        if (read !== null) return read;
        // Texts that are not ISO 8601, such as `Dec 5, 2026`, are read as Date.parse reads them
        const legacy = toDate(value);
        return legacy ? this.dateAdapter.deserialize(legacy) : null;
    }

    /** The value written to the expression for a date picked by the user: what the DateAdapter serializes. */
    private toModelDate(value: unknown): unknown {
        if (value === null || value === undefined || value === '') return value ?? null;
        const read = this.dateAdapter.deserialize(value);
        return read === null ? value : this.dateAdapter.serialize(read);
    }

    setValue(ruleId: string, value: any, part = -1) {
        const rule = this.findRule(ruleId);
        if (!rule) return;
        if (filterBuilderFieldType(this.fields().find((item) => item.name === rule.field)) === 'date') {
            value = Array.isArray(value) ? value.map((item) => this.toModelDate(item)) : this.toModelDate(value);
        }
        if (part === 0 || part === 1) {
            const range = Array.isArray(rule.value) ? [...rule.value] : [null, null];
            range[part] = value ?? null;
            rule.value = range;
        } else {
            rule.value = Array.isArray(value) ? [...value] : value;
        }
        this.commit();
    }

    /******************** Event handlers ********************/

    onRuleFocusOut(event: FocusEvent, ruleId: string) {
        const next = event.relatedTarget as Node | null;
        const row = event.currentTarget as HTMLElement;
        // An overlay attached to the body takes the focus without leaving the rule.
        if (!next || row.contains(next) || (next as Element).closest?.('.p-select-overlay, .p-multiselect-overlay, .p-datepicker-panel, .p-overlay')) return;
        if (this.touchedRules().has(ruleId) || !this.findRule(ruleId)) return;
        const touched = new Set(this.touchedRules());
        touched.add(ruleId);
        this.touchedRules.set(touched);
    }

    onFocusOut(event: FocusEvent) {
        const next = event.relatedTarget as Node | null;
        if (next && (this.el.nativeElement as HTMLElement).contains(next)) return;
        if (next && (next as Element).closest?.('.p-select-overlay, .p-multiselect-overlay, .p-datepicker-panel, .p-overlay')) return;
        this.focused.set(false);
        this.onModelTouched();
        this.onBlur.emit(event);
    }

    /******************** Forms ********************/

    writeControlValue(value: any, setModelValue: (value: any) => void): void {
        // The value sent by the component comes back from some forms: the tree, and its keys, are kept.
        if (value && this.lastValue && (value === this.lastValue || equals(value, this.lastValue))) {
            setModelValue(value);
            return;
        }
        this.root.set(filterBuilderIsGroup(value) ? this.fromExpression(value) : this.createGroup(this.defaultLogic(), []));
        this.touchedRules.set(new Set());
        const expression = untracked(() => this.value());
        this.lastValue = expression;
        this.lastValid = filterBuilderPrune(
            expression,
            untracked(() => this.fields())
        );
        setModelValue(value ?? null);
    }

    validate(control: AbstractControl): ValidationErrors | null {
        const value = control.value;
        if (!filterBuilderIsGroup(value)) return null;
        const incomplete = filterBuilderIncomplete(value, this.fields());
        return incomplete ? { filterBuilder: { incomplete } } : null;
    }

    registerOnValidatorChange(fn: () => void): void {
        this.onValidatorChange = fn;
    }

    /******************** Internals ********************/

    private createRule(): RuleNode {
        return { kind: 'rule', id: `${this.uid}${++nextId}`, field: null, operator: null, value: undefined };
    }

    private createGroup(logic: FilterBuilderLogic, children: TreeNode[]): GroupNode {
        return { kind: 'group', id: `${this.uid}${++nextId}`, logic, not: false, children };
    }

    private initialValue(type: FilterBuilderFieldType, operator: FilterBuilderOperator | null): any {
        const kind = filterBuilderValueKind(operator, type);
        if (kind === 'none') return undefined;
        if (kind === 'range') return [null, null];
        if (kind === 'list') return [];
        return type === 'boolean' ? true : null;
    }

    private fromExpression(group: FilterBuilderExpression): GroupNode {
        const children = (group.filters ?? []).map<TreeNode>((filter: FilterBuilderFilter) =>
            filterBuilderIsGroup(filter) ? this.fromExpression(filter) : { ...this.createRule(), field: filter?.field ?? null, operator: filter?.operator ?? null, value: cloneValue(filter?.value) }
        );
        const node = this.createGroup(group.logic === 'or' ? 'or' : 'and', children);
        node.not = !!group.not;
        return node;
    }

    private toExpression(node: TreeNode): FilterBuilderFilter {
        if (node.kind === 'group') {
            return { logic: node.logic, ...(node.not ? { not: true } : {}), filters: node.children.map((child) => this.toExpression(child)) };
        }
        return { field: node.field, operator: node.operator, ...(node.value !== undefined ? { value: cloneValue(node.value) } : {}) };
    }

    private findParent(id: string, group: GroupNode = this.root()): { parent: GroupNode; index: number; node: TreeNode } | undefined {
        for (let index = 0; index < group.children.length; index++) {
            const child = group.children[index];
            if (child.id === id) return { parent: group, index, node: child };
            if (child.kind === 'group') {
                const found = this.findParent(id, child);
                if (found) return found;
            }
        }
        return undefined;
    }

    private findGroup(id: string): GroupNode | undefined {
        if (this.root().id === id) return this.root();
        const node = this.findParent(id)?.node;
        return node?.kind === 'group' ? node : undefined;
    }

    private findRule(id: string): RuleNode | undefined {
        const node = this.findParent(id)?.node;
        return node?.kind === 'rule' ? node : undefined;
    }

    private focusKeyOf(node: TreeNode): string {
        if (node.kind === 'rule') return `field-${node.id}`;
        const first = node.children[0];
        return first ? this.focusKeyOf(first) : `add-rule-${node.id}`;
    }

    private forgetTouched(node: TreeNode) {
        const touched = new Set(this.touchedRules());
        const visit = (item: TreeNode) => (item.kind === 'group' ? item.children.forEach(visit) : touched.delete(item.id));
        visit(node);
        this.touchedRules.set(touched);
    }

    private commit() {
        this.root.set(this.root());
        this.emitValue();
    }

    private emitValue() {
        const value = untracked(() => this.value());
        const fields = untracked(() => this.fields());
        this.lastValue = value;
        this.writeModelValue(value);
        this.onModelChange(value);
        const incomplete = filterBuilderIncomplete(value, fields);
        this.onChange.emit({ value, valid: incomplete === 0, incomplete });
        const valid = filterBuilderPrune(value, fields);
        if (!this.lastValid || !equals(valid, this.lastValid)) {
            this.lastValid = valid;
            this.onlyValid.emit(valid);
        }
    }

    private focusLater(key: string) {
        if (!isPlatformBrowser(this.platformId)) return;
        afterNextRender(
            () => {
                const host = (this.el.nativeElement as HTMLElement).querySelector<HTMLElement>(`[data-p-focus-key="${key}"]`);
                const target = host?.matches(FOCUSABLE) ? host : host?.querySelector<HTMLElement>(FOCUSABLE);
                target?.focus();
            },
            { injector: this.injector }
        );
    }

    private announce(message: string) {
        // A repeated message is changed slightly so that screen readers read it again.
        this.announcement.set(message === this.announcement() ? message + ' ' : message);
    }

    onFocusIn(event: FocusEvent) {
        if (!this.focused()) {
            this.focused.set(true);
            this.onFocus.emit(event);
        }
    }
}

@NgModule({
    imports: [FilterBuilder, FilterBuilderEditor, SharedModule],
    exports: [FilterBuilder, FilterBuilderEditor, SharedModule]
})
export class FilterBuilderModule {}
