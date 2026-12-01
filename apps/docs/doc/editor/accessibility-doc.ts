import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppDocSectionText, RouterModule],
    template: ` <div>
        <app-docsectiontext>
            <p>
                Quill performs generally well in terms of accessibility. The elements in the toolbar can be tabbed and have the necessary ARIA roles/attributes for screen readers. One known limitation is the lack of arrow key support for
                <a href="https://github.com/quilljs/quill/issues/1031">dropdowns</a> in the toolbar that may be overcome with a custom toolbar.
            </p>
            <p>
                The buttons and dropdowns of the default toolbar are named by the <i>bold</i>, <i>italic</i>, <i>underline</i>, <i>heading</i>, <i>font</i>, <i>textColor</i>, <i>backgroundColor</i>, <i>textAlign</i>, <i>orderedList</i>,
                <i>unorderedList</i>, <i>insertLink</i>, <i>insertImage</i>, <i>insertCodeBlock</i> and <i>removeStyles</i> keys of the <i>aria</i> property of the <a routerLink="/configuration" fragment="locale">locale</a> API. In a custom toolbar,
                an <i>aria-label</i> on a <i>select</i> names the dropdown button that Quill draws in its place.
            </p>
        </app-docsectiontext>
    </div>`
})
export class AccessibilityDoc {}
