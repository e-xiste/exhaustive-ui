import { isPlatformBrowser, NgStyle } from '@angular/common';
import { afterNextRender, booleanAttribute, ChangeDetectionStrategy, Component, computed, ElementRef, forwardRef, inject, input, NgModule, numberAttribute, output, signal, viewChild, ViewEncapsulation } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { AI_ASSIST_ADAPTER, formatAIAssistText, limitWords, replaceFieldText, runAIAssist, toAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { SharedModule } from '@exhaustive-ui/core/api';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { BaseInput } from '@exhaustive-ui/core/baseinput';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { injectLabels, injectTranslation } from '@exhaustive-ui/core/config';
import { Textarea } from '@exhaustive-ui/core/textarea';
import type { AIAssistAdapter, AIAssistCompleteFn, AIAssistStatus } from '@exhaustive-ui/core/types/aiassist';
import type { SmartTextareaAcceptEvent, SmartTextareaAcceptKey, SmartTextareaErrorEvent, SmartTextareaLabels, SmartTextareaPassThrough, SmartTextareaSuggestEvent } from '@exhaustive-ui/core/types/smarttextarea';
import { uuid } from '@exhaustive-ui/utils';
import type { Subscription } from 'rxjs';
import { SmartTextareaStyle } from './style/smarttextareastyle';

export const SMARTTEXTAREA_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SmartTextarea),
    multi: true
};

/** The entries of an object whose value is defined. */
const definedEntries = <T extends object>(value: T | null | undefined): Partial<T> => Object.fromEntries(Object.entries(value ?? {}).filter(([, entry]) => entry !== undefined)) as Partial<T>;

/**
 * Default texts of SmartTextarea.
 * @group Constants
 */
export const SMARTTEXTAREA_DEFAULT_LABELS: SmartTextareaLabels = {
    hint: 'Suggestions appear as you type. Press {0} to accept one, Escape to dismiss it.',
    suggestion: 'Suggestion: {0}. Press {1} to accept.',
    accepted: 'Suggestion accepted',
    tabKey: 'Tab',
    arrowRightKey: 'Right Arrow',
    enterKey: 'Enter'
};

/** Computed styles copied to the mirror, so that its text wraps exactly like the text of the textarea. */
const MIRRORED_PROPERTIES = [
    'direction',
    'boxSizing',
    'borderTopWidth',
    'borderRightWidth',
    'borderBottomWidth',
    'borderLeftWidth',
    'borderTopLeftRadius',
    'borderTopRightRadius',
    'borderBottomLeftRadius',
    'borderBottomRightRadius',
    'paddingTop',
    'paddingRight',
    'paddingBottom',
    'paddingLeft',
    'fontStyle',
    'fontVariant',
    'fontWeight',
    'fontStretch',
    'fontSize',
    'fontSizeAdjust',
    'lineHeight',
    'fontFamily',
    'fontFeatureSettings',
    'fontKerning',
    'textAlign',
    'textTransform',
    'textIndent',
    'letterSpacing',
    'wordSpacing',
    'tabSize',
    'whiteSpace',
    'wordBreak',
    'overflowWrap',
    'hyphens'
] as const;

/** Shortest text typed that a phrase can complete. */
const PHRASE_MIN_LENGTH = 3;

/**
 * Cleans an answer of the model so that it continues the text: one line, no repeated end of the text, no quotes, the first sentence only, at most maxWords words.
 * @group Functions
 */
export function cleanCompletion(answer: string, before: string, maxWords: number): string {
    let text = (answer ?? '').replace(/\r/g, '');
    const newline = text.search(/\n/);
    if (newline === 0) {
        text = text.replace(/^\n+/, '');
        const next = text.search(/\n/);
        text = next === -1 ? text : text.slice(0, next);
    } else if (newline > 0) {
        text = text.slice(0, newline);
    }
    text = text.replace(/^["'“”«»]+|["'“”«»]+$/g, '');
    // the model repeated the end of the text
    const tail = before.slice(-80);
    for (let size = Math.min(tail.length, text.length); size >= 4; size--) {
        if (tail.endsWith(text.slice(0, size))) {
            text = text.slice(size);
            break;
        }
    }
    if (!before || /\s$/.test(before)) {
        text = text.replace(/^\s+/, '');
    } else if (/[,.;:!?…)\]]$/.test(before) && /^[\p{L}\p{N}]/u.test(text)) {
        // a new word after a punctuation mark
        text = ' ' + text;
    }
    const sentence = text.match(/^(.*?[.!?…])(\s|$)/);
    if (sentence) {
        text = sentence[1];
    }
    return limitWords(text, maxWords).replace(/\s+$/, '');
}

/**
 * The rest of the first phrase that the end of the text starts, from the longest match: "Thanks for" completes "Thanks for your patience." with " your patience.". Empty when none matches.
 * @group Functions
 */
export function matchPhrase(before: string, phrases: readonly string[] | null | undefined): string {
    if (!phrases?.length || !before) {
        return '';
    }
    const tail = before.slice(-120);
    for (let index = 0; index < tail.length; index++) {
        if (index > 0 && !/\s/.test(tail[index - 1])) {
            continue;
        }
        const typed = tail.slice(index);
        if (typed.trim().length < PHRASE_MIN_LENGTH || /^\s/.test(typed)) {
            continue;
        }
        const lower = typed.toLowerCase();
        const phrase = phrases.find((candidate) => candidate.length > typed.length && candidate.toLowerCase().startsWith(lower));
        if (phrase) {
            return phrase.slice(typed.length);
        }
    }
    return '';
}

/**
 * SmartTextarea suggests the end of the sentence being typed as ghost text after the caret, from the text, a role, a context and phrases, through an adapter to the model of your choice. Tab accepts it, Escape dismisses it, and typing goes on. It works with template-driven forms, reactive forms and Signal Forms.
 * @group Components
 */
@Component({
    selector: 'p-smart-textarea, p-smarttextarea',
    standalone: true,
    imports: [NgStyle, Textarea, SharedModule, BindModule],
    template: `
        <textarea
            #field
            pTextarea
            [pTextareaPT]="ptm('pcTextarea')"
            [pTextareaUnstyled]="unstyled()"
            [class]="cn(cx('pcTextarea'), inputStyleClass())"
            [ngStyle]="inputStyle()"
            [autoResize]="autoResize()"
            [pSize]="size()"
            [variant]="$variant()"
            [fluid]="hasFluid"
            [invalid]="$invalid()"
            [value]="inputValue()"
            [disabled]="$disabled()"
            [attr.id]="inputId()"
            [attr.name]="name()"
            [attr.rows]="rows()"
            [attr.cols]="cols()"
            [attr.placeholder]="placeholder()"
            [attr.maxlength]="maxlength()"
            [attr.minlength]="minlength()"
            [attr.required]="required() ? '' : undefined"
            [attr.readonly]="readonly() ? '' : undefined"
            [attr.tabindex]="$disabled() ? -1 : tabindex()"
            [attr.aria-label]="ariaLabel()"
            [attr.aria-labelledby]="ariaLabelledBy()"
            [attr.aria-describedby]="describedBy()"
            [attr.aria-required]="required() || undefined"
            [attr.aria-invalid]="$invalid() || undefined"
            [attr.aria-busy]="status() === 'loading' || status() === 'streaming' ? 'true' : undefined"
            [attr.data-p-suggesting]="suggestion() ? '' : undefined"
            (input)="onInput($event)"
            (keydown)="onKeyDown($event)"
            (keyup)="onCaretMove($event)"
            (click)="onCaretMove($event)"
            (select)="onCaretMove($event)"
            (scroll)="syncScroll()"
            (compositionstart)="onCompositionStart()"
            (compositionend)="onCompositionEnd()"
            (focus)="onInputFocus($event)"
            (blur)="onInputBlur($event)"
        ></textarea>
        @if (suggestion()) {
            <div #mirror [class]="cx('mirror')" aria-hidden="true" data-p-smarttextarea-mirror [pBind]="ptm('mirror')">
                <span [class]="cx('typed')">{{ mirrorBefore() }}</span>
                <span [class]="cx('suggestion')" [pBind]="ptm('suggestion')">{{ suggestion() }}</span>
                @if (showKeyHint()) {
                    <kbd [class]="cx('key')" [pBind]="ptm('key')">{{ acceptKeyName() }}</kbd>
                }
                <span [class]="cx('typed')">{{ mirrorAfter() }}&#8203;</span>
            </div>
        }
        <span [id]="hintId" class="p-hidden-accessible" [pBind]="ptm('hint')">{{ hintText() }}</span>
        <span class="p-hidden-accessible" role="status" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>
    `,
    providers: [SMARTTEXTAREA_VALUE_ACCESSOR, SmartTextareaStyle, { provide: PARENT_INSTANCE, useExisting: SmartTextarea }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[style]': "sx('root')",
        '[attr.data-p]': 'dataP()',
        // the role input is a text for the model, not an ARIA role of the host
        '[attr.role]': 'null'
    },
    hostDirectives: [Bind]
})
export class SmartTextarea extends BaseInput<SmartTextareaPassThrough> {
    componentName = 'SmartTextarea';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(SmartTextareaStyle);

    private readonly globalAdapter = inject(AI_ASSIST_ADAPTER);

    private readonly translation = injectTranslation();

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
        afterNextRender(() => {
            const field = this.fieldViewChild()?.nativeElement;
            const view = this.document.defaultView as (Window & typeof globalThis) | null;
            if (field && view?.ResizeObserver) {
                this.resizeObserver = new view.ResizeObserver(() => this.suggestion() && this.syncMirror());
                this.resizeObserver.observe(field);
            }
        });
    }

    /******************** Inputs ********************/

    /**
     * Adapter that asks the model for a suggestion, or its complete function. Defaults to the one given to provideAIAssist.
     * @group Props
     */
    readonly adapter = input<AIAssistAdapter | AIAssistCompleteFn | null | undefined>();
    /**
     * Who writes and why, sent to the model, such as "A support agent answering a customer about an order".
     * @group Props
     */
    readonly role = input<string | undefined>();
    /**
     * Facts the text may use, sent to the model, such as an order number or opening hours.
     * @group Props
     */
    readonly context = input<string | undefined>();
    /**
     * Phrases the user often writes. When the end of the text starts one of them, its rest is suggested at once, without the model; the model is also asked to reuse them.
     * @group Props
     */
    readonly phrases = input<string[] | null | undefined>();
    /**
     * Delay in milliseconds between the last keystroke and the request.
     * @defaultValue 500
     * @group Props
     */
    readonly delay = input<number, unknown>(500, { transform: numberAttribute });
    /**
     * Minimum length of the text before a suggestion is asked for.
     * @defaultValue 3
     * @group Props
     */
    readonly minTextLength = input<number, unknown>(3, { transform: numberAttribute });
    /**
     * Maximum number of words of a suggestion.
     * @defaultValue 12
     * @group Props
     */
    readonly maxWords = input<number, unknown>(12, { transform: numberAttribute });
    /**
     * Number of characters before the caret sent to the model.
     * @defaultValue 1500
     * @group Props
     */
    readonly contextLength = input<number, unknown>(1500, { transform: numberAttribute });
    /**
     * Key that accepts the suggestion: Tab, the right arrow at the end of the text, or Enter. Without a suggestion, the key keeps its usual behavior.
     * @defaultValue 'Tab'
     * @group Props
     */
    readonly acceptKey = input<SmartTextareaAcceptKey>('Tab');
    /**
     * Whether suggestions are asked for. The field stays a plain textarea when false.
     * @defaultValue true
     * @group Props
     */
    readonly suggestions = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the suggestions are announced to screen readers, politely, once complete.
     * @defaultValue true
     * @group Props
     */
    readonly announce = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the accept key is shown after the suggestion.
     * @defaultValue true
     * @group Props
     */
    readonly showKeyHint = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Texts of the component, merged with the `smartTextarea` section of the translation and the defaults.
     * @group Props
     */
    readonly labels = input<Partial<SmartTextareaLabels> | null | undefined>();
    /**
     * Whether the textarea grows with its content.
     * @defaultValue false
     * @group Props
     */
    readonly autoResize = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Number of visible lines of the textarea.
     * @group Props
     */
    readonly rows = input<number | undefined, unknown>(undefined, { transform: numberAttribute });
    /**
     * Visible width of the textarea in characters.
     * @group Props
     */
    readonly cols = input<number | undefined, unknown>(undefined, { transform: numberAttribute });
    /**
     * Placeholder of the textarea.
     * @group Props
     */
    readonly placeholder = input<string | undefined>();
    /**
     * Whether the text can be selected but not changed. No suggestion is shown.
     * @defaultValue false
     * @group Props
     */
    readonly readonly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Identifier of the textarea, to link a label to it.
     * @group Props
     */
    readonly inputId = input<string | undefined>();
    /**
     * Inline style of the textarea.
     * @group Props
     */
    readonly inputStyle = input<{ [klass: string]: any } | null | undefined>();
    /**
     * Style class of the textarea.
     * @group Props
     */
    readonly inputStyleClass = input<string | undefined>();
    /**
     * Index of the textarea in the tab order.
     * @group Props
     */
    readonly tabindex = input<number | undefined, unknown>(undefined, { transform: numberAttribute });
    /**
     * Accessible name of the textarea, when there is no visible label.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the textarea.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Identifiers of the elements that describe the textarea, a hint for instance. The description of the keys is added after them.
     * @group Props
     */
    readonly ariaDescribedBy = input<string | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when a complete suggestion is shown.
     * @param {SmartTextareaSuggestEvent} event - Suggest event.
     * @group Emits
     */
    readonly onSuggest = output<SmartTextareaSuggestEvent>();
    /**
     * Callback to invoke when a suggestion is accepted.
     * @param {SmartTextareaAcceptEvent} event - Accept event.
     * @group Emits
     */
    readonly onAccept = output<SmartTextareaAcceptEvent>();
    /**
     * Callback to invoke when a suggestion is dismissed with Escape.
     * @group Emits
     */
    readonly onDismiss = output<void>();
    /**
     * Callback to invoke when the adapter fails. The field keeps working without suggestion.
     * @param {SmartTextareaErrorEvent} event - Error event.
     * @group Emits
     */
    readonly onError = output<SmartTextareaErrorEvent>();
    /**
     * Callback to invoke when the textarea receives focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    readonly onFocus = output<FocusEvent>();
    /**
     * Callback to invoke when the textarea loses focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    readonly onBlur = output<FocusEvent>();

    readonly fieldViewChild = viewChild<ElementRef<HTMLTextAreaElement>>('field');

    readonly mirrorViewChild = viewChild<ElementRef<HTMLDivElement>>('mirror');

    /******************** State ********************/

    /**
     * The suggestion shown after the caret, empty when there is none.
     */
    readonly suggestion = signal('');

    /**
     * State of the last request.
     */
    readonly status = signal<AIAssistStatus>('idle');

    /** Whether the textarea has the focus. */
    readonly focused = signal(false);

    readonly announcement = signal('');

    readonly mirrorBefore = signal('');

    readonly mirrorAfter = signal('');

    readonly hintId = uuid('pn_id_') + '_hint';

    readonly inputValue = computed(() => this.modelValue() ?? '');

    readonly activeAdapter = computed(() => toAIAssistAdapter(this.adapter()) ?? this.globalAdapter);

    /**
     * Texts of the component: the labels input, then the `smartTextarea` section of the translation, then the smartTextareaHint, aiSuggestion and aiSuggestionAccepted texts of its aria section, then the English defaults.
     */
    readonly mergedLabels = injectLabels<SmartTextareaLabels>('smartTextarea', SMARTTEXTAREA_DEFAULT_LABELS, () => {
        const translation = this.translation();
        const section = translation.smartTextarea ?? {};
        const aria = translation.aria;
        const legacy: Partial<SmartTextareaLabels> = {};
        if (aria?.smartTextareaHint && section['hint'] === undefined) legacy.hint = aria.smartTextareaHint;
        if (aria?.aiSuggestion && section['suggestion'] === undefined) legacy.suggestion = aria.aiSuggestion;
        if (aria?.aiSuggestionAccepted && section['accepted'] === undefined) legacy.accepted = aria.aiSuggestionAccepted;
        return { ...legacy, ...definedEntries(this.labels()) };
    });

    readonly acceptKeyName = computed(() => {
        const labels = this.mergedLabels();
        return this.acceptKey() === 'ArrowRight' ? labels.arrowRightKey : this.acceptKey() === 'Enter' ? labels.enterKey : labels.tabKey;
    });

    readonly hintText = computed(() => formatAIAssistText(this.mergedLabels().hint, this.acceptKeyName()));

    readonly describedBy = computed(() => [this.ariaDescribedBy(), this.suggestions() ? this.hintId : null].filter(Boolean).join(' ') || undefined);

    readonly dataP = computed(() =>
        this.cn({
            fluid: this.hasFluid,
            invalid: this.$invalid(),
            disabled: this.$disabled(),
            suggesting: !!this.suggestion(),
            [this.size() as string]: this.size()
        })
    );

    private timer?: ReturnType<typeof setTimeout>;

    private subscription: Subscription | null = null;

    private composing = false;

    /** Value and caret of the field when the suggestion was asked for. */
    private anchor: { value: string; caret: number } | null = null;

    /** Value dismissed with Escape: no suggestion until it changes. */
    private dismissedValue: string | null = null;

    private announceToggle = false;

    private resizeObserver: ResizeObserver | null = null;

    /******************** Public API ********************/

    /**
     * Accepts the suggestion: inserts it at the caret, as typed text that Ctrl+Z or ⌘Z undoes.
     * @param {Event} event - Browser event, optional.
     * @returns Whether a suggestion was accepted.
     * @group Method
     */
    accept(event?: Event): boolean {
        const field = this.fieldViewChild()?.nativeElement;
        const suggestion = this.suggestion();
        if (!field || !suggestion || !this.anchor) {
            return false;
        }
        const caret = this.anchor.caret;
        this.clear();
        replaceFieldText(field, caret, caret, suggestion);
        this.syncValue(field.value);
        this.say(this.mergedLabels().accepted);
        this.onAccept.emit({ suggestion, value: field.value, originalEvent: event });
        return true;
    }

    /**
     * Removes the suggestion and cancels the request in progress.
     * @group Method
     */
    dismiss() {
        const hadSuggestion = !!this.suggestion();
        this.dismissedValue = this.fieldViewChild()?.nativeElement.value ?? null;
        this.clear();
        if (hadSuggestion) {
            this.onDismiss.emit();
        }
    }

    /**
     * Asks for a suggestion now, without waiting for the delay. Nothing happens when the caret is not at the end of a line.
     * @group Method
     */
    suggest() {
        clearTimeout(this.timer);
        this.request();
    }

    /**
     * Moves the focus to the textarea.
     * @group Method
     */
    focus() {
        this.fieldViewChild()?.nativeElement.focus();
    }

    /******************** Events ********************/

    onInput(event: Event) {
        const field = event.target as HTMLTextAreaElement;
        const value = field.value;
        this.syncValue(value);
        if (this.composing || (event as InputEvent).isComposing) {
            return;
        }
        if (this.consumeTyped(field)) {
            return;
        }
        this.clear();
        this.dismissedValue = null;
        this.schedule();
    }

    onKeyDown(event: KeyboardEvent) {
        // keyCode 229: the key belongs to an IME composition
        if (event.isComposing || event.keyCode === 229 || !this.suggestion()) {
            return;
        }
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            this.dismiss();
            return;
        }
        if (event.key !== this.acceptKey() || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) {
            return;
        }
        const field = event.target as HTMLTextAreaElement;
        if (field.selectionStart !== this.anchor?.caret || field.selectionEnd !== this.anchor?.caret) {
            return;
        }
        event.preventDefault();
        this.accept(event);
    }

    onCaretMove(event: Event) {
        if (!this.suggestion() && this.status() !== 'loading' && this.status() !== 'streaming') {
            return;
        }
        const field = event.target as HTMLTextAreaElement;
        if (field.selectionStart !== this.anchor?.caret || field.selectionEnd !== this.anchor?.caret || field.value !== this.anchor?.value) {
            this.clear();
        }
    }

    onCompositionStart() {
        this.composing = true;
        this.clear();
    }

    onCompositionEnd() {
        this.composing = false;
        this.dismissedValue = null;
        this.schedule();
    }

    onInputFocus(event: FocusEvent) {
        this.focused.set(true);
        this.onFocus.emit(event);
    }

    onInputBlur(event: FocusEvent) {
        this.focused.set(false);
        this.clear();
        this.onModelTouched();
        this.onBlur.emit(event);
    }

    /******************** Forms ********************/

    writeControlValue(value: any, setModelValue: (value: any) => void): void {
        const next = value ?? '';
        // Signal Forms write back the value the user just typed: the suggestion asked for it stays
        if (next !== this.fieldViewChild()?.nativeElement.value) {
            this.clear();
        }
        setModelValue(next);
    }

    onDestroy() {
        this.clear();
        this.resizeObserver?.disconnect();
        this.resizeObserver = null;
    }

    /******************** Internals ********************/

    private syncValue(value: string) {
        this.writeModelValue(value);
        this.onModelChange(value);
    }

    /**
     * Typing the next characters of the suggestion keeps the rest of it.
     */
    private consumeTyped(field: HTMLTextAreaElement): boolean {
        const suggestion = this.suggestion();
        const anchor = this.anchor;
        if (!suggestion || !anchor || field.selectionStart !== field.selectionEnd) {
            return false;
        }
        const caret = field.selectionStart ?? 0;
        const typed = field.value.slice(anchor.caret, caret);
        const unchanged = field.value.slice(0, anchor.caret) === anchor.value.slice(0, anchor.caret) && field.value.slice(caret) === anchor.value.slice(anchor.caret);
        if (!typed || !unchanged || !suggestion.startsWith(typed)) {
            return false;
        }
        const rest = suggestion.slice(typed.length);
        if (!rest.trim()) {
            this.clear();
            return true;
        }
        this.anchor = { value: field.value, caret };
        this.suggestion.set(rest);
        this.updateMirror(field);
        return true;
    }

    private schedule() {
        clearTimeout(this.timer);
        if (!this.canSuggest()) {
            return;
        }
        const field = this.fieldViewChild()?.nativeElement;
        const phrase = field ? this.phraseAt(field) : '';
        if (phrase) {
            this.show(field!, phrase, true);
            return;
        }
        this.timer = setTimeout(() => this.request(), Math.max(0, this.delay()));
    }

    private canSuggest(): boolean {
        return this.suggestions() && !this.$disabled() && !this.readonly() && !this.composing && isPlatformBrowser(this.platformId);
    }

    /**
     * The caret, when a suggestion fits there: no selection, and nothing but a line break after it on its line.
     */
    private caretOf(field: HTMLTextAreaElement): number | null {
        const { selectionStart, selectionEnd, value } = field;
        if (selectionStart === null || selectionStart !== selectionEnd || this.document.activeElement !== field) {
            return null;
        }
        const after = value.slice(selectionStart);
        if (after && !/^[ \t]*(\n|$)/.test(after)) {
            return null;
        }
        return selectionStart;
    }

    private phraseAt(field: HTMLTextAreaElement): string {
        const caret = this.caretOf(field);
        return caret === null ? '' : matchPhrase(field.value.slice(0, caret), this.phrases());
    }

    private request() {
        const field = this.fieldViewChild()?.nativeElement;
        const adapter = this.activeAdapter();
        if (!field || !adapter || !this.canSuggest() || field.value === this.dismissedValue) {
            return;
        }
        const caret = this.caretOf(field);
        if (caret === null) {
            return;
        }
        const value = field.value;
        const before = value.slice(Math.max(0, caret - Math.max(1, this.contextLength())), caret);
        if (before.trim().length < this.minTextLength()) {
            return;
        }
        this.cancel();
        const maxWords = Math.max(1, this.maxWords());
        const phrases = this.phrases() ?? [];
        this.anchor = { value, caret };
        this.status.set('loading');
        this.subscription = runAIAssist(adapter, {
            task: 'completion',
            text: before,
            instructions: completionInstructions(this.role(), this.context(), phrases, maxWords),
            context: { role: this.role(), context: this.context(), phrases, after: value.slice(caret), maxWords }
        }).subscribe({
            next: (update) => {
                if (field.value !== value || field.selectionStart !== caret) {
                    this.clear();
                    return;
                }
                const text = cleanCompletion(update.text, before, maxWords);
                if (update.done) {
                    this.subscription = null;
                    this.status.set('done');
                    if (text.trim()) {
                        this.show(field, text, false);
                    } else {
                        this.clear();
                    }
                } else if (text.trim()) {
                    this.status.set('streaming');
                    this.suggestion.set(text);
                    this.updateMirror(field);
                }
            },
            error: (error) => {
                this.subscription = null;
                this.status.set('error');
                this.suggestion.set('');
                this.onError.emit({ error });
            }
        });
    }

    private show(field: HTMLTextAreaElement, suggestion: string, fromPhrase: boolean) {
        const caret = field.selectionStart ?? field.value.length;
        this.anchor = { value: field.value, caret };
        this.suggestion.set(suggestion);
        this.updateMirror(field);
        this.say(formatAIAssistText(this.mergedLabels().suggestion, suggestion.trim(), this.acceptKeyName()));
        this.onSuggest.emit({ suggestion, fromPhrase });
    }

    private cancel() {
        this.subscription?.unsubscribe();
        this.subscription = null;
    }

    private clear() {
        clearTimeout(this.timer);
        this.cancel();
        this.anchor = null;
        if (this.status() !== 'error') {
            this.status.set('idle');
        }
        if (this.suggestion()) {
            this.suggestion.set('');
        }
    }

    private updateMirror(field: HTMLTextAreaElement) {
        const caret = this.anchor?.caret ?? field.value.length;
        this.mirrorBefore.set(field.value.slice(0, caret));
        this.mirrorAfter.set(field.value.slice(caret));
        afterNextRender(() => this.syncMirror(), { injector: this.injector });
    }

    /**
     * Lays the mirror over the textarea with the same box, font and wrapping, the scrollbar included, and scrolls it like the textarea.
     */
    syncMirror() {
        const field = this.fieldViewChild()?.nativeElement;
        const mirror = this.mirrorViewChild()?.nativeElement;
        const view = this.document.defaultView;
        if (!field || !mirror || !view) {
            return;
        }
        const computed = view.getComputedStyle(field);
        const style = mirror.style as any;
        MIRRORED_PROPERTIES.forEach((property) => (style[property] = (computed as any)[property]));
        style.whiteSpace = 'pre-wrap';
        style.overflowWrap = computed.overflowWrap === 'normal' ? 'break-word' : computed.overflowWrap;
        style.boxSizing = 'border-box';
        style.top = `${field.offsetTop}px`;
        style.left = `${field.offsetLeft}px`;
        style.width = `${field.offsetWidth}px`;
        style.height = `${field.offsetHeight}px`;
        const borders = (parseFloat(computed.borderLeftWidth) || 0) + (parseFloat(computed.borderRightWidth) || 0);
        const scrollbar = Math.max(0, field.offsetWidth - field.clientWidth - borders);
        if (scrollbar) {
            const side = computed.direction === 'rtl' ? 'paddingLeft' : 'paddingRight';
            style[side] = `${(parseFloat(computed[side]) || 0) + scrollbar}px`;
        }
        this.syncScroll();
    }

    syncScroll() {
        const field = this.fieldViewChild()?.nativeElement;
        const mirror = this.mirrorViewChild()?.nativeElement;
        if (field && mirror) {
            mirror.scrollTop = field.scrollTop;
            mirror.scrollLeft = field.scrollLeft;
        }
    }

    private say(message: string) {
        if (!this.announce()) {
            return;
        }
        // a trailing space alternates so that the same message is announced again
        this.announceToggle = !this.announceToggle;
        this.announcement.set(message + (this.announceToggle ? '' : ' '));
    }
}

/**
 * Instructions of a completion request.
 */
function completionInstructions(role: string | undefined, context: string | undefined, phrases: string[], maxWords: number): string {
    const parts = ['You complete the text that a user is typing.', `Continue it from its very end with the most likely rest of the current sentence, at most ${maxWords} words, in the language, tone and style of the text.`];
    if (role) {
        parts.push(`The user is: ${role}.`);
    }
    if (context) {
        parts.push(`Facts you may use:\n${context}`);
    }
    if (phrases.length) {
        parts.push(`When one fits, reuse one of these phrases word for word:\n${phrases.map((phrase) => `- ${phrase}`).join('\n')}`);
    }
    parts.push('Answer with the continuation only: do not repeat the text, no quotes, no explanation. Start with a space when the continuation starts a new word. Answer with nothing when you have no likely continuation.');
    return parts.join('\n');
}

@NgModule({
    imports: [SmartTextarea, SharedModule],
    exports: [SmartTextarea, SharedModule]
})
export class SmartTextareaModule {}
