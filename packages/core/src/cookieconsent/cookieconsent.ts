import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    contentChildren,
    effect,
    ElementRef,
    inject,
    input,
    NgModule,
    output,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { PrimeTemplate, SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { injectLabels } from '@exhaustive-ui/core/config';
import { FocusTrap } from '@exhaustive-ui/core/focustrap';
import { ChevronRightIcon, TimesIcon } from '@exhaustive-ui/core/icons';
import { ToggleSwitch } from '@exhaustive-ui/core/toggleswitch';
import type { CookieConsentCategory, CookieConsentChangeEvent, CookieConsentLabels, CookieConsentLayout, CookieConsentMessageTemplateContext, CookieConsentPassThrough, CookieConsentPosition } from '@exhaustive-ui/core/types/cookieconsent';
import { uuid } from '@exhaustive-ui/utils';
import { CookieConsentService } from './cookieconsentservice';
import { IfConsent } from './ifconsent';
import { CookieConsentStyle } from './style/cookieconsentstyle';

/**
 * Default texts of CookieConsent, in English.
 * @group Interface
 */
export const COOKIECONSENT_DEFAULT_LABELS: CookieConsentLabels = {
    title: 'We use cookies',
    message: 'We use cookies to make this site work and, with your consent, to measure its audience and personalize content. You can accept them all, reject them all or choose by purpose, and change your mind at any time.',
    policyLink: 'Privacy policy',
    acceptAll: 'Accept all',
    rejectAll: 'Reject all',
    customize: 'Customize',
    preferencesTitle: 'Cookie preferences',
    preferencesMessage: 'Choose the cookies you allow. Strictly necessary cookies are always on: the site cannot work without them.',
    save: 'Save choices',
    close: 'Close',
    alwaysActive: 'Always active',
    serviceName: 'Name',
    serviceProvider: 'Provider',
    servicePurpose: 'Purpose',
    serviceDuration: 'Duration',
    reopen: 'Cookie preferences',
    saved: 'Your cookie choices have been saved.',
    necessaryCategory: 'Strictly necessary'
};

/**
 * CookieConsent asks the visitor for consent per purpose with a banner where rejecting is as easy as accepting, a preferences dialog with a switch per category,
 * and keeps the choice with its date and revision. Use it with `provideCookieConsent` and the `CookieConsentService`.
 * @group Components
 */
@Component({
    selector: 'p-cookie-consent, p-cookieconsent',
    standalone: true,
    imports: [NgTemplateOutlet, FormsModule, SharedModule, BindModule, FocusTrap, ToggleSwitch, ChevronRightIcon, TimesIcon],
    template: `
        @if (isBrowser) {
            @if (bannerVisible()) {
                @if (layout() === 'modal') {
                    <div [class]="cx('mask')" [pBind]="ptm('mask')"></div>
                }
                <div
                    #banner
                    [class]="cx('banner')"
                    [attr.role]="layout() === 'bar' ? 'region' : 'dialog'"
                    [attr.aria-modal]="bannerTrapped() ? 'true' : null"
                    [attr.aria-labelledby]="id + '_title'"
                    [attr.aria-describedby]="id + '_message'"
                    tabindex="-1"
                    pFocusTrap
                    [pFocusTrapDisabled]="!bannerTrapped()"
                    [attr.data-p]="dataP()"
                    [pBind]="ptm('banner')"
                >
                    <div [class]="cx('content')" [pBind]="ptm('content')">
                        <h2 [id]="id + '_title'" [class]="cx('title')" [pBind]="ptm('title')">{{ mergedLabels().title }}</h2>
                        <p [id]="id + '_message'" [class]="cx('message')" [pBind]="ptm('message')">
                            @if (messageTemplate() || _messageTemplate(); as template) {
                                <ng-container *ngTemplateOutlet="template; context: messageContext()" />
                            } @else {
                                {{ mergedLabels().message }}
                            }
                            @if (policyUrl()) {
                                {{ ' ' }}<a [href]="policyUrl()" [class]="cx('policyLink')" [pBind]="ptm('policyLink')">{{ mergedLabels().policyLink }}</a>
                            }
                        </p>
                    </div>
                    <div [class]="cx('actions')" [pBind]="ptm('actions')">
                        <button type="button" [class]="cx('button')" data-action="acceptAll" (click)="acceptAll()" [pBind]="ptm('button')">{{ mergedLabels().acceptAll }}</button>
                        <button type="button" [class]="cx('button')" data-action="rejectAll" (click)="rejectAll()" [pBind]="ptm('button')">{{ mergedLabels().rejectAll }}</button>
                        <button type="button" [class]="cx('button')" data-action="customize" aria-haspopup="dialog" (click)="customize()" [pBind]="ptm('button')">{{ mergedLabels().customize }}</button>
                    </div>
                </div>
            }
            @if (preferencesVisible()) {
                <div [class]="cx('mask')" (click)="closePreferences()" [pBind]="ptm('mask')"></div>
                <div
                    #preferences
                    [class]="cx('preferences')"
                    role="dialog"
                    aria-modal="true"
                    [attr.aria-labelledby]="id + '_prefs_title'"
                    [attr.aria-describedby]="id + '_prefs_message'"
                    pFocusTrap
                    (keydown.escape)="onPreferencesEscape($event)"
                    [pBind]="ptm('preferences')"
                >
                    <div [class]="cx('preferencesHeader')" [pBind]="ptm('preferencesHeader')">
                        <h2 [id]="id + '_prefs_title'" [class]="cx('title')" tabindex="-1" [pBind]="ptm('title')">{{ mergedLabels().preferencesTitle }}</h2>
                        <button type="button" [class]="cx('closeButton')" [attr.aria-label]="mergedLabels().close" (click)="closePreferences()" [pBind]="ptm('closeButton')">
                            <svg data-p-icon="times" aria-hidden="true" />
                        </button>
                    </div>
                    <div [class]="cx('preferencesContent')" [pBind]="ptm('preferencesContent')">
                        <p [id]="id + '_prefs_message'" [class]="cx('message')" [pBind]="ptm('message')">
                            {{ mergedLabels().preferencesMessage }}
                            @if (policyUrl()) {
                                {{ ' ' }}<a [href]="policyUrl()" [class]="cx('policyLink')" [pBind]="ptm('policyLink')">{{ mergedLabels().policyLink }}</a>
                            }
                        </p>
                        <ul [class]="cx('categories')" [pBind]="ptm('categories')">
                            @for (category of categories(); track category.id; let i = $index) {
                                <li [class]="cx('category')" [attr.data-category]="category.id" [pBind]="ptm('category')">
                                    <div [class]="cx('categoryHeader')" [pBind]="ptm('categoryHeader')">
                                        <button
                                            type="button"
                                            [class]="cx('categoryToggle')"
                                            [attr.aria-expanded]="isExpanded(category.id)"
                                            [attr.aria-controls]="id + '_cat_' + i + '_content'"
                                            (click)="toggleExpanded(category.id)"
                                            [pBind]="ptm('categoryToggle')"
                                        >
                                            <svg data-p-icon="chevron-right" [class]="cx('categoryToggleIcon')" aria-hidden="true" />
                                            <span [id]="id + '_cat_' + i + '_label'">{{ categoryLabel(category) }}</span>
                                        </button>
                                        @if (category.required) {
                                            <span [class]="cx('categoryRequired')" [pBind]="ptm('categoryRequired')">{{ mergedLabels().alwaysActive }}</span>
                                        }
                                        <p-toggle-switch
                                            [inputId]="id + '_cat_' + i + '_switch'"
                                            [ariaLabelledBy]="id + '_cat_' + i + '_label'"
                                            [ngModelOptions]="{ standalone: true }"
                                            [ngModel]="!!category.required || !!draft()[category.id]"
                                            [disabled]="!!category.required"
                                            [unstyled]="unstyled()"
                                            (ngModelChange)="setDraft(category.id, $event)"
                                        />
                                    </div>
                                    <div [id]="id + '_cat_' + i + '_content'" [class]="cx('categoryContent')" [hidden]="!isExpanded(category.id)" [pBind]="ptm('categoryContent')">
                                        @if (category.description) {
                                            <p [class]="cx('categoryDescription')">{{ category.description }}</p>
                                        }
                                        @if (category.services?.length) {
                                            <div [class]="cx('servicesWrapper')">
                                                <table [class]="cx('servicesTable')" [pBind]="ptm('servicesTable')">
                                                    <caption class="p-hidden-accessible">
                                                        {{
                                                            categoryLabel(category)
                                                        }}
                                                    </caption>
                                                    <thead>
                                                        <tr>
                                                            <th scope="col">{{ mergedLabels().serviceName }}</th>
                                                            <th scope="col">{{ mergedLabels().serviceProvider }}</th>
                                                            <th scope="col">{{ mergedLabels().servicePurpose }}</th>
                                                            <th scope="col">{{ mergedLabels().serviceDuration }}</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        @for (service of category.services; track $index) {
                                                            <tr>
                                                                <th scope="row">{{ service.name }}</th>
                                                                <td>{{ service.provider }}</td>
                                                                <td>{{ service.purpose }}</td>
                                                                <td>{{ service.duration }}</td>
                                                            </tr>
                                                        }
                                                    </tbody>
                                                </table>
                                            </div>
                                        }
                                    </div>
                                </li>
                            }
                        </ul>
                    </div>
                    <div [class]="cx('preferencesFooter')" [pBind]="ptm('preferencesFooter')">
                        <button type="button" [class]="cx('button')" data-action="acceptAll" (click)="acceptAll()" [pBind]="ptm('button')">{{ mergedLabels().acceptAll }}</button>
                        <button type="button" [class]="cx('button')" data-action="rejectAll" (click)="rejectAll()" [pBind]="ptm('button')">{{ mergedLabels().rejectAll }}</button>
                        <button type="button" [class]="cx('button')" data-action="save" (click)="savePreferences()" [pBind]="ptm('button')">{{ mergedLabels().save }}</button>
                    </div>
                </div>
            }
            @if (reopenButton() && hasDecided() && !preferencesVisible()) {
                <button #reopen type="button" [class]="cx('reopenButton')" [attr.aria-label]="mergedLabels().reopen" [attr.title]="mergedLabels().reopen" aria-haspopup="dialog" (click)="customize()" [pBind]="ptm('reopenButton')">
                    <svg [class]="cx('reopenIcon')" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false">
                        <path
                            d="M21.6 11.2a3 3 0 0 1-3.3-2.6 3 3 0 0 1-3.6-3.5A3 3 0 0 1 12.9 2 10 10 0 1 0 22 12.2a3 3 0 0 1-.4-1ZM12 20a8 8 0 0 1-.9-16 5 5 0 0 0 2.4 3.6 5 5 0 0 0 4.3 3.4 5 5 0 0 0 2.2 1.9A8 8 0 0 1 12 20Zm-3.5-9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm.5 5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm5 1a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
                        />
                    </svg>
                </button>
            }
            <div class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [CookieConsentStyle, { provide: PARENT_INSTANCE, useExisting: CookieConsent }],
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class CookieConsent extends BaseComponent<CookieConsentPassThrough> {
    componentName = 'CookieConsent';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(CookieConsentStyle);

    /** The consent service in use: the one of `provideCookieConsent`, or the root one. */
    readonly service = inject(CookieConsentService);

    /**
     * Layout of the banner: a bar along an edge, a box in a corner, or a modal dialog in the center.
     * @defaultValue 'bar'
     * @group Props
     */
    readonly layout = input<CookieConsentLayout>('bar');
    /**
     * Position of the banner: `top` or `bottom` for the bar, a corner for the box. The modal is centered.
     * @group Props
     */
    readonly position = input<CookieConsentPosition | undefined>(undefined);
    /**
     * Places the banner and the preferences inside the nearest positioned ancestor instead of the viewport, such as a preview or a demo. The banner
     * then never takes the focus by itself.
     * @defaultValue false
     * @group Props
     */
    readonly inline = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * URL of the privacy policy, linked from the banner and the preferences.
     * @group Props
     */
    readonly policyUrl = input<string | undefined>(undefined);
    /**
     * Shows a small floating button that reopens the preferences once the visitor has decided.
     * @defaultValue false
     * @group Props
     */
    readonly reopenButton = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Texts of the component, merged with the `cookieConsent` texts of the translation and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<CookieConsentLabels> | undefined>(undefined);
    /**
     * Emits every change of the choices, including a reset.
     * @param {CookieConsentChangeEvent} event - the new consent, the record and the granted and revoked categories.
     * @group Emits
     */
    readonly consentChange = output<CookieConsentChangeEvent>();
    /**
     * Emits the first choice of the visitor for the current revision.
     * @param {CookieConsentChangeEvent} event - the new consent and its record.
     * @group Emits
     */
    readonly firstConsent = output<CookieConsentChangeEvent>();
    /**
     * Template of the message of the banner, in place of the message label.
     * @param {CookieConsentMessageTemplateContext} context - message context.
     * @see {@link CookieConsentMessageTemplateContext}
     * @group Templates
     */
    readonly messageTemplate = contentChild<TemplateRef<CookieConsentMessageTemplateContext>>('message', { descendants: false });

    readonly templates = contentChildren(PrimeTemplate);

    readonly _messageTemplate = computed<TemplateRef<CookieConsentMessageTemplateContext> | undefined>(() => this.templates().find((t) => t.getType() === 'message')?.template);

    readonly bannerViewChild = viewChild<ElementRef<HTMLElement>>('banner');

    readonly preferencesViewChild = viewChild<ElementRef<HTMLElement>>('preferences');

    readonly reopenViewChild = viewChild<ElementRef<HTMLElement>>('reopen');

    readonly isBrowser = isPlatformBrowser(this.platformId);

    readonly id = uuid('pn_id_');

    readonly categories = this.service.categories;

    readonly hasDecided = this.service.hasDecided;

    readonly preferencesVisible = this.service.preferencesVisible;

    /** Whether the banner shows: before the visitor decides, hidden while the preferences are open. */
    readonly bannerVisible = computed(() => !this.service.hasDecided() && !this.service.preferencesVisible());

    /** The modal layout keeps the focus, except inline. */
    readonly bannerTrapped = computed(() => this.layout() === 'modal' && !this.inline());

    /** Choices being edited in the preferences, by category id. */
    readonly draft = signal<Record<string, boolean>>({});

    readonly expanded = signal<ReadonlySet<string>>(new Set());

    readonly announcement = signal('');

    /** Texts in use: the `labels` input, then the `cookieConsent` section of the translation, then the English defaults. */
    readonly mergedLabels = injectLabels<CookieConsentLabels>('cookieConsent', COOKIECONSENT_DEFAULT_LABELS, this.labels);

    readonly messageContext = computed<CookieConsentMessageTemplateContext>(() => ({ $implicit: this.categories(), labels: this.mergedLabels() }));

    /** Position in use: the input, or `bottom` for the bar and `bottom-end` for the box. */
    readonly resolvedPosition = computed<CookieConsentPosition | 'center'>(() => {
        const layout = this.layout();
        const position = this.position();

        if (layout === 'modal') return 'center';
        if (layout === 'bar') return position === 'top' || position?.startsWith('top') ? 'top' : 'bottom';

        return position && position.includes('-') ? position : position === 'top' ? 'top-end' : 'bottom-end';
    });

    readonly dataP = computed(() =>
        this.cn({
            [this.layout()]: true,
            [this.resolvedPosition()]: true,
            inline: this.inline()
        })
    );

    /** Element focused before the preferences or the modal banner opened, focused again when they close. */
    private returnFocus: HTMLElement | null = null;

    private wasPreferencesVisible = false;

    private wasBannerVisible = false;

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        this.service.consentChange.pipe(takeUntilDestroyed()).subscribe((event) => {
            this.consentChange.emit(event);
            if (event.first) this.firstConsent.emit(event);
        });

        effect(() => {
            const preferences = this.service.preferencesVisible();
            const banner = this.bannerVisible();

            untracked(() => this.onVisibilityChange(preferences, banner));
        });
    }

    acceptAll(): void {
        this.focusAfterDecision();
        this.service.acceptAll();
        this.announce();
    }

    rejectAll(): void {
        this.focusAfterDecision();
        this.service.rejectAll();
        this.announce();
    }

    customize(): void {
        this.service.showPreferences();
    }

    savePreferences(): void {
        this.focusAfterDecision();
        this.service.save(this.draft());
        this.announce();
    }

    closePreferences(): void {
        this.service.hidePreferences();
    }

    onPreferencesEscape(event: Event): void {
        event.preventDefault();
        event.stopPropagation();
        this.closePreferences();
    }

    setDraft(id: string, value: boolean): void {
        this.draft.update((draft) => ({ ...draft, [id]: !!value }));
    }

    isExpanded(id: string): boolean {
        return this.expanded().has(id);
    }

    toggleExpanded(id: string): void {
        this.expanded.update((set) => {
            const next = new Set(set);

            if (next.has(id)) next.delete(id);
            else next.add(id);

            return next;
        });
    }

    private onVisibilityChange(preferences: boolean, banner: boolean): void {
        if (!this.isBrowser) return;

        const preferencesOpened = preferences && !this.wasPreferencesVisible;
        const preferencesClosed = !preferences && this.wasPreferencesVisible;
        const bannerShown = banner && !this.wasBannerVisible;

        this.wasPreferencesVisible = preferences;
        this.wasBannerVisible = banner;

        if (preferencesOpened) {
            // No optional category is pre-ticked: the draft starts from the current choices, all off before a first choice.
            this.draft.set({ ...this.service.consent() });
            this.returnFocus = this.activeElement() ?? this.returnFocus;
            this.afterRender(() => this.preferencesViewChild()?.nativeElement.querySelector<HTMLElement>('h2')?.focus());
        } else if (preferencesClosed) {
            this.afterRender(() => {
                const target = this.returnFocus;

                // Back to the banner when it shows again, otherwise to where the focus was.
                if (this.bannerVisible()) this.bannerViewChild()?.nativeElement.querySelector<HTMLElement>('[data-action="customize"]')?.focus();
                else if (target && target.isConnected && target !== this.document.body) target.focus();
                else this.reopenViewChild()?.nativeElement.focus();
                this.returnFocus = null;
            });
        } else if (bannerShown && this.bannerTrapped()) {
            this.returnFocus = this.activeElement();
            this.afterRender(() => this.bannerViewChild()?.nativeElement.focus());
        }
    }

    /** A decision removes the banner or the preferences: when the focus is inside, it moves back to where it was before, or to the reopen button. */
    private focusAfterDecision(): void {
        if (!this.isBrowser) return;

        const active = this.activeElement();
        const inside = !!active && this.el.nativeElement.contains(active);

        if (!inside) return;

        const target = this.returnFocus;

        this.returnFocus = null;
        this.wasPreferencesVisible = false;
        this.afterRender(() => {
            if (target && target.isConnected && !this.el.nativeElement.contains(target)) target.focus();
            else this.reopenViewChild()?.nativeElement.focus();
        });
    }

    /** Name of a category: its own label, or the translated name of the default strictly necessary category. */
    categoryLabel(category: CookieConsentCategory): string {
        return category.label || (category.required ? this.mergedLabels().necessaryCategory : category.id);
    }

    private announce(): void {
        const saved = this.mergedLabels().saved;

        // A different text each time, so that a second save is announced too.
        this.announcement.update((current) => (current === saved ? `${saved} ` : saved));
    }

    private activeElement(): HTMLElement | null {
        const active = this.document.activeElement as HTMLElement | null;

        return active && active !== this.document.body ? active : null;
    }

    private afterRender(fn: () => void): void {
        afterNextRender(fn, { injector: this.injector });
    }
}

@NgModule({
    imports: [CookieConsent, IfConsent, SharedModule],
    exports: [CookieConsent, IfConsent, SharedModule]
})
export class CookieConsentModule {}
