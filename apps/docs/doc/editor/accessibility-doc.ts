import { AppCode } from '@/components/doc/app.code';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, RouterModule],
    template: ` <div>
        <app-docsectiontext>
            <p>
                Quill performs generally well in terms of accessibility. The elements in the toolbar can be tabbed and have the necessary ARIA roles/attributes for screen readers. One known limitation is the lack of arrow key support for
                <a href="https://github.com/slab/quill/issues/1031">dropdowns</a> in the toolbar that may be overcome with a custom toolbar.
            </p>
            <p>
                The buttons, dropdowns and options of the default toolbar take their texts from the <i>labels</i> input, then from the <i>editor</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, which
                follows <i>setTranslation</i>, with the keys of <i>EditorLabels</i>: <i>bold</i>, <i>heading</i>, <i>heading1</i>, <i>normal</i>, <i>sansSerif</i>, <i>alignCenter</i> and so on. The older keys of the <i>aria</i> property, such as
                <i>aria.bold</i>, still apply where the section leaves a text unset. In a custom toolbar, an <i>aria-label</i> on a <i>select</i> names the dropdown button that Quill draws in its place.
            </p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        typescript: `provideExhaustive({
    translation: {
        editor: { bold: 'Gras', heading1: 'Titre', heading2: 'Sous-titre', normal: 'Normal', alignCenter: 'Centré' }
    }
});`
    };
}
