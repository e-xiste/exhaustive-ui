import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CopyButtonModule } from '@exhaustive-ui/core/copybutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'labels-doc',
    standalone: true,
    imports: [CopyButtonModule, AppCode, AppDocSectionText, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                The texts, <i>copy</i>, <i>copied</i> and <i>failed</i>, are shown and announced. Translate them for one button with <i>labels</i>, or for the whole application with the <i>copyButton</i> section of the
                <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, which follows <i>setTranslation</i>. The older <i>copy</i>, <i>copied</i> and <i>copyFailed</i> keys of the <i>aria</i> translation still apply where the
                section leaves a text unset. Missing keys keep their English default.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap items-center justify-center gap-3">
            <p-copy-button value="Bonjour" [labels]="{ copy: 'Copier', copied: 'Copié', failed: 'Échec de la copie' }" />
            <p-copy-button value="Hallo" [labels]="{ copy: 'Kopieren', copied: 'Kopiert', failed: 'Kopieren fehlgeschlagen' }" />
        </div>
        <app-code></app-code>
        <app-code [code]="config" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class LabelsDoc {
    config: Code = {
        typescript: `provideExhaustive({
    translation: {
        copyButton: { copy: 'Copier', copied: 'Copié', failed: 'Échec de la copie' }
    }
});`
    };
}
