import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { ButtonPassThrough } from '@exhaustive-ui/core/types/button';
import type { FilterBuilderPassThrough } from '@exhaustive-ui/core/types/filterbuilder';
import type { FormRendererPassThrough, FormSchema, FormSchemaField } from '@exhaustive-ui/core/types/formrenderer';
import type { JsonViewerPassThrough } from '@exhaustive-ui/core/types/jsonviewer';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link FormBuilder.pt}
 * @group Interface
 */
export interface FormBuilderPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the toolbar.
     */
    toolbar?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the switch between the panels on narrow screens.
     */
    paneSwitch?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the palette.
     */
    palette?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to each item of the palette.
     */
    paletteItem?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the canvas.
     */
    canvas?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the header of each step and section of the canvas.
     */
    containerHeader?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to each list of fields of the canvas.
     */
    fieldList?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to each field of the canvas.
     */
    fieldItem?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the preview of each field of the canvas.
     */
    fieldPreview?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the properties panel.
     */
    properties?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the title of each panel.
     */
    panelTitle?: PassThroughOption<HTMLHeadingElement, I>;
    /**
     * Used to pass attributes to the FormRenderer of the previews.
     * @see {@link FormRendererPassThrough}
     */
    pcFormRenderer?: FormRendererPassThrough;
    /**
     * Used to pass attributes to the FilterBuilder of the conditions.
     * @see {@link FilterBuilderPassThrough}
     */
    pcFilterBuilder?: FilterBuilderPassThrough;
    /**
     * Used to pass attributes to the JsonViewer of the JSON view.
     * @see {@link JsonViewerPassThrough}
     */
    pcJsonViewer?: JsonViewerPassThrough;
    /**
     * Used to pass attributes to the buttons of the builder.
     * @see {@link ButtonPassThrough}
     */
    actionButton?: ButtonPassThrough;
    /**
     * Used to pass attributes to the empty message of a list of fields.
     */
    emptyMessage?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the live region.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in FormBuilder.
 * @see {@link FormBuilderPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type FormBuilderPassThrough<I = unknown> = PassThrough<I, FormBuilderPassThroughOptions<I>>;

/**
 * An item of the palette of FormBuilder: a field type with its label and the settings of the new fields.
 * @group Interface
 */
export interface FormBuilderPaletteItem {
    /**
     * Type of the fields the item adds, built-in or custom.
     */
    type: string;
    /**
     * Text of the item.
     */
    label: string;
    /**
     * Settings of the new fields, such as `{ label: 'Signature', props: { height: 120 } }`; the key is made unique.
     */
    defaults?: Partial<FormSchemaField>;
}

/**
 * Where an element of the schema is, in the steps, sections and sub-fields: `step` and `section` are indexes, `path` the indexes of the field and of its sub-fields.
 * @group Interface
 */
export interface FormBuilderLocation {
    /**
     * Index of the step.
     */
    step: number;
    /**
     * Index of the section in the step; absent for a step.
     */
    section?: number;
    /**
     * Indexes of the field, then of the sub-field in a group or a repeatable group; absent for a step or a section.
     */
    path?: number[];
}

/**
 * The element selected in FormBuilder: a field, a section, a step, or the form itself.
 * @group Interface
 */
export interface FormBuilderSelection {
    /**
     * Kind of the element.
     */
    kind: 'form' | 'step' | 'section' | 'field';
    /**
     * Where the element is; absent for the form.
     */
    location?: FormBuilderLocation;
}

/**
 * Custom selection change event.
 * @see {@link FormBuilder.onSelectionChange}
 * @group Events
 */
export interface FormBuilderSelectionChangeEvent {
    /**
     * The element selected.
     */
    selection: FormBuilderSelection;
    /**
     * The field selected, when the selection is a field.
     */
    field?: FormSchemaField;
}

/**
 * Custom import event.
 * @see {@link FormBuilder.onImport}
 * @group Events
 */
export interface FormBuilderImportEvent {
    /**
     * The schema imported.
     */
    schema: FormSchema;
}

/**
 * The views of FormBuilder.
 * @group Types
 */
export type FormBuilderView = 'design' | 'preview' | 'json';

/**
 * Texts of FormBuilder. `{0}` and `{1}` are replaced as described for each text.
 * @group Interface
 */
export interface FormBuilderLabels {
    /** Name of the builder. */
    builderLabel: string;
    /** Name of the toolbar. */
    toolbarLabel: string;
    /** Name of the switch between the views. */
    viewLabel: string;
    /** Text of the design view. */
    design: string;
    /** Text of the preview view. */
    preview: string;
    /** Text of the JSON view. */
    json: string;
    /** Name of the switch between the panels on narrow screens. */
    paneLabel: string;
    /** Title of the palette. */
    palette: string;
    /** Title of the canvas. */
    canvas: string;
    /** Title of the properties panel. */
    properties: string;
    /** Name of an item of the palette: `{0}` its label. */
    addFieldLabel: string;
    /** Hint of the palette. */
    paletteHint: string;
    /** Text of the undo button. */
    undo: string;
    /** Text of the redo button. */
    redo: string;
    /** Text of the button that adds a section. */
    addSection: string;
    /** Text of the button that adds a step. */
    addStep: string;
    /** Name of a field of the canvas: `{0}` its label, `{1}` its type. */
    fieldLabel: string;
    /** Name of a step: `{0}` its number, `{1}` its title. */
    stepLabel: string;
    /** Name of a section: `{0}` its number, `{1}` its title. */
    sectionLabel: string;
    /** Title of a new step: `{0}` its number. */
    newStep: string;
    /** Title of a new section: `{0}` its number. */
    newSection: string;
    /** Name of the button that moves an element up: `{0}` its name. */
    moveUp: string;
    /** Name of the button that moves an element down: `{0}` its name. */
    moveDown: string;
    /** Name of the button that duplicates a field: `{0}` its name. */
    duplicate: string;
    /** Name of the button that removes an element: `{0}` its name. */
    remove: string;
    /** Text of an empty list of fields. */
    emptyFields: string;
    /** Text of the properties panel when nothing is selected. */
    formSettings: string;
    /** Instructions read with a field of the canvas. */
    fieldInstructions: string;
    /** Label of the label setting. */
    labelProp: string;
    /** Label of the key setting. */
    keyProp: string;
    /** Label of the type setting. */
    typeProp: string;
    /** Label of the hint setting. */
    hintProp: string;
    /** Label of the placeholder setting. */
    placeholderProp: string;
    /** Label of the default value setting. */
    defaultProp: string;
    /** Label of the required setting. */
    requiredProp: string;
    /** Label of the disabled setting. */
    disabledProp: string;
    /** Label of the read-only setting. */
    readOnlyProp: string;
    /** Label of the column span setting. */
    colSpanProp: string;
    /** Label of the title setting. */
    titleProp: string;
    /** Label of the description setting. */
    descriptionProp: string;
    /** Label of the columns setting. */
    columnsProp: string;
    /** Label of the submit text setting. */
    submitLabelProp: string;
    /** Label of the rows setting of a text area. */
    rowsProp: string;
    /** Label of the stars setting of a rating. */
    starsProp: string;
    /** Label of the length setting of a one-time code. */
    lengthProp: string;
    /** Label of the item label setting of a repeatable group. */
    itemLabelProp: string;
    /** Hint of the item label setting of a repeatable group. */
    itemLabelHint: string;
    /** Name of the value submitted in the preview. */
    submittedValue: string;
    /** Title of the validation settings. */
    validation: string;
    /** Label of the minimum length setting. */
    minLengthProp: string;
    /** Label of the maximum length setting. */
    maxLengthProp: string;
    /** Label of the minimum setting. */
    minimumProp: string;
    /** Label of the maximum setting. */
    maximumProp: string;
    /** Label of the pattern setting. */
    patternProp: string;
    /** Label of the minimum count setting. */
    minItemsProp: string;
    /** Label of the maximum count setting. */
    maxItemsProp: string;
    /** Label of the equals setting. */
    equalsProp: string;
    /** Label of the custom validators setting. */
    validatorsProp: string;
    /** Title of the options settings. */
    options: string;
    /** Text of the button that adds an option. */
    addOption: string;
    /** Name of the label of an option: `{0}` its number. */
    optionLabel: string;
    /** Name of the value of an option: `{0}` its number. */
    optionValue: string;
    /** Name of the button that removes an option: `{0}` its number. */
    removeOption: string;
    /** Title of the conditions settings. */
    conditions: string;
    /** Name of the switch between the conditions. */
    conditionKindLabel: string;
    /** Text of the visible condition. */
    visibleWhen: string;
    /** Text of the disabled condition. */
    disabledWhen: string;
    /** Text of the required condition. */
    requiredWhen: string;
    /** Hint of the conditions. */
    conditionsHint: string;
    /** Error of a key used twice. */
    keyTaken: string;
    /** Error of a key with invalid characters. */
    keyInvalid: string;
    /** Error of an empty key. */
    keyRequired: string;
    /** Text of the copy button of the JSON view. */
    copyJson: string;
    /** Text of the export button of the JSON view. */
    exportJson: string;
    /** Text of the import button of the JSON view. */
    importJson: string;
    /** Label of the text area of the import. */
    importLabel: string;
    /** Text of the button that applies the import. */
    applyImport: string;
    /** Error of a text that is not JSON. */
    importInvalidJson: string;
    /** Title of the problems of an imported schema. */
    importProblems: string;
    /** Announcement of a field added: `{0}` its name. */
    fieldAddedMessage: string;
    /** Announcement of a field removed: `{0}` its name. */
    fieldRemovedMessage: string;
    /** Announcement of a move: `{0}` the name, `{1}` the new position. */
    movedMessage: string;
    /** Announcement of an element added or removed that is not a field: `{0}` its name. */
    addedMessage: string;
    /** Announcement of an element removed that is not a field: `{0}` its name. */
    removedMessage: string;
    /** Announcement of an undo. */
    undoneMessage: string;
    /** Announcement of a redo. */
    redoneMessage: string;
    /** Announcement of an import. */
    importedMessage: string;
    /** Announcement of a copy. */
    copiedMessage: string;
    /** Hint of the minimum and maximum of a date field, the format of the dates of the schema. */
    dateFormatHint: string;
    /** Labels of the field types, by type. Their English defaults are in `FORMBUILDER_DEFAULT_LABELS.types`. */
    types: Record<string, string>;
}
