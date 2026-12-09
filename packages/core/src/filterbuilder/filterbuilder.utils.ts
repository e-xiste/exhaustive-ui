import type { FilterMetadata } from '@exhaustive-ui/core/api';
import type {
    FilterBuilderExpression,
    FilterBuilderField,
    FilterBuilderFieldType,
    FilterBuilderFilter,
    FilterBuilderGroup,
    FilterBuilderLabels,
    FilterBuilderOperator,
    FilterBuilderOption,
    FilterBuilderOptions,
    FilterBuilderRule
} from '@exhaustive-ui/core/types/filterbuilder';
import { equals, removeAccents, resolveFieldData } from '@exhaustive-ui/utils';

/**
 * Default texts of FilterBuilder.
 * @group Constants
 */
export const FILTERBUILDER_DEFAULT_LABELS: FilterBuilderLabels = {
    groupLabel: 'Group {0}',
    ruleLabel: 'Rule {0} in group {1}',
    fieldLabel: 'Field for rule {0} in group {1}',
    operatorLabel: 'Operator for rule {0} in group {1}',
    valueLabel: 'Value for rule {0} in group {1}',
    startValueLabel: 'Start value for rule {0} in group {1}',
    endValueLabel: 'End value for rule {0} in group {1}',
    logicLabel: 'Logic of group {0}',
    and: 'AND',
    or: 'OR',
    not: 'NOT',
    notLabel: 'NOT, negate group {0}',
    addRule: 'Add rule',
    addRuleLabel: 'Add rule to group {0}',
    addGroup: 'Add group',
    addGroupLabel: 'Add group to group {0}',
    removeGroupLabel: 'Remove group {0}',
    duplicateRuleLabel: 'Duplicate rule {0} in group {1}',
    removeRuleLabel: 'Remove rule {0} in group {1}',
    fieldPlaceholder: 'Field',
    operatorPlaceholder: 'Operator',
    valuePlaceholder: 'Value',
    rangeSeparator: 'and',
    yes: 'Yes',
    no: 'No',
    emptyMessage: 'No filter yet. Add a rule to start.',
    incompleteMessage: 'Complete or remove this rule.',
    ruleAddedMessage: 'Rule {0} added to group {1}',
    ruleDuplicatedMessage: 'Rule {0} added to group {1}, a copy',
    ruleRemovedMessage: 'Rule {0} removed from group {1}',
    groupAddedMessage: 'Group {0} added',
    groupRemovedMessage: 'Group {0} removed',
    operators: {
        equals: 'is',
        notEquals: 'is not',
        contains: 'contains',
        notContains: 'does not contain',
        startsWith: 'starts with',
        endsWith: 'ends with',
        isEmpty: 'is empty',
        isNotEmpty: 'is not empty',
        lt: 'is less than',
        lte: 'is at most',
        gt: 'is greater than',
        gte: 'is at least',
        between: 'is between',
        in: 'is any of',
        notIn: 'is none of',
        before: 'is before',
        after: 'is after'
    },
    multiselectOperators: {
        in: 'has any of',
        notIn: 'has none of',
        equals: 'is exactly'
    }
};

/**
 * Operators of each field type, the first one being selected when a field is picked.
 * @group Constants
 */
export const FILTERBUILDER_OPERATORS: Record<FilterBuilderFieldType, FilterBuilderOperator[]> = {
    text: ['contains', 'notContains', 'equals', 'notEquals', 'startsWith', 'endsWith', 'isEmpty', 'isNotEmpty'],
    number: ['equals', 'notEquals', 'lt', 'lte', 'gt', 'gte', 'between', 'isEmpty', 'isNotEmpty'],
    date: ['equals', 'notEquals', 'before', 'after', 'between', 'isEmpty', 'isNotEmpty'],
    boolean: ['equals', 'isEmpty', 'isNotEmpty'],
    select: ['equals', 'notEquals', 'in', 'notIn', 'isEmpty', 'isNotEmpty'],
    multiselect: ['in', 'notIn', 'equals', 'isEmpty', 'isNotEmpty']
};

/**
 * How many values an operator takes: none, a single value, a `[start, end]` range or a list.
 * @group Types
 */
export type FilterBuilderValueKind = 'none' | 'single' | 'range' | 'list';

/**
 * Whether an item of an expression is a group.
 * @group Utilities
 */
export function filterBuilderIsGroup(filter: FilterBuilderFilter | null | undefined): filter is FilterBuilderGroup {
    return !!filter && typeof filter === 'object' && Array.isArray((filter as FilterBuilderGroup).filters);
}

/**
 * An empty expression: an AND group without rules.
 * @group Utilities
 */
export function filterBuilderEmpty(): FilterBuilderExpression {
    return { logic: 'and', filters: [] };
}

/**
 * The type of a field, `text` when it is not set.
 * @group Utilities
 */
export function filterBuilderFieldType(field: FilterBuilderField | null | undefined): FilterBuilderFieldType {
    return field?.type ?? 'text';
}

/**
 * The operators offered for a field: its own list, or the defaults of its type.
 * @group Utilities
 */
export function filterBuilderOperatorsOf(field: FilterBuilderField | null | undefined, overrides?: Partial<Record<FilterBuilderFieldType, FilterBuilderOperator[]>> | null): FilterBuilderOperator[] {
    if (!field) return [];
    if (field.operators?.length) return field.operators;
    const type = filterBuilderFieldType(field);
    return overrides?.[type]?.length ? overrides[type]! : FILTERBUILDER_OPERATORS[type];
}

/**
 * The kind of value an operator takes for a field type.
 * @group Utilities
 */
export function filterBuilderValueKind(operator: FilterBuilderOperator | null | undefined, type: FilterBuilderFieldType = 'text'): FilterBuilderValueKind {
    if (!operator || operator === 'isEmpty' || operator === 'isNotEmpty') return 'none';
    if (operator === 'between') return 'range';
    if (operator === 'in' || operator === 'notIn' || type === 'multiselect') return 'list';
    return 'single';
}

/**
 * The options of a field as label and value pairs.
 * @group Utilities
 */
export function filterBuilderOptionsOf(field: FilterBuilderField | null | undefined): FilterBuilderOption[] {
    return (field?.options ?? []).map((option) => (option !== null && typeof option === 'object' ? (option as FilterBuilderOption) : { label: String(option), value: option }));
}

const hasValue = (value: unknown): boolean => {
    if (value === null || value === undefined) return false;
    if (typeof value === 'string') return value.trim() !== '';
    if (typeof value === 'number') return !isNaN(value);
    if (value instanceof Date) return !isNaN(value.getTime());
    return true;
};

const findField = (fields: FilterBuilderField[] | null | undefined, name: string | null | undefined) => (name && fields ? fields.find((field) => field.name === name) : undefined);

/**
 * Whether a rule is complete: a known field, one of its operators and the value this operator needs. Without fields, any field and operator are accepted.
 * @group Utilities
 */
export function filterBuilderIsRuleComplete(rule: FilterBuilderRule, fields?: FilterBuilderField[] | null): boolean {
    if (!rule?.field || !rule.operator) return false;
    const field = findField(fields, rule.field);
    if (fields && !field) return false;
    if (!(rule.operator in FILTERBUILDER_DEFAULT_LABELS.operators)) return false;
    const type = filterBuilderFieldType(field);
    switch (filterBuilderValueKind(rule.operator, type)) {
        case 'none':
            return true;
        case 'range':
            return Array.isArray(rule.value) && rule.value.length === 2 && hasValue(rule.value[0]) && hasValue(rule.value[1]);
        case 'list':
            return Array.isArray(rule.value) && rule.value.length > 0;
        default:
            return type === 'boolean' ? typeof rule.value === 'boolean' : hasValue(rule.value);
    }
}

/**
 * The number of incomplete rules of an expression.
 * @group Utilities
 */
export function filterBuilderIncomplete(expression: FilterBuilderExpression | null | undefined, fields?: FilterBuilderField[] | null): number {
    if (!filterBuilderIsGroup(expression)) return 0;
    return expression.filters.reduce((count, filter) => count + (filterBuilderIsGroup(filter) ? filterBuilderIncomplete(filter, fields) : filterBuilderIsRuleComplete(filter, fields) ? 0 : 1), 0);
}

/**
 * The number of complete rules of an expression.
 * @group Utilities
 */
export function filterBuilderCount(expression: FilterBuilderExpression | null | undefined, fields?: FilterBuilderField[] | null): number {
    if (!filterBuilderIsGroup(expression)) return 0;
    return expression.filters.reduce((count, filter) => count + (filterBuilderIsGroup(filter) ? filterBuilderCount(filter, fields) : filterBuilderIsRuleComplete(filter, fields) ? 1 : 0), 0);
}

/**
 * A copy of an expression with its complete rules only: the incomplete rules and the groups left empty are removed.
 * @group Utilities
 */
export function filterBuilderPrune(expression: FilterBuilderExpression | null | undefined, fields?: FilterBuilderField[] | null): FilterBuilderExpression {
    if (!filterBuilderIsGroup(expression)) return filterBuilderEmpty();
    const filters: FilterBuilderFilter[] = [];
    for (const filter of expression.filters) {
        if (filterBuilderIsGroup(filter)) {
            const group = filterBuilderPrune(filter, fields);
            if (group.filters.length) filters.push(group);
        } else if (filterBuilderIsRuleComplete(filter, fields)) {
            filters.push({ field: filter.field, operator: filter.operator, ...(filter.value !== undefined ? { value: filter.value } : {}) });
        }
    }
    return { logic: expression.logic === 'or' ? 'or' : 'and', ...(expression.not ? { not: true } : {}), filters };
}

/******************** Predicate ********************/

/** A calendar day as a number, such as 20261202, read in local time, or in the display zone of the date adapter when one is given; a `YYYY-MM-DD` string is read as that day. */
function dayOf(value: unknown, options: FilterBuilderOptions = {}): number | undefined {
    if (value === null || value === undefined || value === '') return undefined;
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [year, month, day] = value.split('-').map(Number);
        return year * 10000 + month * 100 + day;
    }
    const adapter = options.dateAdapter;
    if (adapter) {
        let read = adapter.deserialize(value);
        if ((read === null || read === undefined) && typeof value === 'string') {
            // Texts that are not ISO 8601, such as `Dec 5, 2026`, are read as Date.parse reads them
            const parsed = new Date(value);
            read = isNaN(parsed.getTime()) ? null : adapter.deserialize(parsed);
        }
        if (read === null || read === undefined) return undefined;
        const [year, month, day] = adapter.toIsoDate(read).split('-').map(Number);
        return year * 10000 + month * 100 + day;
    }
    let date: Date;
    if (value instanceof Date) {
        date = value;
    } else if (typeof value === 'string' || typeof value === 'number') {
        date = new Date(value);
    } else {
        return undefined;
    }
    return isNaN(date.getTime()) ? undefined : date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

function numberOf(value: unknown): number | undefined {
    if (value === null || value === undefined || value === '') return undefined;
    if (value instanceof Date) return value.getTime();
    const number = typeof value === 'number' ? value : Number(value);
    return isNaN(number) ? undefined : number;
}

const isEmptyValue = (value: unknown) => value === null || value === undefined || (typeof value === 'string' && value.trim() === '') || (Array.isArray(value) && value.length === 0);

function compareRule(rule: FilterBuilderRule, field: FilterBuilderField | undefined, data: unknown, options: FilterBuilderOptions): boolean {
    const operator = rule.operator!;
    const type = filterBuilderFieldType(field);
    const value = rule.value;
    if (operator === 'isEmpty') return isEmptyValue(data);
    if (operator === 'isNotEmpty') return !isEmptyValue(data);

    if (type === 'multiselect') {
        const items = Array.isArray(data) ? data : isEmptyValue(data) ? [] : [data];
        const values: unknown[] = Array.isArray(value) ? value : [value];
        const has = (wanted: unknown) => items.some((item) => equals(item, wanted));
        if (operator === 'in' || operator === 'contains') return values.some(has);
        if (operator === 'notIn' || operator === 'notContains') return !values.some(has);
        if (operator === 'equals') return items.length === values.length && values.every(has);
        if (operator === 'notEquals') return !(items.length === values.length && values.every(has));
        return false;
    }

    if (operator === 'in' || operator === 'notIn') {
        const values: unknown[] = Array.isArray(value) ? value : [value];
        const found = values.some((wanted) => (type === 'date' ? dayOf(wanted, options) === dayOf(data, options) : type === 'text' ? normalize(wanted, options) === normalize(data, options) : equals(data, wanted)));
        return operator === 'in' ? found : !found;
    }

    if (type === 'date') {
        const day = dayOf(data, options);
        if (operator === 'notEquals') return day !== dayOf(value, options);
        if (day === undefined) return false;
        switch (operator) {
            case 'equals':
                return day === dayOf(value, options);
            case 'before':
            case 'lt':
                return day < dayOf(value, options)!;
            case 'lte':
                return day <= dayOf(value, options)!;
            case 'after':
            case 'gt':
                return day > dayOf(value, options)!;
            case 'gte':
                return day >= dayOf(value, options)!;
            case 'between':
                return day >= dayOf(value[0], options)! && day <= dayOf(value[1], options)!;
            default:
                return false;
        }
    }

    if (type === 'number') {
        const number = numberOf(data);
        if (operator === 'notEquals') return number !== numberOf(value);
        if (number === undefined) return false;
        switch (operator) {
            case 'equals':
                return number === numberOf(value);
            case 'lt':
            case 'before':
                return number < numberOf(value)!;
            case 'lte':
                return number <= numberOf(value)!;
            case 'gt':
            case 'after':
                return number > numberOf(value)!;
            case 'gte':
                return number >= numberOf(value)!;
            case 'between': {
                const [start, end] = [numberOf(value[0])!, numberOf(value[1])!];
                return number >= Math.min(start, end) && number <= Math.max(start, end);
            }
            default:
                return false;
        }
    }

    if (type === 'boolean') {
        const flag = typeof data === 'string' ? data === 'true' : !!data;
        if (operator === 'equals') return !isEmptyValue(data) && flag === !!value;
        if (operator === 'notEquals') return isEmptyValue(data) || flag !== !!value;
        return false;
    }

    if (type === 'select') {
        if (operator === 'equals') return equals(data, value);
        if (operator === 'notEquals') return !equals(data, value);
    }

    // Text, and the text operators applied to any other field
    const text = normalize(data, options);
    const wanted = normalize(value, options);
    switch (operator) {
        case 'equals':
            return data !== null && data !== undefined && text === wanted;
        case 'notEquals':
            return data === null || data === undefined || text !== wanted;
        case 'contains':
            return data !== null && data !== undefined && text.includes(wanted);
        case 'notContains':
            return data === null || data === undefined || !text.includes(wanted);
        case 'startsWith':
            return data !== null && data !== undefined && text.startsWith(wanted);
        case 'endsWith':
            return data !== null && data !== undefined && text.endsWith(wanted);
        case 'lt':
        case 'before':
            return compareText(data, value, options) < 0;
        case 'lte':
            return compareText(data, value, options) <= 0;
        case 'gt':
        case 'after':
            return compareText(data, value, options) > 0;
        case 'gte':
            return compareText(data, value, options) >= 0;
        case 'between':
            return compareText(data, value[0], options) >= 0 && compareText(data, value[1], options) <= 0;
        default:
            return false;
    }
}

function normalize(value: unknown, options: FilterBuilderOptions): string {
    if (value === null || value === undefined) return '';
    const text = removeAccents(String(value));
    return options.caseSensitive ? text : text.toLocaleLowerCase(options.locale);
}

function compareText(a: unknown, b: unknown, options: FilterBuilderOptions): number {
    if (a === null || a === undefined) return NaN;
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    return normalize(a, options).localeCompare(normalize(b, options), options.locale);
}

function matchGroup(group: FilterBuilderGroup, item: any, fields: FilterBuilderField[] | null | undefined, options: FilterBuilderOptions): boolean {
    const resolve = options.resolve ?? resolveFieldData;
    const results: boolean[] = [];
    for (const filter of group.filters) {
        if (filterBuilderIsGroup(filter)) {
            if (!filterBuilderCount(filter, fields)) continue;
            results.push(matchGroup(filter, item, fields, options));
        } else if (filterBuilderIsRuleComplete(filter, fields)) {
            results.push(compareRule(filter, findField(fields, filter.field), resolve(item, filter.field!), options));
        }
    }
    const result = results.length === 0 ? true : group.logic === 'or' ? results.some(Boolean) : results.every(Boolean);
    return group.not && results.length ? !result : result;
}

/**
 * A function that tells whether an item matches an expression, to filter an array in memory: `items.filter(filterBuilderToPredicate(expression, fields))`.
 * The incomplete rules and the empty groups are ignored, so an empty expression matches every item. Texts are compared without case and accents, dates by calendar day in local time (in the display zone of `options.dateAdapter` when given), and the `between` bounds are included.
 * @param expression - The expression, the value of FilterBuilder.
 * @param fields - The fields, which give the type of each field; without them every field is compared as text.
 * @param options - Locale, case sensitivity and how to read a field.
 * @group Utilities
 */
export function filterBuilderToPredicate<T = any>(expression: FilterBuilderExpression | null | undefined, fields?: FilterBuilderField[] | null, options: FilterBuilderOptions = {}): (item: T) => boolean {
    if (!filterBuilderIsGroup(expression)) return () => true;
    return (item: T) => matchGroup(expression, item, fields, options);
}

/******************** Text ********************/

function formatValue(value: unknown, field: FilterBuilderField | undefined, labels: FilterBuilderLabels, options: FilterBuilderOptions): string {
    const type = filterBuilderFieldType(field);
    if (Array.isArray(value)) return value.map((item) => formatValue(item, field, labels, options)).join(', ');
    if (value === null || value === undefined) return '';
    if (type === 'boolean') return value ? labels.yes : labels.no;
    if (type === 'select' || type === 'multiselect') {
        const option = filterBuilderOptionsOf(field).find((item) => equals(item.value, value));
        if (option) return option.label;
    }
    if (type === 'date' || value instanceof Date) {
        const day = dayOf(value, options);
        if (day !== undefined) {
            const date = new Date(Math.floor(day / 10000), (Math.floor(day / 100) % 100) - 1, day % 100);
            const adapter = options.dateAdapter;
            if (adapter) {
                return adapter.format(adapter.fromParts({ year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() }), { year: 'numeric', month: 'short', day: 'numeric' }, options.locale);
            }
            try {
                return date.toLocaleDateString(options.locale, { year: 'numeric', month: 'short', day: 'numeric' });
            } catch {
                return date.toDateString();
            }
        }
    }
    if (type === 'number' && typeof value === 'number') {
        try {
            return value.toLocaleString(options.locale);
        } catch {
            return String(value);
        }
    }
    return type === 'text' ? `"${value}"` : String(value);
}

/**
 * The text of an operator for a field type.
 * @group Utilities
 */
export function filterBuilderOperatorLabel(operator: FilterBuilderOperator, type: FilterBuilderFieldType = 'text', labels: Partial<FilterBuilderLabels> = {}): string {
    const merged = { ...FILTERBUILDER_DEFAULT_LABELS.operators, ...(labels.operators ?? {}) };
    const multi = { ...FILTERBUILDER_DEFAULT_LABELS.multiselectOperators, ...(labels.multiselectOperators ?? {}) };
    return (type === 'multiselect' ? multi[operator] : undefined) ?? merged[operator] ?? operator;
}

function ruleText(rule: FilterBuilderRule, fields: FilterBuilderField[] | null | undefined, labels: FilterBuilderLabels, options: FilterBuilderOptions): string {
    const field = findField(fields, rule.field);
    const type = filterBuilderFieldType(field);
    const parts = [field?.label ?? rule.field!, filterBuilderOperatorLabel(rule.operator!, type, labels)];
    const kind = filterBuilderValueKind(rule.operator, type);
    if (kind === 'range') parts.push(`${formatValue(rule.value[0], field, labels, options)} ${labels.rangeSeparator} ${formatValue(rule.value[1], field, labels, options)}`);
    else if (kind !== 'none') parts.push(formatValue(rule.value, field, labels, options));
    return parts.join(' ');
}

function groupText(group: FilterBuilderGroup, fields: FilterBuilderField[] | null | undefined, labels: FilterBuilderLabels, options: FilterBuilderOptions, nested: boolean): string {
    const parts: string[] = [];
    for (const filter of group.filters) {
        if (filterBuilderIsGroup(filter)) {
            const text = groupText(filter, fields, labels, options, true);
            if (text) parts.push(text);
        } else if (filterBuilderIsRuleComplete(filter, fields)) {
            parts.push(ruleText(filter, fields, labels, options));
        }
    }
    if (!parts.length) return '';
    const joined = parts.join(` ${group.logic === 'or' ? labels.or : labels.and} `);
    if (group.not) return `${labels.not} (${joined})`;
    return nested && parts.length > 1 ? `(${joined})` : joined;
}

/**
 * A readable summary of an expression, such as `Price is at least 10 AND (Status is any of Active, Pending OR NOT (Name contains "pro"))`.
 * The incomplete rules are left out; an empty expression gives an empty string.
 * @param expression - The expression, the value of FilterBuilder.
 * @param fields - The fields, which give the labels of the fields and of the options; without them the names and values are shown.
 * @param options - Locale of the dates and numbers, and texts merged with the English defaults.
 * @group Utilities
 */
export function filterBuilderToText(expression: FilterBuilderExpression | null | undefined, fields?: FilterBuilderField[] | null, options: FilterBuilderOptions = {}): string {
    if (!filterBuilderIsGroup(expression)) return '';
    const labels: FilterBuilderLabels = { ...FILTERBUILDER_DEFAULT_LABELS, ...(options.labels ?? {}) } as FilterBuilderLabels;
    return groupText(expression, fields, labels, options, false);
}

/******************** Table ********************/

const TABLE_MATCH_MODES: Partial<Record<FilterBuilderOperator, string>> = {
    equals: 'equals',
    notEquals: 'notEquals',
    contains: 'contains',
    notContains: 'notContains',
    startsWith: 'startsWith',
    endsWith: 'endsWith',
    lt: 'lt',
    lte: 'lte',
    gt: 'gt',
    gte: 'gte',
    between: 'between',
    in: 'in',
    before: 'dateBefore',
    after: 'dateAfter'
};

const TABLE_DATE_MATCH_MODES: Partial<Record<FilterBuilderOperator, string>> = {
    equals: 'dateIs',
    notEquals: 'dateIsNot',
    before: 'dateBefore',
    after: 'dateAfter'
};

/**
 * Converts an expression to the `filters` of a Table, `{ [field]: FilterMetadata[] }`, when the Table can express it, or returns null.
 * A Table joins the fields with AND and the rules of one field with a single AND or OR operator, so the expression must be:
 * an AND group whose items are rules, or sub-groups whose rules all filter the same field; or an OR group whose rules all filter the same field.
 * NOT, the `isEmpty`, `isNotEmpty` and `notIn` operators, `multiselect` fields and the dates compared with `between` cannot be mapped.
 * The incomplete rules are ignored.
 * @param expression - The expression, the value of FilterBuilder.
 * @param fields - The fields, which give the type of each field.
 * @group Utilities
 */
export function filterBuilderToTableFilters(expression: FilterBuilderExpression | null | undefined, fields?: FilterBuilderField[] | null): { [field: string]: FilterMetadata[] } | null {
    const pruned = filterBuilderPrune(expression, fields);
    const result: { [field: string]: FilterMetadata[] } = {};
    const add = (rule: FilterBuilderRule, operator: 'and' | 'or'): boolean => {
        const field = findField(fields, rule.field);
        const type = filterBuilderFieldType(field);
        if (type === 'multiselect' || (type === 'date' && rule.operator === 'between')) return false;
        const matchMode = (type === 'date' ? TABLE_DATE_MATCH_MODES[rule.operator!] : undefined) ?? TABLE_MATCH_MODES[rule.operator!];
        if (!matchMode) return false;
        const constraints = (result[rule.field!] ??= []);
        if (constraints.length && constraints[0].operator !== operator) return false;
        constraints.push({ value: rule.value, matchMode, operator });
        return true;
    };
    const sameField = (group: FilterBuilderGroup) => group.filters.every((filter) => !filterBuilderIsGroup(filter)) && new Set(group.filters.map((filter) => (filter as FilterBuilderRule).field)).size === 1;

    if (pruned.not) return null;
    if (pruned.logic === 'or' && pruned.filters.length > 1) {
        if (!sameField(pruned)) return null;
        return pruned.filters.every((filter) => add(filter as FilterBuilderRule, 'or')) ? result : null;
    }
    for (const filter of pruned.filters) {
        if (filterBuilderIsGroup(filter)) {
            if (filter.not || !sameField(filter)) return null;
            const field = (filter.filters[0] as FilterBuilderRule).field!;
            if (result[field]) return null;
            const operator = filter.filters.length > 1 ? filter.logic : 'and';
            if (!filter.filters.every((rule) => add(rule as FilterBuilderRule, operator))) return null;
        } else if (!add(filter, 'and')) {
            return null;
        }
    }
    return result;
}
