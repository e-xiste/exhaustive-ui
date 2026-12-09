import { filterBuilderIsGroup } from '@exhaustive-ui/core/filterbuilder';
import { FORM_SCHEMA_FIELD_TYPES, FORM_SCHEMA_VERSION, formSchemaHasOptions, formSchemaIsContainer } from '@exhaustive-ui/core/formrenderer';
import type { FilterBuilderFilter } from '@exhaustive-ui/core/types/filterbuilder';
import type { FormBuilderLabels, FormBuilderLocation, FormBuilderPaletteItem } from '@exhaustive-ui/core/types/formbuilder';
import type { FormSchema, FormSchemaCondition, FormSchemaField, FormSchemaSection, FormSchemaStep } from '@exhaustive-ui/core/types/formrenderer';

/**
 * Default texts of FormBuilder.
 * @group Constants
 */
export const FORMBUILDER_DEFAULT_LABELS: FormBuilderLabels = {
    builderLabel: 'Form builder',
    toolbarLabel: 'Form builder actions',
    viewLabel: 'View',
    design: 'Design',
    preview: 'Preview',
    json: 'JSON',
    paneLabel: 'Panel',
    palette: 'Fields',
    canvas: 'Form',
    properties: 'Properties',
    addFieldLabel: 'Add {0}',
    paletteHint: 'Pick a field to add it after the selection, or drag it onto the form.',
    undo: 'Undo',
    redo: 'Redo',
    addSection: 'Add section',
    addStep: 'Add step',
    fieldLabel: '{0}, {1}',
    stepLabel: 'Step {0}: {1}',
    sectionLabel: 'Section {0}: {1}',
    newStep: 'Step {0}',
    newSection: 'Section {0}',
    moveUp: 'Move {0} up',
    moveDown: 'Move {0} down',
    duplicate: 'Duplicate {0}',
    remove: 'Remove {0}',
    emptyFields: 'No field yet. Pick one in the palette or drop it here.',
    formSettings: 'Form settings',
    fieldInstructions: 'Press Alt and the up or down arrow to move the field, Delete to remove it.',
    labelProp: 'Label',
    keyProp: 'Key',
    typeProp: 'Type',
    hintProp: 'Hint',
    placeholderProp: 'Placeholder',
    defaultProp: 'Default value',
    requiredProp: 'Required',
    disabledProp: 'Disabled',
    readOnlyProp: 'Read-only',
    colSpanProp: 'Columns spanned',
    titleProp: 'Title',
    descriptionProp: 'Description',
    columnsProp: 'Columns',
    submitLabelProp: 'Submit button text',
    rowsProp: 'Rows',
    starsProp: 'Stars',
    lengthProp: 'Length',
    itemLabelProp: 'Item label',
    itemLabelHint: '{0} is replaced by the number of the item, such as Guest {0}.',
    submittedValue: 'Submitted value',
    validation: 'Validation',
    minLengthProp: 'Minimum length',
    maxLengthProp: 'Maximum length',
    minimumProp: 'Minimum',
    maximumProp: 'Maximum',
    patternProp: 'Pattern',
    minItemsProp: 'Minimum count',
    maxItemsProp: 'Maximum count',
    equalsProp: 'Must match',
    validatorsProp: 'Custom validators',
    options: 'Options',
    addOption: 'Add option',
    optionLabel: 'Label of option {0}',
    optionValue: 'Value of option {0}',
    removeOption: 'Remove option {0}',
    conditions: 'Conditions',
    conditionKindLabel: 'Condition',
    visibleWhen: 'Visible when',
    disabledWhen: 'Disabled when',
    requiredWhen: 'Required when',
    conditionsHint: 'Without a rule, the field is always visible, enabled and required only when it is marked so.',
    keyTaken: 'Another field uses this key.',
    keyInvalid: 'Use letters, digits, - and _ only.',
    keyRequired: 'Enter a key.',
    copyJson: 'Copy',
    exportJson: 'Export',
    importJson: 'Import',
    importLabel: 'Schema to import',
    applyImport: 'Apply',
    importInvalidJson: 'This text is not valid JSON.',
    importProblems: 'The schema cannot be imported',
    fieldAddedMessage: '{0} added',
    fieldRemovedMessage: '{0} removed',
    movedMessage: '{0} moved to position {1}',
    addedMessage: '{0} added',
    removedMessage: '{0} removed',
    undoneMessage: 'Undone',
    redoneMessage: 'Redone',
    importedMessage: 'Schema imported',
    copiedMessage: 'Schema copied',
    dateFormatHint: 'YYYY-MM-DD',
    types: {
        text: 'Text',
        email: 'Email',
        password: 'Password',
        number: 'Number',
        textarea: 'Text area',
        select: 'Select',
        multiselect: 'Multi-select',
        radio: 'Radio group',
        checkbox: 'Checkbox',
        toggle: 'Toggle',
        date: 'Date',
        daterange: 'Date range',
        time: 'Time',
        color: 'Color',
        rating: 'Rating',
        slider: 'Slider',
        otp: 'One-time code',
        phone: 'Phone',
        file: 'File',
        group: 'Group',
        array: 'Repeatable group'
    }
};

/**
 * The palette of every built-in type.
 * @group Constants
 */
export const FORMBUILDER_DEFAULT_PALETTE: FormBuilderPaletteItem[] = FORM_SCHEMA_FIELD_TYPES.map((type) => ({ type, label: FORMBUILDER_DEFAULT_LABELS.types[type] ?? type }));

/** A location of a list of fields: a section, or the sub-fields of the container at `path`. */
export interface FormBuilderListLocation {
    step: number;
    section: number;
    path: number[];
}

/**
 * The schema with steps and sections, the shape FormBuilder edits: `fields` become one section of one step, `sections` one step.
 * @group Utilities
 */
export function formBuilderNormalize(schema: FormSchema | null | undefined): FormSchema & { steps: FormSchemaStep[] } {
    const base: FormSchema = schema ?? { version: FORM_SCHEMA_VERSION, fields: [] };
    const { fields, sections, steps, ...rest } = base;
    let result: FormSchemaStep[];
    if (steps?.length) result = steps.map((step) => ({ ...step, sections: step.sections?.length ? step.sections : [{ id: 'section-1', fields: [] }] }));
    else if (sections?.length) result = [{ id: 'step-1', title: '', sections }];
    else result = [{ id: 'step-1', title: '', sections: [{ id: 'section-1', fields: fields ?? [] }] }];
    return { ...rest, version: FORM_SCHEMA_VERSION, steps: result };
}

/**
 * The simplest shape of a schema edited by FormBuilder: `fields` for one section without settings in one step without a title, `sections` for one step without a title, `steps` otherwise.
 * @group Utilities
 */
export function formBuilderCompact(schema: FormSchema): FormSchema {
    const { fields, sections, steps, ...rest } = schema;
    const all = steps ?? [];
    if (all.length > 1 || (all[0] && (all[0].title || all[0].description))) return { ...rest, steps: all };
    const only = all[0]?.sections ?? sections ?? [];
    if (only.length > 1 || (only[0] && (only[0].title || only[0].description || only[0].columns || only[0].visibleWhen))) return { ...rest, sections: only };
    return { ...rest, fields: only[0]?.fields ?? fields ?? [] };
}

/** The list of fields at a location of a normalized schema. */
export function formBuilderList(schema: FormSchema, list: FormBuilderListLocation): FormSchemaField[] | null {
    let fields = schema.steps?.[list.step]?.sections?.[list.section]?.fields ?? null;
    for (const index of list.path) {
        const container = fields?.[index];
        if (!container || !formSchemaIsContainer(container.type)) return null;
        fields = container.fields ?? [];
    }
    return fields;
}

/**
 * The field at a location of a normalized schema.
 * @group Utilities
 */
export function formBuilderField(schema: FormSchema, location: FormBuilderLocation | null | undefined): FormSchemaField | null {
    if (!location?.path?.length || location.section === undefined) return null;
    const list = formBuilderList(schema, { step: location.step, section: location.section, path: location.path.slice(0, -1) });
    return list?.[location.path[location.path.length - 1]] ?? null;
}

/** The list that holds the field at a location. */
export function formBuilderParentList(location: FormBuilderLocation): FormBuilderListLocation {
    return { step: location.step, section: location.section ?? 0, path: (location.path ?? []).slice(0, -1) };
}

/** Replaces the list at a location by the result of a function, copying only the objects on the way. */
export function formBuilderUpdateList(schema: FormSchema, list: FormBuilderListLocation, update: (fields: FormSchemaField[]) => FormSchemaField[]): FormSchema {
    const steps = schema.steps ?? [];
    const updateFields = (fields: FormSchemaField[], path: number[]): FormSchemaField[] => {
        if (!path.length) return update(fields);
        const [index, ...rest] = path;
        return fields.map((field, position) => (position === index ? { ...field, fields: updateFields(field.fields ?? [], rest) } : field));
    };
    return {
        ...schema,
        steps: steps.map((step, stepIndex) =>
            stepIndex !== list.step ? step : { ...step, sections: step.sections.map((section, sectionIndex) => (sectionIndex !== list.section ? section : { ...section, fields: updateFields(section.fields ?? [], list.path) })) }
        )
    };
}

/**
 * The keys of the fields that share a value object with a list: every root field of the form for a section, the sub-fields of the container otherwise.
 * @group Utilities
 */
export function formBuilderSiblingKeys(schema: FormSchema, list: FormBuilderListLocation): string[] {
    if (!list.path.length) return (schema.steps ?? []).flatMap((step) => step.sections.flatMap((section) => (section.fields ?? []).map((field) => field.key)));
    return (formBuilderList(schema, list) ?? []).map((field) => field.key);
}

/**
 * A key not used by the siblings of a list, from a base such as `text` (`text`, `text2`, `text3`...).
 * @group Utilities
 */
export function formBuilderUniqueKey(schema: FormSchema, list: FormBuilderListLocation, base: string, ignore?: string): string {
    const clean = base.replace(/[^\w-]/g, '_').replace(/^_+|_+$/g, '') || 'field';
    const taken = new Set(formBuilderSiblingKeys(schema, list).filter((key) => key !== ignore));
    if (!taken.has(clean)) return clean;
    let index = 2;
    while (taken.has(clean + index)) index++;
    return clean + index;
}

/**
 * The error of a key for the field at a location: `required`, `invalid`, `taken`, or null when the key can be used.
 * @group Utilities
 */
export function formBuilderKeyError(schema: FormSchema, location: FormBuilderLocation, key: string): 'required' | 'invalid' | 'taken' | null {
    if (!key.trim()) return 'required';
    if (!/^[A-Za-z_][\w-]*$/.test(key)) return 'invalid';
    const current = formBuilderField(schema, location);
    const siblings = formBuilderSiblingKeys(schema, formBuilderParentList(location));
    const count = siblings.filter((sibling) => sibling === key).length - (current?.key === key ? 1 : 0);
    return count > 0 ? 'taken' : null;
}

/**
 * A new field of a type, with a unique key and the settings of its palette item; the option types get two options and the containers an empty list of sub-fields.
 * @group Utilities
 */
export function formBuilderCreateField(schema: FormSchema, list: FormBuilderListLocation, item: FormBuilderPaletteItem): FormSchemaField {
    const field: FormSchemaField = { key: '', type: item.type, label: item.label, ...(item.defaults ?? {}) } as FormSchemaField;
    field.key = formBuilderUniqueKey(schema, list, item.defaults?.key ?? item.type);
    if (formSchemaHasOptions(field.type) && !field.options) {
        field.options = [
            { label: 'Option 1', value: 'option1' },
            { label: 'Option 2', value: 'option2' }
        ];
    }
    if (formSchemaIsContainer(field.type) && !field.fields) field.fields = [];
    return field;
}

/**
 * The schema with a field inserted in a list at an index.
 * @group Utilities
 */
export function formBuilderInsert(schema: FormSchema, list: FormBuilderListLocation, index: number, field: FormSchemaField): FormSchema {
    return formBuilderUpdateList(schema, list, (fields) => {
        const next = [...fields];
        next.splice(Math.max(0, Math.min(index, next.length)), 0, field);
        return next;
    });
}

/**
 * The schema without the field at a location.
 * @group Utilities
 */
export function formBuilderRemove(schema: FormSchema, location: FormBuilderLocation): FormSchema {
    const index = location.path![location.path!.length - 1];
    return formBuilderUpdateList(schema, formBuilderParentList(location), (fields) => fields.filter((_, position) => position !== index));
}

/**
 * Whether a list is the list of sub-fields of a field, or of one of its sub-fields: a field cannot move into itself.
 * @group Utilities
 */
export function formBuilderIsInside(location: FormBuilderLocation, list: FormBuilderListLocation): boolean {
    const path = location.path ?? [];
    return location.step === list.step && location.section === list.section && list.path.length >= path.length && path.every((index, position) => list.path[position] === index);
}

/**
 * Moves a field to a list at an index; it gets a new key when one of its new siblings already uses it. Returns the schema and the new location, or null when the move is not possible.
 * @group Utilities
 */
export function formBuilderMove(schema: FormSchema, from: FormBuilderLocation, list: FormBuilderListLocation, index: number): { schema: FormSchema; location: FormBuilderLocation } | null {
    const field = formBuilderField(schema, from);
    if (!field || formBuilderIsInside(from, list)) return null;
    const source = formBuilderParentList(from);
    const fromIndex = from.path![from.path!.length - 1];
    const sameList = source.step === list.step && source.section === list.section && source.path.length === list.path.length && source.path.every((value, position) => value === list.path[position]);
    let next = formBuilderRemove(schema, from);
    // removing the field shifts the lists after it in the same parent
    const target = { ...list, path: [...list.path] };
    if (
        !sameList &&
        source.step === target.step &&
        source.section === target.section &&
        source.path.length < target.path.length &&
        source.path.every((value, position) => value === target.path[position]) &&
        target.path[source.path.length] > fromIndex
    ) {
        target.path[source.path.length]--;
    }
    const length = formBuilderList(next, target)?.length ?? 0;
    const at = Math.max(0, Math.min(index, length));
    const moved = sameList ? field : { ...field, key: formBuilderUniqueKey(next, target, field.key) };
    next = formBuilderInsert(next, target, at, moved);
    return { schema: next, location: { step: target.step, section: target.section, path: [...target.path, at] } };
}

/**
 * The schema with the settings of the field at a location changed; an `undefined` setting is removed.
 * @group Utilities
 */
export function formBuilderUpdate(schema: FormSchema, location: FormBuilderLocation, patch: Partial<FormSchemaField>): FormSchema {
    const index = location.path![location.path!.length - 1];
    return formBuilderUpdateList(schema, formBuilderParentList(location), (fields) => fields.map((field, position) => (position === index ? clean({ ...field, ...patch }) : field)));
}

/**
 * The schema with the settings of a section changed.
 * @group Utilities
 */
export function formBuilderUpdateSection(schema: FormSchema, step: number, section: number, patch: Partial<FormSchemaSection>): FormSchema {
    return { ...schema, steps: (schema.steps ?? []).map((item, index) => (index !== step ? item : { ...item, sections: item.sections.map((value, position) => (position === section ? clean({ ...value, ...patch }) : value)) })) };
}

/**
 * The schema with the settings of a step changed.
 * @group Utilities
 */
export function formBuilderUpdateStep(schema: FormSchema, step: number, patch: Partial<FormSchemaStep>): FormSchema {
    return { ...schema, steps: (schema.steps ?? []).map((item, index) => (index === step ? clean({ ...item, ...patch }) : item)) };
}

/**
 * Moves an item of an array to another index.
 * @group Utilities
 */
export function formBuilderReorder<T>(items: readonly T[], from: number, to: number): T[] {
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(Math.max(0, Math.min(to, next.length)), 0, item);
    return next;
}

/**
 * A copy of a field with new keys for itself and none for its sub-fields, which keep theirs.
 * @group Utilities
 */
export function formBuilderDuplicate(schema: FormSchema, location: FormBuilderLocation): { schema: FormSchema; location: FormBuilderLocation } | null {
    const field = formBuilderField(schema, location);
    if (!field) return null;
    const list = formBuilderParentList(location);
    const copy: FormSchemaField = { ...JSON.parse(JSON.stringify(field)), key: formBuilderUniqueKey(schema, list, field.key) };
    const index = location.path![location.path!.length - 1] + 1;
    return { schema: formBuilderInsert(schema, list, index, copy), location: { ...location, path: [...list.path, index] } };
}

/**
 * Renames the references to a key in the conditions and the `equals` of every field and section.
 * @group Utilities
 */
export function formBuilderRenameReferences(schema: FormSchema, from: string, to: string): FormSchema {
    if (from === to) return schema;
    const renameCondition = (condition: FormSchemaCondition | undefined): FormSchemaCondition | undefined => {
        if (!filterBuilderIsGroup(condition)) return condition;
        const visit = (filter: FilterBuilderFilter): FilterBuilderFilter => (filterBuilderIsGroup(filter) ? { ...filter, filters: filter.filters.map(visit) } : filter.field === from ? { ...filter, field: to } : filter);
        return visit(condition) as FormSchemaCondition;
    };
    const renameField = (field: FormSchemaField): FormSchemaField => {
        const next: FormSchemaField = { ...field };
        for (const name of ['visibleWhen', 'disabledWhen', 'requiredWhen'] as const) {
            if (next[name]) next[name] = renameCondition(next[name]);
        }
        if (next.equals === from) next.equals = to;
        if (next.fields) next.fields = next.fields.map(renameField);
        return next;
    };
    return {
        ...schema,
        steps: (schema.steps ?? []).map((step) => ({
            ...step,
            sections: step.sections.map((section) => ({ ...section, ...(section.visibleWhen ? { visibleWhen: renameCondition(section.visibleWhen) } : {}), fields: (section.fields ?? []).map(renameField) }))
        }))
    };
}

/**
 * The field with another type: the settings that the new type does not use are removed, and the option and container types get their options or sub-fields.
 * @group Utilities
 */
export function formBuilderChangeType(field: FormSchemaField, type: string): FormSchemaField {
    const next: FormSchemaField = { ...field, type };
    if (!formSchemaHasOptions(type)) delete next.options;
    else if (!next.options)
        next.options = [
            { label: 'Option 1', value: 'option1' },
            { label: 'Option 2', value: 'option2' }
        ];
    if (!formSchemaIsContainer(type)) delete next.fields;
    else if (!next.fields) next.fields = [];
    if (field.type !== type) {
        delete next.default;
        delete next.props;
    }
    return next;
}

function clean<T extends object>(value: T): T {
    const result = { ...value } as Record<string, unknown>;
    for (const key of Object.keys(result)) {
        if (result[key] === undefined) delete result[key];
    }
    return result as T;
}
