import { Component, computed, inject } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CookieConsentModule, CookieConsentService, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [CookieConsentModule, ButtonModule, AppCode, AppDocSectionText],
    providers: [
        provideCookieConsent({
            storage: 'memory',
            categories: [
                { id: 'necessary', label: 'Strictly necessary', description: 'Session, security and the storage of this choice.', required: true },
                { id: 'analytics', label: 'Audience measurement', description: 'Counts visits and pages to improve the site.' },
                { id: 'marketing', label: 'Advertising', description: 'Shows ads based on your interests.' }
            ]
        })
    ],
    template: `
        <app-docsectiontext>
            <p>
                The banner shows until the visitor decides. <i>Accept all</i>, <i>Reject all</i> and <i>Customize</i> have the same style, the same size and the same level: refusing takes one click, like accepting. The default <i>bar</i> layout runs
                along the bottom of the page. Here it is contained in a preview with <i>inline</i>; choose an answer, then reset it.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div class="relative overflow-hidden rounded-border border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950" style="height: 20rem">
                <div class="flex flex-col gap-3 p-6" aria-hidden="true">
                    <div class="h-6 w-1/3 rounded bg-surface-300 dark:bg-surface-700"></div>
                    <div class="h-3 w-3/4 rounded bg-surface-200 dark:bg-surface-800"></div>
                    <div class="h-3 w-2/3 rounded bg-surface-200 dark:bg-surface-800"></div>
                    <div class="h-3 w-1/2 rounded bg-surface-200 dark:bg-surface-800"></div>
                </div>
                <p-cookie-consent [inline]="true" />
            </div>
            <div class="flex flex-wrap items-center justify-center gap-4 mt-4">
                <span>{{ status() }}</span>
                <p-button label="Reset the choice" severity="secondary" [outlined]="true" [disabled]="!consent.hasDecided()" (onClick)="consent.reset()" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    consent = inject(CookieConsentService);

    status = computed(() => {
        const consent = this.consent.consent();

        return `Analytics ${consent['analytics'] ? 'granted' : 'denied'}, advertising ${consent['marketing'] ? 'granted' : 'denied'}`;
    });
}
