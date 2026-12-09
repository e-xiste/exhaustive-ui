import { LiveAnnouncer } from '@angular/cdk/a11y';
import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, Directive, inject, input, NgModule, numberAttribute, output, signal, TemplateRef, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { injectLabels, injectTranslation } from '@exhaustive-ui/core/config';
import { Button } from '@exhaustive-ui/core/button';
import { Tooltip } from '@exhaustive-ui/core/tooltip';
import type { ButtonSeverity } from '@exhaustive-ui/core/types/button';
import type { CopyButtonCopyEvent, CopyButtonErrorEvent, CopyButtonIconTemplateContext, CopyButtonLabels, CopyButtonState, CopyButtonTarget, CopyButtonValue } from '@exhaustive-ui/core/types/copybutton';
import { resolveCopyTarget, resolveCopyValue, textOfElement, writeToClipboard } from './clipboard';
import { CopyButtonStyle } from './style/copybuttonstyle';

/**
 * Default texts of CopyButton and CopyToClipboard.
 * @group Constants
 */
export const COPYBUTTON_DEFAULT_LABELS: CopyButtonLabels = {
    copy: 'Copy',
    copied: 'Copied',
    failed: 'Copy failed'
};

const ICONS: Record<CopyButtonState, string> = {
    idle: 'M9 9h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2zM5 15a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2',
    copied: 'M5 12l5 5L20 7',
    failed: 'M18 6L6 18M6 6l12 12'
};

interface CopySources {
    text: string | Promise<string>;
    html: string | Promise<string> | null;
}

/**
 * Copies the sources to the clipboard and returns the copied texts.
 */
async function copySources(document: Document, sources: CopySources): Promise<{ text: string; html?: string }> {
    await writeToClipboard(document, sources.text, sources.html);
    const text = await sources.text;
    return sources.html === null ? { text } : { text, html: await sources.html };
}

function stripUndefined<T extends object>(value: T | null | undefined): Partial<T> {
    return Object.fromEntries(Object.entries(value ?? {}).filter(([, entry]) => entry !== undefined)) as Partial<T>;
}

/**
 * Shared state of the button and the directive: labels from the translation and the input, feedback timer and announcements.
 */
abstract class CopyBase extends BaseComponent {
    private readonly translation = injectTranslation();

    readonly state = signal<CopyButtonState>('idle');

    protected pending = false;

    private feedbackTimer?: ReturnType<typeof setTimeout>;

    abstract readonly customLabels: () => Partial<CopyButtonLabels> | null | undefined;

    abstract readonly duration: () => number;

    abstract readonly announces: () => boolean;

    /**
     * Texts of the component: the labels input, then the `copyButton` section of the translation, then the older `aria.copy`, `aria.copied` and `aria.copyFailed` keys, then English.
     */
    readonly mergedLabels = injectLabels<CopyButtonLabels>('copyButton', COPYBUTTON_DEFAULT_LABELS, () => {
        const section = (this.translation().copyButton ?? {}) as Partial<CopyButtonLabels>;
        const aria = this.translation().aria;
        // The older flat keys apply only where the section leaves a text unset, and the labels input wins over both.
        return {
            copy: section.copy === undefined ? aria?.copy : undefined,
            copied: section.copied === undefined ? aria?.copied : undefined,
            failed: section.failed === undefined ? aria?.copyFailed : undefined,
            ...stripUndefined(this.customLabels())
        };
    });

    /**
     * Text of the current state: the copy, copied or failed label.
     */
    readonly currentLabel = computed(() => {
        const labels = this.mergedLabels();
        const state = this.state();
        return state === 'copied' ? labels.copied : state === 'failed' ? labels.failed : labels.copy;
    });

    protected abstract announce(message: string): void;

    protected async run(sources: () => CopySources, event: Event | undefined, emitCopied: (e: CopyButtonCopyEvent) => void, emitError: (e: CopyButtonErrorEvent) => void): Promise<boolean> {
        if (this.pending || !isPlatformBrowser(this.platformId)) {
            return false;
        }
        this.pending = true;
        try {
            const result = await copySources(this.document, sources());
            this.feedback('copied');
            emitCopied({ ...result, originalEvent: event });
            return true;
        } catch (error) {
            this.feedback('failed');
            emitError({ error, originalEvent: event });
            return false;
        } finally {
            this.pending = false;
        }
    }

    private feedback(state: CopyButtonState) {
        clearTimeout(this.feedbackTimer);
        const duration = this.duration();
        if (duration > 0) {
            this.state.set(state);
            this.feedbackTimer = setTimeout(() => this.state.set('idle'), duration);
        } else {
            this.state.set('idle');
        }
        if (this.announces()) {
            const labels = this.mergedLabels();
            this.announce(state === 'copied' ? labels.copied : labels.failed);
        }
    }

    /**
     * Returns to the idle state, before the end of the feedback.
     * @group Method
     */
    reset() {
        clearTimeout(this.feedbackTimer);
        this.state.set('idle');
    }

    onDestroy() {
        clearTimeout(this.feedbackTimer);
    }
}

/**
 * CopyButton copies a text to the clipboard: a value, a function that returns it, maybe asynchronously, or the text of a target element such as an input or a code block, optionally with an HTML version for a rich copy. The icon turns into a check for a moment and the result is announced to screen readers.
 * @group Components
 */
@Component({
    selector: 'p-copy-button, p-copybutton',
    standalone: true,
    imports: [NgTemplateOutlet, Button, Tooltip, BindModule, SharedModule],
    template: `
        @if (tooltip()) {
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
                [severity]="severity()"
                [variant]="variant()"
                [size]="size()"
                [rounded]="rounded()"
                [raised]="raised()"
                [disabled]="disabled()"
                [tabindex]="tabindex()"
                [autofocus]="autofocus()"
                [pt]="ptm('pcButton')"
                [unstyled]="unstyled()"
                (onClick)="copy($event)"
            >
                <ng-template #icon let-iconClass="class">
                    @if (iconTemplate()) {
                        <ng-container *ngTemplateOutlet="iconTemplate()!; context: iconContext(iconClass)" />
                    } @else {
                        <svg
                            [class]="cn(iconClass, cx('icon'))"
                            viewBox="0 0 24 24"
                            fill="none"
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
    providers: [CopyButtonStyle, { provide: PARENT_INSTANCE, useExisting: CopyButton }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        '[attr.data-p-state]': 'state()'
    },
    hostDirectives: [Bind]
})
export class CopyButton extends CopyBase {
    componentName = 'CopyButton';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(CopyButtonStyle);

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
    }

    /******************** Inputs ********************/

    /**
     * Text to copy, or a function called on each copy that returns it, maybe as a promise. Ignored when target is set.
     * @group Props
     */
    readonly value = input<CopyButtonValue>();
    /**
     * Element whose text is copied when the button is clicked: an element or template reference, an ElementRef or a CSS selector. The value of an input, a textarea or a select is copied, the text content of any other element.
     * @group Props
     */
    readonly target = input<CopyButtonTarget>();
    /**
     * HTML version of the text, or a function that returns it, for a rich copy: pasted into a document or a mail, it keeps its formatting, while editors of plain text receive the value.
     * @group Props
     */
    readonly html = input<CopyButtonValue>();
    /**
     * Duration of the visual feedback, the check icon and the copied text, in milliseconds. 0 disables it; the result is still announced.
     * @defaultValue 2000
     * @group Props
     */
    readonly feedbackDuration = input<number, unknown>(2000, { transform: numberAttribute });
    /**
     * Whether the button only shows the icon. Its text is then its accessible name.
     * @defaultValue false
     * @group Props
     */
    readonly iconOnly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether a tooltip shows the text of the button on hover and focus, useful with iconOnly.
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
     * When present, it specifies that the button should automatically get focus on load.
     * @defaultValue false
     * @group Props
     */
    readonly autofocus = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Accessible name of the button in the idle state, such as "Copy the API key". With a visible text, it has to contain that text.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Whether the result is announced to screen readers through a polite live region.
     * @defaultValue true
     * @group Props
     */
    readonly announceResult = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Texts of the component, merged with the translation and the defaults.
     * @group Props
     */
    readonly labels = input<Partial<CopyButtonLabels> | null | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the text has been copied.
     * @param {CopyButtonCopyEvent} event - Copy event.
     * @group Emits
     */
    readonly copied = output<CopyButtonCopyEvent>();
    /**
     * Callback to invoke when the copy failed: clipboard refused, value function that threw or rejected.
     * @param {CopyButtonErrorEvent} event - Error event.
     * @group Emits
     */
    readonly copyError = output<CopyButtonErrorEvent>();

    /******************** Templates ********************/

    /**
     * Custom icon template.
     * @param {CopyButtonIconTemplateContext} context - icon context.
     * @see {@link CopyButtonIconTemplateContext}
     * @group Templates
     */
    readonly iconTemplate = contentChild<TemplateRef<CopyButtonIconTemplateContext>>('icon', { descendants: false });

    /******************** State ********************/

    readonly customLabels = () => this.labels();

    readonly duration = () => this.feedbackDuration();

    readonly announces = () => this.announceResult();

    readonly announcement = signal('');

    private announceToggle = false;

    readonly iconPath = computed(() => ICONS[this.state()]);

    /**
     * Accessible name of the button: the ariaLabel input or the text when idle, the state text otherwise. With a visible text, only the ariaLabel input is set.
     */
    readonly accessibleName = computed<string | undefined>(() => {
        const idle = this.state() === 'idle';
        if (this.iconOnly()) {
            return (idle && this.ariaLabel()) || this.currentLabel();
        }
        return (idle && this.ariaLabel()) || undefined;
    });

    readonly tooltipText = computed<string | undefined>(() => (this.tooltip() ? (this.state() === 'idle' && this.ariaLabel()) || this.currentLabel() : undefined));

    readonly dataP = computed(() => this.cn({ [this.state()]: this.state() !== 'idle', 'icon-only': this.iconOnly() }));

    iconContext(iconClass: string): CopyButtonIconTemplateContext {
        const state = this.state();
        return { $implicit: state, state, class: this.cn(iconClass, this.cx('icon')) ?? '' };
    }

    /******************** Actions ********************/

    /**
     * Copies the value, or the text of the target, to the clipboard. Called by a click on the button.
     * @param {Event} event - Browser event, optional.
     * @returns Whether the text was copied.
     * @group Method
     */
    copy(event?: Event): Promise<boolean> {
        if (this.disabled()) {
            return Promise.resolve(false);
        }
        return this.run(
            () => ({
                text: this.target() ? textOfElement(resolveCopyTarget(this.document, this.target())) : resolveCopyValue(this.value()),
                html: this.html() !== undefined && this.html() !== null ? resolveCopyValue(this.html()) : null
            }),
            event,
            (e) => this.copied.emit(e),
            (e) => this.copyError.emit(e)
        );
    }

    protected announce(message: string) {
        // a trailing space alternates so that the same message is announced again
        this.announceToggle = !this.announceToggle;
        this.announcement.set(message + (this.announceToggle ? '' : ' '));
    }
}

const NATIVE_INTERACTIVE = new Set(['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY']);

/**
 * CopyToClipboard copies a text when its host is clicked: any element, such as a button, a link or a code sample. The value is the directive's value, a target or the text of the host itself; the result is announced to screen readers and the host has a data-p-copy-state attribute during the feedback.
 * @group Components
 */
@Directive({
    selector: '[pCopyToClipboard]',
    exportAs: 'pCopyToClipboard',
    standalone: true,
    host: {
        '[attr.role]': "interactive ? hostRole : 'button'",
        '[attr.tabindex]': "interactive ? hostTabindex : copyDisabled() ? '-1' : '0'",
        '[attr.aria-disabled]': '!interactive && copyDisabled() ? true : null',
        '[attr.data-p-copy-state]': "state() === 'idle' ? null : state()",
        '(click)': 'copy($event)',
        '(keydown)': 'onKeydown($event)'
    }
})
export class CopyToClipboard extends CopyBase {
    private readonly liveAnnouncer = inject(LiveAnnouncer);

    /**
     * Whether the host is a button, link or form field, which have their own role and keyboard support. Other elements get the button role and enter the tab order.
     */
    readonly interactive: boolean;

    /**
     * Role and tabindex written on the host, kept as they are.
     */
    readonly hostRole: string | null;

    readonly hostTabindex: string | null;

    constructor() {
        super();
        const host = this.el.nativeElement as HTMLElement;
        this.hostRole = host.getAttribute?.('role') ?? null;
        this.hostTabindex = host.getAttribute?.('tabindex') ?? null;
        this.interactive = NATIVE_INTERACTIVE.has(host.tagName?.toUpperCase()) || this.hostRole !== null || this.hostTabindex !== null;
    }

    /**
     * Text to copy, or a function that returns it, maybe as a promise. When empty and without copyTarget, the text of the host is copied.
     * @group Props
     */
    readonly value = input<CopyButtonValue>(undefined, { alias: 'pCopyToClipboard' });
    /**
     * Element whose text is copied: an element or template reference, an ElementRef or a CSS selector.
     * @group Props
     */
    readonly copyTarget = input<CopyButtonTarget>();
    /**
     * HTML version of the text, or a function that returns it, for a rich copy.
     * @group Props
     */
    readonly copyHtml = input<CopyButtonValue>();
    /**
     * Duration of the data-p-copy-state attribute after a copy, in milliseconds.
     * @defaultValue 2000
     * @group Props
     */
    readonly copyFeedbackDuration = input<number, unknown>(2000, { transform: numberAttribute });
    /**
     * Whether the result is announced to screen readers.
     * @defaultValue true
     * @group Props
     */
    readonly copyAnnounce = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * When present, clicks do not copy.
     * @defaultValue false
     * @group Props
     */
    readonly copyDisabled = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Texts announced to screen readers, merged with the translation and the defaults.
     * @group Props
     */
    readonly copyLabels = input<Partial<CopyButtonLabels> | null | undefined>();

    /**
     * Callback to invoke when the text has been copied.
     * @param {CopyButtonCopyEvent} event - Copy event.
     * @group Emits
     */
    readonly copied = output<CopyButtonCopyEvent>();
    /**
     * Callback to invoke when the copy failed.
     * @param {CopyButtonErrorEvent} event - Error event.
     * @group Emits
     */
    readonly copyError = output<CopyButtonErrorEvent>();

    readonly customLabels = () => this.copyLabels();

    readonly duration = () => this.copyFeedbackDuration();

    readonly announces = () => this.copyAnnounce();

    onKeydown(event: KeyboardEvent) {
        if (this.interactive || event.target !== this.el.nativeElement) {
            return;
        }
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.copy(event);
        }
    }

    /**
     * Copies the value, the text of the target or the text of the host.
     * @param {Event} event - Browser event, optional.
     * @returns Whether the text was copied.
     * @group Method
     */
    copy(event?: Event): Promise<boolean> {
        if (this.copyDisabled()) {
            return Promise.resolve(false);
        }
        return this.run(
            () => {
                const value = this.value();
                const target = this.copyTarget();
                const html = this.copyHtml();
                const text = target ? textOfElement(resolveCopyTarget(this.document, target)) : value === undefined || value === null || value === '' ? textOfElement(this.el.nativeElement) : resolveCopyValue(value);
                return { text, html: html !== undefined && html !== null ? resolveCopyValue(html) : null };
            },
            event,
            (e) => this.copied.emit(e),
            (e) => this.copyError.emit(e)
        );
    }

    protected announce(message: string) {
        this.liveAnnouncer.announce(message, 'polite');
    }
}

@NgModule({
    imports: [CopyButton, CopyToClipboard, SharedModule],
    exports: [CopyButton, CopyToClipboard, SharedModule]
})
export class CopyButtonModule {}
