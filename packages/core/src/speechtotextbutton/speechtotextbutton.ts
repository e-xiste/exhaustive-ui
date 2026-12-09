import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, Directive, effect, ElementRef, inject, input, model, NgModule, numberAttribute, output, signal, TemplateRef, untracked, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { formatMessage, injectLabels, injectTranslation } from '@exhaustive-ui/core/config';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { Button } from '@exhaustive-ui/core/button';
import { Tooltip } from '@exhaustive-ui/core/tooltip';
import type { ButtonSeverity } from '@exhaustive-ui/core/types/button';
import type {
    SpeechToTextButtonIconTemplateContext,
    SpeechToTextButtonLabels,
    SpeechToTextEndEvent,
    SpeechToTextErrorCode,
    SpeechToTextErrorEvent,
    SpeechToTextOptions,
    SpeechToTextProvider,
    SpeechToTextResult,
    SpeechToTextSession,
    SpeechToTextStartEvent,
    SpeechToTextState,
    SpeechToTextTarget
} from '@exhaustive-ui/core/types/speechtotextbutton';
import type { Subscription } from 'rxjs';
import { joinTranscript, SPEECH_TO_TEXT_PROVIDER, toSpeechToTextError, TranscriptWriter } from './speechrecognition';
import { SpeechToTextButtonStyle } from './style/speechtotextbuttonstyle';

/**
 * Default texts of SpeechToTextButton.
 * @group Constants
 */
export const SPEECHTOTEXTBUTTON_DEFAULT_LABELS: SpeechToTextButtonLabels = {
    start: 'Start dictation',
    stop: 'Stop dictation',
    unsupported: 'Dictation is not supported in this browser',
    unavailable: '{0} ({1})',
    listening: 'Listening',
    stopped: 'Dictation stopped',
    notAllowed: 'Microphone access was denied',
    noSpeech: 'No speech was detected',
    network: 'The speech service could not be reached',
    audioCapture: 'No microphone was found',
    languageNotSupported: 'This language is not supported',
    unknown: 'Dictation failed'
};

const ICONS: Record<SpeechToTextState, string> = {
    idle: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3',
    listening: 'M8 8h8v8H8z',
    error: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3M3 3l18 18'
};

const ERROR_LABELS: Partial<Record<SpeechToTextErrorCode, keyof SpeechToTextButtonLabels>> = {
    'not-allowed': 'notAllowed',
    'service-not-allowed': 'notAllowed',
    'no-speech': 'noSpeech',
    network: 'network',
    'audio-capture': 'audioCapture',
    'language-not-supported': 'languageNotSupported',
    unsupported: 'unsupported'
};

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

/**
 * Marks an input or a textarea as the target of a SpeechToTextButton: `<textarea pSpeechToText #notes="pSpeechToText">` and `<p-speech-to-text-button [for]="notes" />`. Escape in the field stops the dictation, and the field has a data-p-dictating attribute meanwhile.
 * @group Components
 */
@Directive({
    selector: '[pSpeechToText]',
    exportAs: 'pSpeechToText',
    standalone: true,
    host: {
        '[attr.data-p-dictating]': "dictating() ? '' : null",
        '(keydown)': 'onKeydown($event)',
        '(blur)': 'rememberSelection()'
    }
})
export class SpeechToText {
    /**
     * The input or textarea.
     */
    readonly element: FieldElement = inject<ElementRef<FieldElement>>(ElementRef).nativeElement;

    /**
     * Whether a dictation is being written into the field.
     */
    readonly dictating = signal(false);

    /**
     * Button that writes into the field.
     */
    button: SpeechToTextButton | null = null;

    /**
     * Selection of the field when it lost the focus, where the dictation is inserted when the button is pressed.
     */
    lastSelection: [number, number] | null = null;

    rememberSelection() {
        try {
            const { selectionStart, selectionEnd } = this.element;
            this.lastSelection = selectionStart !== null && selectionEnd !== null ? [selectionStart, selectionEnd] : null;
        } catch {
            this.lastSelection = null;
        }
    }

    onKeydown(event: KeyboardEvent) {
        if (event.key === 'Escape' && this.dictating() && this.button) {
            event.preventDefault();
            event.stopPropagation();
            this.button.stop();
        }
    }
}

/**
 * SpeechToTextButton dictates text with the speech recognition of the browser, the Web Speech API, or with your own engine: it writes the transcript into an input or a textarea, with the interim text replaced as the user speaks, or into a two-way bound transcript. It needs no service, key or dependency; in browsers without speech recognition, such as Firefox, it is disabled and says why.
 * @group Components
 */
@Component({
    selector: 'p-speech-to-text-button, p-speechtotextbutton',
    standalone: true,
    imports: [NgTemplateOutlet, Button, Tooltip, BindModule, SharedModule],
    template: `
        @if (tooltipText()) {
            <span [class]="cx('tooltipTarget')" [pBind]="ptm('tooltipTarget')" [pTooltip]="tooltipText()" [tooltipPosition]="tooltipPosition()" tooltipEvent="both" [pTooltipUnstyled]="unstyled()" [pTooltipPT]="ptm('tooltip')">
                <ng-container *ngTemplateOutlet="buttonTemplate" />
            </span>
        } @else {
            <ng-container *ngTemplateOutlet="buttonTemplate" />
        }
        <ng-template #buttonTemplate>
            <p-button
                [styleClass]="cx('button')"
                [label]="iconOnly() ? undefined : currentLabel()"
                [ariaLabel]="accessibleName()"
                [ariaPressed]="isSupported() ? state() === 'listening' : undefined"
                [severity]="currentSeverity()"
                [variant]="variant()"
                [size]="size()"
                [rounded]="rounded()"
                [raised]="raised()"
                [disabled]="disabled() || !isSupported()"
                [tabindex]="tabindex()"
                [autofocus]="autofocus()"
                [pt]="ptm('pcButton')"
                [unstyled]="unstyled()"
                (onClick)="toggle($event)"
            >
                <ng-template #icon let-iconClass="class">
                    @if (iconTemplate()) {
                        <ng-container *ngTemplateOutlet="iconTemplate()!; context: iconContext(iconClass)" />
                    } @else {
                        <svg
                            [class]="cn(iconClass, cx('icon'))"
                            viewBox="0 0 24 24"
                            [attr.fill]="state() === 'listening' ? 'currentColor' : 'none'"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            aria-hidden="true"
                            focusable="false"
                            [attr.data-p-state]="state()"
                            [pBind]="ptm('icon')"
                        >
                            <path [attr.d]="iconPath()" />
                        </svg>
                    }
                </ng-template>
            </p-button>
        </ng-template>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>
    `,
    providers: [SpeechToTextButtonStyle, { provide: PARENT_INSTANCE, useExisting: SpeechToTextButton }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        '[attr.data-p-state]': 'state()',
        '(keydown)': 'onKeydown($event)'
    },
    hostDirectives: [Bind]
})
export class SpeechToTextButton extends BaseComponent {
    componentName = 'SpeechToTextButton';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(SpeechToTextButtonStyle);

    private readonly defaultProvider = inject(SPEECH_TO_TEXT_PROVIDER);

    private readonly translation = injectTranslation();

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
        effect(() => {
            if (this.disabled() && untracked(() => this.state()) === 'listening') {
                untracked(() => this.stop());
            }
        });
    }

    /******************** Inputs ********************/

    /**
     * Language of the speech, a BCP 47 tag such as `en-US` or `fr-FR`. Defaults to the lang attribute of the document, then to the language of the browser.
     * @group Props
     */
    readonly lang = input<string | undefined>();
    /**
     * Whether the dictation goes on after a pause, until the button is pressed again. Otherwise it ends after the first phrase.
     * @defaultValue false
     * @group Props
     */
    readonly continuous = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the text is written while the user speaks, then corrected when the phrase is final.
     * @defaultValue true
     * @group Props
     */
    readonly interimResults = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Maximum number of alternatives given in each result.
     * @defaultValue 1
     * @group Props
     */
    readonly maxAlternatives = input<number, unknown>(1, { transform: numberAttribute });
    /**
     * Speech recognition engine of this button. Defaults to the SPEECH_TO_TEXT_PROVIDER token, the Web Speech API of the browser.
     * @group Props
     */
    readonly provider = input<SpeechToTextProvider | null | undefined>();
    /**
     * Input or textarea that receives the transcript, at its caret: a template reference, an ElementRef, a CSS selector or an element with the pSpeechToText directive. An input event is dispatched on each change, so that forms see it.
     * @group Props
     */
    readonly for = input<SpeechToTextTarget>();
    /**
     * Text dictated, appended to its value when a dictation starts. Bind it two-way with [(transcript)].
     * @group Props
     */
    readonly transcript = model<string>('');
    /**
     * Duration of the error state, in milliseconds.
     * @defaultValue 3000
     * @group Props
     */
    readonly errorDuration = input<number, unknown>(3000, { transform: numberAttribute });
    /**
     * Whether the button only shows the icon. Its text is then its accessible name.
     * @defaultValue false
     * @group Props
     */
    readonly iconOnly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether a tooltip shows the text of the button on hover and focus, useful with iconOnly. A tooltip always explains why the button is disabled when speech recognition is not supported.
     * @defaultValue false
     * @group Props
     */
    readonly tooltip = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Position of the tooltip.
     * @defaultValue 'top'
     * @group Props
     */
    readonly tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');
    /**
     * Defines the style of the button, as in Button.
     * @group Props
     */
    readonly severity = input<ButtonSeverity>('secondary');
    /**
     * Style of the button while listening. null keeps the severity.
     * @defaultValue 'danger'
     * @group Props
     */
    readonly listeningSeverity = input<ButtonSeverity>('danger');
    /**
     * Specifies the variant of the button, as in Button.
     * @group Props
     */
    readonly variant = input<'outlined' | 'text' | undefined>();
    /**
     * Defines the size of the button.
     * @group Props
     */
    readonly size = input<'small' | 'large' | undefined>();
    /**
     * Add a circular border radius to the button.
     * @defaultValue false
     * @group Props
     */
    readonly rounded = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Add a shadow to indicate elevation.
     * @defaultValue false
     * @group Props
     */
    readonly raised = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * When present, it specifies that the button should be disabled. A dictation in progress is stopped.
     * @defaultValue false
     * @group Props
     */
    readonly disabled = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Index of the button in the tab order.
     * @group Props
     */
    readonly tabindex = input<number | undefined, unknown>(undefined, { transform: numberAttribute });
    /**
     * When present, it specifies that the button should automatically get focus on load.
     * @defaultValue false
     * @group Props
     */
    readonly autofocus = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Accessible name of the button while idle, such as "Dictate the message". With a visible text, it has to contain that text.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Whether the start, the end and the errors are announced to screen readers through a polite live region.
     * @defaultValue true
     * @group Props
     */
    readonly announce = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Texts of the component, merged with the `speechToTextButton` section of the translation and the defaults.
     * @group Props
     */
    readonly labels = input<Partial<SpeechToTextButtonLabels> | null | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the dictation starts.
     * @param {SpeechToTextStartEvent} event - Start event.
     * @group Emits
     */
    readonly onStart = output<SpeechToTextStartEvent>();
    /**
     * Callback to invoke when the dictation ends, after the last result.
     * @param {SpeechToTextEndEvent} event - End event.
     * @group Emits
     */
    readonly onEnd = output<SpeechToTextEndEvent>();
    /**
     * Callback to invoke on each result: interim ones while the user speaks, then the final one.
     * @param {SpeechToTextResult} event - Result.
     * @group Emits
     */
    readonly onResult = output<SpeechToTextResult>();
    /**
     * Callback to invoke when the dictation fails: microphone refused, nothing heard, network, no microphone...
     * @param {SpeechToTextErrorEvent} event - Error event.
     * @group Emits
     */
    readonly onError = output<SpeechToTextErrorEvent>();

    /******************** Templates ********************/

    /**
     * Custom icon template.
     * @param {SpeechToTextButtonIconTemplateContext} context - icon context.
     * @see {@link SpeechToTextButtonIconTemplateContext}
     * @group Templates
     */
    readonly iconTemplate = contentChild<TemplateRef<SpeechToTextButtonIconTemplateContext>>('icon', { descendants: false });

    /******************** State ********************/

    /**
     * State of the button.
     */
    readonly state = signal<SpeechToTextState>('idle');

    /**
     * Reason of the last error, null when there is none.
     */
    readonly error = signal<SpeechToTextErrorCode | null>(null);

    /**
     * Text being recognized, not final yet.
     */
    readonly interimTranscript = signal('');

    readonly activeProvider = computed<SpeechToTextProvider>(() => this.provider() ?? this.defaultProvider);

    /**
     * Whether speech recognition can be used: false on the server and in browsers without it, such as Firefox.
     */
    readonly isSupported = computed(() => {
        if (!isPlatformBrowser(this.platformId)) {
            return false;
        }
        try {
            return this.activeProvider().isSupported();
        } catch {
            return false;
        }
    });

    readonly announcement = signal('');

    /**
     * Texts of the component: the labels input, then the `speechToTextButton` section of the translation, then the dictation keys of `aria` in the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<SpeechToTextButtonLabels>('speechToTextButton', SPEECHTOTEXTBUTTON_DEFAULT_LABELS, () => {
        const translation = this.translation();
        const aria = translation.aria;
        const section = translation.speechToTextButton ?? {};
        const legacy: Partial<SpeechToTextButtonLabels> = { start: aria?.startDictation, stop: aria?.stopDictation, unsupported: aria?.dictationUnsupported, listening: aria?.dictationStarted, stopped: aria?.dictationStopped };
        const own: Partial<SpeechToTextButtonLabels> = {};
        for (const [key, value] of Object.entries(legacy) as [keyof SpeechToTextButtonLabels, string | undefined][]) {
            if (value && section[key] === undefined) {
                own[key] = value;
            }
        }
        for (const [key, value] of Object.entries(this.labels() ?? {}) as [keyof SpeechToTextButtonLabels, string | undefined][]) {
            if (value !== undefined) {
                own[key] = value;
            }
        }
        return own;
    });

    /**
     * Visible text of the button: start or stop dictation.
     */
    readonly currentLabel = computed(() => {
        const labels = this.mergedLabels();
        return this.state() === 'listening' ? labels.stop : labels.start;
    });

    /**
     * Accessible name: the ariaLabel input or the text while idle, the stop text while listening, with the reason when the button is unavailable.
     */
    readonly accessibleName = computed<string | undefined>(() => {
        const labels = this.mergedLabels();
        if (!this.isSupported()) {
            return this.iconOnly() ? labels.unsupported : formatMessage(labels.unavailable, [this.currentLabel(), labels.unsupported]);
        }
        const listening = this.state() === 'listening';
        if (this.iconOnly()) {
            return (!listening && this.ariaLabel()) || this.currentLabel();
        }
        return (!listening && this.ariaLabel()) || undefined;
    });

    readonly tooltipText = computed<string | undefined>(() => {
        if (!this.isSupported()) {
            return this.mergedLabels().unsupported;
        }
        if (!this.tooltip()) {
            return undefined;
        }
        return this.state() === 'error' && this.error() ? this.errorMessage(this.error()!) : (this.state() !== 'listening' && this.ariaLabel()) || this.currentLabel();
    });

    readonly currentSeverity = computed<ButtonSeverity>(() => (this.state() === 'listening' ? (this.listeningSeverity() ?? this.severity()) : this.severity()));

    readonly iconPath = computed(() => ICONS[this.state()]);

    readonly dataP = computed(() => this.cn({ [this.state()]: this.state() !== 'idle', 'icon-only': this.iconOnly(), unsupported: !this.isSupported() }));

    private session: SpeechToTextSession | null = null;

    private subscription: Subscription | null = null;

    private writers: TranscriptWriter[] = [];

    private field: SpeechToText | null = null;

    private committed = '';

    private stopRequested = false;

    private errorTimer?: ReturnType<typeof setTimeout>;

    private announceToggle = false;

    iconContext(iconClass: string): SpeechToTextButtonIconTemplateContext {
        const state = this.state();
        return { $implicit: state, state, class: this.cn(iconClass, this.cx('icon')) ?? '' };
    }

    /******************** Actions ********************/

    /**
     * Starts the dictation, or stops it while listening. Called by a click on the button.
     * @param {Event} event - Browser event, optional.
     * @group Method
     */
    toggle(event?: Event) {
        if (this.state() === 'listening') {
            this.stop();
        } else {
            this.start(event);
        }
    }

    /**
     * Starts the dictation.
     * @param {Event} event - Browser event, optional.
     * @returns Whether the dictation started.
     * @group Method
     */
    start(event?: Event): boolean {
        if (this.disabled() || !this.isSupported() || this.state() === 'listening') {
            return false;
        }
        this.abort();
        clearTimeout(this.errorTimer);
        this.error.set(null);

        const options: SpeechToTextOptions = {
            lang: this.resolveLang(),
            continuous: this.continuous(),
            interimResults: this.interimResults(),
            maxAlternatives: Math.max(1, this.maxAlternatives() || 1)
        };
        this.committed = '';
        this.stopRequested = false;
        this.interimTranscript.set('');
        this.writers = [
            new TranscriptWriter(
                () => this.transcript(),
                (value) => this.transcript.set(value)
            )
        ];
        const target = this.resolveTarget();
        if (target) {
            this.writers.push(this.fieldWriter(target));
        }

        let session: SpeechToTextSession;
        try {
            session = this.activeProvider().start(options);
        } catch (error) {
            this.fail(toSpeechToTextError(error), error);
            return false;
        }
        this.session = session;
        this.state.set('listening');
        this.field?.dictating.set(true);
        this.say(this.mergedLabels().listening);
        this.onStart.emit({ options, originalEvent: event });

        const subscription = session.results.subscribe({
            next: (result) => this.onSessionResult(session, result),
            error: (error) => this.session === session && this.fail(toSpeechToTextError(error), error),
            complete: () => this.session === session && this.finish(this.stopRequested ? 'stopped' : 'ended')
        });
        if (this.session === session) {
            this.subscription = subscription;
        } else {
            subscription.unsubscribe();
        }
        return this.session === session;
    }

    /**
     * Stops listening; what was already said is still written.
     * @group Method
     */
    stop() {
        if (!this.session || this.stopRequested) {
            return;
        }
        this.stopRequested = true;
        this.state.set('idle');
        this.field?.dictating.set(false);
        this.session.stop();
    }

    /**
     * Stops listening right away and drops the text that is not final yet.
     * @group Method
     */
    abort() {
        const session = this.session;
        if (!session) {
            return;
        }
        this.finish('stopped', true);
        session.abort();
    }

    onKeydown(event: KeyboardEvent) {
        if (event.key === 'Escape' && this.state() === 'listening') {
            event.preventDefault();
            event.stopPropagation();
            this.stop();
        }
    }

    /******************** Internals ********************/

    private onSessionResult(session: SpeechToTextSession, result: SpeechToTextResult) {
        if (this.session !== session) {
            return;
        }
        if (result.isFinal) {
            this.committed = joinTranscript(this.committed, result.transcript);
            this.interimTranscript.set('');
        } else {
            this.interimTranscript.set(result.transcript.trim());
        }
        this.write();
        this.onResult.emit(result);
    }

    private write() {
        for (const writer of this.writers) {
            writer.update(this.committed, this.interimTranscript());
        }
    }

    /**
     * Ends the session: keeps the interim text when the engine ended normally, drops it otherwise.
     */
    private finish(reason: SpeechToTextEndEvent['reason'], drop = false) {
        if (!this.session) {
            return;
        }
        if (this.interimTranscript()) {
            if (!drop && reason !== 'error') {
                this.committed = joinTranscript(this.committed, this.interimTranscript());
            }
            this.interimTranscript.set('');
            this.write();
        }
        const subscription = this.subscription;
        this.session = null;
        this.subscription = null;
        this.writers = [];
        subscription?.unsubscribe();
        if (this.state() === 'listening') {
            this.state.set('idle');
        }
        this.field?.dictating.set(false);
        if (this.field?.button === this) {
            this.field.button = null;
        }
        this.field = null;
        if (reason !== 'error') {
            this.say(this.mergedLabels().stopped);
        }
        this.onEnd.emit({ transcript: this.committed, reason });
    }

    private fail(error: { error: SpeechToTextErrorCode; message?: string }, originalError: unknown) {
        const message = this.errorMessage(error.error);
        clearTimeout(this.errorTimer);
        this.error.set(error.error);
        this.state.set('error');
        this.say(message);
        this.onError.emit({ error: error.error, message, originalError });
        this.finish('error');
        this.state.set('error');
        const duration = this.errorDuration();
        if (duration > 0) {
            this.errorTimer = setTimeout(() => this.state() === 'error' && this.state.set('idle'), duration);
        }
    }

    private errorMessage(code: SpeechToTextErrorCode): string {
        const labels = this.mergedLabels();
        const key = ERROR_LABELS[code];
        return key ? labels[key] : labels.unknown;
    }

    private resolveLang(): string {
        const lang = this.lang();
        if (lang) {
            return lang;
        }
        const documentLang = this.document?.documentElement?.lang;
        if (documentLang) {
            return documentLang;
        }
        return (this.document?.defaultView?.navigator?.language as string | undefined) || 'en-US';
    }

    private resolveTarget(): FieldElement | null {
        this.field = null;
        const target = this.for();
        if (!target) {
            return null;
        }
        if (typeof target === 'string') {
            return (this.document.querySelector(target) as FieldElement | null) ?? null;
        }
        if (target instanceof ElementRef) {
            return target.nativeElement ?? null;
        }
        if (target instanceof SpeechToText) {
            this.field = target;
            target.button = this;
            return target.element;
        }
        if ('element' in target && !(target instanceof HTMLElement)) {
            return target.element ?? null;
        }
        return target as FieldElement;
    }

    private fieldWriter(element: FieldElement): TranscriptWriter {
        let selection: [number, number] | null = null;
        try {
            if (element.selectionStart !== null && element.selectionEnd !== null && this.document.activeElement === element) {
                selection = [element.selectionStart, element.selectionEnd];
            } else if (this.field?.element === element) {
                selection = this.field.lastSelection;
            }
        } catch {
            selection = null;
        }
        return new TranscriptWriter(
            () => element.value,
            (value, caret) => {
                element.value = value;
                try {
                    if (this.document.activeElement === element) {
                        element.setSelectionRange(caret, caret);
                    }
                } catch {
                    // inputs such as email or number have no selection
                }
                element.dispatchEvent(new Event('input', { bubbles: true }));
            },
            selection
        );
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
        clearTimeout(this.errorTimer);
        this.abort();
    }
}

@NgModule({
    imports: [SpeechToTextButton, SpeechToText, SharedModule],
    exports: [SpeechToTextButton, SpeechToText, SharedModule]
})
export class SpeechToTextButtonModule {}
