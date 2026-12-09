import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, InjectionToken, PLATFORM_ID, Provider, signal } from '@angular/core';
import type { CookieConsentCategory, CookieConsentChangeEvent, CookieConsentConfig, CookieConsentGoogleConsentType, CookieConsentMethod, CookieConsentRecord } from '@exhaustive-ui/core/types/cookieconsent';
import { Observable, Subject } from 'rxjs';

/** Default number of days the choices are kept: about six months. */
export const COOKIE_CONSENT_DEFAULT_EXPIRY = 182;

/** Default name of the cookie or of the local storage key. */
export const COOKIE_CONSENT_DEFAULT_KEY = 'p-cookie-consent';

const DAY = 24 * 60 * 60 * 1000;

/** Without configuration, a single required category; its name comes from the `necessaryCategory` text of CookieConsent. */
const DEFAULT_CONFIG: CookieConsentConfig = {
    categories: [{ id: 'necessary', label: '', required: true }]
};

/**
 * Configuration of the consent, provided with `provideCookieConsent`.
 * @group Functions
 */
export const COOKIE_CONSENT_CONFIG = new InjectionToken<CookieConsentConfig>('COOKIE_CONSENT_CONFIG');

/**
 * Provides the consent configuration and a `CookieConsentService` built from it. In the application providers it configures the whole application;
 * in the `providers` of a component it gives that component and its children their own consent, such as a demo.
 * @param config - categories, revision, expiry, storage and Google consent mode mapping.
 * @group Functions
 */
export function provideCookieConsent(config: CookieConsentConfig): Provider[] {
    return [{ provide: COOKIE_CONSENT_CONFIG, useValue: config }, CookieConsentService];
}

/**
 * Keeps the consent of the visitor for each category: reads and stores the choices, exposes them as signals, activates the waiting scripts and
 * updates the Google consent mode. Inject it to read the consent, to reopen the preferences or to withdraw the consent.
 * @group Service
 */
@Injectable({ providedIn: 'root' })
export class CookieConsentService {
    private readonly document = inject(DOCUMENT);

    private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    /** The configuration in use. */
    readonly config: CookieConsentConfig = inject(COOKIE_CONSENT_CONFIG, { optional: true }) ?? DEFAULT_CONFIG;

    private readonly _record = signal<CookieConsentRecord | null>(null);

    private readonly _preferencesVisible = signal(false);

    private readonly changes = new Subject<CookieConsentChangeEvent>();

    /**
     * The categories of the configuration.
     * @group Props
     */
    readonly categories = signal<CookieConsentCategory[]>(this.config.categories ?? []).asReadonly();

    /**
     * The stored choices with their date, revision and id, null before the visitor decides. Log it to keep a proof of consent.
     * @group Props
     */
    readonly record = this._record.asReadonly();

    /**
     * Whether the visitor has made a choice for the current revision; the banner shows while it is false.
     * @group Props
     */
    readonly hasDecided = computed(() => this._record() !== null);

    /**
     * Choice for every category, by id: required categories are always true, optional ones are false until the visitor grants them.
     * @group Props
     */
    readonly consent = computed<Record<string, boolean>>(() => {
        const record = this._record();
        const consent: Record<string, boolean> = {};

        for (const category of this.categories()) consent[category.id] = !!category.required || record?.categories[category.id] === true;

        return consent;
    });

    /**
     * Whether the preferences are open.
     * @group Props
     */
    readonly preferencesVisible = this._preferencesVisible.asReadonly();

    /**
     * Emits every change of the choices, including a reset.
     * @group Events
     */
    readonly consentChange: Observable<CookieConsentChangeEvent> = this.changes.asObservable();

    constructor() {
        if (!this.isBrowser) return;

        this._record.set(this.read());

        const google = this.googleTypes();

        if (google.length) {
            this.gtag('consent', 'default', Object.fromEntries(google.map((type) => [type, 'denied'])));
            if (this._record()) this.updateGoogle();
        }

        if (this._record() && this.config.activateScripts !== false) this.activateScripts();
    }

    /**
     * Whether every given category is granted. Reads the consent signal, so it is reactive inside a computed, an effect or a template.
     * @param ids - one id or a list of ids.
     * @group Method
     */
    isGranted(ids: string | string[]): boolean {
        const list = (Array.isArray(ids) ? ids : [ids]).filter(Boolean);
        const consent = this.consent();

        return list.length > 0 && list.every((id) => consent[id] === true);
    }

    /**
     * Grants every category.
     * @group Method
     */
    acceptAll(): void {
        this.decide(Object.fromEntries(this.categories().map((c) => [c.id, true])), 'acceptAll');
    }

    /**
     * Refuses every optional category; required categories stay on.
     * @group Method
     */
    rejectAll(): void {
        this.decide(Object.fromEntries(this.categories().map((c) => [c.id, !!c.required])), 'rejectAll');
    }

    /**
     * Stores a custom choice: the ids of the granted categories, or a choice by id. Missing categories are refused, required ones stay on.
     * @param categories - granted ids, or a record of booleans by id.
     * @group Method
     */
    save(categories: string[] | Record<string, boolean>): void {
        const granted = Array.isArray(categories) ? new Set(categories) : new Set(Object.keys(categories).filter((id) => categories[id]));

        this.decide(Object.fromEntries(this.categories().map((c) => [c.id, !!c.required || granted.has(c.id)])), 'custom');
    }

    /**
     * Forgets the choices: the stored record is deleted, optional categories are refused and the banner asks again.
     * @group Method
     */
    reset(): void {
        const previous = this.consent();

        this.remove();
        this._record.set(null);
        this._preferencesVisible.set(false);
        this.afterChange(previous, null, false);
    }

    /**
     * Opens the preferences, for a "Cookie settings" link in the footer of the site.
     * @group Method
     */
    showPreferences(): void {
        this._preferencesVisible.set(true);
    }

    /**
     * Closes the preferences without saving.
     * @group Method
     */
    hidePreferences(): void {
        this._preferencesVisible.set(false);
    }

    /**
     * Makes executable the `<script type="text/plain" data-consent-category="...">` tags whose categories are all granted: each one is replaced by a
     * copy with the type of its `data-type` attribute, or no type. Several categories are separated by spaces or commas. Called on start and after
     * every change unless `activateScripts` is false.
     * @param root - element to search, the document by default.
     * @group Method
     */
    activateScripts(root?: ParentNode): void {
        if (!this.isBrowser) return;

        const scripts = (root ?? this.document).querySelectorAll<HTMLScriptElement>('script[type="text/plain"][data-consent-category]');

        scripts.forEach((script) => {
            const ids = (script.getAttribute('data-consent-category') ?? '').split(/[\s,]+/).filter(Boolean);

            if (!this.isGranted(ids)) return;

            const active = this.document.createElement('script');

            for (const attribute of Array.from(script.attributes)) {
                if (attribute.name !== 'type' && attribute.name !== 'data-type') active.setAttribute(attribute.name, attribute.value);
            }

            const type = script.getAttribute('data-type');

            if (type) active.setAttribute('type', type);
            if (!script.hasAttribute('src')) active.text = script.text;
            active.setAttribute('data-consent-activated', '');
            script.replaceWith(active);
        });
    }

    private decide(categories: Record<string, boolean>, method: CookieConsentMethod): void {
        const previous = this.consent();
        const first = this._record() === null;
        const now = Date.now();
        const record: CookieConsentRecord = {
            id: this.newId(),
            revision: this.revision,
            date: new Date(now).toISOString(),
            expires: new Date(now + this.expiresInDays * DAY).toISOString(),
            method,
            categories
        };

        this.write(record);
        this._record.set(record);
        this._preferencesVisible.set(false);
        this.afterChange(previous, record, first);
    }

    private afterChange(previous: Record<string, boolean>, record: CookieConsentRecord | null, first: boolean): void {
        const consent = this.consent();
        const ids = Object.keys(consent);
        const granted = ids.filter((id) => consent[id] && !previous[id]);
        const revoked = ids.filter((id) => !consent[id] && previous[id]);

        if (this.isBrowser) {
            if (this.googleTypes().length) this.updateGoogle();
            if (this.config.activateScripts !== false) this.activateScripts();
            if (this.config.clearCookies !== false) this.clearCookies(ids.filter((id) => !consent[id]));
        }

        this.changes.next({ consent, record, granted, revoked, first });
    }

    private get revision(): number {
        return this.config.revision ?? 1;
    }

    private get expiresInDays(): number {
        const days = this.config.expiresInDays;

        return typeof days === 'number' && days > 0 ? days : COOKIE_CONSENT_DEFAULT_EXPIRY;
    }

    private get storageKey(): string {
        return this.config.storageKey || COOKIE_CONSENT_DEFAULT_KEY;
    }

    private get storage() {
        return this.config.storage ?? 'cookie';
    }

    private newId(): string {
        const crypto = this.document.defaultView?.crypto;

        if (crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();

        return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    }

    /** Reads the stored record, null when there is none, when it is from another revision or when it has expired. */
    private read(): CookieConsentRecord | null {
        let raw: string | null = null;

        try {
            if (this.storage === 'cookie') raw = this.readCookie(this.storageKey);
            else if (this.storage === 'localStorage') raw = this.document.defaultView?.localStorage.getItem(this.storageKey) ?? null;
        } catch {
            return null;
        }

        if (!raw) return null;

        try {
            const record = JSON.parse(raw) as CookieConsentRecord;

            if (!record || typeof record !== 'object' || typeof record.categories !== 'object' || record.categories === null) return null;
            if (record.revision !== this.revision) return null;
            if (!(Date.parse(record.expires) > Date.now())) return null;

            return record;
        } catch {
            return null;
        }
    }

    private write(record: CookieConsentRecord): void {
        if (!this.isBrowser) return;

        const value = JSON.stringify(record);

        try {
            if (this.storage === 'cookie') this.writeCookie(this.storageKey, encodeURIComponent(value), this.expiresInDays * 24 * 60 * 60);
            else if (this.storage === 'localStorage') this.document.defaultView?.localStorage.setItem(this.storageKey, value);
        } catch {
            // Storage unavailable (private mode, quota): the choice still applies to this page.
        }
    }

    private remove(): void {
        if (!this.isBrowser) return;

        try {
            if (this.storage === 'cookie') this.writeCookie(this.storageKey, '', 0);
            else if (this.storage === 'localStorage') this.document.defaultView?.localStorage.removeItem(this.storageKey);
        } catch {
            // Storage unavailable.
        }
    }

    private readCookie(name: string): string | null {
        for (const part of this.document.cookie ? this.document.cookie.split(';') : []) {
            const index = part.indexOf('=');
            const key = part.slice(0, index).trim();

            if (key === name) {
                try {
                    return decodeURIComponent(part.slice(index + 1).trim());
                } catch {
                    return null;
                }
            }
        }

        return null;
    }

    private writeCookie(name: string, value: string, maxAge: number): void {
        const options = this.config.cookie ?? {};
        const secure = options.secure ?? this.document.location?.protocol === 'https:';
        const parts = [`${name}=${value}`, `max-age=${Math.max(0, Math.floor(maxAge))}`, `path=${options.path ?? '/'}`, `SameSite=${options.sameSite ?? 'Lax'}`];

        if (options.domain) parts.push(`domain=${options.domain}`);
        if (secure || options.sameSite === 'None') parts.push('Secure');
        this.document.cookie = parts.join('; ');
    }

    /** Deletes the cookies listed by the services of the refused categories, on the current host and its parent domains. */
    private clearCookies(refused: string[]): void {
        const patterns = this.categories()
            .filter((category) => refused.includes(category.id))
            .flatMap((category) => (category.services ?? []).flatMap((service) => service.cookies ?? []))
            .filter(Boolean);

        if (!patterns.length || !this.document.cookie) return;

        const matches = (name: string) => patterns.some((pattern) => (pattern.endsWith('*') ? name.startsWith(pattern.slice(0, -1)) : name === pattern));
        const hostname = this.document.location?.hostname ?? '';
        const labels = hostname.split('.');
        const domains = [''];

        for (let i = 0; i < labels.length - 1; i++) domains.push(`; domain=.${labels.slice(i).join('.')}`);

        for (const part of this.document.cookie.split(';')) {
            const name = part.split('=')[0].trim();

            if (!name || name === this.storageKey || !matches(name)) continue;

            for (const domain of domains) this.document.cookie = `${name}=; max-age=0; path=/${domain}`;
        }
    }

    private googleTypes(): CookieConsentGoogleConsentType[] {
        return Object.keys(this.config.googleConsentMode ?? {}) as CookieConsentGoogleConsentType[];
    }

    private updateGoogle(): void {
        const mapping = this.config.googleConsentMode ?? {};
        const consent = this.consent();

        this.gtag('consent', 'update', Object.fromEntries(this.googleTypes().map((type) => [type, consent[mapping[type] as string] ? 'granted' : 'denied'])));
    }

    /** Calls `window.gtag` when the page defines it; never loads anything. */
    private gtag(...args: unknown[]): void {
        const gtag = (this.document.defaultView as unknown as { gtag?: (...args: unknown[]) => void } | null)?.gtag;

        if (typeof gtag === 'function') gtag(...args);
    }
}
