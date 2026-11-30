import { Component } from '@angular/core';
import { CopyButtonModule } from '@exhaustive-ui/core/copybutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'styles-doc',
    standalone: true,
    imports: [CopyButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                CopyButton is a Button: <i>severity</i>, <i>variant</i> (<i>text</i> or <i>outlined</i>), <i>size</i>, <i>rounded</i> and <i>raised</i> work the same way. It is <i>secondary</i> by default. <i>iconOnly</i> hides the text, which stays
                the accessible name of the button; add <i>tooltip</i> to show it on hover and focus. In text and outlined buttons, the check icon is green after a copy.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-6">
            <div class="flex flex-wrap items-center justify-center gap-3">
                <p-copy-button value="Icon only" [iconOnly]="true" [tooltip]="true" />
                <p-copy-button value="Icon only, text" [iconOnly]="true" variant="text" [rounded]="true" [tooltip]="true" />
                <p-copy-button value="Icon only, outlined" [iconOnly]="true" variant="outlined" [tooltip]="true" />
                <p-copy-button value="With label" />
                <p-copy-button value="With label, text" variant="text" />
                <p-copy-button value="With label, outlined" variant="outlined" [rounded]="true" />
            </div>
            <div class="flex flex-wrap items-center justify-center gap-3">
                <p-copy-button value="primary" severity="primary" />
                <p-copy-button value="success" severity="success" />
                <p-copy-button value="info" severity="info" />
                <p-copy-button value="warn" severity="warn" />
                <p-copy-button value="help" severity="help" />
                <p-copy-button value="danger" severity="danger" />
                <p-copy-button value="contrast" severity="contrast" />
            </div>
            <div class="flex flex-wrap items-center justify-center gap-3">
                <p-copy-button value="small" size="small" />
                <p-copy-button value="normal" />
                <p-copy-button value="large" size="large" />
                <p-copy-button value="small" size="small" [iconOnly]="true" />
                <p-copy-button value="large" size="large" [iconOnly]="true" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class StylesDoc {}
