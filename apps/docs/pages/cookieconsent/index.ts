import { AccessibilityDoc } from '@/doc/cookieconsent/accessibility-doc';
import { BasicDoc } from '@/doc/cookieconsent/basic-doc';
import { GoogleConsentDoc } from '@/doc/cookieconsent/googleconsent-doc';
import { IfConsentDoc } from '@/doc/cookieconsent/ifconsent-doc';
import { ImportDoc } from '@/doc/cookieconsent/import-doc';
import { LayoutsDoc } from '@/doc/cookieconsent/layouts-doc';
import { PersistenceDoc } from '@/doc/cookieconsent/persistence-doc';
import { PreferencesDoc } from '@/doc/cookieconsent/preferences-doc';
import { ScriptsDoc } from '@/doc/cookieconsent/scripts-doc';
import { SetupDoc } from '@/doc/cookieconsent/setup-doc';
import { TranslationDoc } from '@/doc/cookieconsent/translation-doc';
import { PTComponent } from '@/doc/cookieconsent/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular CookieConsent Component - ExhaustiveUI"
        header="CookieConsent"
        description="CookieConsent asks visitors for their consent per purpose with a banner where rejecting is as easy as accepting, a preferences dialog with a switch per category, content and scripts that wait for the consent, a revisioned proof of consent and the Google consent mode v2. No dependency, no remote script."
        [docs]="docs"
        [apiDocs]="['CookieConsent', 'CookieConsentService', 'IfConsent']"
        [ptDocs]="ptComponent"
        themeDocs="cookieconsent"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class CookieConsentDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'setup', label: 'Setup', component: SetupDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'layouts', label: 'Layouts', component: LayoutsDoc },
        { id: 'preferences', label: 'Preferences', component: PreferencesDoc },
        { id: 'ifconsent', label: 'Consent-gated content', component: IfConsentDoc },
        { id: 'scripts', label: 'Scripts', component: ScriptsDoc },
        { id: 'persistence', label: 'Persistence and proof', component: PersistenceDoc },
        { id: 'googleconsent', label: 'Google Consent Mode', component: GoogleConsentDoc },
        { id: 'translation', label: 'Translation', component: TranslationDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
