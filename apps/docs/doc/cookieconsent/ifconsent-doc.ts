import { Component, computed, inject } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CookieConsentModule, CookieConsentService, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'ifconsent-doc',
    standalone: true,
    imports: [CookieConsentModule, ButtonModule, AppCode, AppDocSectionText],
    providers: [
        provideCookieConsent({
            storage: 'memory',
            categories: [
                { id: 'necessary', label: 'Strictly necessary', required: true },
                { id: 'media', label: 'Embedded media' }
            ]
        })
    ],
    template: `
        <app-docsectiontext>
            <p>
                The <i>*pIfConsent</i> structural directive renders its content only while its category is granted, and removes it as soon as the consent is withdrawn. Give it a list to require several categories, and an <i>else</i> template for a
                placeholder that explains what is blocked and lets the visitor allow it in place. Nothing renders on the server, so an embedded player never loads before the choice.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <div class="w-full max-w-md">
                <div *pIfConsent="'media'; else blocked" class="flex flex-col items-center justify-center gap-2 rounded-border bg-surface-900 text-surface-0 p-6" style="aspect-ratio: 16 / 9">
                    <span class="text-lg font-semibold">The embedded video player</span>
                    <span>It loads only once embedded media are allowed.</span>
                </div>
                <ng-template #blocked>
                    <div class="flex flex-col items-center justify-center gap-3 rounded-border border border-dashed border-surface-300 dark:border-surface-600 p-6 text-center" style="aspect-ratio: 16 / 9">
                        <span>This video is hosted by a video platform that may set cookies.</span>
                        <p-button label="Allow embedded media" (onClick)="allow()" />
                    </div>
                </ng-template>
            </div>
            <p-button label="Withdraw the consent" severity="secondary" [outlined]="true" [disabled]="!granted()" (onClick)="withdraw()" />
        </div>
        <app-code></app-code>
    `
})
export class IfConsentDoc {
    consent = inject(CookieConsentService);

    granted = computed(() => this.consent.isGranted('media'));

    allow() {
        this.consent.save({ ...this.consent.consent(), media: true });
    }

    withdraw() {
        this.consent.save({ ...this.consent.consent(), media: false });
    }
}
