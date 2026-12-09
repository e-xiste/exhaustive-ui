import type { TemplateRef } from '@angular/core';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link JsonViewer.pt}
 * @group Interface
 */
export interface JsonViewerPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the toolbar above the tree.
     */
    toolbar?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the search input.
     */
    filterInput?: PassThroughOption<HTMLInputElement, I>;
    /**
     * Used to pass attributes to the number of matches.
     */
    matchCount?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the buttons of the toolbar.
     */
    toolbarButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the tree element.
     */
    tree?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the tree items.
     */
    node?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the expand and collapse icon of a node.
     */
    toggler?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the key of a node.
     */
    key?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the value of a node.
     */
    value?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the summary of an object or an array, such as {3 keys}.
     */
    summary?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the show more and show less buttons of a long string.
     */
    moreButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the container of the copy buttons of a node.
     */
    actions?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the copy buttons.
     */
    copyButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the highlighted parts of the matching keys and values.
     */
    highlight?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the message shown when the JSON text can not be parsed.
     */
    error?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the message shown without value.
     */
    emptyMessage?: PassThroughOption<HTMLDivElement, I>;
}

/**
 * Defines valid pass-through options in JsonViewer component.
 * @see {@link JsonViewerPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type JsonViewerPassThrough<I = unknown> = PassThrough<I, JsonViewerPassThroughOptions<I>>;

/**
 * Type of a value shown by the JsonViewer. `circular` is an object that contains itself.
 * @group Types
 */
export type JsonViewerValueType = 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null' | 'undefined' | 'bigint' | 'date' | 'function' | 'circular';

/**
 * Format of the copied paths: `jsonpath` gives `$.users[2].email`, `dot` gives `users.2.email` and `pointer` the JSON Pointer `/users/2/email`.
 * @group Types
 */
export type JsonViewerPathFormat = 'jsonpath' | 'dot' | 'pointer';

/**
 * How a search changes the tree: `highlight` keeps every node and marks the matches, `filter` hides the nodes that neither match nor contain a match.
 * @group Types
 */
export type JsonViewerFilterMode = 'highlight' | 'filter';

/**
 * Key of a node: a property name, an array index, or null for the root.
 * @group Types
 */
export type JsonViewerKey = string | number | null;

/**
 * A visible node of the tree.
 * @group Interface
 */
export interface JsonViewerNode {
    /**
     * Unique identifier of the node: the JSON Pointer of its value, with a `~b` segment for the groups of a large object or array.
     */
    id: string;
    /**
     * Property name, array index, or null for the root and the groups.
     */
    key: JsonViewerKey;
    /**
     * The value of the node. Undefined for a group.
     */
    value: unknown;
    /**
     * Type of the value. Undefined for a group.
     */
    type: JsonViewerValueType | undefined;
    /**
     * Keys from the root to the value.
     */
    segments: (string | number)[];
    /**
     * Level in the tree, 1 for the root.
     */
    level: number;
    /**
     * Whether the node has children: a non empty object or array, or a group.
     */
    expandable: boolean;
    /**
     * Whether the children are shown.
     */
    expanded: boolean;
    /**
     * Number of keys of an object or items of an array, 0 otherwise.
     */
    size: number;
    /**
     * Range of the children shown by a group of a large object or array, null for the other nodes.
     */
    range: { start: number; end: number } | null;
    /**
     * Identifier of the parent node, null for the root.
     */
    parentId: string | null;
    /**
     * Position among its siblings, from 1.
     */
    posinset: number;
    /**
     * Number of siblings, the node included.
     */
    setsize: number;
}

/**
 * Error raised when the JSON text can not be parsed.
 * @group Interface
 */
export interface JsonViewerParseError {
    /**
     * Message of the error, as given by JSON.parse.
     */
    message: string;
    /**
     * Index of the character where the error was found, when the browser tells it.
     */
    position: number | null;
    /**
     * Line of the error, from 1.
     */
    line: number | null;
    /**
     * Column of the error, from 1.
     */
    column: number | null;
    /**
     * Line of the JSON text where the error was found.
     */
    excerpt: string | null;
}

/**
 * Texts of the component. `{0}` and `{1}` are replaced by values.
 * @group Interface
 */
export interface JsonViewerLabels {
    /**
     * Accessible name of the tree.
     */
    tree: string;
    /**
     * Text of the expand all button.
     */
    expandAll: string;
    /**
     * Text of the collapse all button.
     */
    collapseAll: string;
    /**
     * Placeholder and accessible name of the search input.
     */
    filter: string;
    /**
     * Number of matches, with the current one. {0} current match, {1} number of matches.
     */
    matchCount: string;
    /**
     * Shown and announced when the search has no match. Defaults to the `emptySearchMessage` of the translation when the `jsonViewer` section does not set it.
     */
    noMatches: string;
    /**
     * Announced when the search finds matches, an ICU plural message such as `{count, plural, one {{total} match} other {{total} matches}}`.
     * `{count}` is the number of matches, `{total}` and `{0}` the same number followed by `+` when the search stopped before the end.
     */
    matchesAnnouncement: string;
    /**
     * Accessible name of the previous match button.
     */
    previousMatch: string;
    /**
     * Accessible name of the next match button.
     */
    nextMatch: string;
    /**
     * Accessible name of the copy value button. {0} key of the node.
     */
    copyValue: string;
    /**
     * Accessible name of the copy path button. {0} key of the node.
     */
    copyPath: string;
    /**
     * Announced once a value is copied.
     */
    valueCopied: string;
    /**
     * Announced once a path is copied. {0} path.
     */
    pathCopied: string;
    /**
     * Announced when the clipboard can not be written.
     */
    copyFailed: string;
    /**
     * Text of the button that shows the whole of a long string, an ICU plural message: `{count}` and `{0}` are the number of hidden characters.
     */
    showMore: string;
    /**
     * Text of the button that shortens a long string again.
     */
    showLess: string;
    /**
     * Summary of an object, an ICU plural message such as `{count, plural, one {# key} other {# keys}}`. `{count}` and `{0}` are the number of keys.
     */
    keys: string;
    /**
     * Summary of an object with a single key. Used only when set: `keys` handles the plural on its own.
     * @deprecated Use the plural forms of `keys`.
     */
    oneKey?: string;
    /**
     * Summary of an array, an ICU plural message such as `{count, plural, one {# item} other {# items}}`. `{count}` and `{0}` are the number of items.
     */
    items: string;
    /**
     * Summary of an array with a single item. Used only when set: `items` handles the plural on its own.
     * @deprecated Use the plural forms of `items`.
     */
    oneItem?: string;
    /**
     * Label of a group of children of a large object or array. {0} first index, {1} last index.
     */
    range: string;
    /**
     * Shown in place of an object that contains itself.
     */
    circular: string;
    /**
     * Shown in place of a date that is not valid.
     */
    invalidDate: string;
    /**
     * Name shown for a function without name, as in `ƒ anonymous()`.
     */
    anonymousFunction: string;
    /**
     * Title of the error shown when the JSON text can not be parsed.
     */
    parseError: string;
    /**
     * Position of the parse error. {0} line, {1} column.
     */
    parseErrorPosition: string;
    /**
     * Shown without value.
     */
    empty: string;
}

/**
 * Custom node select event.
 * @see {@link JsonViewer.onNodeSelect}
 * @group Events
 */
export interface JsonViewerNodeSelectEvent {
    /**
     * Browser event.
     */
    originalEvent: Event;
    /**
     * Selected node.
     */
    node: JsonViewerNode;
    /**
     * Key of the node.
     */
    key: JsonViewerKey;
    /**
     * Value of the node.
     */
    value: unknown;
    /**
     * Path of the node, in the pathFormat.
     */
    path: string;
}

/**
 * Custom node expand and collapse event.
 * @see {@link JsonViewer.onNodeExpand}
 * @group Events
 */
export interface JsonViewerNodeToggleEvent {
    /**
     * Browser event, absent when the node was toggled by a method.
     */
    originalEvent?: Event;
    /**
     * Expanded or collapsed node.
     */
    node: JsonViewerNode;
}

/**
 * Custom copy event.
 * @see {@link JsonViewer.onCopy}
 * @group Events
 */
export interface JsonViewerCopyEvent {
    /**
     * What was copied.
     */
    kind: 'value' | 'path';
    /**
     * Copied text: the value as JSON (strings without quotes), or the path.
     */
    text: string;
    /**
     * Node whose value or path was copied.
     */
    node: JsonViewerNode;
    /**
     * Whether the text was written to the clipboard.
     */
    success: boolean;
}

/**
 * Custom value template context.
 * @group Interface
 */
export interface JsonViewerValueTemplateContext {
    /**
     * The value.
     */
    $implicit: unknown;
    /**
     * The value.
     */
    value: unknown;
    /**
     * Type of the value.
     */
    type: JsonViewerValueType;
    /**
     * Key of the node.
     */
    key: JsonViewerKey;
    /**
     * Path of the node, in the pathFormat.
     */
    path: string;
    /**
     * The text shown by default, such as a string between quotes.
     */
    text: string;
    /**
     * The node.
     */
    node: JsonViewerNode;
    /**
     * Whether the value matches the search.
     */
    match: boolean;
}

/**
 * Custom key template context.
 * @group Interface
 */
export interface JsonViewerKeyTemplateContext {
    /**
     * The key.
     */
    $implicit: JsonViewerKey;
    /**
     * Value of the node.
     */
    value: unknown;
    /**
     * Type of the value.
     */
    type: JsonViewerValueType | undefined;
    /**
     * Path of the node, in the pathFormat.
     */
    path: string;
    /**
     * The node.
     */
    node: JsonViewerNode;
}

/**
 * Custom error template context.
 * @group Interface
 */
export interface JsonViewerErrorTemplateContext {
    /**
     * The parse error.
     */
    $implicit: JsonViewerParseError;
    /**
     * The parse error.
     */
    error: JsonViewerParseError;
}

/**
 * Defines valid templates in JsonViewer.
 * @group Templates
 */
export interface JsonViewerTemplates {
    /**
     * Custom template of the primitive values, used when there is no template for their type.
     * @param {Object} context - value data.
     */
    value(context: JsonViewerValueTemplateContext): TemplateRef<JsonViewerValueTemplateContext>;
    /**
     * Custom template of the strings.
     * @param {Object} context - value data.
     */
    string(context: JsonViewerValueTemplateContext): TemplateRef<JsonViewerValueTemplateContext>;
    /**
     * Custom template of the numbers.
     * @param {Object} context - value data.
     */
    number(context: JsonViewerValueTemplateContext): TemplateRef<JsonViewerValueTemplateContext>;
    /**
     * Custom template of the booleans.
     * @param {Object} context - value data.
     */
    boolean(context: JsonViewerValueTemplateContext): TemplateRef<JsonViewerValueTemplateContext>;
    /**
     * Custom template of null.
     * @param {Object} context - value data.
     */
    null(context: JsonViewerValueTemplateContext): TemplateRef<JsonViewerValueTemplateContext>;
    /**
     * Custom template of the keys.
     * @param {Object} context - key data.
     */
    key(context: JsonViewerKeyTemplateContext): TemplateRef<JsonViewerKeyTemplateContext>;
    /**
     * Custom template of the parse error.
     * @param {Object} context - error data.
     */
    error(context: JsonViewerErrorTemplateContext): TemplateRef<JsonViewerErrorTemplateContext>;
}
