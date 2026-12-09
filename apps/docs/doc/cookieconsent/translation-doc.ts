import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CookieConsentLabels, CookieConsentModule, CookieConsentService, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'translation-doc',
    standalone: true,
    imports: [CookieConsentModule, ButtonModule, AppCode, AppDocSectionText, RouterLink],
    providers: [
        provideCookieConsent({
            storage: 'memory',
            categories: [
                { id: 'necessary', label: 'Strictement nécessaires', description: 'Session, sécurité et conservation de ce choix.', required: true },
                { id: 'analytics', label: "Mesure d'audience", description: 'Compte les visites pour améliorer le site.' },
                { id: 'marketing', label: 'Publicité', description: 'Affiche des publicités selon vos centres d’intérêt.' }
            ]
        })
    ],
    template: `
        <app-docsectiontext>
            <p>
                The texts come from the <i>labels</i> input, then the <i>cookieConsent</i> key of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a> set with <i>provideExhaustive</i> or <i>setTranslation</i>, then the
                English defaults: <i>title</i>, <i>message</i>, <i>policyLink</i>, <i>acceptAll</i>, <i>rejectAll</i>, <i>customize</i>, <i>preferencesTitle</i>, <i>preferencesMessage</i>, <i>save</i>, <i>close</i>, <i>alwaysActive</i>, the four
                column headers of the services table, <i>reopen</i>, <i>saved</i>, the sentence announced to screen readers, and <i>necessaryCategory</i>, the name of a required category without label. For the whole application, set them once, for
                example <i>provideExhaustive({{ '{' }} translation: {{ '{' }} cookieConsent: {{ '{' }} acceptAll: 'Tout accepter' {{ '}' }} {{ '}' }} {{ '}' }})</i>; a later <i>setTranslation</i> updates the texts in place. The labels and
                descriptions of the categories are your own data: translate them in the configuration. The <i>message</i> template replaces the message with any content.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div class="relative overflow-hidden rounded-border border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-950" style="height: 22rem" lang="fr">
                <div class="flex flex-col gap-3 p-6" aria-hidden="true">
                    <div class="h-6 w-1/3 rounded bg-surface-300 dark:bg-surface-700"></div>
                    <div class="h-3 w-3/4 rounded bg-surface-200 dark:bg-surface-800"></div>
                    <div class="h-3 w-2/3 rounded bg-surface-200 dark:bg-surface-800"></div>
                </div>
                <p-cookie-consent [inline]="true" [labels]="fr" />
            </div>
            <div class="flex justify-center mt-4">
                <p-button label="Reset the choice" severity="secondary" [outlined]="true" [disabled]="!consent.hasDecided()" (onClick)="consent.reset()" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class TranslationDoc {
    consent = inject(CookieConsentService);

    fr: Partial<CookieConsentLabels> = {
        title: 'Nous utilisons des cookies',
        message: 'Nous utilisons des cookies pour faire fonctionner ce site et, avec votre accord, pour mesurer son audience. Vous pouvez tout accepter, tout refuser ou choisir par finalité, et changer d’avis à tout moment.',
        policyLink: 'Politique de confidentialité',
        acceptAll: 'Tout accepter',
        rejectAll: 'Tout refuser',
        customize: 'Personnaliser',
        preferencesTitle: 'Préférences de cookies',
        preferencesMessage: 'Choisissez les cookies que vous autorisez. Les cookies strictement nécessaires sont toujours actifs : le site ne peut pas fonctionner sans eux.',
        save: 'Enregistrer mes choix',
        close: 'Fermer',
        alwaysActive: 'Toujours actif',
        serviceName: 'Nom',
        serviceProvider: 'Fournisseur',
        servicePurpose: 'Finalité',
        serviceDuration: 'Durée',
        reopen: 'Préférences de cookies',
        saved: 'Vos choix de cookies ont été enregistrés.',
        necessaryCategory: 'Strictement nécessaires'
    };
}
