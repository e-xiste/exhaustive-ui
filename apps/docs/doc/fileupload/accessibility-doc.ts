import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppDocSectionText, RouterModule],
    template: `
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>FileUpload uses a hidden native <i>input</i> element with <i>type="file"</i> for screen readers.</p>
            <h3>Keyboard Support</h3>
            <p>Interactive elements of the uploader are buttons, visit the <a routerLink="/button#accessibility">Button</a> accessibility section for more information.</p>
            <p>The progress bar shown during an upload is named by the <i>uploadProgress</i> key of the <i>aria</i> property of the <a routerLink="/configuration" fragment="locale">locale</a> API.</p>
        </app-docsectiontext>
    `
})
export class AccessibilityDoc {}
