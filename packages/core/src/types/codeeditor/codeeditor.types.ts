import type { TemplateRef } from '@angular/core';
import type { Extension } from '@codemirror/state';
import type { EditorView } from '@codemirror/view';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link CodeEditor.pt}
 * @group Interface
 */
export interface CodeEditorPassThroughOptions<I = unknown> {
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
     * Used to pass attributes to the language select.
     */
    languageSelect?: PassThroughOption<HTMLSelectElement, I>;
    /**
     * Used to pass attributes to the separator that follows the language select.
     */
    separator?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the buttons of the toolbar, of the search bar, of the AI bar and of the status bar.
     */
    button?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the icons of the buttons.
     */
    buttonIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the search and replace bar.
     */
    searchBar?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the text fields of the search bar and of the AI bar.
     */
    input?: PassThroughOption<HTMLInputElement, I>;
    /**
     * Used to pass attributes to the number of matches.
     */
    matchCount?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the AI bar.
     */
    aiBar?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the code received so far while an AI proposal is being written.
     */
    aiPreview?: PassThroughOption<HTMLPreElement, I>;
    /**
     * Used to pass attributes to the area that holds the code. It always reads from left to right.
     */
    editor?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the plain text shown on the server and until the editor is loaded.
     */
    plainText?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the textarea that replaces the editor when CodeMirror cannot be loaded.
     */
    textarea?: PassThroughOption<HTMLTextAreaElement, I>;
    /**
     * Used to pass attributes to the message shown when CodeMirror cannot be loaded.
     */
    loadError?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the problems panel.
     */
    problems?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to a problem.
     */
    problem?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the icon of a problem.
     */
    problemIcon?: PassThroughOption<SVGElement, I>;
    /**
     * Used to pass attributes to the status bar.
     */
    statusBar?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the line and column of the caret.
     */
    position?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the last action of the status bar.
     */
    status?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the help about the Tab key.
     */
    help?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in CodeEditor.
 * @see {@link CodeEditorPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type CodeEditorPassThrough<I = unknown> = PassThrough<I, CodeEditorPassThroughOptions<I>>;

/**
 * Names of the built-in languages. Each one is loaded when it is used, from its own CodeMirror package.
 * @group Types
 */
export type CodeEditorBuiltInLanguage = 'json' | 'sql' | 'typescript' | 'javascript' | 'html' | 'css' | 'markdown' | 'text';

/**
 * A language of your own: any CodeMirror language, loaded when it is used.
 * @group Interface
 */
export interface CodeEditorLanguage {
    /**
     * Name of the language, the value of the `language` input.
     */
    name: string;
    /**
     * Name shown in the language select. Defaults to `name`.
     */
    label?: string;
    /**
     * Loads the CodeMirror extension of the language: `() => import('@codemirror/lang-python').then((m) => m.python())`.
     */
    load: () => Extension | Promise<Extension>;
}

/**
 * Controls of the toolbar.
 * @group Types
 */
export type CodeEditorToolbarItem = 'language' | 'format' | 'find' | 'wrap' | 'ai' | 'copy';

/**
 * What the Tab key does: `indent` indents the code, and Escape then Tab leaves the editor; `focus` always moves to the next control.
 * @group Types
 */
export type CodeEditorTabBehavior = 'indent' | 'focus';

/**
 * Severity of a problem.
 * @group Types
 */
export type CodeEditorSeverity = 'error' | 'warning' | 'info';

/**
 * A problem of the code. Its place is given by offsets (`from`, `to`) or by a line and a column, both starting at 1.
 * @group Interface
 */
export interface CodeEditorDiagnostic {
    /**
     * What is wrong.
     */
    message: string;
    /**
     * Severity of the problem.
     * @defaultValue 'error'
     */
    severity?: CodeEditorSeverity;
    /**
     * Offset of the first character.
     */
    from?: number;
    /**
     * Offset after the last character. Without it, the word at `from` is underlined.
     */
    to?: number;
    /**
     * Line of the problem, from 1, when `from` is not given.
     */
    line?: number;
    /**
     * Column of the problem, from 1. Without it, the whole line is underlined.
     */
    column?: number;
    /**
     * Line where the problem ends, from 1.
     */
    endLine?: number;
    /**
     * Column after the last character of the problem, from 1.
     */
    endColumn?: number;
    /**
     * Where the problem comes from, such as the name of a linter.
     */
    source?: string;
}

/**
 * A problem with its current place in the code.
 * @group Interface
 */
export interface CodeEditorProblem {
    /**
     * What is wrong.
     */
    message: string;
    /**
     * Severity of the problem.
     */
    severity: CodeEditorSeverity;
    /**
     * Offset of the first character.
     */
    from: number;
    /**
     * Offset after the last character.
     */
    to: number;
    /**
     * Line of the first character, from 1.
     */
    line: number;
    /**
     * Column of the first character, from 1.
     */
    column: number;
    /**
     * Where the problem comes from, such as the name of a linter.
     */
    source?: string;
}

/**
 * Context given to a validator.
 * @group Interface
 */
export interface CodeEditorValidatorContext {
    /**
     * Name of the language.
     */
    language: string;
    /**
     * Aborted when the code changes or the component is destroyed. Pass it to fetch.
     */
    signal: AbortSignal;
}

/**
 * Checks the code after a pause in typing and returns its problems. The answer of an outdated check is dropped.
 * @group Types
 */
export type CodeEditorValidator = (code: string, context: CodeEditorValidatorContext) => CodeEditorDiagnostic[] | null | undefined | Promise<CodeEditorDiagnostic[] | null | undefined>;

/**
 * Context given to a formatter.
 * @group Interface
 */
export interface CodeEditorFormatterContext {
    /**
     * Name of the language.
     */
    language: string;
    /**
     * Number of spaces of an indentation.
     */
    tabSize: number;
}

/**
 * Formats the code. Throw, or return null, when the code cannot be formatted: it is then left as it is.
 * @group Types
 */
export type CodeEditorFormatter = (code: string, context: CodeEditorFormatterContext) => string | null | undefined | Promise<string | null | undefined>;

/**
 * An entry of the completion list.
 * @group Interface
 */
export interface CodeEditorCompletion {
    /**
     * Text shown, matched with what is typed, and inserted unless `insert` is given.
     */
    label: string;
    /**
     * Short text shown at the end of the entry, such as a type.
     */
    detail?: string;
    /**
     * Longer description shown beside the selected entry.
     */
    info?: string;
    /**
     * Text to insert instead of the label.
     */
    insert?: string;
    /**
     * Kind of the entry, shown when there is no `detail`.
     */
    type?: 'keyword' | 'function' | 'variable' | 'constant' | 'property' | 'type' | 'table';
    /**
     * Moves the entry up, or down with a negative number, from -99 to 99.
     */
    boost?: number;
}

/**
 * Context given to a completion function.
 * @group Interface
 */
export interface CodeEditorCompletionContext {
    /**
     * Text before the caret.
     */
    before: string;
    /**
     * Word being typed before the caret, possibly empty.
     */
    word: string;
    /**
     * Offset of the caret.
     */
    position: number;
    /**
     * Name of the language.
     */
    language: string;
    /**
     * Whether the user asked for the list with Ctrl+Space, rather than by typing.
     */
    explicit: boolean;
    /**
     * Aborted when the list is no longer needed. Pass it to fetch.
     */
    signal: AbortSignal;
}

/**
 * Entries with the place of the text they replace.
 * @group Interface
 */
export interface CodeEditorCompletionResult {
    /**
     * Offset of the first character replaced. Defaults to the start of the word being typed.
     */
    from?: number;
    /**
     * The entries.
     */
    options: (string | CodeEditorCompletion)[];
}

/**
 * Answer of a completion function.
 * @group Types
 */
export type CodeEditorCompletionAnswer = (string | CodeEditorCompletion)[] | CodeEditorCompletionResult | null | undefined;

/**
 * Entries of the completion list, added to those of the language: a list, or a function that returns them for the text before the caret.
 * @group Types
 */
export type CodeEditorCompletions = (string | CodeEditorCompletion)[] | ((context: CodeEditorCompletionContext) => CodeEditorCompletionAnswer | Promise<CodeEditorCompletionAnswer>);

/**
 * A column of a SQL table.
 * @group Interface
 */
export interface CodeEditorSqlColumn {
    /**
     * Name of the column.
     */
    name: string;
    /**
     * Type of the column, shown in the list.
     */
    type?: string;
    /**
     * Description shown beside the selected entry.
     */
    description?: string;
}

/**
 * Tables of a database with their columns, for the completion of SQL: `{ orders: ['id', { name: 'total', type: 'numeric' }] }`.
 * @group Types
 */
export type CodeEditorSqlSchema = Record<string, (string | CodeEditorSqlColumn)[]>;

/**
 * Types of a JSON Schema.
 * @group Types
 */
export type CodeEditorJsonType = 'string' | 'number' | 'integer' | 'boolean' | 'object' | 'array' | 'null';

/**
 * The subset of JSON Schema that CodeEditor checks and completes. The other keywords (`$ref`, `oneOf`, `anyOf`, `allOf`, `not`, `const`, `format`, `patternProperties`, `exclusiveMinimum`, `minItems`...) are ignored.
 * @group Interface
 */
export interface CodeEditorJsonSchema {
    /**
     * Allowed type, or types.
     */
    type?: CodeEditorJsonType | readonly CodeEditorJsonType[];
    /**
     * Description shown in the completion list.
     */
    description?: string;
    /**
     * Allowed values.
     */
    enum?: readonly unknown[];
    /**
     * Schemas of the properties of an object.
     */
    properties?: Readonly<Record<string, CodeEditorJsonSchema>>;
    /**
     * Properties that an object must have.
     */
    required?: readonly string[];
    /**
     * Whether other properties are allowed, or their schema.
     * @defaultValue true
     */
    additionalProperties?: boolean | CodeEditorJsonSchema;
    /**
     * Schema of the items of an array.
     */
    items?: CodeEditorJsonSchema;
    /**
     * Smallest number allowed.
     */
    minimum?: number;
    /**
     * Largest number allowed.
     */
    maximum?: number;
    /**
     * Minimum number of characters of a text.
     */
    minLength?: number;
    /**
     * Maximum number of characters of a text.
     */
    maxLength?: number;
    /**
     * Regular expression that a text must match, anywhere in the text.
     */
    pattern?: string;
    /**
     * Keywords that are not checked.
     */
    [keyword: string]: unknown;
}

/**
 * Selected text and its place.
 * @group Interface
 */
export interface CodeEditorSelection {
    /**
     * Offset of the first character.
     */
    from: number;
    /**
     * Offset after the last character.
     */
    to: number;
    /**
     * The selected text, empty when there is only a caret.
     */
    text: string;
}

/**
 * Custom change event, when the user or a method of the component changes the code.
 * @see {@link CodeEditor.onChange}
 * @group Events
 */
export interface CodeEditorChangeEvent {
    /**
     * The code.
     */
    value: string;
}

/**
 * Custom ready event.
 * @see {@link CodeEditor.onReady}
 * @group Events
 */
export interface CodeEditorReadyEvent {
    /**
     * The CodeMirror view.
     */
    view: EditorView;
}

/**
 * Custom event of an applied or discarded AI proposal.
 * @see {@link CodeEditor.onAIApply}
 * @see {@link CodeEditor.onAIDiscard}
 * @group Events
 */
export interface CodeEditorAIEvent {
    /**
     * What the user asked for.
     */
    prompt: string;
    /**
     * The code sent to the model: the selection, or the whole code.
     */
    original: string;
    /**
     * The code proposed in its place.
     */
    proposal: string;
}

/**
 * Context of the templates of the toolbar.
 * @group Interface
 */
export interface CodeEditorToolbarTemplateContext {
    /**
     * The code.
     */
    $implicit: string;
    /**
     * Whether the code cannot be changed: the component is disabled, read-only, or shows an AI proposal.
     */
    locked: boolean;
}

/**
 * Defines valid templates in CodeEditor.
 * @group Templates
 */
export interface CodeEditorTemplates {
    /**
     * Custom content at the start of the toolbar.
     * @param {Object} context - toolbar data.
     */
    toolbarStart(context: CodeEditorToolbarTemplateContext): TemplateRef<CodeEditorToolbarTemplateContext>;
    /**
     * Custom content at the end of the toolbar.
     * @param {Object} context - toolbar data.
     */
    toolbarEnd(context: CodeEditorToolbarTemplateContext): TemplateRef<CodeEditorToolbarTemplateContext>;
}

/**
 * Texts of CodeEditor. Plurals use the ICU syntax.
 * @group Interface
 */
export interface CodeEditorLabels {
    /**
     * Accessible name of the code when neither ariaLabel nor ariaLabelledBy is set.
     */
    code: string;
    /**
     * Accessible name of the toolbar.
     */
    tools: string;
    /**
     * Accessible name of the language select.
     */
    language: string;
    /**
     * Name of the language without highlighting.
     */
    plainText: string;
    /**
     * Button that formats the code.
     */
    format: string;
    /**
     * Button that opens the search bar, and its text field.
     */
    find: string;
    /**
     * Button that wraps the long lines.
     */
    wrap: string;
    /**
     * Button that opens the AI bar.
     */
    askAI: string;
    /**
     * Button that copies the code.
     */
    copy: string;
    /**
     * Button that closes the search bar or the AI bar.
     */
    close: string;
    /**
     * Button that replaces the current match.
     */
    replace: string;
    /**
     * Button that replaces every match.
     */
    replaceAll: string;
    /**
     * Text field of the replacement.
     */
    replaceWith: string;
    /**
     * Button that moves to the previous match.
     */
    previousMatch: string;
    /**
     * Button that moves to the next match.
     */
    nextMatch: string;
    /**
     * Option of the search.
     */
    matchCase: string;
    /**
     * Option of the search.
     */
    wholeWord: string;
    /**
     * Option of the search.
     */
    regexp: string;
    /**
     * Shown when the regular expression is not valid.
     */
    invalidRegexp: string;
    /**
     * Number of matches of the search: `{count, plural, =0 {No matches} one {# match} other {# matches}}`.
     */
    matches: string;
    /**
     * Rank of the selected match: `{index} of {count}`.
     */
    matchIndex: string;
    /**
     * Announced after a replacement: `{count, plural, one {# match replaced} other {# matches replaced}}`.
     */
    replaced: string;
    /**
     * Place of the caret: `Line {line}, column {column}`.
     */
    position: string;
    /**
     * Line of a problem: `Line {line}`.
     */
    line: string;
    /**
     * Accessible name of the problems panel.
     */
    problems: string;
    /**
     * Number of problems: `{count, plural, =0 {No problems} one {# problem} other {# problems}}`.
     */
    problemCount: string;
    /**
     * Severity of a problem.
     */
    error: string;
    /**
     * Severity of a problem.
     */
    warning: string;
    /**
     * Severity of a problem.
     */
    info: string;
    /**
     * Help about the Tab key while it indents: `{tab} indents. Press {escape}, then {tab} to leave.`.
     */
    tabIndents: string;
    /**
     * Help about the Tab key while it moves the focus: `{tab} moves to the next control.`.
     */
    tabMoves: string;
    /**
     * Said once the code is formatted.
     */
    formatted: string;
    /**
     * Said when the code has syntax errors.
     */
    formatErrors: string;
    /**
     * Said when the formatter fails.
     */
    formatFailed: string;
    /**
     * Said once the code is copied.
     */
    copied: string;
    /**
     * Said when the browser refuses the copy.
     */
    copyFailed: string;
    /**
     * Accessible name of the completion list.
     */
    suggestions: string;
    /**
     * Kind of a completion.
     */
    keyword: string;
    /**
     * Kind of a completion.
     */
    function: string;
    /**
     * Kind of a completion.
     */
    variable: string;
    /**
     * Kind of a completion.
     */
    constant: string;
    /**
     * Kind of a completion.
     */
    property: string;
    /**
     * Kind of a completion.
     */
    type: string;
    /**
     * Kind of a completion.
     */
    table: string;
    /**
     * Button of the gutter that folds a block.
     */
    fold: string;
    /**
     * Button of the gutter that unfolds a block.
     */
    unfold: string;
    /**
     * Accessible name of a folded block.
     */
    foldedCode: string;
    /**
     * Announced when a block is folded: `Lines {from} to {to} folded`.
     */
    folded: string;
    /**
     * Announced when a block is unfolded: `Lines {from} to {to} unfolded`.
     */
    unfolded: string;
    /**
     * Announced when the selected text is deleted.
     */
    selectionDeleted: string;
    /**
     * Name of an invisible character.
     */
    controlCharacter: string;
    /**
     * Text field of the AI bar.
     */
    askLabel: string;
    /**
     * Button that sends the request to the model.
     */
    suggest: string;
    /**
     * Shown while the model answers.
     */
    generating: string;
    /**
     * Button that stops the model.
     */
    stop: string;
    /**
     * Said once the model is stopped.
     */
    stopped: string;
    /**
     * Button that sends the request again.
     */
    retry: string;
    /**
     * Shown when the request fails.
     */
    aiError: string;
    /**
     * Said when the model returns the same code.
     */
    noChange: string;
    /**
     * Title of the proposal.
     */
    proposal: string;
    /**
     * Announced when the proposal can be reviewed: `Suggested change ready. Lines added: {added}, lines removed: {removed}`.
     */
    proposalReady: string;
    /**
     * Button that writes the proposal in the code.
     */
    apply: string;
    /**
     * Button that drops the proposal.
     */
    discard: string;
    /**
     * Said once the proposal is applied.
     */
    applied: string;
    /**
     * Said once the proposal is dropped.
     */
    discarded: string;
    /**
     * Shown when CodeMirror cannot be loaded.
     */
    loadError: string;
    /**
     * JSON syntax error.
     */
    jsonComma: string;
    /**
     * JSON syntax error.
     */
    jsonExtraComma: string;
    /**
     * JSON syntax error.
     */
    jsonColon: string;
    /**
     * JSON syntax error.
     */
    jsonKey: string;
    /**
     * JSON syntax error.
     */
    jsonValue: string;
    /**
     * JSON syntax error.
     */
    jsonEnd: string;
    /**
     * JSON syntax error.
     */
    jsonUnexpected: string;
    /**
     * JSON syntax error: a bracket, a brace or a quotation mark without its pair: `"{0}" is not closed`.
     */
    jsonUnclosed: string;
    /**
     * JSON syntax error.
     */
    jsonString: string;
    /**
     * JSON warning: `The property "{0}" is defined twice`.
     */
    jsonDuplicate: string;
    /**
     * JSON Schema: `"{0}" must be text`.
     */
    schemaString: string;
    /**
     * JSON Schema: `"{0}" must be a number`.
     */
    schemaNumber: string;
    /**
     * JSON Schema: `"{0}" must be a whole number`.
     */
    schemaInteger: string;
    /**
     * JSON Schema: `"{0}" must be true or false`.
     */
    schemaBoolean: string;
    /**
     * JSON Schema: `"{0}" must be an object`.
     */
    schemaObject: string;
    /**
     * JSON Schema: `"{0}" must be a list`.
     */
    schemaArray: string;
    /**
     * JSON Schema: `"{0}" must be null`.
     */
    schemaNull: string;
    /**
     * JSON Schema: `"{0}" must have one of these types: {1}`.
     */
    schemaTypes: string;
    /**
     * JSON Schema: `"{0}" must be one of these values: {1}`.
     */
    schemaEnum: string;
    /**
     * JSON Schema: `The property "{0}" is missing`.
     */
    schemaRequired: string;
    /**
     * JSON Schema: `The property "{0}" is not allowed`.
     */
    schemaAdditional: string;
    /**
     * JSON Schema: `"{0}" must be at least {1}`.
     */
    schemaMinimum: string;
    /**
     * JSON Schema: `"{0}" must be at most {1}`.
     */
    schemaMaximum: string;
    /**
     * JSON Schema: `{count, plural, one {"{name}" must have at least # character} other {"{name}" must have at least # characters}}`.
     */
    schemaMinLength: string;
    /**
     * JSON Schema: `{count, plural, one {"{name}" must have at most # character} other {"{name}" must have at most # characters}}`.
     */
    schemaMaxLength: string;
    /**
     * JSON Schema: `"{0}" does not have the expected format`.
     */
    schemaPattern: string;
}
