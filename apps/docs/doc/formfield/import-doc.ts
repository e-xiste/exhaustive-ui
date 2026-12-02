import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'import-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                <i>FormFieldModule</i> exports the component and its <i>pFormFieldHint</i>, <i>pFormFieldError</i> and <i>pFormFieldControl</i> directives. Angular Signal Forms also export a <i>FormField</i> directive, the one behind
                <i>[formField]</i>: import the module, or rename one of the two classes, to use both in a component.
            </p>
        </app-docsectiontext>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { FormFieldModule, provideFormFieldMessages } from '@exhaustive-ui/core/formfield';`
    };
}
