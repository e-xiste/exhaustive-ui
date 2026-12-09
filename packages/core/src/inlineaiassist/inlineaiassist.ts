import { isPlatformBrowser } from '@angular/common';
import {
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    Directive,
    effect,
    ElementRef,
    inject,
    input,
    NgModule,
    numberAttribute,
    OnDestroy,
    output,
    signal,
    untracked,
    viewChild,
    ViewContainerRef,
    ViewEncapsulation
} from '@angular/core';
import { AI_ASSIST_ADAPTER, fieldCaretRect, formatAIAssistText, replaceFieldText, runAIAssist, toAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { injectKeyNames, injectLabels, injectTextMatcher, injectTranslation, keyName } from '@exhaustive-ui/core/config';
import { Button, ButtonDirective, ButtonLabel } from '@exhaustive-ui/core/button';
import type { AIAssistAdapter, AIAssistCompleteFn, AIAssistStatus } from '@exhaustive-ui/core/types/aiassist';
import type {
    InlineAIAssistAcceptEvent,
    InlineAIAssistAction,
    InlineAIAssistDefaultAction,
    InlineAIAssistErrorEvent,
    InlineAIAssistLabels,
    InlineAIAssistOpenEvent,
    InlineAIAssistPassThrough,
    InlineAIAssistTarget
} from '@exhaustive-ui/core/types/inlineaiassist';
import { uuid } from '@exhaustive-ui/utils';
import type { Subscription } from 'rxjs';
import { InlineAIAssistStyle } from './style/inlineaiassiststyle';

/**
 * Default texts of InlineAIAssist.
 * @group Constants
 */
export const INLINEAIASSIST_DEFAULT_LABELS: InlineAIAssistLabels = {
    trigger: 'Ask AI',
    assistant: 'AI assistant',
    promptLabel: 'Ask AI to edit or write',
    promptPlaceholder: 'Ask AI to edit or write…',
    actions: 'Actions',
    custom: 'Ask: {0}',
    generating: 'Writing…',
    preview: 'Suggestion',
    accept: 'Replace',
    insert: 'Insert',
    retry: 'Try again',
    discard: 'Discard',
    stop: 'Stop',
    error: 'The text could not be generated.',
    noAdapter: 'No AI adapter is configured.',
    ready: 'Suggestion ready',
    replaced: 'Text replaced. Press {0} to undo.',
    discarded: 'Suggestion discarded',
    stopped: 'Generation stopped',
    improve: 'Improve writing',
    fix: 'Fix spelling and grammar',
    shorten: 'Make shorter',
    expand: 'Make longer',
    simplify: 'Simplify',
    professional: 'Make it professional',
    friendly: 'Make it friendly'
};

/** The entries of an object whose value is defined. */
const definedEntries = <T extends object>(value: T | null | undefined): Partial<T> => Object.fromEntries(Object.entries(value ?? {}).filter(([, entry]) => entry !== undefined)) as Partial<T>;

const DEFAULT_INSTRUCTIONS: Record<InlineAIAssistDefaultAction, string> = {
    improve: 'Rewrite the text to make it clearer and better written, keeping its meaning.',
    fix: 'Fix the spelling, grammar and punctuation mistakes of the text. Change nothing else.',
    shorten: 'Make the text shorter, keeping its key points.',
    expand: 'Make the text longer, with more details and explanations, keeping its meaning.',
    simplify: 'Rewrite the text with simpler words and shorter sentences.',
    professional: 'Rewrite the text in a professional, polite tone.',
    friendly: 'Rewrite the text in a warm, friendly tone.'
};

const DEFAULT_KEYWORDS: Record<InlineAIAssistDefaultAction, string[]> = {
    improve: ['rewrite', 'better'],
    fix: ['grammar', 'spelling', 'correct', 'typo'],
    shorten: ['shorter', 'concise', 'summarize'],
    expand: ['longer', 'elaborate'],
    simplify: ['simple', 'plain'],
    professional: ['tone', 'formal'],
    friendly: ['tone', 'casual', 'warm']
};

/**
 * Built-in actions, in their default order.
 * @group Constants
 */
export const INLINEAIASSIST_DEFAULT_ACTIONS: InlineAIAssistDefaultAction[] = ['improve', 'fix', 'shorten', 'expand', 'simplify', 'professional', 'friendly'];

const ICONS = {
    sparkle: 'M12 3l1.9 5.8L20 10.5l-6.1 1.7L12 18l-1.9-5.8L4 10.5l6.1-1.7zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
    error: 'M12 8v4M12 16h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z'
};

/** Characters of text around the selection sent as context. */
const CONTEXT_LENGTH = 400;

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

/** The text the assistant works on, captured when it opens. */
type Snapshot = { kind: 'field'; element: FieldElement; start: number; end: number; text: string; value: string; wholeField: boolean } | { kind: 'editable'; element: HTMLElement; range: Range; text: string; wholeField: boolean };

interface PanelOption {
    key: string;
    label: string;
    action: InlineAIAssistAction | null;
}

const isField = (element: Element | null | undefined): element is FieldElement => !!element && (element.tagName === 'TEXTAREA' || (element.tagName === 'INPUT' && /^(text|search|email|url|tel|)$/i.test((element as HTMLInputElement).type)));

const EDITABLE_SELECTOR = 'textarea, input:not([type]), input[type="text"], input[type="search"], input[type="email"], input[type="url"], input[type="tel"], [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]';

/**
 * Marks an input, a textarea, a contenteditable element or an Editor as the text of an InlineAIAssist: `<textarea pInlineAIAssist>` adds an assistant with the default actions, `<textarea [pInlineAIAssist]="assist">` uses `<p-inline-ai-assist #assist>`.
 * @group Components
 */
@Directive({
    selector: '[pInlineAIAssist]',
    exportAs: 'pInlineAIAssist',
    standalone: true
})
export class InlineAIAssistField implements OnDestroy {
    /**
     * The element.
     */
    readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    /**
     * The InlineAIAssist that works on the element. Left empty, one is created after the element, without its button: the shortcut and the selection button open it.
     */
    readonly assist = input<InlineAIAssist | '' | null | undefined>(undefined, { alias: 'pInlineAIAssist' });

    private readonly viewContainerRef = inject(ViewContainerRef);

    private created: InlineAIAssist | null = null;

    private linked: InlineAIAssist | null = null;

    constructor() {
        effect(() => {
            const assist = this.assist();
            untracked(() => this.link(assist || null));
        });
    }

    /**
     * The InlineAIAssist in use, given or created.
     */
    get instance(): InlineAIAssist | null {
        return this.linked;
    }

    private link(assist: InlineAIAssist | null) {
        if (this.linked && this.linked !== assist) {
            this.linked.detach(this);
        }
        if (!assist) {
            if (!this.created) {
                const ref = this.viewContainerRef.createComponent(InlineAIAssist);
                ref.setInput('button', false);
                this.created = ref.instance;
            }
            assist = this.created;
        }
        this.linked = assist;
        assist.attach(this);
    }

    ngOnDestroy() {
        this.linked?.detach(this);
        this.linked = null;
    }
}

/**
 * InlineAIAssist rewrites the selected text of an input, a textarea, a contenteditable element or an Editor with the model of your choice: improve, fix the grammar, shorten, expand, change the tone, your own actions or a free prompt. The answer streams into a preview, to replace the selection, try again or discard.
 * @group Components
 */
@Component({
    selector: 'p-inline-ai-assist, p-inlineaiassist',
    standalone: true,
    imports: [Button, ButtonDirective, ButtonLabel, SharedModule, BindModule],
    template: `
        @if (button()) {
            <p-button
                [styleClass]="cx('triggerButton')"
                [label]="iconOnly() ? undefined : labelOf('trigger')"
                [ariaLabel]="iconOnly() ? labelOf('trigger') : undefined"
                [ariaExpanded]="visible()"
                [ariaControls]="visible() ? panelId : undefined"
                [attr.title]="shortcutText() ? labelOf('trigger') + ' (' + shortcutText() + ')' : null"
                severity="secondary"
                [variant]="variant()"
                [size]="size()"
                [disabled]="disabled() || !element()"
                [pt]="ptm('pcTriggerButton')"
                [unstyled]="unstyled()"
                (onClick)="toggle()"
            >
                <ng-template #icon let-iconClass="class">
                    <svg [class]="cn(iconClass, cx('icon'))" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                        <path [attr.d]="icons.sparkle" />
                    </svg>
                </ng-template>
            </p-button>
        }
        @if (selectionButtonPosition(); as position) {
            <button
                type="button"
                tabindex="-1"
                aria-hidden="true"
                [class]="cx('selectionButton')"
                [style.top.px]="position.top"
                [style.left.px]="position.left"
                [attr.title]="labelOf('trigger')"
                (mousedown)="$event.preventDefault()"
                (click)="open()"
                [pBind]="ptm('selectionButton')"
            >
                <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <path [attr.d]="icons.sparkle" />
                </svg>
                <span>{{ labelOf('trigger') }}</span>
            </button>
        }
        @if (visible()) {
            <div #panel [id]="panelId" role="dialog" [attr.aria-label]="labelOf('assistant')" [class]="cx('panel')" style="visibility: hidden" (keydown)="onPanelKeyDown($event)" (focusout)="onPanelFocusOut($event)" [pBind]="ptm('panel')">
                @if (phase() === 'menu') {
                    <div [class]="cx('promptBox')" [pBind]="ptm('promptBox')">
                        <svg [class]="cx('promptIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                            <path [attr.d]="icons.sparkle" />
                        </svg>
                        <input
                            #prompt
                            type="text"
                            role="combobox"
                            autocomplete="off"
                            aria-autocomplete="list"
                            [attr.aria-expanded]="options().length > 0"
                            [attr.aria-controls]="listId"
                            [attr.aria-activedescendant]="activeOptionId()"
                            [attr.aria-label]="labelOf('promptLabel')"
                            [attr.placeholder]="labelOf('promptPlaceholder')"
                            [class]="cx('prompt')"
                            [value]="query()"
                            (input)="onQuery($event)"
                            (keydown)="onPromptKeyDown($event)"
                            [pBind]="ptm('prompt')"
                        />
                    </div>
                    <ul [id]="listId" role="listbox" [attr.aria-label]="labelOf('actions')" [class]="cx('list')" [pBind]="ptm('list')">
                        @for (option of options(); track option.key; let index = $index) {
                            <li
                                [id]="optionId(index)"
                                role="option"
                                [attr.aria-selected]="focusedIndex() === index"
                                [class]="cx('option', { focused: focusedIndex() === index, custom: !option.action })"
                                (mousedown)="$event.preventDefault()"
                                (mousemove)="focusedIndex.set(index)"
                                (click)="choose(option)"
                                [pBind]="ptm('option')"
                            >
                                {{ option.label }}
                            </li>
                        }
                    </ul>
                } @else {
                    <div [class]="cx('result')" [attr.aria-busy]="busy() || null" [pBind]="ptm('result')">
                        <div [id]="titleId" [class]="cx('resultTitle')" [pBind]="ptm('resultTitle')">
                            <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                <path [attr.d]="icons.sparkle" />
                            </svg>
                            <span>{{ busy() ? labelOf('generating') : currentLabel() }}</span>
                        </div>
                        @if (status() === 'error') {
                            <div [class]="cx('error')" [pBind]="ptm('error')">
                                <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                    <path [attr.d]="icons.error" />
                                </svg>
                                <span>{{ errorText() }}</span>
                            </div>
                        } @else {
                            <div [id]="previewId" [class]="cx('preview')" tabindex="0" role="region" [attr.aria-labelledby]="titleId" [pBind]="ptm('preview')">{{ result() }}</div>
                        }
                        <div [class]="cx('footer')" [pBind]="ptm('footer')">
                            @if (busy()) {
                                <button #stopButton pButton type="button" severity="secondary" size="small" [outlined]="true" [pButtonPT]="ptm('pcActionButton')" [pButtonUnstyled]="unstyled()" data-p-action="stop" (click)="stop()">
                                    <span pButtonLabel>{{ labelOf('stop') }}</span>
                                </button>
                            } @else {
                                @if (status() === 'done' && result()) {
                                    <button #acceptButton pButton type="button" size="small" [attr.aria-describedby]="previewId" [pButtonPT]="ptm('pcActionButton')" [pButtonUnstyled]="unstyled()" data-p-action="accept" (click)="accept()">
                                        <span pButtonLabel>{{ snapshotEmpty() ? labelOf('insert') : labelOf('accept') }}</span>
                                    </button>
                                }
                                <button #retryButton pButton type="button" severity="secondary" size="small" [outlined]="true" [pButtonPT]="ptm('pcActionButton')" [pButtonUnstyled]="unstyled()" data-p-action="retry" (click)="retry()">
                                    <span pButtonLabel>{{ labelOf('retry') }}</span>
                                </button>
                                <button pButton type="button" severity="secondary" size="small" [text]="true" [pButtonPT]="ptm('pcActionButton')" [pButtonUnstyled]="unstyled()" data-p-action="discard" (click)="discard()">
                                    <span pButtonLabel>{{ labelOf('discard') }}</span>
                                </button>
                            }
                        </div>
                    </div>
                }
            </div>
        }
        <span class="p-hidden-accessible" role="status" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>
    `,
    providers: [InlineAIAssistStyle, { provide: PARENT_INSTANCE, useExisting: InlineAIAssist }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class InlineAIAssist extends BaseComponent<InlineAIAssistPassThrough> {
    componentName = 'InlineAIAssist';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(InlineAIAssistStyle);

    private readonly globalAdapter = inject(AI_ASSIST_ADAPTER);

    private readonly translation = injectTranslation();

    readonly icons = ICONS;

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
        effect(() => {
            const element = this.element();
            untracked(() => this.listen(element));
        });
        effect(() => {
            if (this.disabled() && untracked(() => this.visible())) {
                untracked(() => this.close(false));
            }
        });
    }

    /******************** Inputs ********************/

    /**
     * The element the assistant works on: an input, a textarea, a contenteditable element or an element that holds one, such as an Editor; a template reference, an ElementRef, a CSS selector or an element with the pInlineAIAssist directive.
     * @group Props
     */
    readonly for = input<InlineAIAssistTarget>();
    /**
     * Adapter that asks the model, or its complete function. Defaults to the one given to provideAIAssist.
     * @group Props
     */
    readonly adapter = input<AIAssistAdapter | AIAssistCompleteFn | null | undefined>();
    /**
     * Actions of the list: identifiers of built-in actions (improve, fix, shorten, expand, simplify, professional, friendly) and your own actions with their instructions.
     * @group Props
     */
    readonly actions = input<(InlineAIAssistDefaultAction | InlineAIAssistAction)[] | null | undefined>();
    /**
     * Whether what is typed in the prompt input can be sent as free instructions.
     * @defaultValue true
     * @group Props
     */
    readonly freePrompt = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Keyboard shortcut that opens the assistant from the field, such as `Mod+J` (Ctrl+J, or ⌘J on Apple devices), `Alt+Shift+A`. null disables it.
     * @defaultValue 'Mod+J'
     * @group Props
     */
    readonly shortcut = input<string | null>('Mod+J');
    /**
     * Whether the button that opens the assistant is shown.
     * @defaultValue true
     * @group Props
     */
    readonly button = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether a small button appears next to a selection made with the mouse, to open the assistant. Keyboard users open it with the shortcut.
     * @defaultValue true
     * @group Props
     */
    readonly selectionButton = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the button only shows its icon. Its text is then its accessible name.
     * @defaultValue false
     * @group Props
     */
    readonly iconOnly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Variant of the button.
     * @defaultValue 'outlined'
     * @group Props
     */
    readonly variant = input<'outlined' | 'text' | undefined>('outlined');
    /**
     * Size of the button.
     * @group Props
     */
    readonly size = input<'small' | 'large' | undefined>();
    /**
     * Whether the assistant cannot be opened.
     * @defaultValue false
     * @group Props
     */
    readonly disabled = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Number of characters before and after the selection sent to the model as context.
     * @defaultValue 400
     * @group Props
     */
    readonly contextLength = input<number, unknown>(CONTEXT_LENGTH, { transform: numberAttribute });
    /**
     * Whether the progress, the result and the replacement are announced to screen readers through a polite live region.
     * @defaultValue true
     * @group Props
     */
    readonly announce = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Texts of the component, merged with the `inlineAiAssist` section of the translation and the defaults.
     * @group Props
     */
    readonly labels = input<Partial<InlineAIAssistLabels> | null | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the assistant opens.
     * @param {InlineAIAssistOpenEvent} event - Open event.
     * @group Emits
     */
    readonly onOpen = output<InlineAIAssistOpenEvent>();
    /**
     * Callback to invoke when the assistant closes.
     * @group Emits
     */
    readonly onClose = output<void>();
    /**
     * Callback to invoke when a result replaces the text.
     * @param {InlineAIAssistAcceptEvent} event - Accept event.
     * @group Emits
     */
    readonly onAccept = output<InlineAIAssistAcceptEvent>();
    /**
     * Callback to invoke when the adapter fails.
     * @param {InlineAIAssistErrorEvent} event - Error event.
     * @group Emits
     */
    readonly onError = output<InlineAIAssistErrorEvent>();

    readonly panelViewChild = viewChild<ElementRef<HTMLDivElement>>('panel');

    readonly promptViewChild = viewChild<ElementRef<HTMLInputElement>>('prompt');

    readonly acceptButtonViewChild = viewChild<ElementRef<HTMLButtonElement>>('acceptButton');

    readonly retryButtonViewChild = viewChild<ElementRef<HTMLButtonElement>>('retryButton');

    readonly stopButtonViewChild = viewChild<ElementRef<HTMLButtonElement>>('stopButton');

    /******************** State ********************/

    /**
     * Whether the panel is open.
     */
    readonly visible = signal(false);

    /**
     * Step of the panel: the list of actions, or the result.
     */
    readonly phase = signal<'menu' | 'result'>('menu');

    /**
     * State of the request.
     */
    readonly status = signal<AIAssistStatus>('idle');

    /**
     * Text of the result, while it streams and once complete.
     */
    readonly result = signal('');

    readonly query = signal('');

    /** Matcher of the actions with the query, for the locale of the application. */
    private readonly textMatcher = injectTextMatcher();

    readonly focusedIndex = signal(0);

    readonly errorText = signal('');

    readonly announcement = signal('');

    readonly selectionButtonPosition = signal<{ top: number; left: number } | null>(null);

    readonly currentLabel = signal('');

    readonly snapshotEmpty = signal(false);

    private readonly directive = signal<InlineAIAssistField | null>(null);

    readonly panelId = uuid('pn_id_') + '_panel';

    readonly listId = this.panelId + '_list';

    readonly titleId = this.panelId + '_title';

    readonly previewId = this.panelId + '_preview';

    readonly element = computed<HTMLElement | null>(() => this.resolveTarget(this.for()) ?? this.directive()?.element ?? null);

    readonly activeAdapter = computed(() => toAIAssistAdapter(this.adapter()) ?? this.globalAdapter);

    readonly busy = computed(() => this.status() === 'loading' || this.status() === 'streaming');

    /**
     * Texts of the component: the labels input, then the `inlineAiAssist` section of the translation, then the aiAssist, aiAssistant and aiPrompt texts of its aria section, then the English defaults.
     */
    readonly mergedLabels = injectLabels<InlineAIAssistLabels>('inlineAiAssist', INLINEAIASSIST_DEFAULT_LABELS, () => {
        const translation = this.translation();
        const section = translation.inlineAiAssist ?? {};
        const aria = translation.aria;
        const legacy: Partial<InlineAIAssistLabels> = {};
        if (aria?.aiAssist && section['trigger'] === undefined) legacy.trigger = aria.aiAssist;
        if (aria?.aiAssistant && section['assistant'] === undefined) legacy.assistant = aria.aiAssistant;
        if (aria?.aiPrompt && section['promptLabel'] === undefined) legacy.promptLabel = aria.aiPrompt;
        return { ...legacy, ...definedEntries(this.labels()) };
    });

    readonly actionList = computed<InlineAIAssistAction[]>(() => {
        const labels = this.mergedLabels();
        return (this.actions() ?? INLINEAIASSIST_DEFAULT_ACTIONS)
            .map((action) => (typeof action === 'string' ? (DEFAULT_INSTRUCTIONS[action] ? { id: action, label: labels[action], instructions: DEFAULT_INSTRUCTIONS[action], keywords: DEFAULT_KEYWORDS[action] } : null) : action))
            .filter((action): action is InlineAIAssistAction => !!action);
    });

    readonly options = computed<PanelOption[]>(() => {
        const query = this.query().trim();
        const matcher = this.textMatcher();
        const actions = this.snapshotEmpty() ? [] : this.actionList().filter((action) => !query || matcher.contains(action.label, query) || action.keywords?.some((keyword) => matcher.contains(keyword, query)));
        const options: PanelOption[] = actions.map((action) => ({ key: 'action:' + action.id, label: action.label, action }));
        if (query && this.freePrompt()) {
            options.push({ key: 'prompt', label: formatAIAssistText(this.mergedLabels().custom, query), action: null });
        }
        return options;
    });

    readonly activeOptionId = computed(() => (this.options().length ? this.optionId(Math.min(this.focusedIndex(), this.options().length - 1)) : undefined));

    /**
     * Names of the keyboard keys of the shortcut, from the `keyNames` group of the translation. The symbols of Apple devices are not translated.
     */
    readonly keyNames = injectKeyNames();

    readonly isApple = computed(() => {
        const navigator = this.document?.defaultView?.navigator as any;
        return isPlatformBrowser(this.platformId) && /Mac|iPhone|iPad|iPod/i.test(navigator?.userAgentData?.platform || navigator?.platform || navigator?.userAgent || '');
    });

    /**
     * The shortcut as written for the user, such as Ctrl+J or ⌘J.
     */
    readonly shortcutText = computed(() => {
        const keys = this.parsedShortcut();
        if (!keys) {
            return '';
        }
        const apple = this.isApple();
        const names = this.keyNames();
        const parts: string[] = [];
        if (keys.ctrl) parts.push(apple ? '⌃' : names.ctrl);
        if (keys.alt) parts.push(apple ? '⌥' : names.alt);
        if (keys.shift) parts.push(apple ? '⇧' : names.shift);
        if (keys.meta) parts.push(apple ? '⌘' : names.meta);
        parts.push(keyName(keys.key, names) ?? (keys.key.length === 1 ? keys.key.toUpperCase() : keys.key));
        return parts.join(apple ? '' : '+');
    });

    readonly parsedShortcut = computed(() => {
        const shortcut = this.shortcut();
        if (!shortcut) {
            return null;
        }
        const parts = shortcut.split('+').map((part) => part.trim());
        const key = parts.pop();
        if (!key) {
            return null;
        }
        const has = (name: string) => parts.some((part) => part.toLowerCase() === name);
        const mod = has('mod');
        const apple = this.isApple();
        return { key, ctrl: has('ctrl') || has('control') || (mod && !apple), meta: has('meta') || has('cmd') || (mod && apple), alt: has('alt') || has('option'), shift: has('shift') };
    });

    readonly dataP = computed(() => this.cn({ open: this.visible(), [this.status()]: this.status() !== 'idle' }));

    private snapshot: Snapshot | null = null;

    private current: { action: InlineAIAssistAction | null; prompt: string } | null = null;

    private subscription: Subscription | null = null;

    private cleanup: VoidFunction | null = null;

    private windowCleanup: VoidFunction | null = null;

    private announceToggle = false;

    labelOf(key: keyof InlineAIAssistLabels): string {
        return this.mergedLabels()[key];
    }

    optionId(index: number): string {
        return `${this.listId}_${index}`;
    }

    /******************** Directive ********************/

    /**
     * Links a pInlineAIAssist element, used when the for input is empty.
     */
    attach(directive: InlineAIAssistField) {
        this.directive.set(directive);
    }

    detach(directive: InlineAIAssistField) {
        if (this.directive() === directive) {
            this.directive.set(null);
        }
    }

    /******************** Public API ********************/

    /**
     * Opens the assistant on the selection of the element, or on its whole text when nothing is selected, and moves the focus to the prompt input.
     * @returns Whether it opened.
     * @group Method
     */
    open(): boolean {
        if (this.disabled() || !isPlatformBrowser(this.platformId)) {
            return false;
        }
        const snapshot = this.capture();
        if (!snapshot) {
            return false;
        }
        this.cancel();
        this.snapshot = snapshot;
        this.snapshotEmpty.set(!snapshot.text.trim());
        this.selectionButtonPosition.set(null);
        this.query.set('');
        this.focusedIndex.set(0);
        this.phase.set('menu');
        this.status.set('idle');
        this.result.set('');
        this.visible.set(true);
        this.listenWindow();
        afterNextRender(
            () => {
                this.position();
                this.promptViewChild()?.nativeElement.focus({ preventScroll: true });
            },
            { injector: this.injector }
        );
        this.onOpen.emit({ text: snapshot.text, wholeField: snapshot.wholeField });
        return true;
    }

    /**
     * Opens the assistant, or closes it when it is open.
     * @group Method
     */
    toggle() {
        if (this.visible()) {
            this.close(true);
        } else {
            this.open();
        }
    }

    /**
     * Runs an action, or free instructions, on the text, without the list: `run('shorten')`, `run(null, 'Translate into French')`.
     * @param {string | InlineAIAssistAction | null} action - Identifier of an action of the list, an action, or null for a free prompt.
     * @param {string} prompt - Free instructions, when action is null.
     * @group Method
     */
    run(action: string | InlineAIAssistAction | null, prompt = '') {
        if (!this.visible() && !this.open()) {
            return;
        }
        const resolved = typeof action === 'string' ? (this.actionList().find((item) => item.id === action) ?? null) : action;
        if (!resolved && !prompt.trim()) {
            return;
        }
        this.current = { action: resolved, prompt: prompt.trim() };
        this.generate();
    }

    /**
     * Replaces the text with the result, as an edit that Ctrl+Z or ⌘Z undoes where the field allows it, then closes the assistant and gives the focus back to the field.
     * @group Method
     */
    accept() {
        const snapshot = this.snapshot;
        const text = this.result();
        if (!snapshot || this.status() !== 'done' || !text) {
            return;
        }
        const action = this.current?.action?.id ?? 'prompt';
        this.snapshot = null;
        this.visible.set(false);
        this.unlistenWindow();
        this.write(snapshot, text);
        this.say(formatAIAssistText(this.labelOf('replaced'), this.isApple() ? '⌘Z' : `${this.keyNames().ctrl}+Z`));
        this.onAccept.emit({ action, original: snapshot.text, text });
        this.onClose.emit();
        this.status.set('idle');
    }

    /**
     * Runs the last action again.
     * @group Method
     */
    retry() {
        if (this.current) {
            this.generate();
        }
    }

    /**
     * Stops the generation; the text received so far stays in the preview.
     * @group Method
     */
    stop() {
        if (!this.busy()) {
            return;
        }
        this.cancel();
        this.status.set('done');
        this.say(this.labelOf('stopped'));
        this.focusAfterRender(() => this.acceptButtonViewChild() ?? this.retryButtonViewChild());
    }

    /**
     * Drops the result, closes the assistant and gives the focus and the selection back to the field.
     * @group Method
     */
    discard() {
        const hadResult = this.phase() === 'result';
        this.close(true);
        if (hadResult) {
            this.say(this.labelOf('discarded'));
        }
    }

    /**
     * Closes the assistant and cancels the request in progress.
     * @param {boolean} restoreFocus - Whether the focus and the selection go back to the field.
     * @group Method
     */
    close(restoreFocus = true) {
        if (!this.visible()) {
            return;
        }
        this.cancel();
        this.visible.set(false);
        this.unlistenWindow();
        this.status.set('idle');
        const snapshot = this.snapshot;
        this.snapshot = null;
        if (restoreFocus && snapshot) {
            this.restore(snapshot);
        }
        this.onClose.emit();
    }

    /******************** Events ********************/

    onQuery(event: Event) {
        this.query.set((event.target as HTMLInputElement).value);
        this.focusedIndex.set(0);
    }

    onPromptKeyDown(event: KeyboardEvent) {
        if (event.isComposing || event.keyCode === 229) {
            return;
        }
        const count = this.options().length;
        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                if (count) this.focusedIndex.set((this.focusedIndex() + 1) % count);
                break;
            case 'ArrowUp':
                event.preventDefault();
                if (count) this.focusedIndex.set((this.focusedIndex() - 1 + count) % count);
                break;
            case 'PageDown':
                if (count) {
                    event.preventDefault();
                    this.focusedIndex.set(count - 1);
                }
                break;
            case 'PageUp':
                if (count) {
                    event.preventDefault();
                    this.focusedIndex.set(0);
                }
                break;
            case 'Enter': {
                event.preventDefault();
                const option = this.options()[Math.min(this.focusedIndex(), count - 1)];
                if (option) {
                    this.choose(option);
                }
                break;
            }
        }
    }

    onPanelKeyDown(event: KeyboardEvent) {
        if (event.key === 'Escape' && !event.isComposing) {
            event.preventDefault();
            event.stopPropagation();
            this.discard();
        }
    }

    onPanelFocusOut(event: FocusEvent) {
        const next = event.relatedTarget as Node | null;
        // null: the focused element was removed, such as the prompt input when a request starts; the trigger button toggles the panel itself
        if (!next || (this.el.nativeElement as HTMLElement).contains(next)) {
            return;
        }
        const element = this.element();
        this.close(!!element && (element === next || element.contains(next)));
    }

    choose(option: PanelOption) {
        this.current = { action: option.action, prompt: option.action ? '' : this.query().trim() };
        this.generate();
    }

    /******************** Internals ********************/

    private generate() {
        const snapshot = this.snapshot;
        const current = this.current;
        if (!snapshot || !current) {
            return;
        }
        this.cancel();
        this.phase.set('result');
        this.result.set('');
        this.errorText.set('');
        this.currentLabel.set(current.action?.label ?? current.prompt);
        const adapter = this.activeAdapter();
        if (!adapter) {
            this.fail(new Error('No AI adapter: give one to the adapter input or to provideAIAssist.'), this.labelOf('noAdapter'));
            return;
        }
        this.status.set('loading');
        this.say(this.labelOf('generating'));
        this.focusAfterRender(() => this.stopButtonViewChild());
        const { before, after } = this.surroundings(snapshot);
        this.subscription = runAIAssist(adapter, {
            task: 'inline',
            text: snapshot.text,
            instructions: inlineInstructions(current.action, current.prompt, snapshot.wholeField, !snapshot.text.trim()),
            context: { action: current.action?.id ?? 'prompt', prompt: current.prompt || undefined, before, after, wholeField: snapshot.wholeField }
        }).subscribe({
            next: (update) => {
                this.result.set(cleanResult(update.text, snapshot.text));
                if (update.done) {
                    this.subscription = null;
                    this.status.set('done');
                    if (this.result()) {
                        this.say(this.labelOf('ready'));
                    }
                    this.focusAfterRender(() => this.acceptButtonViewChild() ?? this.retryButtonViewChild());
                } else {
                    this.status.set('streaming');
                }
            },
            error: (error) => {
                this.subscription = null;
                this.fail(error, this.labelOf('error'));
            }
        });
    }

    private fail(error: unknown, message: string) {
        this.status.set('error');
        this.errorText.set(message);
        this.say(message);
        this.onError.emit({ action: this.current?.action?.id ?? 'prompt', error });
        this.focusAfterRender(() => this.retryButtonViewChild());
    }

    private cancel() {
        this.subscription?.unsubscribe();
        this.subscription = null;
    }

    private focusAfterRender(target: () => ElementRef<HTMLElement> | undefined) {
        afterNextRender(
            () => {
                const panel = this.panelViewChild()?.nativeElement;
                const active = this.document.activeElement;
                // the focus moves only when it is in the panel or was lost with a removed element
                if (panel && (!active || active === this.document.body || panel.contains(active))) {
                    target()?.nativeElement.focus({ preventScroll: true });
                }
                this.position();
            },
            { injector: this.injector }
        );
    }

    private resolveTarget(target: InlineAIAssistTarget): HTMLElement | null {
        if (!target || !isPlatformBrowser(this.platformId)) {
            return null;
        }
        if (typeof target === 'string') {
            return this.document.querySelector(target) as HTMLElement | null;
        }
        if (target instanceof ElementRef) {
            return target.nativeElement ?? null;
        }
        if (typeof (target as any).nodeType === 'number') {
            return target as HTMLElement;
        }
        if ((target as any).el instanceof ElementRef) {
            // a component, such as an Editor
            return (target as any).el.nativeElement ?? null;
        }
        return (target as { element: HTMLElement }).element ?? null;
    }

    /**
     * The editable element: the target itself, or the field or contenteditable element inside it, the focused one first.
     */
    private editable(): HTMLElement | null {
        const element = this.element();
        if (!element) {
            return null;
        }
        if (isField(element) || element.isContentEditable) {
            return element;
        }
        const active = this.document.activeElement as HTMLElement | null;
        if (active && element.contains(active) && (isField(active) || active.isContentEditable)) {
            return active.isContentEditable ? this.editableRoot(active) : active;
        }
        return element.querySelector<HTMLElement>(EDITABLE_SELECTOR);
    }

    private editableRoot(element: HTMLElement): HTMLElement {
        let root = element;
        while (root.parentElement?.isContentEditable) {
            root = root.parentElement;
        }
        return root;
    }

    private capture(): Snapshot | null {
        const element = this.editable();
        if (!element) {
            return null;
        }
        if (isField(element)) {
            const value = element.value;
            let start = element.selectionStart ?? 0;
            let end = element.selectionEnd ?? 0;
            const wholeField = start === end;
            if (wholeField) {
                start = 0;
                end = value.length;
            }
            return { kind: 'field', element, start, end, text: value.slice(start, end), value, wholeField };
        }
        const root = element.isContentEditable ? this.editableRoot(element) : element;
        const selection = this.document.getSelection();
        let range: Range;
        let wholeField = false;
        if (selection && selection.rangeCount && !selection.isCollapsed && root.contains(selection.getRangeAt(0).commonAncestorContainer)) {
            range = selection.getRangeAt(0).cloneRange();
        } else {
            range = this.document.createRange();
            range.selectNodeContents(root);
            wholeField = true;
        }
        return { kind: 'editable', element: root, range, text: range.toString(), wholeField };
    }

    private surroundings(snapshot: Snapshot): { before: string; after: string } {
        const length = Math.max(0, this.contextLength());
        if (!length || snapshot.wholeField) {
            return { before: '', after: '' };
        }
        if (snapshot.kind === 'field') {
            return { before: snapshot.value.slice(Math.max(0, snapshot.start - length), snapshot.start), after: snapshot.value.slice(snapshot.end, snapshot.end + length) };
        }
        const before = this.document.createRange();
        before.selectNodeContents(snapshot.element);
        before.setEnd(snapshot.range.startContainer, snapshot.range.startOffset);
        const after = this.document.createRange();
        after.selectNodeContents(snapshot.element);
        after.setStart(snapshot.range.endContainer, snapshot.range.endOffset);
        return { before: before.toString().slice(-length), after: after.toString().slice(0, length) };
    }

    private write(snapshot: Snapshot, text: string) {
        if (snapshot.kind === 'field') {
            const field = snapshot.element;
            // the field may have changed meanwhile: the original text is looked for near its first place
            const start = field.value.slice(snapshot.start, snapshot.end) === snapshot.text ? snapshot.start : field.value.indexOf(snapshot.text);
            if (start === -1 && snapshot.text) {
                return;
            }
            const from = Math.max(0, start);
            replaceFieldText(field, from, from + snapshot.text.length, text);
            try {
                field.setSelectionRange(from, from + text.length);
            } catch {
                // inputs such as email have no selection
            }
            return;
        }
        const root = snapshot.element;
        root.focus({ preventScroll: true });
        const selection = this.document.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(snapshot.range);
        const doc = this.document as any;
        if (!doc.execCommand?.('insertText', false, text)) {
            snapshot.range.deleteContents();
            snapshot.range.insertNode(this.document.createTextNode(text));
            root.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }

    private restore(snapshot: Snapshot) {
        const element = snapshot.element;
        element.focus({ preventScroll: true });
        if (snapshot.kind === 'field') {
            try {
                if (!snapshot.wholeField) {
                    snapshot.element.setSelectionRange(snapshot.start, snapshot.end);
                }
            } catch {
                // inputs such as email have no selection
            }
        } else if (!snapshot.wholeField) {
            const selection = this.document.getSelection();
            selection?.removeAllRanges();
            selection?.addRange(snapshot.range);
        }
    }

    /**
     * Places the panel under the selection, or above it when there is no room below, inside the viewport.
     */
    private position() {
        const snapshot = this.snapshot;
        const panel = this.panelViewChild()?.nativeElement;
        const view = this.document.defaultView;
        if (!snapshot || !panel || !view) {
            return;
        }
        const anchor = this.anchorRect(snapshot);
        const width = panel.offsetWidth;
        const height = panel.offsetHeight;
        const margin = 8;
        const viewportWidth = this.document.documentElement.clientWidth || view.innerWidth;
        const viewportHeight = view.innerHeight;
        let top = anchor.bottom + 4;
        if (top + height > viewportHeight - margin && anchor.top - height - 4 >= margin) {
            top = anchor.top - height - 4;
        }
        const rtl = view.getComputedStyle(snapshot.element).direction === 'rtl';
        let left = rtl ? anchor.left - width : anchor.left;
        left = Math.max(margin, Math.min(left, viewportWidth - width - margin));
        const origin = this.fixedOriginOf(this.el.nativeElement);
        panel.style.top = `${Math.max(margin, top) - origin.top}px`;
        panel.style.left = `${left - origin.left}px`;
        panel.style.visibility = '';
    }

    private anchorRect(snapshot: Snapshot): { top: number; bottom: number; left: number } {
        if (snapshot.kind === 'field') {
            const field = snapshot.element;
            if (snapshot.wholeField) {
                const rect = field.getBoundingClientRect();
                return { top: rect.top, bottom: rect.bottom, left: rect.left };
            }
            const start = fieldCaretRect(field, snapshot.start);
            const end = fieldCaretRect(field, snapshot.end);
            return { top: start.top, bottom: end.bottom, left: start.top === end.top ? start.left : field.getBoundingClientRect().left };
        }
        const rect = snapshot.wholeField ? snapshot.element.getBoundingClientRect() : snapshot.range.getBoundingClientRect();
        const fallback = snapshot.element.getBoundingClientRect();
        return rect.width || rect.height ? { top: rect.top, bottom: rect.bottom, left: rect.left } : { top: fallback.top, bottom: fallback.bottom, left: fallback.left };
    }

    private listen(element: HTMLElement | null) {
        this.cleanup?.();
        this.cleanup = null;
        const previous = this.keyshortcutsElement;
        if (previous) {
            previous.removeAttribute('aria-keyshortcuts');
            this.keyshortcutsElement = null;
        }
        if (!element || !isPlatformBrowser(this.platformId)) {
            return;
        }
        const onKeyDown = (event: KeyboardEvent) => this.onTargetKeyDown(event);
        const onSelection = () => this.updateSelectionButton();
        const onBlur = () => setTimeout(() => this.updateSelectionButton());
        element.addEventListener('keydown', onKeyDown);
        element.addEventListener('mouseup', onSelection);
        element.addEventListener('keyup', onSelection);
        element.addEventListener('focusout', onBlur);
        const doc = this.document;
        doc.addEventListener('selectionchange', onSelection);
        const keys = this.ariaKeyshortcuts();
        if (keys && !element.hasAttribute('aria-keyshortcuts')) {
            element.setAttribute('aria-keyshortcuts', keys);
            this.keyshortcutsElement = element;
        }
        this.cleanup = () => {
            element.removeEventListener('keydown', onKeyDown);
            element.removeEventListener('mouseup', onSelection);
            element.removeEventListener('keyup', onSelection);
            element.removeEventListener('focusout', onBlur);
            doc.removeEventListener('selectionchange', onSelection);
        };
    }

    private keyshortcutsElement: HTMLElement | null = null;

    private ariaKeyshortcuts(): string {
        const keys = this.parsedShortcut();
        if (!keys) {
            return '';
        }
        return [keys.ctrl && 'Control', keys.alt && 'Alt', keys.shift && 'Shift', keys.meta && 'Meta', keys.key.length === 1 ? keys.key.toUpperCase() : keys.key].filter(Boolean).join('+');
    }

    private onTargetKeyDown(event: KeyboardEvent) {
        const keys = this.parsedShortcut();
        if (!keys || event.isComposing || this.disabled()) {
            return;
        }
        const key = keys.key.toLowerCase();
        const matches = (event.key?.toLowerCase() === key || event.code?.toLowerCase() === 'key' + key) && event.ctrlKey === keys.ctrl && event.metaKey === keys.meta && event.altKey === keys.alt && event.shiftKey === keys.shift;
        if (matches) {
            event.preventDefault();
            event.stopPropagation();
            this.toggle();
        }
    }

    private updateSelectionButton() {
        if (!this.selectionButton() || this.visible() || this.disabled()) {
            this.selectionButtonPosition.set(null);
            return;
        }
        const editable = this.editable();
        const active = this.document.activeElement;
        if (!editable || !active || !(editable === active || editable.contains(active))) {
            this.selectionButtonPosition.set(null);
            return;
        }
        let rect: { top: number; bottom: number; left: number } | null = null;
        if (isField(editable)) {
            const { selectionStart, selectionEnd } = editable;
            if (selectionStart !== null && selectionEnd !== null && selectionStart !== selectionEnd) {
                const end = fieldCaretRect(editable, selectionEnd);
                rect = end;
            }
        } else {
            const selection = this.document.getSelection();
            if (selection && selection.rangeCount && !selection.isCollapsed && editable.contains(selection.getRangeAt(0).commonAncestorContainer)) {
                const range = selection.getRangeAt(0).getBoundingClientRect();
                rect = { top: range.top, bottom: range.bottom, left: range.right };
            }
        }
        if (!rect) {
            this.selectionButtonPosition.set(null);
            return;
        }
        const host = this.el.nativeElement as HTMLElement;
        const origin = this.fixedOriginOf(host);
        this.selectionButtonPosition.set({ top: rect.bottom + 4 - origin.top, left: rect.left - origin.left });
    }

    private fixedOriginOf(host: HTMLElement): { top: number; left: number } {
        // the selection button is fixed: an ancestor with a transform becomes its containing block
        const view = this.document.defaultView!;
        for (let parent = host.parentElement; parent && parent !== this.document.body; parent = parent.parentElement) {
            const style = view.getComputedStyle(parent);
            if (style.transform !== 'none' || style.filter !== 'none' || style.perspective !== 'none' || /paint|layout|strict|content/.test(style.contain)) {
                const rect = parent.getBoundingClientRect();
                return { top: rect.top + parent.clientTop, left: rect.left + parent.clientLeft };
            }
        }
        return { top: 0, left: 0 };
    }

    private listenWindow() {
        this.unlistenWindow();
        const view = this.document.defaultView;
        if (!view) {
            return;
        }
        const reposition = () => this.position();
        const onPointerDown = (event: Event) => {
            const panel = this.panelViewChild()?.nativeElement;
            const target = event.target as Node;
            if (panel?.contains(target) || (this.el.nativeElement as HTMLElement).contains(target)) {
                return;
            }
            const element = this.element();
            this.close(false);
            if (element && element.contains(target)) {
                // a click in the field: the field takes the focus and moves the caret
                return;
            }
        };
        view.addEventListener('resize', reposition);
        view.addEventListener('scroll', reposition, true);
        this.document.addEventListener('pointerdown', onPointerDown, true);
        this.windowCleanup = () => {
            view.removeEventListener('resize', reposition);
            view.removeEventListener('scroll', reposition, true);
            this.document.removeEventListener('pointerdown', onPointerDown, true);
        };
    }

    private unlistenWindow() {
        this.windowCleanup?.();
        this.windowCleanup = null;
    }

    private say(message: string) {
        if (!this.announce()) {
            return;
        }
        // a trailing space alternates so that the same message is announced again
        this.announceToggle = !this.announceToggle;
        this.announcement.set(message + (this.announceToggle ? '' : ' '));
    }

    onDestroy() {
        this.cancel();
        this.unlistenWindow();
        this.cleanup?.();
        this.cleanup = null;
        this.keyshortcutsElement?.removeAttribute('aria-keyshortcuts');
        this.keyshortcutsElement = null;
    }
}

/**
 * Instructions of an inline request.
 */
function inlineInstructions(action: InlineAIAssistAction | null, prompt: string, wholeField: boolean, empty: boolean): string {
    const parts: string[] = [];
    if (empty) {
        parts.push(`Write a text for a field, following this request of the user: ${prompt}`);
    } else if (action) {
        parts.push(action.instructions);
    } else {
        parts.push(`Edit the text following this request of the user: ${prompt}`);
    }
    if (!empty) {
        parts.push(wholeField ? 'The text is the whole content of a field.' : 'The text is a part selected in a longer text, given as context: the new text replaces it and has to fit between them.');
        parts.push('Keep the language of the text unless asked otherwise.');
    }
    parts.push('Answer with the new text only: no quotes, no explanation, no Markdown unless the text uses it.');
    return parts.join('\n');
}

/**
 * Cleans the answer of the model: no quotes it added around the text, and the spaces around the original text kept.
 */
function cleanResult(answer: string, original: string): string {
    let text = (answer ?? '').replace(/\r/g, '').trim();
    if (/^(["“«])[\s\S]*(["”»])$/.test(text) && !/^["“«]/.test(original.trim())) {
        text = text.slice(1, -1).trim();
    }
    if (!text) {
        return '';
    }
    const leading = original.match(/^\s*/)?.[0] ?? '';
    const trailing = original.trim() ? (original.match(/\s*$/)?.[0] ?? '') : '';
    return leading + text + trailing;
}

@NgModule({
    imports: [InlineAIAssist, InlineAIAssistField, SharedModule],
    exports: [InlineAIAssist, InlineAIAssistField, SharedModule]
})
export class InlineAIAssistModule {}
