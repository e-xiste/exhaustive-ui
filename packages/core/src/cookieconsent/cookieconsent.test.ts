import { Component, PLATFORM_ID, provideZonelessChangeDetection, signal, TemplateRef, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PrimeTemplate } from '@exhaustive-ui/core/api';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { CookieConsentChangeEvent, CookieConsentConfig } from '@exhaustive-ui/core/types/cookieconsent';
import { CookieConsent } from './cookieconsent';
import { COOKIE_CONSENT_DEFAULT_KEY, CookieConsentService, provideCookieConsent } from './cookieconsentservice';
import { IfConsent } from './ifconsent';

const CATEGORIES: CookieConsentConfig['categories'] = [
    { id: 'necessary', label: 'Necessary', description: 'Required to run the site.', required: true },
    {
        id: 'analytics',
        label: 'Analytics',
        description: 'Audience measurement.',
        services: [{ name: 'Matomo', provider: 'Example', purpose: 'Statistics', duration: '13 months', cookies: ['_cc_test_pk*'] }]
    },
    { id: 'marketing', label: 'Marketing' }
];

const memory = (extra: Partial<CookieConsentConfig> = {}): CookieConsentConfig => ({ categories: CATEGORIES, storage: 'memory', ...extra });

const cookieValue = (name: string) =>
    document.cookie
        .split(';')
        .map((c) => c.trim())
        .find((c) => c.startsWith(`${name}=`))
        ?.slice(name.length + 1);

const clearCookie = (name: string) => (document.cookie = `${name}=; max-age=0; path=/`);

/** Creates a service with the given configuration, as the application injector would. */
const createService = () => TestBed.runInInjectionContext(() => new CookieConsentService());

@Component({
    standalone: true,
    imports: [CookieConsent],
    providers: [provideCookieConsent(memory())],
    template: `<p-cookie-consent [layout]="layout()" [position]="position()" [inline]="inline()" [policyUrl]="policyUrl()" [reopenButton]="reopen()" [labels]="labels()" (consentChange)="changes.push($event)" (firstConsent)="firsts.push($event)" />`
})
class HostComponent {
    layout = signal<'bar' | 'box' | 'modal'>('bar');
    position = signal<any>(undefined);
    inline = signal(false);
    policyUrl = signal<string | undefined>(undefined);
    reopen = signal(false);
    labels = signal<any>(undefined);
    changes: CookieConsentChangeEvent[] = [];
    firsts: CookieConsentChangeEvent[] = [];
    consent = viewChild(CookieConsent);
}

@Component({
    standalone: true,
    imports: [IfConsent],
    providers: [provideCookieConsent(memory())],
    template: `
        <div *pIfConsent="'analytics'" class="granted">Analytics on</div>
        <div *pIfConsent="['analytics', 'marketing']" class="both">Both on</div>
        <div *pIfConsent="'marketing'; else placeholder" class="marketing">Marketing on</div>
        <ng-template #placeholder><span class="placeholder">Marketing off</span></ng-template>
    `
})
class IfConsentHost {}

@Component({
    standalone: true,
    imports: [CookieConsent, PrimeTemplate],
    providers: [provideCookieConsent(memory())],
    template: `
        <p-cookie-consent>
            <ng-template #message let-categories let-labels="labels">
                <span class="custom-message">{{ categories.length }} purposes - {{ labels.acceptAll }}</span>
            </ng-template>
        </p-cookie-consent>
        <p-cookieconsent>
            <ng-template pTemplate="message"><span class="legacy-message">Legacy</span></ng-template>
        </p-cookieconsent>
    `
})
class TemplateHost {}

@Component({
    standalone: true,
    imports: [CookieConsent],
    providers: [provideCookieConsent(memory())],
    template: `<p-cookie-consent [pt]="pt" [unstyled]="unstyled()" />`
})
class PtHost {
    unstyled = signal(false);
    pt = { banner: { 'data-test': 'banner' }, button: { class: 'pt-button' }, root: { 'data-root': 'yes' } };
}

describe('CookieConsentService', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    });

    afterEach(() => {
        clearCookie(COOKIE_CONSENT_DEFAULT_KEY);
        clearCookie('cc_test');
        clearCookie('_cc_test_pk_id');
        clearCookie('_cc_test_other');
        localStorage.removeItem('cc_test');
    });

    it('defaults to a single required category when nothing is provided', () => {
        const service = TestBed.inject(CookieConsentService);

        expect(service.categories().map((c) => c.id)).toEqual(['necessary']);
        expect(service.consent()).toEqual({ necessary: true });
    });

    describe('with memory storage', () => {
        let service: CookieConsentService;

        beforeEach(() => {
            TestBed.configureTestingModule({ providers: [provideCookieConsent(memory())] });
            service = TestBed.inject(CookieConsentService);
        });

        it('starts undecided with only the required categories on', () => {
            expect(service.hasDecided()).toBe(false);
            expect(service.record()).toBeNull();
            expect(service.consent()).toEqual({ necessary: true, analytics: false, marketing: false });
            expect(service.isGranted('necessary')).toBe(true);
            expect(service.isGranted('analytics')).toBe(false);
        });

        it('accepts every category and records the choice', () => {
            const before = Date.now();

            service.acceptAll();
            const record = service.record()!;

            expect(service.hasDecided()).toBe(true);
            expect(service.consent()).toEqual({ necessary: true, analytics: true, marketing: true });
            expect(record.method).toBe('acceptAll');
            expect(record.revision).toBe(1);
            expect(record.id).toBeTruthy();
            expect(Date.parse(record.date)).toBeGreaterThanOrEqual(before - 1000);
            const days = (Date.parse(record.expires) - Date.parse(record.date)) / 86400000;

            expect(Math.round(days)).toBe(182);
        });

        it('rejects every optional category but keeps the required ones', () => {
            service.rejectAll();

            expect(service.consent()).toEqual({ necessary: true, analytics: false, marketing: false });
            expect(service.record()!.method).toBe('rejectAll');
            expect(service.record()!.categories).toEqual({ necessary: true, analytics: false, marketing: false });
        });

        it('saves a custom choice from a list of ids or a record', () => {
            service.save(['analytics']);
            expect(service.consent()).toEqual({ necessary: true, analytics: true, marketing: false });
            expect(service.record()!.method).toBe('custom');

            service.save({ necessary: false, analytics: false, marketing: true, unknown: true });
            expect(service.consent()).toEqual({ necessary: true, analytics: false, marketing: true });
            expect(Object.keys(service.record()!.categories)).toEqual(['necessary', 'analytics', 'marketing']);
        });

        it('checks several categories at once', () => {
            service.save(['analytics']);

            expect(service.isGranted(['analytics', 'necessary'])).toBe(true);
            expect(service.isGranted(['analytics', 'marketing'])).toBe(false);
            expect(service.isGranted([])).toBe(false);
        });

        it('emits the granted and revoked categories and flags the first choice', () => {
            const events: CookieConsentChangeEvent[] = [];
            const sub = service.consentChange.subscribe((e) => events.push(e));

            service.acceptAll();
            service.save(['marketing']);
            service.reset();
            sub.unsubscribe();

            expect(events.length).toBe(3);
            expect(events[0].first).toBe(true);
            expect(events[0].granted).toEqual(['analytics', 'marketing']);
            expect(events[0].revoked).toEqual([]);
            expect(events[1].first).toBe(false);
            expect(events[1].revoked).toEqual(['analytics']);
            expect(events[2].record).toBeNull();
            expect(events[2].revoked).toEqual(['marketing']);
            expect(service.hasDecided()).toBe(false);
        });

        it('opens and closes the preferences', () => {
            service.showPreferences();
            expect(service.preferencesVisible()).toBe(true);
            service.hidePreferences();
            expect(service.preferencesVisible()).toBe(false);
            service.showPreferences();
            service.acceptAll();
            expect(service.preferencesVisible()).toBe(false);
        });

        it('does not write a cookie', () => {
            service.acceptAll();
            expect(cookieValue(COOKIE_CONSENT_DEFAULT_KEY)).toBeUndefined();
        });
    });

    describe('with cookie storage', () => {
        const config = (extra: Partial<CookieConsentConfig> = {}) => ({ categories: CATEGORIES, storage: 'cookie' as const, storageKey: 'cc_test', ...extra });

        it('stores the record in a first-party cookie and reads it back', () => {
            TestBed.configureTestingModule({ providers: [provideCookieConsent(config())] });
            const service = TestBed.inject(CookieConsentService);

            service.save(['analytics']);
            const stored = JSON.parse(decodeURIComponent(cookieValue('cc_test')!));

            expect(stored.categories.analytics).toBe(true);
            expect(stored.id).toBe(service.record()!.id);

            const again = createService();

            expect(again.hasDecided()).toBe(true);
            expect(again.consent()).toEqual({ necessary: true, analytics: true, marketing: false });
        });

        it('asks again when the revision changes', () => {
            TestBed.configureTestingModule({ providers: [provideCookieConsent(config({ revision: 1 }))] });
            TestBed.inject(CookieConsentService).acceptAll();

            TestBed.resetTestingModule();
            TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideCookieConsent(config({ revision: 2 }))] });
            const service = TestBed.inject(CookieConsentService);

            expect(service.hasDecided()).toBe(false);
            expect(service.consent().analytics).toBe(false);
        });

        it('forgets the choice on reset', () => {
            TestBed.configureTestingModule({ providers: [provideCookieConsent(config())] });
            const service = TestBed.inject(CookieConsentService);

            service.acceptAll();
            expect(cookieValue('cc_test')).toBeTruthy();
            service.reset();
            expect(cookieValue('cc_test')).toBeUndefined();
        });

        it('ignores a malformed cookie', () => {
            document.cookie = 'cc_test=not-json; path=/';
            TestBed.configureTestingModule({ providers: [provideCookieConsent(config())] });

            expect(TestBed.inject(CookieConsentService).hasDecided()).toBe(false);
        });

        it('deletes the cookies of a refused category', () => {
            document.cookie = '_cc_test_pk_id=1; path=/';
            document.cookie = '_cc_test_other=1; path=/';
            TestBed.configureTestingModule({ providers: [provideCookieConsent(config())] });
            TestBed.inject(CookieConsentService).rejectAll();

            expect(cookieValue('_cc_test_pk_id')).toBeUndefined();
            expect(cookieValue('_cc_test_other')).toBe('1');
        });

        it('keeps the cookies when clearCookies is false', () => {
            document.cookie = '_cc_test_pk_id=1; path=/';
            TestBed.configureTestingModule({ providers: [provideCookieConsent(config({ clearCookies: false }))] });
            TestBed.inject(CookieConsentService).rejectAll();

            expect(cookieValue('_cc_test_pk_id')).toBe('1');
        });
    });

    describe('with localStorage', () => {
        const config = (extra: Partial<CookieConsentConfig> = {}) => ({ categories: CATEGORIES, storage: 'localStorage' as const, storageKey: 'cc_test', expiresInDays: 30, ...extra });

        it('stores the record with its expiry date', () => {
            TestBed.configureTestingModule({ providers: [provideCookieConsent(config())] });
            TestBed.inject(CookieConsentService).rejectAll();
            const stored = JSON.parse(localStorage.getItem('cc_test')!);

            expect(Math.round((Date.parse(stored.expires) - Date.parse(stored.date)) / 86400000)).toBe(30);
            expect(createService().hasDecided()).toBe(true);
            expect(cookieValue('cc_test')).toBeUndefined();
        });

        it('asks again once the record has expired', () => {
            localStorage.setItem('cc_test', JSON.stringify({ id: 'x', revision: 1, date: '2020-01-01T00:00:00.000Z', expires: '2020-07-01T00:00:00.000Z', method: 'acceptAll', categories: { analytics: true } }));
            TestBed.configureTestingModule({ providers: [provideCookieConsent(config())] });

            expect(TestBed.inject(CookieConsentService).hasDecided()).toBe(false);
        });

        it('removes the record on reset', () => {
            TestBed.configureTestingModule({ providers: [provideCookieConsent(config())] });
            const service = TestBed.inject(CookieConsentService);

            service.acceptAll();
            service.reset();
            expect(localStorage.getItem('cc_test')).toBeNull();
        });
    });

    describe('Google consent mode', () => {
        let calls: unknown[][];
        const win = window as unknown as { gtag?: (...args: unknown[]) => void };

        beforeEach(() => {
            calls = [];
            win.gtag = (...args: unknown[]) => calls.push(args);
        });

        afterEach(() => {
            delete win.gtag;
        });

        it('denies every mapped type by default and updates it on change', () => {
            TestBed.configureTestingModule({ providers: [provideCookieConsent(memory({ googleConsentMode: { analytics_storage: 'analytics', ad_storage: 'marketing', ad_user_data: 'marketing' } }))] });
            const service = TestBed.inject(CookieConsentService);

            expect(calls).toEqual([['consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied' }]]);

            service.save(['analytics']);
            expect(calls[1]).toEqual(['consent', 'update', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied' }]);

            service.reset();
            expect(calls[2]).toEqual(['consent', 'update', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied' }]);
        });

        it('sends the stored choice right after the default', () => {
            const config = { categories: CATEGORIES, storage: 'localStorage' as const, storageKey: 'cc_test', googleConsentMode: { analytics_storage: 'analytics' } };

            TestBed.configureTestingModule({ providers: [provideCookieConsent(config)] });
            TestBed.inject(CookieConsentService).acceptAll();
            calls = [];
            createService();

            expect(calls).toEqual([
                ['consent', 'default', { analytics_storage: 'denied' }],
                ['consent', 'update', { analytics_storage: 'granted' }]
            ]);
        });

        it('does nothing without a mapping', () => {
            TestBed.configureTestingModule({ providers: [provideCookieConsent(memory())] });
            TestBed.inject(CookieConsentService).acceptAll();

            expect(calls).toEqual([]);
        });

        it('does not fail when gtag is missing', () => {
            delete win.gtag;
            TestBed.configureTestingModule({ providers: [provideCookieConsent(memory({ googleConsentMode: { analytics_storage: 'analytics' } }))] });

            expect(() => TestBed.inject(CookieConsentService).acceptAll()).not.toThrow();
        });
    });

    describe('script activation', () => {
        let container: HTMLDivElement;
        const win = window as unknown as Record<string, unknown>;

        beforeEach(() => {
            container = document.createElement('div');
            container.innerHTML = `
                <script type="text/plain" data-consent-category="analytics" id="cc-a">window.__ccAnalytics = (window.__ccAnalytics || 0) + 1;</script>
                <script type="text/plain" data-consent-category="analytics marketing" data-type="module" id="cc-b">window.__ccBoth = 1;</script>
                <script type="text/plain" data-consent-category="marketing" id="cc-c">window.__ccMarketing = 1;</script>
            `;
            document.body.appendChild(container);
        });

        afterEach(() => {
            container.remove();
            delete win['__ccAnalytics'];
            delete win['__ccBoth'];
            delete win['__ccMarketing'];
        });

        it('runs the scripts of the granted categories only, once', () => {
            TestBed.configureTestingModule({ providers: [provideCookieConsent(memory())] });
            const service = TestBed.inject(CookieConsentService);

            expect(win['__ccAnalytics']).toBeUndefined();
            service.save(['analytics']);

            const a = container.querySelector('#cc-a') as HTMLScriptElement;

            expect(win['__ccAnalytics']).toBe(1);
            expect(a.hasAttribute('type')).toBe(false);
            expect(a.hasAttribute('data-consent-activated')).toBe(true);
            expect(container.querySelector('#cc-b')!.getAttribute('type')).toBe('text/plain');
            expect(win['__ccMarketing']).toBeUndefined();

            service.save(['analytics']);
            expect(win['__ccAnalytics']).toBe(1);
        });

        it('keeps the data-type of a script once activated', () => {
            TestBed.configureTestingModule({ providers: [provideCookieConsent(memory())] });
            TestBed.inject(CookieConsentService).acceptAll();

            expect(container.querySelector('#cc-b')!.getAttribute('type')).toBe('module');
            expect(win['__ccMarketing']).toBe(1);
        });

        it('leaves the scripts alone when activateScripts is false', () => {
            TestBed.configureTestingModule({ providers: [provideCookieConsent(memory({ activateScripts: false }))] });
            const service = TestBed.inject(CookieConsentService);

            service.acceptAll();
            expect(win['__ccAnalytics']).toBeUndefined();

            service.activateScripts(container);
            expect(win['__ccAnalytics']).toBe(1);
        });
    });

    it('never reads the storage on the server', () => {
        localStorage.setItem('cc_test', JSON.stringify({ id: 'x', revision: 1, date: new Date().toISOString(), expires: new Date(Date.now() + 86400000).toISOString(), method: 'acceptAll', categories: { analytics: true } }));
        TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }, provideCookieConsent({ categories: CATEGORIES, storage: 'localStorage', storageKey: 'cc_test' })] });
        const service = TestBed.inject(CookieConsentService);

        expect(service.hasDecided()).toBe(false);
        service.acceptAll();
        expect(service.consent().analytics).toBe(true);
    });
});

describe('IfConsent', () => {
    let fixture: ComponentFixture<IfConsentHost>;
    let service: CookieConsentService;

    beforeEach(async () => {
        TestBed.configureTestingModule({ imports: [IfConsentHost], providers: [provideZonelessChangeDetection()] });
        fixture = TestBed.createComponent(IfConsentHost);
        service = fixture.debugElement.injector.get(CookieConsentService);
        await fixture.whenStable();
    });

    it('renders only while the categories are granted and reacts to changes', async () => {
        const el = fixture.nativeElement as HTMLElement;

        expect(el.querySelector('.granted')).toBeNull();
        expect(el.querySelector('.placeholder')).not.toBeNull();

        service.save(['analytics']);
        await fixture.whenStable();
        expect(el.querySelector('.granted')).not.toBeNull();
        expect(el.querySelector('.both')).toBeNull();

        service.acceptAll();
        await fixture.whenStable();
        expect(el.querySelector('.both')).not.toBeNull();
        expect(el.querySelector('.marketing')).not.toBeNull();
        expect(el.querySelector('.placeholder')).toBeNull();

        service.reset();
        await fixture.whenStable();
        expect(el.querySelector('.granted')).toBeNull();
        expect(el.querySelector('.placeholder')).not.toBeNull();
    });

    it('keeps the same view when the consent does not change', async () => {
        service.save(['analytics']);
        await fixture.whenStable();
        const first = fixture.nativeElement.querySelector('.granted');

        service.save(['analytics', 'necessary']);
        await fixture.whenStable();
        expect(fixture.nativeElement.querySelector('.granted')).toBe(first);
    });
});

describe('CookieConsent', () => {
    let fixture: ComponentFixture<HostComponent>;
    let host: HostComponent;
    let el: HTMLElement;
    let service: CookieConsentService;

    const banner = () => el.querySelector('.p-cookieconsent-banner') as HTMLElement | null;
    const preferences = () => el.querySelector('.p-cookieconsent-preferences') as HTMLElement | null;
    const button = (action: string, root: ParentNode = el) => root.querySelector(`[data-action="${action}"]`) as HTMLButtonElement;
    const stable = () => fixture.whenStable();
    const set = async (fn: () => void) => {
        fn();
        await stable();
    };
    const key = (target: HTMLElement, k: string) => target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));

    beforeEach(async () => {
        TestBed.configureTestingModule({ imports: [HostComponent, IfConsentHost, TemplateHost, PtHost], providers: [provideZonelessChangeDetection()] });
        fixture = TestBed.createComponent(HostComponent);
        host = fixture.componentInstance;
        el = fixture.nativeElement;
        document.body.appendChild(el);
        await stable();
        service = host.consent()!.service;
    });

    afterEach(() => {
        el.remove();
    });

    describe('Banner', () => {
        it('shows a bar region named by its title until the visitor decides', () => {
            const b = banner()!;
            const title = el.querySelector('.p-cookieconsent-title')!;

            expect(el.querySelector('p-cookie-consent')!.classList).toContain('p-cookieconsent');
            expect(b.getAttribute('role')).toBe('region');
            expect(b.getAttribute('aria-modal')).toBeNull();
            expect(b.getAttribute('aria-labelledby')).toBe(title.id);
            expect(title.textContent!.trim()).toBe('We use cookies');
            expect(el.querySelector(`#${b.getAttribute('aria-describedby')}`)!.textContent).toContain('We use cookies to make this site work');
            expect(b.classList).toContain('p-cookieconsent-bar');
            expect(b.classList).toContain('p-cookieconsent-bottom');
            expect(el.querySelector('.p-cookieconsent-mask')).toBeNull();
        });

        it('gives accept, reject and customize the same look and level', () => {
            const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('.p-cookieconsent-actions button'));

            expect(buttons.map((b) => b.textContent!.trim())).toEqual(['Accept all', 'Reject all', 'Customize']);
            expect(new Set(buttons.map((b) => b.className)).size).toBe(1);
            expect(buttons.every((b) => b.parentElement === buttons[0].parentElement && b.type === 'button')).toBe(true);
            const [accept, reject] = buttons.map((b) => getComputedStyle(b));

            expect(reject.backgroundColor).toBe(accept.backgroundColor);
            expect(reject.color).toBe(accept.color);
            expect(reject.fontSize).toBe(accept.fontSize);
        });

        it('does not take the focus in the bar layout', () => {
            expect(el.contains(document.activeElement)).toBe(false);
        });

        it('accepts all, hides the banner and emits the change once', async () => {
            await set(() => button('acceptAll').click());

            expect(banner()).toBeNull();
            expect(service.consent()).toEqual({ necessary: true, analytics: true, marketing: true });
            expect(host.changes.length).toBe(1);
            expect(host.firsts.length).toBe(1);
            expect(host.firsts[0].record!.method).toBe('acceptAll');
            expect(el.querySelector('[aria-live="polite"]')!.textContent).toContain('Your cookie choices have been saved.');
        });

        it('rejects all as easily as it accepts', async () => {
            await set(() => button('rejectAll').click());

            expect(banner()).toBeNull();
            expect(service.consent()).toEqual({ necessary: true, analytics: false, marketing: false });
            expect(host.firsts[0].record!.method).toBe('rejectAll');
        });

        it('emits firstConsent only for the first choice', async () => {
            await set(() => button('acceptAll').click());
            await set(() => service.save([]));

            expect(host.changes.length).toBe(2);
            expect(host.firsts.length).toBe(1);
        });

        it('shows again after a reset', async () => {
            await set(() => button('acceptAll').click());
            await set(() => service.reset());

            expect(banner()).not.toBeNull();
        });

        it('places the bar at the top', async () => {
            await set(() => host.position.set('top'));

            expect(banner()!.classList).toContain('p-cookieconsent-top');
        });

        it('renders a box as a non-modal dialog in a corner', async () => {
            await set(() => host.layout.set('box'));

            expect(banner()!.getAttribute('role')).toBe('dialog');
            expect(banner()!.getAttribute('aria-modal')).toBeNull();
            expect(banner()!.classList).toContain('p-cookieconsent-bottom-end');

            await set(() => host.position.set('top-start'));
            expect(banner()!.classList).toContain('p-cookieconsent-top-start');
        });

        it('renders the modal layout as a modal dialog that takes the focus', async () => {
            const outside = document.createElement('button');

            document.body.appendChild(outside);
            outside.focus();
            await set(() => service.reset());
            fixture.destroy();

            fixture = TestBed.createComponent(HostComponent);
            el = fixture.nativeElement;
            document.body.appendChild(el);
            fixture.componentInstance.layout.set('modal');
            await stable();
            await new Promise((r) => requestAnimationFrame(r));

            expect(banner()!.getAttribute('role')).toBe('dialog');
            expect(banner()!.getAttribute('aria-modal')).toBe('true');
            expect(el.querySelector('.p-cookieconsent-mask')).not.toBeNull();
            expect(document.activeElement).toBe(banner());
            expect(banner()!.querySelector('[data-p-hidden-focusable="true"]')).not.toBeNull();

            button('rejectAll').click();
            await stable();
            await new Promise((r) => requestAnimationFrame(r));
            expect(document.activeElement).toBe(outside);
            outside.remove();
        });

        it('neither traps nor takes the focus inline', async () => {
            await set(() => {
                host.inline.set(true);
                host.layout.set('modal');
            });

            expect(el.querySelector('p-cookie-consent')!.classList).toContain('p-cookieconsent-inline');
            expect(banner()!.getAttribute('aria-modal')).toBeNull();
            expect(banner()!.querySelector('[data-p-hidden-focusable="true"]')).toBeNull();
            expect(el.contains(document.activeElement)).toBe(false);
        });

        it('links the privacy policy', async () => {
            await set(() => host.policyUrl.set('/privacy'));
            const link = banner()!.querySelector('a.p-cookieconsent-policy-link') as HTMLAnchorElement;

            expect(link.getAttribute('href')).toBe('/privacy');
            expect(link.textContent!.trim()).toBe('Privacy policy');
        });
    });

    describe('Preferences', () => {
        const open = async () => {
            button('customize').focus();
            button('customize').click();
            await stable();
            await new Promise((r) => requestAnimationFrame(r));
        };
        const switchOf = (id: string) => preferences()!.querySelector(`[data-category="${id}"] input[role="switch"]`) as HTMLInputElement;

        it('opens a modal dialog with one switch per category, none of the optional ones ticked', async () => {
            await open();
            const dialog = preferences()!;

            expect(banner()).toBeNull();
            expect(dialog.getAttribute('role')).toBe('dialog');
            expect(dialog.getAttribute('aria-modal')).toBe('true');
            expect(el.querySelector(`#${dialog.getAttribute('aria-labelledby')}`)!.textContent!.trim()).toBe('Cookie preferences');
            expect(document.activeElement).toBe(dialog.querySelector('h2'));
            expect(dialog.querySelectorAll('li.p-cookieconsent-category').length).toBe(3);
            expect(switchOf('necessary').checked).toBe(true);
            expect(switchOf('necessary').disabled).toBe(true);
            expect(dialog.querySelector('[data-category="necessary"] .p-cookieconsent-category-required')!.textContent!.trim()).toBe('Always active');
            expect(switchOf('analytics').checked).toBe(false);
            expect(switchOf('marketing').checked).toBe(false);
        });

        it('names each switch by the visible label of its category', async () => {
            await open();
            const input = switchOf('analytics');

            expect(document.getElementById(input.getAttribute('aria-labelledby')!)!.textContent!.trim()).toBe('Analytics');
        });

        it('saves the switched categories', async () => {
            await open();
            switchOf('analytics').click();
            await stable();
            expect(service.hasDecided()).toBe(false);

            button('save', preferences()!).click();
            await stable();

            expect(preferences()).toBeNull();
            expect(banner()).toBeNull();
            expect(service.consent()).toEqual({ necessary: true, analytics: true, marketing: false });
            expect(host.firsts[0].record!.method).toBe('custom');
        });

        it('offers accept all and reject all in the preferences too', async () => {
            await open();
            const footer = Array.from(preferences()!.querySelectorAll('.p-cookieconsent-preferences-footer button')).map((b) => b.textContent!.trim());

            expect(footer).toEqual(['Accept all', 'Reject all', 'Save choices']);
            button('rejectAll', preferences()!).click();
            await stable();
            expect(service.record()!.method).toBe('rejectAll');
        });

        it('closes with Escape, back to the banner and its customize button', async () => {
            await open();
            key(preferences()!, 'Escape');
            await stable();
            await new Promise((r) => requestAnimationFrame(r));

            expect(preferences()).toBeNull();
            expect(banner()).not.toBeNull();
            expect(document.activeElement).toBe(button('customize'));
            expect(service.hasDecided()).toBe(false);
        });

        it('closes with the close button and the backdrop', async () => {
            await open();
            const close = preferences()!.querySelector('.p-cookieconsent-close-button') as HTMLButtonElement;

            expect(close.getAttribute('aria-label')).toBe('Close');
            close.click();
            await stable();
            expect(preferences()).toBeNull();

            await open();
            (el.querySelector('.p-cookieconsent-mask') as HTMLElement).click();
            await stable();
            expect(preferences()).toBeNull();
        });

        it('expands the details and the services of a category', async () => {
            await open();
            const toggle = preferences()!.querySelector('[data-category="analytics"] .p-cookieconsent-category-toggle') as HTMLButtonElement;
            const content = document.getElementById(toggle.getAttribute('aria-controls')!)!;

            expect(toggle.getAttribute('aria-expanded')).toBe('false');
            expect(content.hidden).toBe(true);

            toggle.click();
            await stable();

            expect(toggle.getAttribute('aria-expanded')).toBe('true');
            expect(content.hidden).toBe(false);
            expect(content.textContent).toContain('Audience measurement.');
            const table = content.querySelector('table')!;

            expect(Array.from(table.querySelectorAll('thead th')).map((th) => th.textContent!.trim())).toEqual(['Name', 'Provider', 'Purpose', 'Duration']);
            expect(Array.from(table.querySelectorAll('tbody tr > *')).map((c) => c.textContent!.trim())).toEqual(['Matomo', 'Example', 'Statistics', '13 months']);
            expect(table.querySelector('caption')!.textContent!.trim()).toBe('Analytics');
        });

        it('starts from the current choices when reopened', async () => {
            await set(() => service.save(['marketing']));
            await set(() => service.showPreferences());

            expect(switchOf('marketing').checked).toBe(true);
            expect(switchOf('analytics').checked).toBe(false);
        });

        it('shows a reopen button once decided, which opens the preferences', async () => {
            await set(() => host.reopen.set(true));
            expect(el.querySelector('.p-cookieconsent-reopen-button')).toBeNull();

            button('acceptAll').focus();
            button('acceptAll').click();
            await stable();
            await new Promise((r) => requestAnimationFrame(r));
            const reopen = el.querySelector('.p-cookieconsent-reopen-button') as HTMLButtonElement;

            expect(reopen.getAttribute('aria-label')).toBe('Cookie preferences');
            expect(document.activeElement).toBe(reopen);

            reopen.click();
            await stable();
            expect(preferences()).not.toBeNull();
            expect(el.querySelector('.p-cookieconsent-reopen-button')).toBeNull();
            expect(switchOf('analytics').checked).toBe(true);
        });
    });

    describe('Texts', () => {
        it('takes the labels input', async () => {
            await set(() => host.labels.set({ title: 'Cookies ?', acceptAll: 'Tout accepter', rejectAll: 'Tout refuser', customize: 'Personnaliser' }));

            expect(el.querySelector('.p-cookieconsent-title')!.textContent!.trim()).toBe('Cookies ?');
            expect(Array.from(el.querySelectorAll('.p-cookieconsent-actions button')).map((b) => b.textContent!.trim())).toEqual(['Tout accepter', 'Tout refuser', 'Personnaliser']);
        });

        it('takes the cookieConsent texts of the translation, below the labels input', async () => {
            const config = TestBed.inject(Exhaustive);
            const previous = config.translation;

            try {
                config.setTranslation({ cookieConsent: { rejectAll: 'Refuser', acceptAll: 'Accepter' } } as any);
                await set(() => host.labels.set({ acceptAll: 'Tout accepter' }));

                expect(button('rejectAll').textContent!.trim()).toBe('Refuser');
                expect(button('acceptAll').textContent!.trim()).toBe('Tout accepter');
            } finally {
                config.setTranslation(previous);
            }
        });
        it('updates the texts live when the translation changes after start', async () => {
            const config = TestBed.inject(Exhaustive);
            const previous = config.translation;

            try {
                expect(button('acceptAll').textContent!.trim()).toBe('Accept all');
                config.setTranslation({ cookieConsent: { acceptAll: 'Accepter', title: 'Cookies' } });
                await stable();
                expect(button('acceptAll').textContent!.trim()).toBe('Accepter');
                expect(el.querySelector('.p-cookieconsent-title')!.textContent!.trim()).toBe('Cookies');

                config.setTranslation({ cookieConsent: { acceptAll: 'Alle akzeptieren' } });
                await stable();
                expect(button('acceptAll').textContent!.trim()).toBe('Alle akzeptieren');
            } finally {
                config.setTranslation(previous);
            }
        });

        it('lets the labels input override every text, the announcement included', async () => {
            await set(() => host.labels.set({ saved: 'Choix enregistrés.', customize: 'Personnaliser', close: 'Fermer', alwaysActive: 'Toujours actif', save: 'Enregistrer' }));
            button('customize').click();
            await stable();

            expect(preferences()!.querySelector('.p-cookieconsent-close-button')!.getAttribute('aria-label')).toBe('Fermer');
            expect(preferences()!.querySelector('.p-cookieconsent-category-required')!.textContent!.trim()).toBe('Toujours actif');
            button('save', preferences()!).click();
            await stable();
            expect(el.querySelector('[aria-live="polite"]')!.textContent).toContain('Choix enregistrés.');
        });
    });

    describe('Default category', () => {
        @Component({ standalone: true, imports: [CookieConsent], template: `<p-cookie-consent [inline]="true" [labels]="labels()" />` })
        class DefaultHost {
            labels = signal<any>(undefined);
        }

        it('names the default required category with the necessaryCategory text', async () => {
            TestBed.resetTestingModule();
            TestBed.configureTestingModule({ imports: [DefaultHost], providers: [provideZonelessChangeDetection()] });
            const f = TestBed.createComponent(DefaultHost);
            const root = f.nativeElement as HTMLElement;
            const config = TestBed.inject(Exhaustive);
            const previous = config.translation;

            document.body.appendChild(root);
            try {
                await f.whenStable();
                TestBed.inject(CookieConsentService).showPreferences();
                await f.whenStable();
                const label = () => root.querySelector('[data-category="necessary"] [id$="_label"]')!.textContent!.trim();

                expect(label()).toBe('Strictly necessary');
                config.setTranslation({ cookieConsent: { necessaryCategory: 'Strictement nécessaires' } });
                await f.whenStable();
                expect(label()).toBe('Strictement nécessaires');
                f.componentInstance.labels.set({ necessaryCategory: 'Unbedingt erforderlich' });
                await f.whenStable();
                expect(label()).toBe('Unbedingt erforderlich');
            } finally {
                config.setTranslation(previous);
                root.remove();
                clearCookie(COOKIE_CONSENT_DEFAULT_KEY);
            }
        });
    });

    describe('Templates, pass-through and unstyled', () => {
        it('renders the message template with the categories and labels', async () => {
            const f = TestBed.createComponent(TemplateHost);

            await f.whenStable();
            const root = f.nativeElement as HTMLElement;

            expect(root.querySelector('.custom-message')!.textContent).toBe('3 purposes - Accept all');
            expect(root.querySelector('.legacy-message')!.textContent).toBe('Legacy');
        });

        it('passes attributes through pt', async () => {
            const f = TestBed.createComponent(PtHost);

            await f.whenStable();
            const root = f.nativeElement as HTMLElement;

            expect(root.querySelector('.p-cookieconsent-banner')!.getAttribute('data-test')).toBe('banner');
            expect(root.querySelectorAll('button.pt-button').length).toBe(3);
            expect(root.querySelector('p-cookie-consent')!.getAttribute('data-root')).toBe('yes');
        });

        it('drops the classes when unstyled', async () => {
            const f = TestBed.createComponent(PtHost);

            f.componentInstance.unstyled.set(true);
            await f.whenStable();
            const root = f.nativeElement as HTMLElement;

            expect(root.querySelector('.p-cookieconsent-banner')).toBeNull();
            expect(root.querySelector('[role="region"]')).not.toBeNull();
            expect(root.querySelectorAll('button').length).toBe(3);
        });
    });

    it('renders nothing on the server', async () => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'server' }] });
        const f = TestBed.createComponent(HostComponent);

        await f.whenStable();
        expect((f.nativeElement as HTMLElement).querySelector('.p-cookieconsent-banner')).toBeNull();
        expect((f.nativeElement as HTMLElement).querySelector('button')).toBeNull();
    });
});
