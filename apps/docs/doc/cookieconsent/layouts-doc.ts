import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CookieConsentModule, CookieConsentService, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'layouts-doc',
    standalone: true,
    imports: [CookieConsentModule, ButtonModule, SelectButtonModule, FormsModule, AppCode, AppDocSectionText],
    providers: [
        provideCookieConsent({
            storage: 'memory',
            categories: [
                { id: 'necessary', label: 'Strictly necessary', required: true },
                { id: 'analytics', label: 'Audience measurement' }
            ]
        })
    ],
    template: `
        <app-docsectiontext>
            <p>
                <i>layout</i> is <i>bar</i>, <i>box</i> or <i>modal</i>. The bar runs along the <i>bottom</i> or the <i>top</i> edge, the box sits in a corner set by <i>position</i> (<i>bottom-end</i> by default, <i>start</i> and <i>end</i> follow
                the writing direction), the modal is centered over a backdrop and keeps the focus until the visitor chooses. The preview below switches between the box and the modal.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex flex-wrap items-center justify-center gap-4 mb-4">
                <span id="cc-layout-label">Layout</span>
                <p-select-button [(ngModel)]="layout" [options]="layouts" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="cc-layout-label" />
                <p-button label="Show the banner again" severity="secondary" [outlined]="true" [disabled]="!consent.hasDecided()" (onClick)="consent.reset()" />
            </div>
            <div class="relative overflow-hidden rounded-border border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950" style="height: 22rem">
                <div class="flex flex-col gap-3 p-6" aria-hidden="true">
                    <div class="h-6 w-1/3 rounded bg-surface-300 dark:bg-surface-700"></div>
                    <div class="h-3 w-3/4 rounded bg-surface-200 dark:bg-surface-800"></div>
                    <div class="h-3 w-2/3 rounded bg-surface-200 dark:bg-surface-800"></div>
                </div>
                <p-cookie-consent [inline]="true" [layout]="layout" position="bottom-end" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class LayoutsDoc {
    consent = inject(CookieConsentService);

    layout: 'box' | 'modal' = 'box';

    layouts = [
        { label: 'Box', value: 'box' },
        { label: 'Modal', value: 'modal' }
    ];
}
