# Angular CookieConsent Component

CookieConsent asks visitors for their consent per purpose with a banner where rejecting is as easy as accepting, a preferences dialog with a switch per category, content and scripts that wait for the consent, a revisioned proof of consent and the Google consent mode v2. No dependency, no remote script.

## Setup

Declare the purposes once with provideCookieConsent in the application providers: each category has an id , a label , a description and the services listed in the preferences. A required category, such as the strictly necessary cookies, is always on. Then place p-cookie-consent at the top of the root template, so that the banner comes first in the tab order, and add a link that reopens the preferences anywhere, usually in the footer. The CookieConsentService holds the state as signals: consent() is the choice for every category by id, hasDecided() is true once the visitor has answered the current revision, record() is the stored choice, and isGranted(id) reads one or several categories. acceptAll() , rejectAll() , save(ids) , reset() and showPreferences() change it from your own code, and consentChange emits every change with the granted and revoked categories. Nothing is loaded from a third party: the component ships no script, sets no cookie of its own until the visitor decides and makes no network call. The demos on this page are contained in their card with the inline mode and keep the choices in memory.

## Basic

The banner shows until the visitor decides. Accept all , Reject all and Customize have the same style, the same size and the same level: refusing takes one click, like accepting. The default bar layout runs along the bottom of the page. Here it is contained in a preview with inline ; choose an answer, then reset it.

```typescript
import { Component, computed, inject } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CookieConsentModule, CookieConsentService, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';

@Component({
    template: `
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
    `,
    standalone: true,
    imports: [CookieConsentModule, ButtonModule],
    providers: [provideCookieConsent({
            storage: 'memory',
            categories: [
                { id: 'necessary', label: 'Strictly necessary', description: 'Session, security and the storage of this choice.', required: true },
                { id: 'analytics', label: 'Audience measurement', description: 'Counts visits and pages to improve the site.' },
                { id: 'marketing', label: 'Advertising', description: 'Shows ads based on your interests.' }
            ]
        })]
})
export class CookieconsentBasicDemo {
    consent = inject(CookieConsentService);

    status = computed(() => {
        const consent = this.consent.consent();

        return `Analytics ${consent['analytics'] ? 'granted' : 'denied'}, advertising ${consent['marketing'] ? 'granted' : 'denied'}`;
    });
}
```

## Layouts

layout is bar , box or modal . The bar runs along the bottom or the top edge, the box sits in a corner set by position ( bottom-end by default, start and end follow the writing direction), the modal is centered over a backdrop and keeps the focus until the visitor chooses. The preview below switches between the box and the modal.

```typescript
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CookieConsentModule, CookieConsentService, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';

@Component({
    template: `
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
    `,
    standalone: true,
    imports: [CookieConsentModule, ButtonModule, SelectButtonModule, FormsModule],
    providers: [provideCookieConsent({
            storage: 'memory',
            categories: [
                { id: 'necessary', label: 'Strictly necessary', required: true },
                { id: 'analytics', label: 'Audience measurement' }
            ]
        })]
})
export class CookieconsentLayoutsDemo {
    consent = inject(CookieConsentService);

    layout: 'box' | 'modal' = 'box';

    layouts = [
        { label: 'Box', value: 'box' },
        { label: 'Modal', value: 'modal' }
    ];
}
```

## Preferences

Customize opens the preferences: one switch per category, all optional ones off until the visitor turns them on, required ones on and disabled with an Always active mention. Each category expands to its description and a table of its services with their provider, purpose and duration. Save choices keeps the switches as they are, and Accept all and Reject all stay available with the same weight. Call showPreferences() of the CookieConsentService from a link in the footer so that visitors can change their mind at any time, or set reopenButton for a small floating button once they have decided.

```typescript
import { Component, inject } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CookieConsentModule, CookieConsentService, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';

@Component({
    template: `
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
    `,
    standalone: true,
    imports: [CookieConsentModule, ButtonModule],
    providers: [provideCookieConsent({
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
        })]
})
export class CookieconsentPreferencesDemo {
    consent = inject(CookieConsentService);
}
```

## Consent-gated content

The *pIfConsent structural directive renders its content only while its category is granted, and removes it as soon as the consent is withdrawn. Give it a list to require several categories, and an else template for a placeholder that explains what is blocked and lets the visitor allow it in place. Nothing renders on the server, so an embedded player never loads before the choice.

```typescript
import { Component, computed, inject } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CookieConsentModule, CookieConsentService, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';

@Component({
    template: `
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
    `,
    standalone: true,
    imports: [CookieConsentModule, ButtonModule],
    providers: [provideCookieConsent({
            storage: 'memory',
            categories: [
                { id: 'necessary', label: 'Strictly necessary', required: true },
                { id: 'media', label: 'Embedded media' }
            ]
        })]
})
export class CookieconsentIfconsentDemo {
    consent = inject(CookieConsentService);

    granted = computed(() => this.consent.isGranted('media'));

    allow() {
        this.consent.save({ ...this.consent.consent(), media: true });
    }

    withdraw() {
        this.consent.save({ ...this.consent.consent(), media: false });
    }
}
```

## Scripts

Third-party tags written in index.html wait with the text/plain type, which the browser does not run, and the category in data-consent-category . Once every listed category is granted, the service replaces each tag with an executable copy: same attributes, the type of data-type if any, and a data-consent-activated marker. It runs on start for a stored choice and after every change; set activateScripts to false to call activateScripts() yourself. A script that has run cannot be stopped: when a category is withdrawn, consentChange lists it in revoked , the cookies named in the cookies of its services are deleted ( _ga* matches every name that starts with _ga , set clearCookies to false to keep them), and you can reload the page to stop the script.

## Persistence and proof

The choice is stored in a first-party cookie by default, readable by your server, or in localStorage with storage ; storageKey names it and cookie sets its domain, path and SameSite attribute. It is kept for expiresInDays , 182 days by default, then the banner asks again. Raise revision when you add a purpose or a service: a choice made for another revision is ignored and the banner shows again. As a reference, the French data protection authority (CNIL) recommends keeping a choice, a refusal included, for about 6 months, and at most 13 months for the audience measurement cookies themselves. The rules depend on your country and your use; check them with your legal counsel, this page is not legal advice. record() holds the stored choice: a random id , the revision , the date , the expires date, the method (acceptAll, rejectAll or custom) and the choice for every category. Send it to your server from consentChange or firstConsent to keep a proof of consent. Nothing is read on the server: the banner renders in the browser only.

```typescript
import { JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CookieConsentChangeEvent, CookieConsentModule, CookieConsentService, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';

@Component({
    template: `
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
    `,
    standalone: true,
    imports: [CookieConsentModule, ButtonModule, JsonPipe],
    providers: [provideCookieConsent({
            storage: 'memory',
            revision: 3,
            expiresInDays: 182,
            categories: [
                { id: 'necessary', label: 'Strictly necessary', required: true },
                { id: 'analytics', label: 'Audience measurement' },
                { id: 'marketing', label: 'Advertising' }
            ]
        })]
})
export class CookieconsentPersistenceDemo {
    consent = inject(CookieConsentService);

    proofs: string[] = [];

    log(event: CookieConsentChangeEvent) {
        // Send event.record to your server here, such as this.http.post('/api/consents', event.record).
        this.proofs = [...this.proofs, event.record!.id];
    }
}
```

## Google Consent Mode

googleConsentMode maps the consent types of the Google consent mode v2, ad_storage , analytics_storage , ad_user_data , ad_personalization and the optional functionality_storage , personalization_storage and security_storage , to your categories. When the page defines window.gtag , the service calls gtag('consent', 'default', ...) with every mapped type denied on start, then gtag('consent', 'update', ...) with the stored choice and after every change. Without gtag it does nothing: the component never loads a Google script and makes no request. The default should be set before any Google tag sends data. When the gtag snippet is in index.html , set the same denied default right after it, before gtag('config', ...) , and load the tag itself as a gated script so that it only runs once the visitor allows it.

## Translation

The texts come from the labels input, then the cookieConsent key of the translation set with provideExhaustive or setTranslation , then the English defaults: title , message , policyLink , acceptAll , rejectAll , customize , preferencesTitle , preferencesMessage , save , close , alwaysActive , the four column headers of the services table, reopen , saved , the sentence announced to screen readers, and necessaryCategory , the name of a required category without label. For the whole application, set them once, for example provideExhaustive({{ '{' }} translation: {{ '{' }} cookieConsent: {{ '{' }} acceptAll: 'Tout accepter' {{ '}' }} {{ '}' }} {{ '}' }}) ; a later setTranslation updates the texts in place. The labels and descriptions of the categories are your own data: translate them in the configuration. The message template replaces the message with any content.

```typescript
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CookieConsentLabels, CookieConsentModule, CookieConsentService, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';

@Component({
    template: `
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
    `,
    standalone: true,
    imports: [CookieConsentModule, ButtonModule, RouterLink],
    providers: [provideCookieConsent({
            storage: 'memory',
            categories: [
                { id: 'necessary', label: 'Strictement nécessaires', description: 'Session, sécurité et conservation de ce choix.', required: true },
                { id: 'analytics', label: "Mesure d'audience", description: 'Compte les visites pour améliorer le site.' },
                { id: 'marketing', label: 'Publicité', description: 'Affiche des publicités selon vos centres d’intérêt.' }
            ]
        })]
})
export class CookieconsentTranslationDemo {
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
```

## Accessibility

Screen Reader The bar layout is a region landmark named by its title and described by its message: it never takes the focus, so it does not interrupt a visitor who is reading. Place p-cookie-consent first in the root template so that the banner is also the first stop of the tab order. The box layout is a non-modal dialog with the same name and description. The modal layout is a modal dialog with aria-modal : it moves the focus to itself, keeps it inside until the visitor chooses and gives it back afterwards. The inline mode never moves nor traps the focus. The preferences are a modal dialog named by their title, which receives the focus. Each category has a button with aria-expanded and aria-controls that shows its description and its services, and a switch with the switch role named by the visible label of the category; the switch of a required category is checked, disabled and followed by the Always active text. The services table has a caption and column and row headers. When the choice is saved, a polite live region announces it, and the focus goes back to where it was before, or to the reopen button. The reopen button is named by the reopen label. The three answers are real buttons with the same style, size and level, so that no choice is pushed by its looks, and every text meets a contrast of 4.5:1 in light and dark mode. All the texts can be translated.

## Cookie Consent

CookieConsent asks the visitor for consent per purpose with a banner where rejecting is as easy as accepting, a preferences dialog with a switch per category,
and keeps the choice with its date and revision. Use it with  `provideCookieConsent`  and the  `CookieConsentService` .

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| dt | object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | CookieConsentPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |
| layout | CookieConsentLayout | 'bar' | Layout of the banner: a bar along an edge, a box in a corner, or a modal dialog in the center. |
| position | CookieConsentPosition | - | Position of the banner:  `top`  or  `bottom`  for the bar, a corner for the box. The modal is centered. |
| inline | boolean | false | Places the banner and the preferences inside the nearest positioned ancestor instead of the viewport, such as a preview or a demo. The banner then never takes the focus by itself. |
| policyUrl | string | - | URL of the privacy policy, linked from the banner and the preferences. |
| reopenButton | boolean | false | Shows a small floating button that reopens the preferences once the visitor has decided. |
| labels | Partial<CookieConsentLabels> | - | Texts of the component, merged with the  `cookieConsent`  texts of the translation and the English defaults. |

### Emits

| Name | Parameters | Description |
|------|------------|-------------|
| consentChange | event: CookieConsentChangeEvent | Emits every change of the choices, including a reset. |
| firstConsent | event: CookieConsentChangeEvent | Emits the first choice of the visitor for the current revision. |

### Templates

| Name | Type | Description |
|------|------|-------------|
| message | TemplateRef<CookieConsentMessageTemplateContext> | Template of the message of the banner, in place of the message label. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host's DOM element. |
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element, the host. |
| mask | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the backdrop of the modal layout and of the preferences. |
| banner | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the banner, a region or a dialog depending on the layout. |
| content | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the content of the banner, the title and the message. |
| title | PassThroughOption<HTMLHeadingElement, I> | Used to pass attributes to the titles of the banner and of the preferences. |
| message | PassThroughOption<HTMLParagraphElement, I> | Used to pass attributes to the messages of the banner and of the preferences. |
| policyLink | PassThroughOption<HTMLAnchorElement, I> | Used to pass attributes to the link to the privacy policy. |
| actions | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the groups of buttons. |
| button | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the buttons: accept all, reject all, customize and save. |
| preferences | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the preferences dialog. |
| preferencesHeader | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the header of the preferences. |
| closeButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the close button of the preferences. |
| preferencesContent | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the scrollable body of the preferences. |
| categories | PassThroughOption<HTMLUListElement, I> | Used to pass attributes to the list of categories. |
| category | PassThroughOption<HTMLLIElement, I> | Used to pass attributes to each category. |
| categoryHeader | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the header of each category, with its toggle button and its switch. |
| categoryToggle | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the button that shows the details of a category. |
| categoryRequired | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the "always active" text of a required category. |
| categoryContent | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the details of a category, its description and its services. |
| servicesTable | PassThroughOption<HTMLTableElement, I> | Used to pass attributes to the table of the services of a category. |
| preferencesFooter | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the footer of the preferences. |
| reopenButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the button that reopens the preferences once the visitor has decided. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-cookieconsent | Class name of the root element |
| p-cookieconsent-mask | Class name of the backdrop |
| p-cookieconsent-banner | Class name of the banner |
| p-cookieconsent-content | Class name of the content of the banner |
| p-cookieconsent-title | Class name of the titles |
| p-cookieconsent-message | Class name of the messages |
| p-cookieconsent-policy-link | Class name of the link to the privacy policy |
| p-cookieconsent-actions | Class name of the actions of the banner |
| p-cookieconsent-button | Class name of the buttons |
| p-cookieconsent-preferences | Class name of the preferences dialog |
| p-cookieconsent-preferences-header | Class name of the header of the preferences |
| p-cookieconsent-close-button | Class name of the close button of the preferences |
| p-cookieconsent-preferences-content | Class name of the body of the preferences |
| p-cookieconsent-categories | Class name of the list of categories |
| p-cookieconsent-category | Class name of a category |
| p-cookieconsent-category-header | Class name of the header of a category |
| p-cookieconsent-category-toggle | Class name of the button that shows the details of a category |
| p-cookieconsent-category-required | Class name of the "always active" text of a required category |
| p-cookieconsent-category-content | Class name of the details of a category |
| p-cookieconsent-services-table | Class name of the table of services |
| p-cookieconsent-preferences-footer | Class name of the footer of the preferences |
| p-cookieconsent-reopen-button | Class name of the reopen button |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| cookieconsent.background | --p-cookieconsent-background | Background of the banner and the preferences |
| cookieconsent.border.color | --p-cookieconsent-border-color | Border color of the banner and the preferences |
| cookieconsent.color | --p-cookieconsent-color | Text color of the banner and the preferences |
| cookieconsent.border.radius | --p-cookieconsent-border-radius | Border radius of the box, the modal and the preferences |
| cookieconsent.shadow | --p-cookieconsent-shadow | Shadow of the banner and the preferences |
| cookieconsent.padding | --p-cookieconsent-padding | Padding of the banner |
| cookieconsent.gap | --p-cookieconsent-gap | Gap between the content and the actions of the banner |
| cookieconsent.transition.duration | --p-cookieconsent-transition-duration | Transition duration of the buttons |
| cookieconsent.mask.background | --p-cookieconsent-mask-background | Background of the backdrop |
| cookieconsent.box.width | --p-cookieconsent-box-width | Width of the box layout |
| cookieconsent.box.margin | --p-cookieconsent-box-margin | Distance of the box from the edges of the viewport |
| cookieconsent.modal.width | --p-cookieconsent-modal-width | Width of the modal layout |
| cookieconsent.title.font.size | --p-cookieconsent-title-font-size | Font size of the titles |
| cookieconsent.title.font.weight | --p-cookieconsent-title-font-weight | Font weight of the titles |
| cookieconsent.message.color | --p-cookieconsent-message-color | Text color of the messages |
| cookieconsent.message.font.size | --p-cookieconsent-message-font-size | Font size of the messages |
| cookieconsent.link.color | --p-cookieconsent-link-color | Color of the privacy policy link |
| cookieconsent.link.hover.color | --p-cookieconsent-link-hover-color | Hover color of the privacy policy link |
| cookieconsent.button.background | --p-cookieconsent-button-background | Background of the buttons, the same for every choice |
| cookieconsent.button.hover.background | --p-cookieconsent-button-hover-background | Hover background of the buttons |
| cookieconsent.button.active.background | --p-cookieconsent-button-active-background | Active background of the buttons |
| cookieconsent.button.border.color | --p-cookieconsent-button-border-color | Border color of the buttons |
| cookieconsent.button.color | --p-cookieconsent-button-color | Text color of the buttons |
| cookieconsent.button.border.radius | --p-cookieconsent-button-border-radius | Border radius of the buttons |
| cookieconsent.button.padding | --p-cookieconsent-button-padding | Padding of the buttons |
| cookieconsent.button.font.weight | --p-cookieconsent-button-font-weight | Font weight of the buttons |
| cookieconsent.button.focus.ring.width | --p-cookieconsent-button-focus-ring-width | Focus ring width of a button |
| cookieconsent.button.focus.ring.style | --p-cookieconsent-button-focus-ring-style | Focus ring style of a button |
| cookieconsent.button.focus.ring.color | --p-cookieconsent-button-focus-ring-color | Focus ring color of a button |
| cookieconsent.button.focus.ring.offset | --p-cookieconsent-button-focus-ring-offset | Focus ring offset of a button |
| cookieconsent.button.focus.ring.shadow | --p-cookieconsent-button-focus-ring-shadow | Focus ring shadow of a button |
| cookieconsent.preferences.width | --p-cookieconsent-preferences-width | Width of the preferences |
| cookieconsent.preferences.padding | --p-cookieconsent-preferences-padding | Padding of the preferences |
| cookieconsent.preferences.gap | --p-cookieconsent-preferences-gap | Gap between the parts of the preferences |
| cookieconsent.category.border.color | --p-cookieconsent-category-border-color | Border color of a category |
| cookieconsent.category.border.radius | --p-cookieconsent-category-border-radius | Border radius of a category |
| cookieconsent.category.padding | --p-cookieconsent-category-padding | Padding of a category |
| cookieconsent.category.gap | --p-cookieconsent-category-gap | Gap between the categories |
| cookieconsent.category.toggle.color | --p-cookieconsent-category-toggle-color | Text color of the button that shows the details of a category |
| cookieconsent.category.toggle.hover.background | --p-cookieconsent-category-toggle-hover-background | Hover background of the button that shows the details of a category |
| cookieconsent.category.required.color | --p-cookieconsent-category-required-color | Color of the "always active" text |
| cookieconsent.category.focus.ring.width | --p-cookieconsent-category-focus-ring-width | Focus ring width of the details button of a category |
| cookieconsent.category.focus.ring.style | --p-cookieconsent-category-focus-ring-style | Focus ring style of the details button of a category |
| cookieconsent.category.focus.ring.color | --p-cookieconsent-category-focus-ring-color | Focus ring color of the details button of a category |
| cookieconsent.category.focus.ring.offset | --p-cookieconsent-category-focus-ring-offset | Focus ring offset of the details button of a category |
| cookieconsent.category.focus.ring.shadow | --p-cookieconsent-category-focus-ring-shadow | Focus ring shadow of the details button of a category |
| cookieconsent.table.border.color | --p-cookieconsent-table-border-color | Border color of the services table |
| cookieconsent.table.font.size | --p-cookieconsent-table-font-size | Font size of the services table |
| cookieconsent.table.cell.padding | --p-cookieconsent-table-cell-padding | Padding of the cells of the services table |
| cookieconsent.table.header.background | --p-cookieconsent-table-header-background | Background of the header row of the services table |
| cookieconsent.close.button.size | --p-cookieconsent-close-button-size | Size of the close button |
| cookieconsent.close.button.color | --p-cookieconsent-close-button-color | Color of the close button |
| cookieconsent.close.button.hover.color | --p-cookieconsent-close-button-hover-color | Hover color of the close button |
| cookieconsent.close.button.hover.background | --p-cookieconsent-close-button-hover-background | Hover background of the close button |
| cookieconsent.close.button.border.radius | --p-cookieconsent-close-button-border-radius | Border radius of the close button |
| cookieconsent.close.button.focus.ring.width | --p-cookieconsent-close-button-focus-ring-width | Focus ring width of the close button |
| cookieconsent.close.button.focus.ring.style | --p-cookieconsent-close-button-focus-ring-style | Focus ring style of the close button |
| cookieconsent.close.button.focus.ring.color | --p-cookieconsent-close-button-focus-ring-color | Focus ring color of the close button |
| cookieconsent.close.button.focus.ring.offset | --p-cookieconsent-close-button-focus-ring-offset | Focus ring offset of the close button |
| cookieconsent.close.button.focus.ring.shadow | --p-cookieconsent-close-button-focus-ring-shadow | Focus ring shadow of the close button |
| cookieconsent.reopen.button.size | --p-cookieconsent-reopen-button-size | Size of the reopen button |
| cookieconsent.reopen.button.background | --p-cookieconsent-reopen-button-background | Background of the reopen button |
| cookieconsent.reopen.button.hover.background | --p-cookieconsent-reopen-button-hover-background | Hover background of the reopen button |
| cookieconsent.reopen.button.color | --p-cookieconsent-reopen-button-color | Color of the reopen button |
| cookieconsent.reopen.button.shadow | --p-cookieconsent-reopen-button-shadow | Shadow of the reopen button |
| cookieconsent.reopen.button.margin | --p-cookieconsent-reopen-button-margin | Distance of the reopen button from the edges |
| cookieconsent.reopen.button.focus.ring.width | --p-cookieconsent-reopen-button-focus-ring-width | Focus ring width of the reopen button |
| cookieconsent.reopen.button.focus.ring.style | --p-cookieconsent-reopen-button-focus-ring-style | Focus ring style of the reopen button |
| cookieconsent.reopen.button.focus.ring.color | --p-cookieconsent-reopen-button-focus-ring-color | Focus ring color of the reopen button |
| cookieconsent.reopen.button.focus.ring.offset | --p-cookieconsent-reopen-button-focus-ring-offset | Focus ring offset of the reopen button |
| cookieconsent.reopen.button.focus.ring.shadow | --p-cookieconsent-reopen-button-focus-ring-shadow | Focus ring shadow of the reopen button |

