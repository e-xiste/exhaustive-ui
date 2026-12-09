import { isPlatformBrowser } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, Directive, ElementRef, inject, Injectable, input, NgModule, numberAttribute, OnDestroy, output, signal, viewChild, ViewEncapsulation } from '@angular/core';
import { AbstractControl, ControlContainer, FormArray, FormGroup, FormGroupDirective, NgControl, NgForm, NgModel, Validators } from '@angular/forms';
import { FormField as SignalFormField } from '@angular/forms/signals';
import { AI_ASSIST_ADAPTER, formatAIAssistText, parseAIAssistJson, runAIAssist, toAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { formatMessage, injectLabels, injectLocale, injectTranslation } from '@exhaustive-ui/core/config';
import { DateAdapter } from '@exhaustive-ui/core/date';
import { Button, ButtonDirective, ButtonLabel } from '@exhaustive-ui/core/button';
import type { ButtonSeverity } from '@exhaustive-ui/core/types/button';
import type { AIAssistAdapter, AIAssistCompleteFn, AIAssistField, AIAssistFieldOption, AIAssistFieldType, AIAssistStatus } from '@exhaustive-ui/core/types/aiassist';
import type { SmartPasteButtonLabels, SmartPasteButtonPassThrough, SmartPasteChange, SmartPasteErrorEvent, SmartPasteFieldSettings, SmartPasteFillEvent, SmartPasteSkipReason, SmartPasteTarget } from '@exhaustive-ui/core/types/smartpastebutton';
import type { Subscription } from 'rxjs';
import { coerceFieldValue, humanizeName, SMART_PASTE_INVALID, isEmptyValue, labelOfElement, normalizeOptions, optionsOfElement, smartPasteInstructions, typeOfElement, typeOfValue } from './smartpaste.utils';
import { SmartPasteButtonStyle } from './style/smartpastebuttonstyle';

/** The entries of an object whose value is defined. */
const definedEntries = <T extends object>(value: T | null | undefined): Partial<T> => Object.fromEntries(Object.entries(value ?? {}).filter(([, entry]) => entry !== undefined)) as Partial<T>;

/**
 * Default texts of SmartPasteButton.
 * @group Constants
 */
export const SMARTPASTEBUTTON_DEFAULT_LABELS: SmartPasteButtonLabels = {
    label: 'Smart paste',
    stop: 'Stop',
    loading: 'Filling the form from the clipboard',
    filled: '{count, plural, one {# field filled: {fields}} other {# fields filled: {fields}}}',
    filledNone: 'No field could be filled from this text',
    stopped: 'Smart paste stopped',
    error: 'The form could not be filled.',
    noAdapter: 'No AI adapter is configured.',
    noFields: 'No field to fill was found.',
    retry: 'Try again',
    pasteTitle: 'Paste the text',
    pasteDescription: 'Paste the text to read, such as an email or a signature, with Ctrl+V or ⌘V.',
    pasteInput: 'Text to read',
    fill: 'Fill the form',
    cancel: 'Cancel',
    previewTitle: 'Check the values',
    previewDescription: 'Uncheck the values to leave out, then apply.',
    apply: 'Apply',
    replaces: '{0} (instead of {1})',
    yes: 'Yes',
    no: 'No'
};

const ICONS = {
    paste: 'M9 4h6M9 4a1 1 0 0 0-1 1v1h8V5a1 1 0 0 0-1-1M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M16 5h2a2 2 0 0 1 2 2v3M17 13l.9 2.6 2.6.9-2.6.9L17 20l-.9-2.6-2.6-.9 2.6-.9z',
    stop: 'M7 7h10v10H7z'
};

/**
 * A field of the form: how to read, write and find it.
 */
interface FieldHandle {
    name: string;
    get: () => unknown;
    set: (value: unknown) => void;
    disabled: () => boolean;
    /** Whether the user edited the field. */
    dirty: () => boolean;
    required: boolean;
    /** Signal Forms state, to match a pSmartPasteField directive. */
    state?: unknown;
    /** NgControl of the field, to match a pSmartPasteField directive. */
    control?: AbstractControl;
    /** Name attribute of the element, for Signal Forms. */
    domName?: string;
}

interface DescribedField {
    handle: FieldHandle;
    field: AIAssistField;
    element: HTMLElement | null;
    dateFormat?: 'date' | 'string';
}

/**
 * The pSmartPasteField directives on the page, found by the SmartPasteButtons.
 */
@Injectable({ providedIn: 'root' })
export class SmartPasteFieldRegistry {
    readonly fields = new Set<SmartPasteField>();
}

/**
 * Describes a field for SmartPasteButton: `<input formControlName="birthDate" pSmartPasteField="The date of birth, not the date of the letter">`, with its allowed values in smartPasteOptions, or smartPasteIgnore to leave it out.
 * @group Components
 */
@Directive({
    selector: '[pSmartPasteField]',
    exportAs: 'pSmartPasteField',
    standalone: true
})
export class SmartPasteField implements OnDestroy {
    /**
     * Description of the field for the model.
     */
    readonly description = input<string | undefined>(undefined, { alias: 'pSmartPasteField' });
    /**
     * Name of the field, when it has neither formControlName, nor name, nor a Signal Forms field.
     */
    readonly smartPasteName = input<string | undefined>();
    /**
     * Label of the field, when it is not the one read from the page.
     */
    readonly smartPasteLabel = input<string | undefined>();
    /**
     * Type of the value, when it is not the one read from the element and the value.
     */
    readonly smartPasteType = input<AIAssistFieldType | undefined>();
    /**
     * Allowed values: the options of a Select, a SelectButton or a RadioButton group.
     */
    readonly smartPasteOptions = input<unknown[] | null | undefined>();
    /**
     * Property of an option that holds its label.
     */
    readonly smartPasteOptionLabel = input<string | undefined>();
    /**
     * Property of an option that holds its value; the option itself when not given.
     */
    readonly smartPasteOptionValue = input<string | undefined>();
    /**
     * Whether the field is left out.
     */
    readonly smartPasteIgnore = input<boolean, unknown>(false, { transform: booleanAttribute });

    readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    /** Control of a reactive or template-driven field. */
    readonly ngControl = inject(NgControl, { self: true, optional: true });

    /** Signal Forms field. */
    readonly signalField = inject(SignalFormField, { self: true, optional: true });

    private readonly registry = inject(SmartPasteFieldRegistry);

    constructor() {
        this.registry.fields.add(this);
    }

    /**
     * The settings given by the inputs.
     */
    settings(): SmartPasteFieldSettings {
        return {
            label: this.smartPasteLabel(),
            description: this.description() || undefined,
            type: this.smartPasteType(),
            options: normalizeOptions(this.smartPasteOptions(), this.smartPasteOptionLabel(), this.smartPasteOptionValue()),
            ignore: this.smartPasteIgnore()
        };
    }

    ngOnDestroy() {
        this.registry.fields.delete(this);
    }
}

/**
 * SmartPasteButton fills a form from the text of the clipboard, such as an email, a signature or an invoice, with the model of your choice: it describes the fields of the form, asks the adapter for their values, then writes the values it can check. It works with reactive forms, template-driven forms and Signal Forms.
 * @group Components
 */
@Component({
    selector: 'p-smart-paste-button, p-smartpastebutton',
    standalone: true,
    imports: [Button, ButtonDirective, ButtonLabel, SharedModule, BindModule],
    template: `
        <p-button
            [styleClass]="cx('button')"
            [label]="iconOnly() ? undefined : busy() ? labelOf('stop') : labelOf('label')"
            [ariaLabel]="iconOnly() ? (busy() ? labelOf('stop') : labelOf('label')) : undefined"
            [severity]="severity()"
            [variant]="variant()"
            [size]="size()"
            [rounded]="rounded()"
            [disabled]="disabled()"
            [tabindex]="tabindex()"
            [pt]="ptm('pcButton')"
            [unstyled]="unstyled()"
            (onClick)="toggle()"
        >
            <ng-template #icon let-iconClass="class">
                <svg
                    [class]="cn(iconClass, cx('icon'))"
                    viewBox="0 0 24 24"
                    [attr.fill]="busy() ? 'currentColor' : 'none'"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                    focusable="false"
                    [pBind]="ptm('icon')"
                >
                    <path [attr.d]="busy() ? icons.stop : icons.paste" />
                </svg>
            </ng-template>
        </p-button>
        @if (status() === 'error' && errorText()) {
            <span [class]="cx('error')" [pBind]="ptm('error')">
                <span>{{ errorText() }}</span>
                @if (canRetry()) {
                    <button pButton type="button" size="small" severity="secondary" [text]="true" [pButtonPT]="ptm('pcRetryButton')" [pButtonUnstyled]="unstyled()" (click)="retry()">
                        <span pButtonLabel>{{ labelOf('retry') }}</span>
                    </button>
                }
            </span>
        }
        <dialog #dialog [class]="cx('dialog')" [attr.aria-labelledby]="titleId" [attr.aria-describedby]="descriptionId" (close)="onDialogClose()" [pBind]="ptm('dialog')">
            @if (dialogMode()) {
                <h2 [id]="titleId" [class]="cx('dialogTitle')" [pBind]="ptm('dialogTitle')">{{ dialogMode() === 'paste' ? labelOf('pasteTitle') : labelOf('previewTitle') }}</h2>
                <p [id]="descriptionId" [class]="cx('dialogDescription')" [pBind]="ptm('dialogDescription')">{{ dialogMode() === 'paste' ? labelOf('pasteDescription') : labelOf('previewDescription') }}</p>
                @if (dialogMode() === 'paste') {
                    <textarea #pasteInput [class]="cx('pasteInput')" rows="6" autofocus [attr.aria-label]="labelOf('pasteInput')" [value]="pastedText()" (input)="pastedText.set($any($event.target).value)" [pBind]="ptm('pasteInput')"></textarea>
                } @else {
                    <ul [class]="cx('previewList')" [pBind]="ptm('previewList')">
                        @for (change of pending(); track change.name; let index = $index) {
                            <li [class]="cx('previewItem')" [pBind]="ptm('previewItem')">
                                <input type="checkbox" [id]="titleId + '_' + index" [checked]="selected().has(change.name)" (change)="toggleChange(change.name)" />
                                <label [for]="titleId + '_' + index">
                                    <span [class]="cx('previewLabel')">{{ change.label }}</span>
                                    <span [class]="cx('previewValue')">{{ describeChange(change) }}</span>
                                </label>
                            </li>
                        }
                    </ul>
                }
                <div [class]="cx('dialogFooter')" [pBind]="ptm('dialogFooter')">
                    <button pButton type="button" size="small" severity="secondary" [outlined]="true" [pButtonPT]="ptm('pcDialogButton')" [pButtonUnstyled]="unstyled()" (click)="closeDialog()">
                        <span pButtonLabel>{{ labelOf('cancel') }}</span>
                    </button>
                    @if (dialogMode() === 'paste') {
                        <button pButton type="button" size="small" [disabled]="!pastedText().trim()" [pButtonPT]="ptm('pcDialogButton')" [pButtonUnstyled]="unstyled()" (click)="fillFromDialog()">
                            <span pButtonLabel>{{ labelOf('fill') }}</span>
                        </button>
                    } @else {
                        <button pButton type="button" size="small" [disabled]="!selected().size" [pButtonPT]="ptm('pcDialogButton')" [pButtonUnstyled]="unstyled()" (click)="applySelected()">
                            <span pButtonLabel>{{ labelOf('apply') }}</span>
                        </button>
                    }
                </div>
            }
        </dialog>
        <span class="p-hidden-accessible" role="status" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>
    `,
    providers: [SmartPasteButtonStyle, { provide: PARENT_INSTANCE, useExisting: SmartPasteButton }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class SmartPasteButton extends BaseComponent<SmartPasteButtonPassThrough> {
    componentName = 'SmartPasteButton';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(SmartPasteButtonStyle);

    private readonly globalAdapter = inject(AI_ASSIST_ADAPTER);

    private readonly container = inject(ControlContainer, { optional: true });

    private readonly registry = inject(SmartPasteFieldRegistry);

    private readonly translation = injectTranslation();

    private readonly dateAdapter = inject(DateAdapter);

    /** The locale of the dates and the plurals: the locale of provideExhaustive, then the lang of the document, then the LOCALE_ID of the application. */
    private readonly locale = injectLocale(() => (this.config.locale() ? undefined : this.document.documentElement?.lang));

    readonly icons = ICONS;

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
    }

    /******************** Inputs ********************/

    /**
     * The form to fill: a FormGroup, a FormGroupDirective, an NgForm or a Signal Forms FieldTree. Defaults to the form around the button.
     * @group Props
     */
    readonly for = input<SmartPasteTarget>();
    /**
     * Adapter that asks the model, or its complete function. Defaults to the one given to provideAIAssist.
     * @group Props
     */
    readonly adapter = input<AIAssistAdapter | AIAssistCompleteFn | null | undefined>();
    /**
     * Settings of the fields by name: a label, a description, a type, the allowed values, or ignore to leave a field out.
     * @group Props
     */
    readonly fields = input<Record<string, SmartPasteFieldSettings> | null | undefined>();
    /**
     * Whether the fields that already have a value can be replaced. By default only the empty fields are filled.
     * @defaultValue false
     * @group Props
     */
    readonly overwrite = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the values are shown in a dialog to check before they are written.
     * @defaultValue false
     * @group Props
     */
    readonly confirm = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the clipboard is read. When false, or when the browser refuses, a dialog asks to paste the text.
     * @defaultValue true
     * @group Props
     */
    readonly clipboard = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the filled fields are highlighted until they are edited, through a data-p-smart-pasted attribute.
     * @defaultValue true
     * @group Props
     */
    readonly highlight = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Maximum length of the text sent to the model.
     * @defaultValue 8000
     * @group Props
     */
    readonly maxTextLength = input<number, unknown>(8000, { transform: numberAttribute });
    /**
     * Whether the button only shows the icon. Its text is then its accessible name.
     * @defaultValue false
     * @group Props
     */
    readonly iconOnly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Defines the style of the button, as in Button.
     * @defaultValue 'secondary'
     * @group Props
     */
    readonly severity = input<ButtonSeverity>('secondary');
    /**
     * Specifies the variant of the button, as in Button.
     * @group Props
     */
    readonly variant = input<'outlined' | 'text' | undefined>('outlined');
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
     * When present, it specifies that the button should be disabled.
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
     * Whether the progress and the result are announced to screen readers through a polite live region.
     * @defaultValue true
     * @group Props
     */
    readonly announce = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Texts of the component, merged with the `smartPasteButton` section of the translation and the defaults.
     * @group Props
     */
    readonly labels = input<Partial<SmartPasteButtonLabels> | null | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the values are written in the form.
     * @param {SmartPasteFillEvent} event - Fill event.
     * @group Emits
     */
    readonly onFill = output<SmartPasteFillEvent>();
    /**
     * Callback to invoke when the smart paste fails.
     * @param {SmartPasteErrorEvent} event - Error event.
     * @group Emits
     */
    readonly onError = output<SmartPasteErrorEvent>();

    readonly dialogViewChild = viewChild<ElementRef<HTMLDialogElement>>('dialog');

    /******************** State ********************/

    /**
     * State of the request.
     */
    readonly status = signal<AIAssistStatus>('idle');

    readonly errorText = signal('');

    readonly announcement = signal('');

    readonly dialogMode = signal<'paste' | 'preview' | null>(null);

    readonly pastedText = signal('');

    /**
     * Values waiting to be checked in the dialog.
     */
    readonly pending = signal<SmartPasteChange[]>([]);

    readonly selected = signal<Set<string>>(new Set());

    readonly busy = computed(() => this.status() === 'loading' || this.status() === 'streaming');

    readonly canRetry = signal(false);

    readonly activeAdapter = computed(() => toAIAssistAdapter(this.adapter()) ?? this.globalAdapter);

    /**
     * Texts of the component: the labels input, then the `smartPasteButton` section of the translation, then the smartPaste and smartPasteFilled texts of its aria section, then the English defaults.
     */
    readonly mergedLabels = injectLabels<SmartPasteButtonLabels>('smartPasteButton', SMARTPASTEBUTTON_DEFAULT_LABELS, () => {
        const translation = this.translation();
        const section = translation.smartPasteButton ?? {};
        const aria = translation.aria;
        const legacy: Partial<SmartPasteButtonLabels> = {};
        if (aria?.smartPaste && section['label'] === undefined) legacy.label = aria.smartPaste;
        if (aria?.smartPasteFilled && section['filled'] === undefined) legacy.filled = aria.smartPasteFilled;
        return { ...legacy, ...definedEntries(this.labels()) };
    });

    readonly dataP = computed(() => this.cn({ [this.status()]: this.status() !== 'idle', 'icon-only': this.iconOnly() }));

    readonly titleId = this.$attrSelector + '_title';

    readonly descriptionId = this.$attrSelector + '_description';

    private subscription: Subscription | null = null;

    private lastText = '';

    private skippedOnPreview: SmartPasteFillEvent['skipped'] = [];

    private describedFields: DescribedField[] = [];

    private highlighted = new Map<HTMLElement, VoidFunction>();

    private announceToggle = false;

    labelOf(key: Exclude<keyof SmartPasteButtonLabels, 'filledOne'>): string {
        return this.mergedLabels()[key];
    }

    /** The announcement of the filled fields, with the plural form of their number. */
    private filledMessage(labels: string[]): string {
        const count = labels.length;
        const { filledNone, filledOne, filled } = this.mergedLabels();
        if (count === 0) {
            return filledNone;
        }
        if (count === 1 && filledOne) {
            return formatMessage(filledOne, [labels[0]], this.locale());
        }
        const fields = labels.join(', ');
        return formatMessage(filled, { 0: count, 1: fields, count, fields }, this.locale());
    }

    /******************** Public API ********************/

    /**
     * Reads the clipboard and fills the form, or stops the request in progress.
     * @group Method
     */
    toggle() {
        if (this.busy()) {
            this.stop();
        } else {
            this.paste();
        }
    }

    /**
     * Reads the clipboard and fills the form with its text. Opens a dialog to paste the text when the clipboard cannot be read.
     * @group Method
     */
    async paste() {
        if (this.disabled() || this.busy() || !isPlatformBrowser(this.platformId)) {
            return;
        }
        const clipboard = this.document.defaultView?.navigator?.clipboard;
        if (!this.clipboard() || !clipboard?.readText) {
            this.openPasteDialog();
            return;
        }
        let text = '';
        try {
            text = await clipboard.readText();
        } catch {
            // permission refused, or the page is not focused
            this.openPasteDialog();
            return;
        }
        if (!text.trim()) {
            this.openPasteDialog();
            return;
        }
        this.fill(text);
    }

    /**
     * Fills the form from a text, without the clipboard.
     * @param {string} text - The text to read.
     * @group Method
     */
    fill(text: string) {
        if (this.disabled() || !text.trim()) {
            return;
        }
        this.cancel();
        this.lastText = text;
        this.canRetry.set(true);
        this.errorText.set('');
        const adapter = this.activeAdapter();
        if (!adapter) {
            this.fail(new Error('No AI adapter: give one to the adapter input or to provideAIAssist.'), this.labelOf('noAdapter'), false);
            return;
        }
        const described = this.describe();
        if (!described.length) {
            this.fail(new Error('No field to fill: put the button in a form, or give the form to the for input.'), this.labelOf('noFields'), false);
            return;
        }
        this.describedFields = described;
        this.status.set('loading');
        this.say(this.labelOf('loading'));
        this.subscription = runAIAssist(adapter, {
            task: 'smart-paste',
            text: text.slice(0, Math.max(1, this.maxTextLength())),
            instructions: smartPasteInstructions(),
            context: { fields: described.map((item) => item.field), today: this.dateAdapter.toIsoDate(this.dateAdapter.now()) }
        }).subscribe({
            next: (update) => {
                if (!update.done) {
                    this.status.set('streaming');
                    return;
                }
                this.subscription = null;
                const values = parseAIAssistJson(update.data ?? update.text);
                if (!values) {
                    this.fail(new Error('The answer is not a JSON object.'), this.labelOf('error'), true);
                    return;
                }
                this.status.set('done');
                this.handleValues(text, values);
            },
            error: (error) => {
                this.subscription = null;
                this.fail(error, this.labelOf('error'), true);
            }
        });
    }

    /**
     * Sends the last text again.
     * @group Method
     */
    retry() {
        if (this.lastText) {
            this.fill(this.lastText);
        }
    }

    /**
     * Stops the request in progress.
     * @group Method
     */
    stop() {
        if (!this.busy()) {
            return;
        }
        this.cancel();
        this.status.set('idle');
        this.say(this.labelOf('stopped'));
    }

    /**
     * Describes the fields of the form as they are sent to the model.
     * @group Method
     */
    describeFields(): AIAssistField[] {
        return this.describe().map((item) => item.field);
    }

    /******************** Dialog ********************/

    openPasteDialog() {
        this.pastedText.set('');
        this.openDialog('paste');
    }

    fillFromDialog() {
        const text = this.pastedText();
        this.closeDialog();
        this.fill(text);
    }

    toggleChange(name: string) {
        const next = new Set(this.selected());
        if (next.has(name)) {
            next.delete(name);
        } else {
            next.add(name);
        }
        this.selected.set(next);
    }

    applySelected() {
        const selected = this.selected();
        const changes = this.pending().filter((change) => selected.has(change.name));
        const unchecked = this.pending()
            .filter((change) => !selected.has(change.name))
            .map((change) => ({ name: change.name, value: change.value, reason: 'unchecked' as SmartPasteSkipReason }));
        this.closeDialog();
        this.apply(this.lastText, changes, [...this.skippedOnPreview, ...unchecked]);
    }

    closeDialog() {
        const dialog = this.dialogViewChild()?.nativeElement;
        if (dialog?.open) {
            dialog.close();
        } else {
            this.onDialogClose();
        }
    }

    onDialogClose() {
        // the close event comes after the dialog closed, maybe after it opened again
        if (!this.dialogMode() || this.dialogViewChild()?.nativeElement.open) {
            return;
        }
        this.dialogMode.set(null);
        this.pending.set([]);
        this.focusButton();
    }

    describeChange(change: SmartPasteChange): string {
        const item = this.describedFields.find((described) => described.field.name === change.name);
        const options = item?.field.options;
        const asDate = item?.dateFormat === 'date';
        const value = this.display(change.value, options, asDate);
        return isEmptyValue(change.previous, typeOfValue(change.previous)) ? value : formatAIAssistText(this.labelOf('replaces'), value, this.display(change.previous, options, asDate));
    }

    /******************** Internals ********************/

    private openDialog(mode: 'paste' | 'preview') {
        this.dialogMode.set(mode);
        // the dialog content is rendered before it opens, so that autofocus works
        this.cd.detectChanges();
        const dialog = this.dialogViewChild()?.nativeElement;
        if (dialog && !dialog.open) {
            if (typeof dialog.showModal === 'function') {
                dialog.showModal();
            } else {
                dialog.setAttribute('open', '');
            }
        }
    }

    private focusButton() {
        const button = (this.el.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.p-smartpastebutton-button, button');
        button?.focus({ preventScroll: true });
    }

    private handleValues(text: string, values: Record<string, unknown>) {
        const byName = new Map(this.describedFields.map((item) => [item.field.name, item]));
        const changes: SmartPasteChange[] = [];
        const skipped: SmartPasteFillEvent['skipped'] = [];
        for (const [name, raw] of Object.entries(flatten(values))) {
            const item = byName.get(name);
            if (!item) {
                skipped.push({ name, value: raw, reason: 'unknown' });
                continue;
            }
            if (item.handle.disabled()) {
                skipped.push({ name, value: raw, reason: 'disabled' });
                continue;
            }
            const previous = item.handle.get();
            const value = this.toFieldValue(coerceFieldValue(raw, item.field, previous, item.dateFormat), item);
            if (value === SMART_PASTE_INVALID) {
                if (raw !== null && raw !== undefined && raw !== '') {
                    skipped.push({ name, value: raw, reason: 'invalid' });
                }
                continue;
            }
            // a 0 or a false the user did not enter is a default value, not a filled field
            const fillable = isEmptyValue(previous, item.field.type) || (!item.handle.dirty() && (previous === 0 || previous === false));
            if (!this.overwrite() && !fillable) {
                if (!sameValue(previous, value)) {
                    skipped.push({ name, value, reason: 'filled' });
                }
                continue;
            }
            if (sameValue(previous, value)) {
                continue;
            }
            changes.push({ name, label: item.field.label || humanizeName(name), value, previous });
        }
        if (this.confirm() && changes.length) {
            this.pending.set(changes);
            this.selected.set(new Set(changes.map((change) => change.name)));
            this.skippedOnPreview = skipped;
            this.openDialog('preview');
            return;
        }
        this.apply(text, changes, skipped);
    }

    private apply(text: string, changes: SmartPasteChange[], skipped: SmartPasteFillEvent['skipped']) {
        const byName = new Map(this.describedFields.map((item) => [item.field.name, item]));
        for (const change of changes) {
            const item = byName.get(change.name);
            if (!item) {
                continue;
            }
            item.handle.set(change.value);
            if (this.highlight() && item.element) {
                this.mark(item.element);
            }
        }
        const labels = changes.map((change) => change.label);
        this.say(this.filledMessage(labels));
        this.onFill.emit({ text, changes, skipped });
        this.cd.markForCheck();
    }

    /**
     * Highlights a filled field until it is edited.
     */
    private mark(element: HTMLElement) {
        this.highlighted.get(element)?.();
        element.setAttribute('data-p-smart-pasted', '');
        const clear = () => {
            element.removeAttribute('data-p-smart-pasted');
            element.removeEventListener('input', clear);
            element.removeEventListener('change', clear);
            this.highlighted.delete(element);
        };
        // the value written by the form dispatches no input event: only the next edit of the user clears the mark
        element.addEventListener('input', clear);
        element.addEventListener('change', clear);
        this.highlighted.set(element, clear);
    }

    private fail(error: unknown, message: string, canRetry: boolean) {
        this.status.set('error');
        this.errorText.set(message);
        this.canRetry.set(canRetry);
        this.say(message);
        this.onError.emit({ error });
    }

    private cancel() {
        this.subscription?.unsubscribe();
        this.subscription = null;
    }

    /** A value of a field as text; `asDate` reads the texts of a date field (such as the ISO texts the DateAdapter writes) as dates. */
    private display(value: unknown, options?: AIAssistFieldOption[], asDate = false): string {
        // an option is shown by its label, not its value
        const option = options?.find((item) => item.value === value);
        if (option) return option.label;
        if (value === true) return this.labelOf('yes');
        if (value === false) return this.labelOf('no');
        if (value instanceof Date || this.dateAdapter.isValid(value) || (asDate && typeof value === 'string')) {
            const date = this.dateAdapter.deserialize(value);
            // the day in the display zone of the DateAdapter, as toLocaleDateString shows it
            if (date !== null) return this.dateAdapter.format(date, { year: 'numeric', month: 'numeric', day: 'numeric' }, this.locale());
            if (value instanceof Date) return value.toLocaleDateString(this.locale());
        }
        if (Array.isArray(value)) return value.map((item) => this.display(item, options, asDate)).join(', ');
        return value === null || value === undefined ? '' : String(value);
    }

    /** A date filled into a field written as a Date: the calendar day picked by the model, at midnight in the display zone, as the DateAdapter serializes it. */
    private toFieldValue(value: unknown, item: DescribedField): unknown {
        if (item.dateFormat !== 'date') return value;
        if (Array.isArray(value)) return value.map((entry) => this.toFieldValue(entry, item));
        return value instanceof Date ? this.dateAdapter.serialize(this.dateAdapter.fromWallClockDate(value)) : value;
    }

    private formElement(): HTMLElement | null {
        const host = this.el.nativeElement as HTMLElement;
        return host.closest('form') ?? host.parentElement;
    }

    /**
     * The fields of the form, described for the model.
     */
    private describe(): DescribedField[] {
        const handles = this.handles();
        const root = this.formElement();
        const directives = Array.from(this.registry.fields).filter((directive) => !root || root.contains(directive.element));
        const settings = this.fields() ?? {};
        const described: DescribedField[] = [];
        for (const handle of handles) {
            const directive = directives.find((item) => this.directiveMatches(item, handle));
            const element = directive?.element ?? (root ? this.findElement(root, handle) : null);
            const own = { ...(directive?.settings() ?? {}), ...stripUndefined(settings[handle.name] ?? {}) };
            if (own.ignore || (element && (element as HTMLElement).hidden)) {
                continue;
            }
            const value = handle.get();
            const domType = element ? typeOfElement(element) : null;
            const options = normalizeOptions(own.options as unknown[] | undefined) ?? (element ? optionsOfElement(element) : undefined);
            const multiple = Array.isArray(value) || (element ? !!element.querySelector?.('select[multiple]') || (element as HTMLSelectElement).multiple === true : false);
            const type: AIAssistFieldType = own.type ?? domType ?? (options ? 'string' : this.dateAdapter.isValid(value) ? 'date' : typeOfValue(value));
            const field: AIAssistField = {
                name: handle.name,
                label: own.label || (element ? labelOfElement(element) : '') || humanizeName(handle.name),
                type: multiple && type !== 'array' && !options ? 'array' : type
            };
            if (own.description) field.description = own.description;
            if (options) field.options = options;
            if (multiple && options) field.multiple = true;
            if (handle.required) field.required = true;
            const nativeDate = element && element.tagName === 'INPUT' && /^date/.test((element as HTMLInputElement).type);
            described.push({ handle, field, element, dateFormat: type === 'date' ? (nativeDate || typeof value === 'string' ? 'string' : 'date') : undefined });
        }
        return described;
    }

    private directiveMatches(directive: SmartPasteField, handle: FieldHandle): boolean {
        if (directive.smartPasteName()) {
            return directive.smartPasteName() === handle.name;
        }
        if (handle.control && directive.ngControl?.control === handle.control) {
            return true;
        }
        if (handle.state && directive.signalField) {
            try {
                return directive.signalField.state() === handle.state;
            } catch {
                return false;
            }
        }
        return false;
    }

    private findElement(root: HTMLElement, handle: FieldHandle): HTMLElement | null {
        const parts = handle.name.split('.');
        const last = parts[parts.length - 1];
        const escape = (value: string) => (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(value) : value.replace(/["\\]/g, '\\$&'));
        const names = [handle.domName, handle.name, last].filter((name, index, all): name is string => !!name && all.indexOf(name) === index);
        const candidates = Array.from(root.querySelectorAll<HTMLElement>([...names.map((name) => `[name="${escape(name)}"]`), `[formcontrolname="${escape(last)}"]`].join(', ')));
        if (candidates.length <= 1 || parts.length === 1) {
            return candidates[0] ?? null;
        }
        const group = parts[parts.length - 2];
        return candidates.find((candidate) => candidate.closest(`[formgroupname="${escape(group)}"]`)) ?? candidates[0];
    }

    /**
     * The fields of the target form: a FormGroup, an NgForm or a FormGroupDirective, or a Signal Forms FieldTree.
     */
    private handles(): FieldHandle[] {
        const target = this.for() ?? this.container;
        if (!target) {
            return [];
        }
        if (typeof target === 'function') {
            return signalFormHandles(target as SignalFieldTree, '');
        }
        if (target instanceof NgForm) {
            return controlHandles(target.form, '', ngModelsOf(target));
        }
        if (target instanceof FormGroupDirective) {
            return controlHandles(target.form, '', null);
        }
        if (target instanceof ControlContainer) {
            const control = target.control;
            return control instanceof FormGroup ? controlHandles(control, '', null) : [];
        }
        if (target instanceof FormGroup) {
            return controlHandles(target, '', null);
        }
        return [];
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
        this.highlighted.forEach((clear) => clear());
        this.highlighted.clear();
    }
}

type SignalFieldTree = ((...args: any[]) => any) & Record<string, any>;

/**
 * The NgModel directives of a template-driven form, to update the bound properties too.
 */
function ngModelsOf(form: NgForm): Map<AbstractControl, NgModel> {
    const models = new Map<AbstractControl, NgModel>();
    const directives = (form as any)._directives as Iterable<NgModel> | undefined;
    if (directives) {
        for (const directive of directives) {
            if (directive?.control) {
                models.set(directive.control, directive);
            }
        }
    }
    return models;
}

function controlHandles(group: FormGroup, prefix: string, models: Map<AbstractControl, NgModel> | null): FieldHandle[] {
    const handles: FieldHandle[] = [];
    for (const [key, control] of Object.entries(group.controls)) {
        const name = prefix + key;
        if (control instanceof FormGroup) {
            handles.push(...controlHandles(control, name + '.', models));
            continue;
        }
        if (control instanceof FormArray && control.controls.some((item) => item instanceof FormGroup || item instanceof FormArray)) {
            continue;
        }
        handles.push({
            name,
            control,
            get: () => control.value,
            set: (value) => {
                if (control instanceof FormArray) {
                    return;
                }
                control.setValue(value);
                control.markAsDirty();
                models?.get(control)?.viewToModelUpdate(value);
            },
            disabled: () => control.disabled,
            dirty: () => control.dirty,
            required: control.hasValidator(Validators.required) || control.hasValidator(Validators.requiredTrue)
        });
    }
    return handles;
}

const isPlainObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date) && Object.getPrototypeOf(value) === Object.prototype;

function signalFormHandles(tree: SignalFieldTree, prefix: string): FieldHandle[] {
    let state: any;
    try {
        state = tree();
    } catch {
        return [];
    }
    const value = state?.value?.();
    if (!isPlainObject(value)) {
        return [];
    }
    const handles: FieldHandle[] = [];
    for (const key of Object.keys(value)) {
        const child = tree[key] as SignalFieldTree | undefined;
        if (typeof child !== 'function') {
            continue;
        }
        const childState: any = child();
        const childValue = childState.value();
        const name = prefix + key;
        if (isPlainObject(childValue)) {
            handles.push(...signalFormHandles(child, name + '.'));
            continue;
        }
        if (Array.isArray(childValue) && childValue.some((item) => item && typeof item === 'object')) {
            continue;
        }
        if (childState.hidden?.()) {
            continue;
        }
        handles.push({
            name,
            state: childState,
            domName: childState.name?.(),
            get: () => childState.value(),
            set: (next) => {
                childState.value.set(next);
                childState.markAsDirty?.();
            },
            disabled: () => !!(childState.disabled?.() || childState.readonly?.()),
            dirty: () => !!childState.dirty?.(),
            required: !!childState.required?.()
        });
    }
    return handles;
}

/**
 * Flattens the nested objects of an answer into dotted names: { address: { city } } gives address.city. Dotted names are kept.
 */
function flatten(values: Record<string, unknown>, prefix = ''): Record<string, unknown> {
    const flat: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(values)) {
        if (isPlainObject(value) && !('value' in value && 'label' in value)) {
            Object.assign(flat, flatten(value, prefix + key + '.'));
        } else {
            flat[prefix + key] = value;
        }
    }
    return flat;
}

function sameValue(a: unknown, b: unknown): boolean {
    if (a instanceof Date && b instanceof Date) {
        return a.getTime() === b.getTime();
    }
    if (Array.isArray(a) && Array.isArray(b)) {
        return a.length === b.length && a.every((item, index) => sameValue(item, b[index]));
    }
    return a === b;
}

function stripUndefined<T extends object>(value: T): Partial<T> {
    return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined)) as Partial<T>;
}

@NgModule({
    imports: [SmartPasteButton, SmartPasteField, SharedModule],
    exports: [SmartPasteButton, SmartPasteField, SharedModule]
})
export class SmartPasteButtonModule {}
