import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { ButtonPassThrough } from '@exhaustive-ui/core/types/button';
import type { DatePickerPassThrough } from '@exhaustive-ui/core/types/datepicker';
import type { InputNumberPassThrough } from '@exhaustive-ui/core/types/inputnumber';
import type { InputTextPassThrough } from '@exhaustive-ui/core/types/inputtext';
import type { MultiSelectPassThrough } from '@exhaustive-ui/core/types/multiselect';
import type { SelectPassThrough } from '@exhaustive-ui/core/types/select';
import type { SelectButtonPassThrough } from '@exhaustive-ui/core/types/selectbutton';
import type { ToggleSwitchPassThrough } from '@exhaustive-ui/core/types/toggleswitch';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link FilterBuilder.pt}
 * @group Interface
 */
export interface FilterBuilderPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the element of each group.
     */
    group?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the header of each group.
     */
    groupHeader?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the NOT toggle of each group.
     */
    notButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the SelectButton of the logic operator of each group.
     * @see {@link SelectButtonPassThrough}
     */
    pcLogic?: SelectButtonPassThrough;
    /**
     * Used to pass attributes to the list of the rules and sub-groups of each group.
     */
    groupContent?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to each item of a group, a rule or a sub-group.
     */
    item?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the AND / OR label shown before the second and next items of a group.
     */
    connector?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to each rule.
     */
    rule?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the Select of the field of each rule.
     * @see {@link SelectPassThrough}
     */
    pcField?: SelectPassThrough;
    /**
     * Used to pass attributes to the Select of the operator of each rule.
     * @see {@link SelectPassThrough}
     */
    pcOperator?: SelectPassThrough;
    /**
     * Used to pass attributes to the element around the value editors of each rule.
     */
    value?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the InputText of the text values.
     * @see {@link InputTextPassThrough}
     */
    pcInputText?: InputTextPassThrough;
    /**
     * Used to pass attributes to the InputNumber of the number values.
     * @see {@link InputNumberPassThrough}
     */
    pcInputNumber?: InputNumberPassThrough;
    /**
     * Used to pass attributes to the DatePicker of the date values.
     * @see {@link DatePickerPassThrough}
     */
    pcDatePicker?: DatePickerPassThrough;
    /**
     * Used to pass attributes to the Select of the single choice values.
     * @see {@link SelectPassThrough}
     */
    pcSelect?: SelectPassThrough;
    /**
     * Used to pass attributes to the MultiSelect of the list values.
     * @see {@link MultiSelectPassThrough}
     */
    pcMultiSelect?: MultiSelectPassThrough;
    /**
     * Used to pass attributes to the ToggleSwitch of the boolean values.
     * @see {@link ToggleSwitchPassThrough}
     */
    pcToggleSwitch?: ToggleSwitchPassThrough;
    /**
     * Used to pass attributes to the word between the two editors of a between operator.
     */
    rangeSeparator?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the message of an incomplete rule.
     */
    ruleMessage?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the action buttons: add rule, add group, duplicate and remove.
     */
    actionButton?: ButtonPassThrough;
    /**
     * Used to pass attributes to the message shown while the root group is empty.
     */
    emptyMessage?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the live region of the announcements.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in FilterBuilder component.
 * @see {@link FilterBuilderPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type FilterBuilderPassThrough<I = unknown> = PassThrough<I, FilterBuilderPassThroughOptions<I>>;

/**
 * Type of a field, which sets its operators and its value editor.
 * - `text`: an InputText, compared without case and accents.
 * - `number`: an InputNumber.
 * - `date`: a DatePicker, compared by calendar day.
 * - `boolean`: a ToggleSwitch.
 * - `select`: a single value picked in the `options`, with a Select or, for `in` and `notIn`, a MultiSelect.
 * - `multiselect`: a field whose data is an array, such as tags, compared with the values picked in a MultiSelect.
 * @group Types
 */
export type FilterBuilderFieldType = 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multiselect';

/**
 * Operator of a rule.
 * @group Types
 */
export type FilterBuilderOperator = 'equals' | 'notEquals' | 'contains' | 'notContains' | 'startsWith' | 'endsWith' | 'isEmpty' | 'isNotEmpty' | 'lt' | 'lte' | 'gt' | 'gte' | 'between' | 'in' | 'notIn' | 'before' | 'after';

/**
 * Logic operator of a group.
 * @group Types
 */
export type FilterBuilderLogic = 'and' | 'or';

/**
 * An option of a `select` or `multiselect` field.
 * @group Interface
 */
export interface FilterBuilderOption {
    /**
     * Text of the option.
     */
    label: string;
    /**
     * Value of the option, compared with the data.
     */
    value: any;
}

/**
 * A field that the rules can filter on.
 * @group Interface
 */
export interface FilterBuilderField {
    /**
     * Name of the field in the data; a dotted path such as `address.city` reads a nested property.
     */
    name: string;
    /**
     * Text of the field in the field Select and in the text summary.
     */
    label: string;
    /**
     * Type of the field.
     * @defaultValue 'text'
     */
    type?: FilterBuilderFieldType;
    /**
     * Options of a `select` or `multiselect` field: objects with `label` and `value`, or plain values.
     */
    options?: (FilterBuilderOption | string | number | boolean)[];
    /**
     * Operators offered for this field, in this order; the defaults of its type when not set.
     */
    operators?: FilterBuilderOperator[];
    /**
     * Operator selected when the field is picked; the first operator when not set.
     */
    defaultOperator?: FilterBuilderOperator;
    /**
     * Placeholder of the value editor.
     */
    placeholder?: string;
}

/**
 * A rule: a field, an operator and a value.
 * @group Interface
 */
export interface FilterBuilderRule {
    /**
     * Name of the field, null until a field is picked.
     */
    field: string | null;
    /**
     * Operator, null until a field is picked.
     */
    operator: FilterBuilderOperator | null;
    /**
     * Value compared with the data: a single value, a `[start, end]` pair for `between`, an array for `in` and `notIn`, no value for `isEmpty` and `isNotEmpty`.
     */
    value?: any;
}

/**
 * A group of rules and sub-groups joined by a logic operator.
 * @group Interface
 */
export interface FilterBuilderGroup {
    /**
     * Whether all the items must match (`and`) or at least one (`or`).
     */
    logic: FilterBuilderLogic;
    /**
     * Whether the group is negated.
     */
    not?: boolean;
    /**
     * Rules and sub-groups of the group.
     */
    filters: FilterBuilderFilter[];
}

/**
 * An item of a group: a rule or a sub-group.
 * @group Types
 */
export type FilterBuilderFilter = FilterBuilderRule | FilterBuilderGroup;

/**
 * The value of FilterBuilder: the root group of a serializable expression tree, such as `{ logic: 'and', filters: [{ field: 'price', operator: 'gt', value: 10 }] }`.
 * @group Types
 */
export type FilterBuilderExpression = FilterBuilderGroup;

/**
 * Options of the utilities that read an expression.
 * @group Interface
 */
export interface FilterBuilderOptions {
    /**
     * Locale used to compare texts without case and to format the dates and numbers of the summary.
     */
    locale?: string;
    /**
     * Whether the text operators are case sensitive.
     * @defaultValue false
     */
    caseSensitive?: boolean;
    /**
     * Texts of the summary, merged with the English defaults.
     */
    labels?: Partial<FilterBuilderLabels>;
    /**
     * Reads the value of a field in an item; dotted paths by default.
     */
    resolve?: (item: any, field: string) => any;
    /**
     * Reads the dates of the items and the rules, compares them by calendar day and formats them in its display zone: pass `inject(DateAdapter)`
     * from `@exhaustive-ui/core/date`. Without it, dates are read and compared in the zone of the device.
     */
    dateAdapter?: FilterBuilderDateAdapter;
}

/**
 * The part of a `DateAdapter` (from `@exhaustive-ui/core/date`) that the FilterBuilder utilities use.
 * @group Interface
 */
export interface FilterBuilderDateAdapter {
    deserialize(value: unknown): unknown;
    toIsoDate(value: any): string;
    fromParts(parts: { year: number; month: number; day: number }): any;
    format(value: any, options: Intl.DateTimeFormatOptions, locale?: string): string;
}

/**
 * Texts of FilterBuilder, mostly read by screen readers. In the messages, `{0}`, `{1}` are replaced by the values given in the description.
 * @group Interface
 */
export interface FilterBuilderLabels {
    /** Accessible name of a group; {0} is its number, such as 1 or 1.2. */
    groupLabel: string;
    /** Accessible name of a rule; {0} is its number in the group, {1} the number of the group. */
    ruleLabel: string;
    /** Accessible name of the field Select; {0} is the number of the rule, {1} the number of the group. */
    fieldLabel: string;
    /** Accessible name of the operator Select; {0} is the number of the rule, {1} the number of the group. */
    operatorLabel: string;
    /** Accessible name of the value editor; {0} is the number of the rule, {1} the number of the group. */
    valueLabel: string;
    /** Accessible name of the first editor of a between operator; {0} is the number of the rule, {1} the number of the group. */
    startValueLabel: string;
    /** Accessible name of the second editor of a between operator; {0} is the number of the rule, {1} the number of the group. */
    endValueLabel: string;
    /** Accessible name of the logic SelectButton; {0} is the number of the group. */
    logicLabel: string;
    /** Text of the AND logic. */
    and: string;
    /** Text of the OR logic. */
    or: string;
    /** Text of the NOT toggle. */
    not: string;
    /** Accessible name of the NOT toggle, which must contain its text; {0} is the number of the group. */
    notLabel: string;
    /** Text of the button that adds a rule. */
    addRule: string;
    /** Accessible name of the button that adds a rule, which must contain its text; {0} is the number of the group. */
    addRuleLabel: string;
    /** Text of the button that adds a sub-group. */
    addGroup: string;
    /** Accessible name of the button that adds a sub-group, which must contain its text; {0} is the number of the group. */
    addGroupLabel: string;
    /** Accessible name of the button that removes a group; {0} is the number of the group. */
    removeGroupLabel: string;
    /** Accessible name of the button that duplicates a rule; {0} is the number of the rule, {1} the number of the group. */
    duplicateRuleLabel: string;
    /** Accessible name of the button that removes a rule; {0} is the number of the rule, {1} the number of the group. */
    removeRuleLabel: string;
    /** Placeholder of the field Select. */
    fieldPlaceholder: string;
    /** Placeholder of the operator Select. */
    operatorPlaceholder: string;
    /** Placeholder of the value editors. */
    valuePlaceholder: string;
    /** Word between the two editors of a between operator, and between the two values in the summary. */
    rangeSeparator: string;
    /** Text of the true value of a boolean field in the summary. */
    yes: string;
    /** Text of the false value of a boolean field in the summary. */
    no: string;
    /** Shown while the root group has no rule. */
    emptyMessage: string;
    /** Shown under a rule that is incomplete once it was left. */
    incompleteMessage: string;
    /** Announced when a rule is added; {0} is its number, {1} the number of the group. */
    ruleAddedMessage: string;
    /** Announced when a rule is duplicated; {0} is the number of the copy, {1} the number of the group. */
    ruleDuplicatedMessage: string;
    /** Announced when a rule is removed; {0} is its number, {1} the number of the group. */
    ruleRemovedMessage: string;
    /** Announced when a group is added; {0} is its number. */
    groupAddedMessage: string;
    /** Announced when a group is removed; {0} is its number. */
    groupRemovedMessage: string;
    /** Texts of the operators. */
    operators: Record<FilterBuilderOperator, string>;
    /** Texts of the `in` and `notIn` operators of a `multiselect` field, whose data is an array. */
    multiselectOperators: Partial<Record<FilterBuilderOperator, string>>;
}

/**
 * Custom change event.
 * @see {@link FilterBuilder.onChange}
 * @group Events
 */
export interface FilterBuilderChangeEvent {
    /**
     * The new value.
     */
    value: FilterBuilderExpression;
    /**
     * Whether every rule is complete.
     */
    valid: boolean;
    /**
     * Number of incomplete rules.
     */
    incomplete: number;
}

/**
 * Context of the value editor template.
 * @group Interface
 */
export interface FilterBuilderEditorTemplateContext {
    /**
     * The value of the rule.
     */
    $implicit: any;
    /**
     * The value of the rule.
     */
    value: any;
    /**
     * The field of the rule.
     */
    field: FilterBuilderField;
    /**
     * The operator of the rule.
     */
    operator: FilterBuilderOperator;
    /**
     * Sets the value of the rule.
     */
    setValue: (value: any) => void;
    /**
     * Accessible name to give to the editor, such as `Value for rule 1 in group 1`.
     */
    ariaLabel: string;
    /**
     * Whether the rule is shown as incomplete.
     */
    invalid: boolean;
    /**
     * Whether the component is disabled.
     */
    disabled: boolean;
}
