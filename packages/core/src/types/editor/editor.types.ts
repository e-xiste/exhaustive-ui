import { TemplateRef } from '@angular/core';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Texts of the default toolbar of Editor. Every key is optional in the `labels` input and in the `editor` section of the translation, and merged with the English defaults.
 * @group Interface
 */
export interface EditorLabels {
    /**
     * Name of the bold button.
     */
    bold: string;
    /**
     * Name of the italic button.
     */
    italic: string;
    /**
     * Name of the underline button.
     */
    underline: string;
    /**
     * Name of the heading picker.
     */
    heading: string;
    /**
     * Name of the font picker.
     */
    font: string;
    /**
     * Name of the text color picker.
     */
    textColor: string;
    /**
     * Name of the background color picker.
     */
    backgroundColor: string;
    /**
     * Name of the alignment picker.
     */
    textAlign: string;
    /**
     * Name of the ordered list button.
     */
    orderedList: string;
    /**
     * Name of the unordered list button.
     */
    unorderedList: string;
    /**
     * Name of the link button.
     */
    insertLink: string;
    /**
     * Name of the image button.
     */
    insertImage: string;
    /**
     * Name of the code block button.
     */
    insertCodeBlock: string;
    /**
     * Name of the button that removes the formatting.
     */
    removeStyles: string;
    /**
     * Option of the heading picker for a heading of level 1.
     */
    heading1: string;
    /**
     * Option of the heading picker for a heading of level 2.
     */
    heading2: string;
    /**
     * Option of the heading picker for a normal paragraph.
     */
    normal: string;
    /**
     * Option of the font picker for the sans serif font.
     */
    sansSerif: string;
    /**
     * Option of the font picker for the serif font.
     */
    serif: string;
    /**
     * Option of the font picker for the monospace font.
     */
    monospace: string;
    /**
     * Name of the left alignment option.
     */
    alignLeft: string;
    /**
     * Name of the center alignment option.
     */
    alignCenter: string;
    /**
     * Name of the right alignment option.
     */
    alignRight: string;
    /**
     * Name of the justify alignment option.
     */
    alignJustify: string;
    /**
     * Text of a heading of a given level in a heading picker of a custom toolbar, with the `{level}` placeholder (1 to 6).
     */
    headingLevel: string;
    /**
     * Option of a size picker of a custom toolbar for small text.
     */
    small: string;
    /**
     * Option of a size picker of a custom toolbar for large text.
     */
    large: string;
    /**
     * Option of a size picker of a custom toolbar for huge text.
     */
    huge: string;
    /**
     * Text before the link shown in the tooltip of a link.
     */
    visitUrl: string;
    /**
     * Action of the link tooltip that edits the link.
     */
    edit: string;
    /**
     * Action of the link tooltip that removes the link.
     */
    remove: string;
    /**
     * Action of the link tooltip that saves the edited link.
     */
    save: string;
    /**
     * Text before the field of the tooltip that asks for a link.
     */
    enterLink: string;
    /**
     * Text before the field of the tooltip that asks for a formula.
     */
    enterFormula: string;
    /**
     * Text before the field of the tooltip that asks for a video.
     */
    enterVideo: string;
}

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Editor.pt}
 * @group Interface
 */
export interface EditorPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the toolbar's DOM element.
     */
    toolbar?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the formats span's DOM element.
     */
    formats?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the header select's DOM element.
     */
    header?: PassThroughOption<HTMLSelectElement, I>;
    /**
     * Used to pass attributes to the option's DOM element.
     */
    option?: PassThroughOption<HTMLOptionElement, I>;
    /**
     * Used to pass attributes to the bold button's DOM element.
     */
    bold?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the italic button's DOM element.
     */
    italic?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the underline button's DOM element.
     */
    underline?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the color select's DOM element.
     */
    color?: PassThroughOption<HTMLSelectElement, I>;
    /**
     * Used to pass attributes to the background select's DOM element.
     */
    background?: PassThroughOption<HTMLSelectElement, I>;
    /**
     * Used to pass attributes to the list button's DOM element.
     */
    list?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the select's DOM element.
     */
    select?: PassThroughOption<HTMLSelectElement, I>;
    /**
     * Used to pass attributes to the link button's DOM element.
     */
    link?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the image button's DOM element.
     */
    image?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the code block button's DOM element.
     */
    codeBlock?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the clean button's DOM element.
     */
    clean?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the content's DOM element.
     */
    content?: PassThroughOption<HTMLDivElement, I>;
}

/**
 * Defines valid pass-through options in Editor component.
 * @see {@link EditorPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type EditorPassThrough<I = unknown> = PassThrough<I, EditorPassThroughOptions<I>>;

/**
 * Quill Delta object interface for text changes.
 * @group Interfaces
 */
export interface QuillDelta {
    ops?: any[];
    retain?: number;
    delete?: number;
    insert?: string | object;
    attributes?: { [key: string]: any };
}

/**
 * Quill Range object interface for selection changes.
 * @group Interfaces
 */
export interface QuillRange {
    index: number;
    length: number;
}

/**
 * Custom text change event.
 * @see {@link Editor.onTextChange}
 * @group Events
 */
export interface EditorTextChangeEvent {
    /**
     * Current value as html.
     */
    htmlValue: string | null;
    /**
     * Current value as text.
     */
    textValue: string;
    /**
     * Representation of the change as Quill Delta.
     */
    delta: QuillDelta;
    /**
     * Source of change. Will be 'user', 'api', or 'silent'.
     */
    source: 'user' | 'api' | 'silent';
}
/**
 * Custom selection change event.
 * @see {@link Editor.onSelectionChange}
 * @group Events
 */
export interface EditorSelectionChangeEvent {
    /**
     * Representation of the selection boundaries.
     */
    range: QuillRange | null;
    /**
     * Representation of the previous selection boundaries.
     */
    oldRange: QuillRange | null;
    /**
     * Source of change. Will be 'user', 'api', or 'silent'.
     */
    source: 'user' | 'api' | 'silent';
}
/**
 * Custom editor change event.
 * @see {@link Editor.onEditorChange}
 * @group Events
 */
export interface EditorChangeEvent {
    /**
     * Type of change ('text-change' or 'selection-change').
     */
    eventName: 'text-change' | 'selection-change';
    /**
     * Arguments passed to the change event.
     */
    args: any[];
}
/**
 * Custom focus event.
 * @see {@link Editor.onFocus}
 * @group Events
 */
export interface EditorFocusEvent {
    /**
     * Source of the focus event.
     */
    source: 'user' | 'api' | 'silent';
}
/**
 * Custom blur event.
 * @see {@link Editor.onBlur}
 * @group Events
 */
export interface EditorBlurEvent {
    /**
     * Source of the blur event.
     */
    source: 'user' | 'api' | 'silent';
}
/**
 * Custom load event.
 * @see {@link Editor.onInit}
 * @group Events
 */
export interface EditorInitEvent {
    /**
     * Text editor instance.
     */
    editor: any;
}
/**
 * Defines valid templates in Editor.
 * @group Templates
 */
export interface EditorTemplates {
    /**
     * Custom header template.
     */
    header(): TemplateRef<any>;
}
