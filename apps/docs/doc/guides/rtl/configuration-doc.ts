import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'configuration-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                Components follow the direction of the page. For Arabic, Hebrew, Persian or Urdu, set <i>dir="rtl"</i> on the <i>html</i> element, or on any container to render only a part of the page right-to-left. There is nothing to configure in
                ExhaustiveUI: components read the direction from the computed style, so changing <i>dir</i> at runtime takes effect at once. The CSS <i>direction</i> property works the same way, but the <i>dir</i> attribute is preferred, as it also
                tells the browser and assistive technologies how to read the text.
            </p>
            <app-code [code]="markupCode" [hideToggleCode]="true"></app-code>
            <app-code [code]="cssCode" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class ConfigurationDoc {
    markupCode: Code = {
        html: `<html lang="ar" dir="rtl">`
    };

    cssCode: Code = {
        scss: `html {
    direction: rtl;
}`
    };
}
