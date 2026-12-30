import type { Diagnostic } from '@codemirror/lint';
import type { Completion, CompletionContext, CompletionResult, CompletionSource } from '@codemirror/autocomplete';
import type { SearchQuery } from '@codemirror/search';
import type { AnnotationType, ChangeDesc, ChangeSpec, Compartment, EditorState, Extension, Range, RangeSet, StateCommand, StateEffectType, StateField, Transaction } from '@codemirror/state';
import type { Command, Decoration, DecorationSet, EditorView, GutterMarker, KeyBinding, ViewUpdate } from '@codemirror/view';
import { diffArrays } from '@exhaustive-ui/core/diffviewer';
import type {
    CodeEditorCompletion,
    CodeEditorCompletionAnswer,
    CodeEditorCompletions,
    CodeEditorDiagnostic,
    CodeEditorJsonSchema,
    CodeEditorLabels,
    CodeEditorLanguage,
    CodeEditorProblem,
    CodeEditorSelection,
    CodeEditorSqlSchema,
    CodeEditorValidator
} from '@exhaustive-ui/core/types/codeeditor';
import { formatCodeEditorJson, jsonCompletion, jsonProblems } from './json';
import { loadLanguage } from './languages';
import type { CodeMirrorModules } from './modules';
import { editorHighlighter, editorTheme } from './theme';

/** Settings of the view, compared one by one: only what changes is applied. */
export interface EngineConfig {
    readonly: boolean;
    disabled: boolean;
    wrap: boolean;
    lineNumbers: boolean;
    foldable: boolean;
    highlightActiveLine: boolean;
    tabSize: number;
    placeholder: string;
    attributes: Record<string, string>;
    labels: CodeEditorLabels;
    extensions: Extension | null;
}

/** What is asked and told to the component. The getters are read when they are needed, so that they need no update of the view. */
export interface EngineHost {
    language(): string;
    locale(): string;
    labels(): CodeEditorLabels;
    completions(): CodeEditorCompletions | null;
    jsonSchema(): CodeEditorJsonSchema | null;
    validator(): CodeEditorValidator | null;
    /** The user or a method changed the code. */
    changed(value: string): void;
    /** The caret, the code or the selection moved. */
    moved(line: number, column: number): void;
    problems(problems: CodeEditorProblem[]): void;
    searchChanged(open: boolean): void;
    /** The review ended without the component asking for it: the code was changed from outside. */
    reviewLost(): void;
    /** Escape in the code: returns whether it ended a request or a review of the AI. */
    escape(): boolean;
    announce(text: string): void;
    openSearch(): void;
    format(): void;
    focusToolbar(): boolean;
    toggleTab(): void;
}

export interface EngineOptions {
    parent: HTMLElement;
    value: string;
    nonce: string | undefined;
    unstyled: boolean;
    config: EngineConfig;
    language: Extension;
}

export interface SearchOptions {
    search: string;
    replace: string;
    caseSensitive: boolean;
    wholeWord: boolean;
    regexp: boolean;
    /** Whether \n and \\ stand for a line break and a backslash, as when a selection of several lines is searched. */
    escaped: boolean;
}

export interface SearchState {
    count: number;
    /** Rank of the selected match, from 1, or 0. */
    index: number;
    valid: boolean;
}

interface ReviewState {
    decorations: DecorationSet;
    /** Background of the removed lines in the gutters. */
    gutter: RangeSet<GutterMarker>;
    /** Text of the line number of every line of the document, from 1. */
    numbers: string[];
    changes: ChangeSpec[];
    added: number;
    removed: number;
    /** Offset of the first change. */
    first: number;
}

type PlacedProblem = Omit<CodeEditorProblem, 'line' | 'column'>;

type ProblemSource = 'input' | 'language' | 'validator';

const WORD_BEFORE = /[\p{L}\p{N}_$-]+/u;

const WORD_ONLY = /^[\p{L}\p{N}_$-]*$/u;

const JSON_TOKEN = /^(?:"[^"\n]*|[\w.-]*)$/;

const SEVERITY_ORDER = { error: 0, warning: 1, info: 2 };

const KINDS: Record<string, keyof CodeEditorLabels> = {
    keyword: 'keyword',
    function: 'function',
    method: 'function',
    variable: 'variable',
    constant: 'constant',
    property: 'property',
    type: 'type',
    class: 'type',
    interface: 'type',
    enum: 'type',
    namespace: 'type',
    table: 'table'
};

/** The line endings of a value as the editor keeps them, like a textarea. */
export const normalizeCode = (value: unknown): string => (value === null || value === undefined ? '' : String(value).replace(/\r\n?/g, '\n'));

/** The CodeMirror editor of a CodeEditor. It is loaded on demand, and gets the CodeMirror packages rather than importing them. */
export class CodeEditorEngine {
    readonly view: EditorView;

    private readonly compartments: Record<keyof EngineConfig | 'language' | 'history', Compartment>;

    private config: EngineConfig;

    private readonly problemsBySource: Record<ProblemSource, PlacedProblem[]> = { input: [], language: [], validator: [] };

    private validationTimer: ReturnType<typeof setTimeout> | undefined;

    private validation: AbortController | null = null;

    private escaping = false;

    private destroyed = false;

    private readonly reviewEffect: StateEffectType<ReviewState | null>;

    private readonly reviewField: StateField<ReviewState | null>;

    private readonly highlighter;

    /** Changes written by the component itself: they are not sent back to the form. */
    private readonly silent: AnnotationType<boolean>;

    private readonly plusSign;

    private readonly addedClass;

    private readonly removedClass;

    /** Text of the last document asked for: reading a long document has a cost, and it is asked for several times per key. */
    private text: { doc: unknown; value: string } = { doc: null, value: '' };

    constructor(
        private readonly cm: CodeMirrorModules,
        private readonly host: EngineHost,
        options: EngineOptions
    ) {
        const { state, view, language, commands, autocomplete, lint, search, highlight } = cm;
        const { Prec } = state;
        const { EditorView } = view;
        this.config = options.config;
        this.plusSign = this.sign('+');
        this.addedClass = this.gutterClass('p-codeeditor-added');
        this.removedClass = this.gutterClass('p-codeeditor-removed');
        const compartment = () => new state.Compartment();
        this.compartments = {
            readonly: compartment(),
            disabled: compartment(),
            wrap: compartment(),
            lineNumbers: compartment(),
            foldable: compartment(),
            highlightActiveLine: compartment(),
            tabSize: compartment(),
            placeholder: compartment(),
            attributes: compartment(),
            labels: compartment(),
            extensions: compartment(),
            language: compartment(),
            history: compartment()
        };
        this.silent = state.Annotation.define<boolean>();
        this.reviewEffect = state.StateEffect.define<ReviewState | null>();
        const { reviewEffect } = this;
        this.reviewField = state.StateField.define<ReviewState | null>({
            create: () => null,
            update: (value, transaction) => {
                let next = transaction.docChanged ? null : value;
                for (const effect of transaction.effects) {
                    if (effect.is(reviewEffect)) {
                        next = effect.value;
                    }
                }
                return next;
            },
            provide: (field) => [EditorView.decorations.from(field, (value) => value?.decorations ?? view.Decoration.none), view.gutterLineClass.from(field, (value) => value?.gutter ?? state.RangeSet.empty)]
        });
        this.highlighter = options.unstyled ? highlight.classHighlighter : editorHighlighter(cm);

        const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

        this.view = new EditorView({
            parent: options.parent,
            root: options.parent.getRootNode() as Document | ShadowRoot,
            state: state.EditorState.create({
                doc: options.value,
                extensions: [
                    // the extensions of the application come first, so that their keys and settings win
                    this.compartments.extensions.of(options.config.extensions ?? []),
                    options.nonce ? EditorView.cspNonce.of(options.nonce) : [],
                    options.unstyled ? [] : editorTheme(cm),
                    this.compartments.labels.of(this.extensionOf('labels', options.config)),
                    this.compartments.readonly.of(this.extensionOf('readonly', options.config)),
                    this.compartments.disabled.of(this.extensionOf('disabled', options.config)),
                    this.compartments.history.of(commands.history()),
                    lint.lintGutter({ hoverTime: 300 }),
                    this.compartments.lineNumbers.of(this.extensionOf('lineNumbers', options.config)),
                    this.compartments.foldable.of(this.extensionOf('foldable', options.config)),
                    view.highlightSpecialChars(),
                    view.drawSelection({ cursorBlinkRate: reducedMotion ? 0 : 1200 }),
                    view.dropCursor(),
                    state.EditorState.allowMultipleSelections.of(true),
                    view.rectangularSelection(),
                    language.indentOnInput(),
                    language.bracketMatching(),
                    autocomplete.closeBrackets(),
                    language.syntaxHighlighting(this.highlighter as never),
                    autocomplete.autocompletion({
                        icons: false,
                        addToOptions: [{ render: (completion) => this.renderKind(completion), position: 80 }]
                    }),
                    this.completionData(),
                    lint.linter(null),
                    search.highlightSelectionMatches(),
                    // the search bar is ours: the panel of CodeMirror only keeps its state
                    search.search({ top: true, createPanel: () => ({ dom: document.createElement('div'), top: true }) }),
                    this.compartments.highlightActiveLine.of(this.extensionOf('highlightActiveLine', options.config)),
                    this.compartments.wrap.of(this.extensionOf('wrap', options.config)),
                    this.compartments.tabSize.of(this.extensionOf('tabSize', options.config)),
                    this.compartments.placeholder.of(this.extensionOf('placeholder', options.config)),
                    this.compartments.attributes.of(this.extensionOf('attributes', options.config)),
                    this.compartments.language.of(options.language),
                    this.reviewField,
                    view.lineNumberWidgetMarker.of((_view, widget) => ((widget as { sign?: boolean }).sign ? this.plusSign : null)),
                    view.gutterWidgetClass.of((_view, widget) => ((widget as { sign?: boolean }).sign ? this.addedClass : null)),
                    Prec.high(view.keymap.of(this.keymap())),
                    view.keymap.of([
                        ...autocomplete.closeBracketsKeymap,
                        ...commands.defaultKeymap,
                        // the search bar and the line dialog of CodeMirror are not used
                        ...search.searchKeymap.filter((binding) => binding.run !== search.openSearchPanel && binding.run !== search.gotoLine),
                        ...commands.historyKeymap,
                        ...language.foldKeymap
                    ]),
                    Prec.lowest(EditorView.domEventHandlers({ keydown: (event) => this.onUnhandledKey(event), blur: () => this.stopEscaping() })),
                    EditorView.updateListener.of((update) => this.onUpdate(update))
                ]
            })
        });
        this.tellPosition();
    }

    /******************** Value ********************/

    getValue(): string {
        const { doc } = this.view.state;
        if (this.text.doc !== doc) {
            this.text = { doc, value: doc.toString() };
        }
        return this.text.value;
    }

    /** Writes a value that comes from the form. The caret stays where it was in the text around the change, and the undo history starts again. */
    setValue(value: string): void {
        const current = this.getValue();
        if (value === current) {
            return;
        }
        const change = this.minimalChange(current, value);
        const { history } = this.compartments;
        this.view.dispatch({ changes: change, effects: history.reconfigure([]), annotations: this.silent.of(true) });
        this.view.dispatch({ effects: history.reconfigure(this.cm.commands.history()), annotations: this.silent.of(true) });
    }

    private minimalChange(current: string, value: string) {
        let start = 0;
        const max = Math.min(current.length, value.length);
        while (start < max && current.charCodeAt(start) === value.charCodeAt(start)) {
            start++;
        }
        let end = 0;
        while (end < max - start && current.charCodeAt(current.length - 1 - end) === value.charCodeAt(value.length - 1 - end)) {
            end++;
        }
        return { from: start, to: current.length - end, insert: value.slice(start, value.length - end) };
    }

    /******************** Settings ********************/

    configure(config: EngineConfig): void {
        const previous = this.config;
        this.config = config;
        const effects = (Object.keys(config) as (keyof EngineConfig)[])
            .filter((key) => (key === 'attributes' ? JSON.stringify(previous[key]) !== JSON.stringify(config[key]) : previous[key] !== config[key]))
            .map((key) => this.compartments[key].reconfigure(this.extensionOf(key, config)));
        if (effects.length) {
            this.view.dispatch({ effects });
        }
    }

    private extensionOf(key: keyof EngineConfig, config: EngineConfig): Extension {
        const { state, view, language } = this.cm;
        switch (key) {
            case 'readonly':
                return config.readonly ? state.EditorState.readOnly.of(true) : [];
            case 'disabled':
                return [view.EditorView.editable.of(!config.disabled), config.disabled ? state.EditorState.readOnly.of(true) : []];
            case 'wrap':
                return config.wrap ? view.EditorView.lineWrapping : [];
            case 'lineNumbers':
                return this.lineNumbers(config.lineNumbers, null);
            case 'foldable':
                return config.foldable ? language.foldGutter({ markerDOM: (open) => this.foldMarker(open) }) : [];
            case 'highlightActiveLine':
                return config.highlightActiveLine ? [view.highlightActiveLine(), view.highlightActiveLineGutter()] : [];
            case 'tabSize':
                return [state.EditorState.tabSize.of(config.tabSize), language.indentUnit.of(' '.repeat(config.tabSize))];
            case 'placeholder':
                return config.placeholder ? view.placeholder(config.placeholder) : [];
            case 'attributes':
                return view.EditorView.contentAttributes.of(config.attributes);
            case 'labels':
                return state.EditorState.phrases.of({
                    Completions: config.labels.suggestions,
                    'Fold line': config.labels.fold,
                    'Unfold line': config.labels.unfold,
                    'folded code': config.labels.foldedCode,
                    unfold: config.labels.unfold,
                    'Selection deleted': config.labels.selectionDeleted,
                    'Control character': config.labels.controlCharacter
                });
            case 'extensions':
                return config.extensions ?? [];
        }
    }

    /** The line numbers, or the signs and the new numbers of the lines while a proposal is under review. */
    private lineNumbers(shown: boolean, review: ReviewState | null): Extension {
        if (!shown && !review) {
            return [];
        }
        return this.cm.view.lineNumbers({
            formatNumber: (line) => {
                const text = review?.numbers[line];
                return text === undefined ? (shown ? String(line) : '') : shown || !/\d/.test(text) ? text : '';
            }
        });
    }

    private foldMarker(open: boolean): HTMLElement {
        const marker = document.createElement('span');
        marker.className = 'p-codeeditor-fold-marker';
        marker.title = open ? this.config.labels.fold : this.config.labels.unfold;
        if (!open) {
            marker.setAttribute('data-folded', '');
        }
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        for (const [name, value] of Object.entries({ viewBox: '0 0 24 24', width: '100%', height: '100%', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) {
            svg.setAttribute(name, value);
        }
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', open ? 'M6 9l6 6 6-6' : 'M9 6l6 6-6 6');
        svg.append(path);
        marker.append(svg);
        return marker;
    }

    /** Loads a language and uses it, unless another one was asked for in the meantime. */
    async setLanguage(name: string, languages: readonly CodeEditorLanguage[], sqlSchema: CodeEditorSqlSchema | null, isCurrent: () => boolean): Promise<void> {
        const extension = await loadLanguage(name, languages, sqlSchema);
        if (this.destroyed || !isCurrent()) {
            return;
        }
        const use = (language: Extension) => this.view.dispatch({ effects: this.compartments.language.reconfigure(language) });
        try {
            use(extension);
        } catch (error) {
            console.error(`CodeEditor could not use the language "${name}".`, error);
            use([]);
        }
    }

    /******************** Keyboard ********************/

    private keymap(): KeyBinding[] {
        const { autocomplete, commands } = this.cm;
        return [
            { key: 'Tab', run: (view) => autocomplete.acceptCompletion(view) || this.indent(view), shift: commands.indentLess },
            { key: 'Ctrl-m', mac: 'Shift-Alt-m', run: () => (this.host.toggleTab(), true) },
            { key: 'Mod-f', run: () => (this.host.openSearch(), true) },
            { key: 'Escape', run: () => this.host.escape() },
            { key: 'F8', run: () => this.moveToProblem(1), shift: () => this.moveToProblem(-1) },
            { key: 'Shift-Alt-f', run: () => (this.host.format(), true) },
            { key: 'Alt-F10', run: () => this.host.focusToolbar() }
        ];
    }

    /** Tab indents the selected lines, or adds spaces up to the next stop when the caret is inside a line. */
    private readonly indent: Command = (view) => {
        const { state } = view;
        if (state.readOnly) {
            return false;
        }
        const size = this.config.tabSize;
        const inside = state.selection.ranges.every((range) => range.empty && /\S/.test(state.doc.lineAt(range.head).text.slice(0, range.head - state.doc.lineAt(range.head).from)));
        if (!inside) {
            return (this.cm.commands.indentMore as StateCommand)(view);
        }
        view.dispatch(
            state.changeByRange((range) => {
                const line = state.doc.lineAt(range.head);
                const column = this.cm.state.countColumn(line.text, size, range.head - line.from);
                const insert = ' '.repeat(size - (column % size));
                return { changes: { from: range.head, insert }, range: this.cm.state.EditorSelection.cursor(range.head + insert.length) };
            }),
            { scrollIntoView: true, userEvent: 'input' }
        );
        return true;
    };

    /** Whether Tab moves the focus instead of indenting. */
    setTabMovesFocus(moves: boolean): void {
        this.escaping = false;
        this.view.setTabFocusMode(moves);
    }

    /** Escape, when nothing used it: the next Tab leaves the editor, however long the user waits. */
    private onUnhandledKey(event: KeyboardEvent): boolean {
        if (event.key !== 'Escape' || this.escaping || this.tabMoves) {
            return false;
        }
        this.escaping = true;
        this.view.setTabFocusMode(1e10);
        this.tabChanged?.(true);
        return true;
    }

    /** Called after CodeMirror handled a key of the editor. */
    afterKey(event: KeyboardEvent): void {
        if (event.key === 'Escape') {
            if (event.defaultPrevented) {
                // Escape closed the list or prepared the way out: an overlay around the editor must stay open
                event.stopPropagation();
            } else if (this.escaping) {
                this.view.setTabFocusMode(1e10);
            }
        } else if (!['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) {
            this.stopEscaping();
        }
    }

    private stopEscaping(): boolean {
        if (this.escaping) {
            this.escaping = false;
            this.view.setTabFocusMode(false);
            this.tabChanged?.(false);
        }
        return false;
    }

    /** Whether Tab always moves the focus, by setting or with Ctrl+M. */
    tabMoves = false;

    /** Told when Escape makes the next Tab leave the editor, and when it no longer does. */
    tabChanged: ((escaping: boolean) => void) | null = null;

    /******************** Updates ********************/

    private onUpdate(update: ViewUpdate): void {
        const { state } = update;
        const silent = update.transactions.some((transaction) => transaction.annotation(this.silent));
        if (update.docChanged) {
            this.mapProblems(update.changes);
            if (!silent) {
                this.host.changed(this.getValue());
            }
            this.scheduleValidation();
        }
        if (update.docChanged || update.selectionSet) {
            this.tellPosition();
        }
        const open = this.cm.search.searchPanelOpen(state);
        if (open !== this.cm.search.searchPanelOpen(update.startState)) {
            this.host.searchChanged(open);
        }
        if (update.startState.field(this.reviewField) && !state.field(this.reviewField)) {
            this.reviewChanged(null);
            if (!update.transactions.some((transaction) => transaction.effects.some((effect) => effect.is(this.reviewEffect)))) {
                this.host.reviewLost();
            }
        }
        update.transactions.forEach((transaction) => this.announce(transaction, state));
    }

    /** Says in the language of the user what CodeMirror announces in English or in pieces of sentences. */
    private announce(transaction: Transaction, state: EditorState): void {
        const { language, view } = this.cm;
        const labels = this.host.labels();
        const lines = (from: number, to: number) => ({ from: state.doc.lineAt(from).number, to: state.doc.lineAt(Math.min(to, state.doc.length)).number });
        let own = transaction.isUserEvent('select.search') || transaction.isUserEvent('input.replace');
        for (const effect of transaction.effects) {
            if (effect.is(language.foldEffect)) {
                own = true;
                this.host.announce(this.message(labels.folded, lines(effect.value.from, effect.value.to)));
            } else if (effect.is(language.unfoldEffect)) {
                own = true;
                this.host.announce(this.message(labels.unfolded, lines(effect.value.from, effect.value.to)));
            }
        }
        if (!own) {
            for (const effect of transaction.effects) {
                if (effect.is(view.EditorView.announce)) {
                    this.host.announce(effect.value);
                }
            }
        }
    }

    private message(text: string, params: Record<string, number>): string {
        return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
    }

    private tellPosition(): void {
        const { doc, selection } = this.view.state;
        const line = doc.lineAt(selection.main.head);
        this.host.moved(line.number, selection.main.head - line.from + 1);
    }

    /******************** Completion ********************/

    private completionData(): Extension {
        const sources = [this.appCompletions, this.schemaCompletions].map((autocomplete) => ({ autocomplete }));
        return this.cm.state.EditorState.languageData.of(() => sources);
    }

    private readonly appCompletions: CompletionSource = async (context: CompletionContext): Promise<CompletionResult | null> => {
        const completions = this.host.completions();
        if (!completions) {
            return null;
        }
        const word = context.matchBefore(WORD_BEFORE);
        const from = word?.from ?? context.pos;
        if (typeof completions !== 'function') {
            return word || context.explicit ? { from, options: completions.map((option) => this.toCompletion(option)), validFor: WORD_ONLY } : null;
        }
        const controller = new AbortController();
        context.addEventListener('abort', () => controller.abort(), { onDocChange: true });
        let answer: CodeEditorCompletionAnswer;
        try {
            answer = await completions({
                before: context.state.sliceDoc(0, context.pos),
                word: word?.text ?? '',
                position: context.pos,
                language: this.host.language(),
                explicit: context.explicit,
                signal: controller.signal
            });
        } catch (error) {
            if (!controller.signal.aborted) {
                console.error('The completions function of CodeEditor failed.', error);
            }
            return null;
        }
        if (!answer || controller.signal.aborted) {
            return null;
        }
        const { from: start, options } = Array.isArray(answer) ? { from: undefined, options: answer } : answer;
        return options.length ? { from: Math.min(Math.max(0, start ?? from), context.pos), options: options.map((option) => this.toCompletion(option)) } : null;
    };

    private readonly schemaCompletions: CompletionSource = (context: CompletionContext): CompletionResult | null => {
        const schema = this.host.jsonSchema();
        if (!schema || this.host.language() !== 'json') {
            return null;
        }
        const result = jsonCompletion(this.getValue(), context.pos, schema);
        if (!result || (result.from === context.pos && !context.explicit)) {
            return null;
        }
        // CodeMirror compares the entries with the text up to the end of the result: it stops at the caret, and what follows of the value,
        // such as a closing quote, is replaced with it
        const tail = Math.max(0, result.to - context.pos);
        const { insertCompletionText, pickedCompletion } = this.cm.autocomplete;
        const options = result.options.map((option): Completion => {
            const completion = this.toCompletion(option);
            const text = option.insert ?? option.label;
            return {
                ...completion,
                apply: (view, picked, from, to) => view.dispatch({ ...insertCompletionText(view.state, text, from, Math.min(to + tail, view.state.doc.length)), annotations: pickedCompletion.of(picked) })
            };
        });
        return { from: result.from, options, validFor: JSON_TOKEN };
    };

    private toCompletion(option: string | CodeEditorCompletion): Completion {
        if (typeof option === 'string') {
            return { label: option };
        }
        const { label, detail, info, insert, type, boost } = option;
        return { label, detail, info, apply: insert, type, boost };
    }

    /** The kind of an entry without a detail, such as "keyword", in the language of the user. */
    private renderKind(completion: Completion): Node | null {
        const kind = completion.detail ? undefined : KINDS[completion.type?.split(' ')[0] ?? ''];
        if (!kind) {
            return null;
        }
        const element = document.createElement('span');
        element.className = 'cm-completionDetail';
        element.textContent = this.host.labels()[kind];
        return element;
    }

    /******************** Problems ********************/

    /** Milliseconds without typing before a check. */
    validationDelay = 300;

    setProblems(diagnostics: readonly CodeEditorDiagnostic[]): void {
        this.problemsBySource.input = diagnostics.map((diagnostic) => this.place(diagnostic));
        this.publishProblems();
    }

    scheduleValidation(delay = this.validationDelay): void {
        this.validation?.abort();
        this.validation = null;
        clearTimeout(this.validationTimer);
        this.validationTimer = setTimeout(() => this.validate(), delay);
    }

    private async validate(): Promise<void> {
        const code = this.getValue();
        const language = this.host.language();
        this.problemsBySource.language = language === 'json' ? jsonProblems(code, this.host.jsonSchema(), this.host.labels(), this.host.locale()) : [];
        const validator = this.host.validator();
        if (!validator) {
            this.problemsBySource.validator = [];
            this.publishProblems();
            return;
        }
        const controller = new AbortController();
        this.validation = controller;
        let answer: CodeEditorDiagnostic[] | null | undefined;
        try {
            const pending = validator(code, { language, signal: controller.signal });
            if (pending instanceof Promise) {
                this.publishProblems();
            }
            answer = await pending;
        } catch (error) {
            if (!controller.signal.aborted) {
                console.error('The validator of CodeEditor failed.', error);
            }
        }
        if (controller.signal.aborted || this.destroyed) {
            return;
        }
        this.problemsBySource.validator = (answer ?? []).map((diagnostic) => this.place(diagnostic));
        this.publishProblems();
    }

    /** The place of a diagnostic as offsets inside the document. */
    private place(diagnostic: CodeEditorDiagnostic): PlacedProblem {
        const { doc } = this.view.state;
        const clamp = (offset: number) => Math.min(Math.max(0, Math.trunc(offset) || 0), doc.length);
        const at = (line: number, column: number) => {
            const target = doc.line(Math.min(Math.max(1, Math.trunc(line) || 1), doc.lines));
            return Math.min(target.from + Math.max(0, column - 1), target.to);
        };
        let from: number;
        let to: number;
        if (diagnostic.from !== undefined) {
            from = clamp(diagnostic.from);
            to = diagnostic.to === undefined ? this.wordEnd(from) : clamp(diagnostic.to);
        } else {
            const line = diagnostic.line ?? 1;
            from = at(line, diagnostic.column ?? 1);
            if (diagnostic.column === undefined) {
                from += doc.lineAt(from).text.search(/\S|$/);
            }
            to = diagnostic.endColumn !== undefined || diagnostic.endLine !== undefined ? at(diagnostic.endLine ?? line, diagnostic.endColumn ?? Infinity) : diagnostic.column === undefined ? doc.lineAt(from).to : this.wordEnd(from);
        }
        return { from, to: Math.max(from, to), severity: diagnostic.severity ?? 'error', message: diagnostic.message, source: diagnostic.source };
    }

    private wordEnd(from: number): number {
        const line = this.view.state.doc.lineAt(from);
        const word = /^(?:[\p{L}\p{N}_$]+|\S)/u.exec(line.text.slice(from - line.from));
        return from + (word?.[0].length ?? 0);
    }

    private mapProblems(changes: ChangeDesc): void {
        for (const source of Object.keys(this.problemsBySource) as ProblemSource[]) {
            this.problemsBySource[source] = this.problemsBySource[source].map((problem) => {
                const from = changes.mapPos(problem.from, 1);
                return { ...problem, from, to: Math.max(from, changes.mapPos(problem.to, -1)) };
            });
        }
        if (this.current.length) {
            this.tellProblems();
        }
    }

    private get current(): PlacedProblem[] {
        const { input, language, validator } = this.problemsBySource;
        return [...language, ...validator, ...input].sort((a, b) => a.from - b.from || SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
    }

    private tellProblems(): void {
        const { doc } = this.view.state;
        this.host.problems(
            this.current.map((problem) => {
                const line = doc.lineAt(problem.from);
                return { ...problem, line: line.number, column: problem.from - line.from + 1 };
            })
        );
    }

    private publishProblems(): void {
        if (this.destroyed) {
            return;
        }
        if (!this.current.length && !this.cm.lint.diagnosticCount(this.view.state)) {
            this.tellProblems();
            return;
        }
        const diagnostics: Diagnostic[] = this.current.map(({ from, to, severity, message, source }) => ({ from, to, severity, message, source }));
        this.view.dispatch(this.cm.lint.setDiagnostics(this.view.state, diagnostics));
        this.tellProblems();
    }

    private moveToProblem(direction: 1 | -1): boolean {
        const problems = this.current;
        if (!problems.length) {
            return false;
        }
        const { head } = this.view.state.selection.main;
        const next = direction > 0 ? (problems.find((problem) => problem.from > head) ?? problems[0]) : (problems.filter((problem) => problem.from < head).at(-1) ?? problems[problems.length - 1]);
        this.moveTo(next.from);
        const labels = this.host.labels();
        const line = this.message(labels.line, { line: this.view.state.doc.lineAt(next.from).number });
        this.host.announce(`${labels[next.severity]}: ${next.message} (${line})`);
        return true;
    }

    /******************** Caret and edits ********************/

    focus(): void {
        this.view.focus();
    }

    moveTo(offset: number): void {
        const position = Math.min(Math.max(0, offset), this.view.state.doc.length);
        const { EditorView } = this.cm.view;
        this.view.dispatch({ selection: { anchor: position }, effects: EditorView.scrollIntoView(position, { y: 'nearest', yMargin: 40 }), userEvent: 'select' });
        this.view.focus();
    }

    goTo(line: number, column = 1): void {
        const { doc } = this.view.state;
        const target = doc.line(Math.min(Math.max(1, Math.trunc(line) || 1), doc.lines));
        this.moveTo(Math.min(target.from + Math.max(0, (Math.trunc(column) || 1) - 1), target.to));
    }

    selection(): CodeEditorSelection {
        const { from, to } = this.view.state.selection.main;
        return { from, to, text: this.view.state.sliceDoc(from, to) };
    }

    insertText(text: string): void {
        if (!this.view.state.readOnly) {
            this.view.dispatch(this.view.state.replaceSelection(normalizeCode(text)), { scrollIntoView: true, userEvent: 'input' });
        }
    }

    undo(): boolean {
        return this.cm.commands.undo(this.view);
    }

    redo(): boolean {
        return this.cm.commands.redo(this.view);
    }

    formatJson(): string | null {
        return formatCodeEditorJson(this.getValue(), this.config.tabSize);
    }

    /** Replaces the code as one step of the undo history, line by line so that the caret stays on its line. */
    replaceCode(code: string): void {
        const { changes } = this.lineChanges(normalizeCode(code));
        if (changes.length) {
            this.view.dispatch({ changes, annotations: this.cm.commands.isolateHistory.of('full'), userEvent: 'input.format' });
        }
    }

    /******************** Search ********************/

    /** Opens the search, with the selected text when it is short. Returns what is searched. */
    openSearch(previous: SearchOptions): SearchOptions {
        const { text } = this.selection();
        let options = previous;
        if (text && text.length <= 100) {
            // the field has a single line
            const escaped = !previous.regexp && text.includes('\n');
            const escape = previous.regexp ? /[\\^$.*+?()[\]{}|]/g : escaped ? /\\/g : null;
            options = { ...previous, escaped, search: (escape ? text.replace(escape, '\\$&') : text).replace(/\n/g, '\\n') };
        }
        this.cm.search.openSearchPanel(this.view);
        this.setSearch(options);
        return options;
    }

    searchIsOpen(): boolean {
        return this.cm.search.searchPanelOpen(this.view.state);
    }

    closeSearch(): void {
        this.cm.search.closeSearchPanel(this.view);
    }

    setSearch(options: SearchOptions): void {
        // literal: what is typed is searched as it is, without reading \n or \t as line breaks
        const { search, caseSensitive, wholeWord, regexp } = options;
        const escaped = options.escaped && !regexp;
        const replace = escaped ? options.replace.replace(/\\/g, '\\\\') : options.replace;
        const query = new this.cm.search.SearchQuery({ search, replace, caseSensitive, wholeWord, regexp, literal: !regexp && !escaped });
        this.view.dispatch({ effects: this.cm.search.setSearchQuery.of(query) });
    }

    /** Counts the matches, and finds the rank of the selected one. */
    searchState(): SearchState {
        const { state } = this.view;
        const query: SearchQuery = this.cm.search.getSearchQuery(state);
        if (!query.valid) {
            return { count: 0, index: 0, valid: !query.search };
        }
        const { from, to } = state.selection.main;
        let count = 0;
        let index = 0;
        const cursor = query.getCursor(state);
        for (let item = cursor.next(); !item.done; item = cursor.next()) {
            count++;
            if (item.value.from === from && item.value.to === to) {
                index = count;
            }
        }
        return { count, index, valid: true };
    }

    find(direction: 1 | -1): void {
        (direction > 0 ? this.cm.search.findNext : this.cm.search.findPrevious)(this.view);
    }

    replaceMatch(): boolean {
        const before = this.view.state.doc;
        this.cm.search.replaceNext(this.view);
        return this.view.state.doc !== before;
    }

    replaceMatches(): number {
        const { count } = this.searchState();
        return count && this.cm.search.replaceAll(this.view) ? count : 0;
    }

    /******************** AI review ********************/

    private sign(text: string) {
        const { GutterMarker } = this.cm.view;
        return new (class extends GutterMarker {
            override toDOM() {
                return document.createTextNode(text);
            }
        })();
    }

    private gutterClass(name: string) {
        const { GutterMarker } = this.cm.view;
        return new (class extends GutterMarker {
            override elementClass = name;
        })();
    }

    /** Shows a proposal for the whole code as removed and added lines. Returns their numbers, or null when nothing changes. */
    review(code: string): { added: number; removed: number } | null {
        const proposal = this.lineChanges(normalizeCode(code), true);
        if (!proposal.changes.length) {
            return null;
        }
        const { EditorView } = this.cm.view;
        this.view.dispatch({ effects: [this.reviewEffect.of(proposal), EditorView.scrollIntoView(proposal.first, { y: 'center' })] });
        this.reviewChanged(proposal);
        return { added: proposal.added, removed: proposal.removed };
    }

    private reviewChanged(review: ReviewState | null): void {
        // the line numbers are drawn again only when their settings change
        const apply = () => {
            if (!this.destroyed) {
                this.view.dispatch({ effects: this.compartments.lineNumbers.reconfigure(this.lineNumbers(this.config.lineNumbers, review)) });
            }
        };
        review ? apply() : queueMicrotask(apply);
    }

    /** Writes the proposal in the code, as one step of the undo history. */
    applyReview(): boolean {
        const review = this.view.state.field(this.reviewField);
        if (!review) {
            return false;
        }
        const changes = this.view.state.changes(review.changes);
        let end = review.first;
        changes.iterChanges((_fromA, _toA, _fromB, toB) => (end = toB));
        this.view.dispatch({
            changes,
            selection: { anchor: end },
            effects: this.reviewEffect.of(null),
            annotations: this.cm.commands.isolateHistory.of('full'),
            userEvent: 'input.ai',
            scrollIntoView: true
        });
        return true;
    }

    discardReview(): void {
        if (this.view.state.field(this.reviewField)) {
            this.view.dispatch({ effects: this.reviewEffect.of(null) });
        }
    }

    /** The changes that turn the document into a code, as whole lines, with what is needed to show them. */
    private lineChanges(code: string, show = false): ReviewState {
        const { view: cmView, state: cmState } = this.cm;
        const { doc } = this.view.state;
        const before = this.getValue().split('\n');
        const after = code.split('\n');
        const runs = diffArrays(before, after);
        const rendered = show ? this.highlightLines(code) : [];
        const decorations: Range<Decoration>[] = [];
        const removedLines: Range<GutterMarker>[] = [];
        const numbers: string[] = [''];
        const changes: ChangeSpec[] = [];
        let oldLine = 1;
        let newLine = 1;
        let added = 0;
        let removed = 0;
        let first = -1;

        for (let index = 0; index < runs.length; index++) {
            if (runs[index].type === 'equal') {
                for (let i = 0; i < runs[index].count; i++) {
                    numbers[oldLine++] = String(newLine++);
                }
                continue;
            }
            // the removed and the added lines that follow each other are one change
            let gone = 0;
            let come = 0;
            for (; index < runs.length && runs[index].type !== 'equal'; index++) {
                runs[index].type === 'removed' ? (gone += runs[index].count) : (come += runs[index].count);
            }
            index--;
            const lines = after.slice(newLine - 1, newLine - 1 + come);
            // the empty line that remains when everything is deleted is not an addition
            const shown = code ? lines : [];
            const start = oldLine <= doc.lines ? doc.line(oldLine).from : doc.length;
            if (first < 0) {
                first = start;
            }
            if (gone && come) {
                changes.push({ from: start, to: doc.line(oldLine + gone - 1).to, insert: lines.join('\n') });
            } else if (gone) {
                const end = doc.line(oldLine + gone - 1).to;
                changes.push(end < doc.length ? { from: start, to: end + 1 } : { from: Math.max(0, start - 1), to: end });
            } else {
                changes.push(oldLine <= doc.lines ? { from: start, insert: lines.join('\n') + '\n' } : { from: doc.length, insert: '\n' + lines.join('\n') });
            }
            if (show) {
                for (let i = 0; i < gone; i++) {
                    const line = doc.line(oldLine + i);
                    numbers[oldLine + i] = '−';
                    decorations.push(cmView.Decoration.line({ class: 'p-codeeditor-removed' }).range(line.from));
                    removedLines.push(this.removedClass.range(line.from));
                    if (line.length) {
                        decorations.push(cmView.Decoration.mark({ tagName: 'del' }).range(line.from, line.to));
                    }
                }
                // after the removed lines, or after the line above; before the first line when there is none
                const above = oldLine + gone - 1;
                shown.forEach((_line, i) => {
                    const widget = this.addedLine(rendered[newLine - 1 + i]);
                    decorations.push(cmView.Decoration.widget({ widget, block: true, side: above ? i + 1 : i - shown.length }).range(above ? doc.line(above).to : 0));
                });
            }
            oldLine += gone;
            newLine += come;
            added += shown.length;
            removed += gone;
        }
        return { decorations: cmView.Decoration.set(decorations, true), gutter: cmState.RangeSet.of(removedLines), numbers, changes, added, removed, first: Math.max(0, first) };
    }

    private addedLine(content: HTMLElement) {
        const { WidgetType } = this.cm.view;
        const height = this.view.defaultLineHeight;
        return new (class extends WidgetType {
            readonly sign = true;
            override eq(other: InstanceType<typeof WidgetType>) {
                return (other as unknown as { content?: HTMLElement }).content === content;
            }
            readonly content = content;
            override toDOM() {
                return content.cloneNode(true) as HTMLElement;
            }
            override get estimatedHeight() {
                return height;
            }
        })();
    }

    /** One element per line of a code, coloured like the editor. */
    private highlightLines(code: string): HTMLElement[] {
        const lines: HTMLElement[] = [];
        const next = () => {
            const line = document.createElement('ins');
            line.className = 'p-codeeditor-added';
            lines.push(line);
        };
        next();
        const put = (text: string, classes: string) => {
            if (classes) {
                const span = document.createElement('span');
                span.className = classes;
                span.textContent = text;
                lines[lines.length - 1].append(span);
            } else {
                lines[lines.length - 1].append(text);
            }
        };
        const language = this.view.state.facet(this.cm.language.language);
        if (language) {
            this.cm.highlight.highlightCode(code, language.parser.parse(code), this.highlighter, put, next);
        } else {
            code.split('\n').forEach((line, index) => {
                if (index) {
                    next();
                }
                put(line, '');
            });
        }
        lines.filter((line) => !line.textContent).forEach((line) => line.append(document.createElement('br')));
        return lines;
    }

    destroy(): void {
        this.destroyed = true;
        clearTimeout(this.validationTimer);
        this.validation?.abort();
        this.view.destroy();
    }
}
