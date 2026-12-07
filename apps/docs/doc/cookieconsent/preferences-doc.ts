import { Component, inject } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CookieConsentModule, CookieConsentService, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'preferences-doc',
    standalone: true,
    imports: [CookieConsentModule, ButtonModule, AppCode, AppDocSectionText],
    providers: [
        provideCookieConsent({
            storage: 'memory',
            categories: [
                {
                    id: 'necessary',
                    label: 'Strictly necessary',
                    description: 'Needed for the site to work: session, security, and the storage of your choice. They cannot be turned off.',
                    required: true,
                    services: [
                        { name: 'session', provider: 'This site', purpose: 'Keeps you signed in', duration: 'Session' },
                        { name: 'p-cookie-consent', provider: 'This site', purpose: 'Stores your cookie choices', duration: '6 months' }
                    ]
                },
                {
                    id: 'analytics',
                    label: 'Audience measurement',
                    description: 'Counts visits and pages to understand how the site is used and improve it.',
                    services: [{ name: 'Matomo', provider: 'Self-hosted', purpose: 'Visit statistics', duration: '13 months' }]
                },
                {
                    id: 'media',
                    label: 'Embedded media',
                    description: 'Plays videos and maps from other sites, which may set their own cookies.',
                    services: [
                        { name: 'Video player', provider: 'Video platform', purpose: 'Plays embedded videos', duration: '6 months' },
                        { name: 'Maps', provider: 'Map provider', purpose: 'Shows interactive maps', duration: 'Session' }
                    ]
                }
            ]
        })
    ],
    template: `
        <app-docsectiontext>
            <p>
                <i>Customize</i> opens the preferences: one switch per category, all optional ones off until the visitor turns them on, required ones on and disabled with an <i>Always active</i> mention. Each category expands to its description and a
                table of its <i>services</i> with their provider, purpose and duration. <i>Save choices</i> keeps the switches as they are, and <i>Accept all</i> and <i>Reject all</i> stay available with the same weight.
            </p>
            <p>Call <i>showPreferences()</i> of the <i>CookieConsentService</i> from a link in the footer so that visitors can change their mind at any time, or set <i>reopenButton</i> for a small floating button once they have decided.</p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex flex-wrap items-center justify-center gap-4 mb-4">
                <p-button label="Cookie settings" severity="secondary" [outlined]="true" (onClick)="consent.showPreferences()" />
                <p-button label="Forget the choice" severity="secondary" [outlined]="true" [disabled]="!consent.hasDecided()" (onClick)="consent.reset()" />
            </div>
            <div class="relative overflow-hidden rounded-border border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950" style="height: 32rem">
                <div class="flex flex-col gap-3 p-6" aria-hidden="true">
                    <div class="h-6 w-1/3 rounded bg-surface-300 dark:bg-surface-700"></div>
                    <div class="h-3 w-3/4 rounded bg-surface-200 dark:bg-surface-800"></div>
                    <div class="h-3 w-2/3 rounded bg-surface-200 dark:bg-surface-800"></div>
                </div>
                <p-cookie-consent [inline]="true" layout="box" position="bottom-start" [reopenButton]="true" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class PreferencesDoc {
    consent = inject(CookieConsentService);
}
