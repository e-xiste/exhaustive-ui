import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom pass-through(pt) options.
 * @template I Type of instance.
 *
 * @see {@link CookieConsent.pt}
 * @group Interface
 */
export interface CookieConsentPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element, the host.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the backdrop of the modal layout and of the preferences.
     */
    mask?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the banner, a region or a dialog depending on the layout.
     */
    banner?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the content of the banner, the title and the message.
     */
    content?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the titles of the banner and of the preferences.
     */
    title?: PassThroughOption<HTMLHeadingElement, I>;
    /**
     * Used to pass attributes to the messages of the banner and of the preferences.
     */
    message?: PassThroughOption<HTMLParagraphElement, I>;
    /**
     * Used to pass attributes to the link to the privacy policy.
     */
    policyLink?: PassThroughOption<HTMLAnchorElement, I>;
    /**
     * Used to pass attributes to the groups of buttons.
     */
    actions?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the buttons: accept all, reject all, customize and save.
     */
    button?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the preferences dialog.
     */
    preferences?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the header of the preferences.
     */
    preferencesHeader?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the close button of the preferences.
     */
    closeButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the scrollable body of the preferences.
     */
    preferencesContent?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the list of categories.
     */
    categories?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to each category.
     */
    category?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the header of each category, with its toggle button and its switch.
     */
    categoryHeader?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the button that shows the details of a category.
     */
    categoryToggle?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the "always active" text of a required category.
     */
    categoryRequired?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the details of a category, its description and its services.
     */
    categoryContent?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the table of the services of a category.
     */
    servicesTable?: PassThroughOption<HTMLTableElement, I>;
    /**
     * Used to pass attributes to the footer of the preferences.
     */
    preferencesFooter?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the button that reopens the preferences once the visitor has decided.
     */
    reopenButton?: PassThroughOption<HTMLButtonElement, I>;
}

/**
 * Defines valid pass-through options in CookieConsent.
 * @see {@link CookieConsentPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type CookieConsentPassThrough<I = unknown> = PassThrough<I, CookieConsentPassThroughOptions<I>>;

/**
 * A service or a cookie of a category, one row of the table in the preferences.
 * @group Interface
 */
export interface CookieConsentServiceEntry {
    /**
     * Name of the service or of the cookie, such as "Matomo" or "_pk_id".
     */
    name: string;
    /**
     * Company or site that sets it.
     */
    provider?: string;
    /**
     * What it is used for.
     */
    purpose?: string;
    /**
     * How long it is kept, such as "13 months".
     */
    duration?: string;
    /**
     * Names of the cookies it sets, deleted when the category is refused or withdrawn. A name that ends with `*` matches every cookie that starts with it, such as `_ga*`.
     */
    cookies?: string[];
}

/**
 * A purpose the visitor can accept or refuse, such as analytics or advertising.
 * @group Interface
 */
export interface CookieConsentCategory {
    /**
     * Identifier of the category, used by `pIfConsent`, `data-consent-category` and the stored choices.
     */
    id: string;
    /**
     * Name shown to the visitor.
     */
    label: string;
    /**
     * Description shown in the preferences.
     */
    description?: string;
    /**
     * Whether the category is always on, such as the strictly necessary cookies: its switch is checked and disabled.
     */
    required?: boolean;
    /**
     * Services or cookies of the category, listed in the preferences.
     */
    services?: CookieConsentServiceEntry[];
}

/**
 * Where the choices are stored.
 * - `cookie`: a first-party cookie, also readable by the server.
 * - `localStorage`: the local storage of the browser, with the expiry date stored alongside.
 * - `memory`: nowhere, the choices are lost on reload; for demos and tests.
 * @group Types
 */
export type CookieConsentStorage = 'cookie' | 'localStorage' | 'memory';

/**
 * Consent types of the Google consent mode v2.
 * @group Types
 */
export type CookieConsentGoogleConsentType = 'ad_storage' | 'analytics_storage' | 'ad_user_data' | 'ad_personalization' | 'functionality_storage' | 'personalization_storage' | 'security_storage';

/**
 * Maps each consent type of the Google consent mode to the id of the category that grants it, such as `{ analytics_storage: 'analytics', ad_storage: 'marketing' }`.
 * @group Types
 */
export type CookieConsentGoogleConsentMode = Partial<Record<CookieConsentGoogleConsentType, string>>;

/**
 * Options of the cookie that stores the choices, with the `cookie` storage.
 * @group Interface
 */
export interface CookieConsentCookieOptions {
    /**
     * Domain of the cookie, such as `.example.com` to share the choices between subdomains. The current host by default.
     */
    domain?: string;
    /**
     * Path of the cookie.
     * @defaultValue '/'
     */
    path?: string;
    /**
     * SameSite attribute.
     * @defaultValue 'Lax'
     */
    sameSite?: 'Lax' | 'Strict' | 'None';
    /**
     * Whether the cookie is only sent over HTTPS. True by default on an HTTPS page.
     */
    secure?: boolean;
}

/**
 * Configuration of the consent, given to `provideCookieConsent`.
 * @group Interface
 */
export interface CookieConsentConfig {
    /**
     * Categories the visitor chooses from. A required category, such as the strictly necessary cookies, is always on.
     */
    categories: CookieConsentCategory[];
    /**
     * Version of the consent request. Raise it when the purposes or the services change: a stored choice of another revision is ignored and the banner asks again.
     * @defaultValue 1
     */
    revision?: number;
    /**
     * Number of days the choices are kept before the banner asks again.
     * @defaultValue 182
     */
    expiresInDays?: number;
    /**
     * Where the choices are stored.
     * @defaultValue 'cookie'
     */
    storage?: CookieConsentStorage;
    /**
     * Name of the cookie or of the local storage key.
     * @defaultValue 'p-cookie-consent'
     */
    storageKey?: string;
    /**
     * Options of the cookie with the `cookie` storage.
     */
    cookie?: CookieConsentCookieOptions;
    /**
     * Maps the Google consent mode v2 types to categories. When set and `window.gtag` exists, every mapped type is denied by default and updated when the choices change.
     */
    googleConsentMode?: CookieConsentGoogleConsentMode;
    /**
     * Whether `<script type="text/plain" data-consent-category="...">` tags of the page are made executable once their category is granted.
     * @defaultValue true
     */
    activateScripts?: boolean;
    /**
     * Whether the cookies listed in the `cookies` of the services of a category are deleted when the category is refused or withdrawn.
     * @defaultValue true
     */
    clearCookies?: boolean;
}

/**
 * How the visitor made the choice.
 * @group Types
 */
export type CookieConsentMethod = 'acceptAll' | 'rejectAll' | 'custom';

/**
 * The stored choices, exposed so that an application can keep a proof of consent.
 * @group Interface
 */
export interface CookieConsentRecord {
    /**
     * Random identifier of this consent, to find it in a log.
     */
    id: string;
    /**
     * Revision of the consent request the visitor answered.
     */
    revision: number;
    /**
     * Date of the choice, an ISO 8601 string.
     */
    date: string;
    /**
     * Date after which the banner asks again, an ISO 8601 string.
     */
    expires: string;
    /**
     * How the visitor made the choice.
     */
    method: CookieConsentMethod;
    /**
     * Choice for every category, by id.
     */
    categories: Record<string, boolean>;
}

/**
 * Event emitted when the choices change.
 * @group Events
 */
export interface CookieConsentChangeEvent {
    /**
     * Choice for every category, by id.
     */
    consent: Record<string, boolean>;
    /**
     * The stored record, null after a reset.
     */
    record: CookieConsentRecord | null;
    /**
     * Ids of the categories granted by this change.
     */
    granted: string[];
    /**
     * Ids of the categories withdrawn by this change. A script that already ran keeps running until the page is reloaded.
     */
    revoked: string[];
    /**
     * Whether this is the first choice of the visitor for this revision.
     */
    first: boolean;
}

/**
 * Layout of the banner.
 * - `bar`: a bar along the bottom or the top of the page, a region that does not take the focus.
 * - `box`: a box in a corner, a non-modal dialog.
 * - `modal`: a modal dialog in the center that keeps the focus until the visitor chooses.
 * @group Types
 */
export type CookieConsentLayout = 'bar' | 'box' | 'modal';

/**
 * Position of the banner: `top` or `bottom` for the bar, a corner for the box.
 * @group Types
 */
export type CookieConsentPosition = 'top' | 'bottom' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

/**
 * Texts of CookieConsent, set with the `labels` input or the `cookieConsent` key of the translation.
 * @group Interface
 */
export interface CookieConsentLabels {
    /** Title of the banner, also its accessible name. */
    title: string;
    /** Message of the banner. */
    message: string;
    /** Text of the link to the privacy policy. */
    policyLink: string;
    /** Button that accepts every category. */
    acceptAll: string;
    /** Button that refuses every optional category. */
    rejectAll: string;
    /** Button that opens the preferences. */
    customize: string;
    /** Title of the preferences. */
    preferencesTitle: string;
    /** Message of the preferences. */
    preferencesMessage: string;
    /** Button that saves the choices of the preferences. */
    save: string;
    /** Accessible name of the close button of the preferences. */
    close: string;
    /** Text next to the switch of a required category. */
    alwaysActive: string;
    /** Header of the name column of the services table. */
    serviceName: string;
    /** Header of the provider column of the services table. */
    serviceProvider: string;
    /** Header of the purpose column of the services table. */
    servicePurpose: string;
    /** Header of the duration column of the services table. */
    serviceDuration: string;
    /** Text of the button that reopens the preferences. */
    reopen: string;
    /** Announced when the choices are saved. */
    saved: string;
    /** Name of a required category that has no label, such as the default category used when `provideCookieConsent` is not called. */
    necessaryCategory: string;
}

/**
 * Context of the message template.
 * @group Interface
 */
export interface CookieConsentMessageTemplateContext {
    /**
     * The categories.
     */
    $implicit: CookieConsentCategory[];
    /**
     * The texts in use.
     */
    labels: CookieConsentLabels;
}

/**
 * Defines valid templates in CookieConsent.
 * @group Templates
 */
export interface CookieConsentTemplates {
    /**
     * Custom message of the banner, in place of the message label.
     * @param {Object} context - message context.
     */
    message(context: CookieConsentMessageTemplateContext): TemplateRef<CookieConsentMessageTemplateContext>;
}
