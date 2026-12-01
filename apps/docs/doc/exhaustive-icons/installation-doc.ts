import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'installation-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>The icons are a separate package; the component is part of <i>&#64;exhaustive-ui/core</i>. No stylesheet or asset needs to be added to the build.</p>
            <app-code [code]="code" [hideToggleCode]="true" [hideStackBlitz]="true" />
        </app-docsectiontext>
    `
})
export class InstallationDoc {
    code: Code = {
        command: `npm install @exhaustive-ui/icons`
    };
}
