import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'setup-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Declare the purposes once with <i>provideCookieConsent</i> in the application providers: each category has an <i>id</i>, a <i>label</i>, a <i>description</i> and the <i>services</i> listed in the preferences. A
                <i>required</i> category, such as the strictly necessary cookies, is always on. Then place <i>p-cookie-consent</i> at the top of the root template, so that the banner comes first in the tab order, and add a link that reopens the
                preferences anywhere, usually in the footer.
            </p>
            <p>
                The <i>CookieConsentService</i> holds the state as signals: <i>consent()</i> is the choice for every category by id, <i>hasDecided()</i> is true once the visitor has answered the current revision, <i>record()</i> is the stored choice,
                and <i>isGranted(id)</i> reads one or several categories. <i>acceptAll()</i>, <i>rejectAll()</i>, <i>save(ids)</i>, <i>reset()</i> and <i>showPreferences()</i> change it from your own code, and <i>consentChange</i> emits every change
                with the granted and revoked categories.
            </p>
            <p>
                Nothing is loaded from a third party: the component ships no script, sets no cookie of its own until the visitor decides and makes no network call. The demos on this page are contained in their card with the <i>inline</i> mode and
                keep the choices in memory.
            </p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class SetupDoc {
    code: Code = {
        typescript: `// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';

export const appConfig: ApplicationConfig = {
    providers: [
        provideCookieConsent({
            revision: 1,
            expiresInDays: 182,
            categories: [
                { id: 'necessary', label: 'Strictly necessary', description: 'Session, security and the storage of this choice.', required: true },
                {
                    id: 'analytics',
                    label: 'Audience measurement',
                    description: 'Counts visits and pages to improve the site.',
                    services: [{ name: 'Matomo', provider: 'Self-hosted', purpose: 'Statistics', duration: '13 months', cookies: ['_pk_*'] }]
                },
                { id: 'marketing', label: 'Advertising', description: 'Shows ads based on your interests.' }
            ]
        })
    ]
};

// app.component.ts
import { Component, inject } from '@angular/core';
import { CookieConsent, CookieConsentService } from '@exhaustive-ui/core/cookieconsent';

@Component({
    selector: 'app-root',
    imports: [CookieConsent],
    template: \`
        <p-cookie-consent policyUrl="/privacy" />
        <router-outlet />
        <footer>
            <button type="button" (click)="consent.showPreferences()">Cookie settings</button>
        </footer>
    \`
})
export class AppComponent {
    consent = inject(CookieConsentService);
}`
    };
}
