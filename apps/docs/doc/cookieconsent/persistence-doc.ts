import { JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CookieConsentChangeEvent, CookieConsentModule, CookieConsentService, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'persistence-doc',
    standalone: true,
    imports: [CookieConsentModule, ButtonModule, JsonPipe, AppCode, AppDocSectionText],
    providers: [
        provideCookieConsent({
            storage: 'memory',
            revision: 3,
            expiresInDays: 182,
            categories: [
                { id: 'necessary', label: 'Strictly necessary', required: true },
                { id: 'analytics', label: 'Audience measurement' },
                { id: 'marketing', label: 'Advertising' }
            ]
        })
    ],
    template: `
        <app-docsectiontext>
            <p>
                The choice is stored in a first-party cookie by default, readable by your server, or in <i>localStorage</i> with <i>storage</i>; <i>storageKey</i> names it and <i>cookie</i> sets its domain, path and SameSite attribute. It is kept for
                <i>expiresInDays</i>, 182 days by default, then the banner asks again. Raise <i>revision</i> when you add a purpose or a service: a choice made for another revision is ignored and the banner shows again.
            </p>
            <p>
                As a reference, the French data protection authority (CNIL) recommends keeping a choice, a refusal included, for about 6 months, and at most 13 months for the audience measurement cookies themselves. The rules depend on your country
                and your use; check them with your legal counsel, this page is not legal advice.
            </p>
            <p>
                <i>record()</i> holds the stored choice: a random <i>id</i>, the <i>revision</i>, the <i>date</i>, the <i>expires</i> date, the <i>method</i> (acceptAll, rejectAll or custom) and the choice for every category. Send it to your server
                from <i>consentChange</i> or <i>firstConsent</i> to keep a proof of consent. Nothing is read on the server: the banner renders in the browser only.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div class="relative overflow-hidden rounded-border border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950" style="height: 20rem">
                <div class="p-4 h-full overflow-auto" tabindex="0" role="group" aria-label="Stored record">
                    @if (consent.record(); as record) {
                        <pre class="m-0 text-sm">{{ record | json }}</pre>
                    } @else {
                        <p class="m-0">No choice yet: the record is null.</p>
                    }
                </div>
                <p-cookie-consent [inline]="true" layout="box" (firstConsent)="log($event)" />
            </div>
            <div class="flex flex-wrap items-center justify-center gap-4 mt-4">
                <span>Proofs logged: {{ proofs.length }}</span>
                <p-button label="Reset the choice" severity="secondary" [outlined]="true" [disabled]="!consent.hasDecided()" (onClick)="consent.reset()" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class PersistenceDoc {
    consent = inject(CookieConsentService);

    proofs: string[] = [];

    log(event: CookieConsentChangeEvent) {
        // Send event.record to your server here, such as this.http.post('/api/consents', event.record).
        this.proofs = [...this.proofs, event.record!.id];
    }
}
