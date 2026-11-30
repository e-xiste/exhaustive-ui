import { AccessibilityDoc } from '@/doc/copybutton/accessibility-doc';
import { AsyncDoc } from '@/doc/copybutton/async-doc';
import { BasicDoc } from '@/doc/copybutton/basic-doc';
import { DirectiveDoc } from '@/doc/copybutton/directive-doc';
import { FeedbackDoc } from '@/doc/copybutton/feedback-doc';
import { ImportDoc } from '@/doc/copybutton/import-doc';
import { LabelsDoc } from '@/doc/copybutton/labels-doc';
import { RichDoc } from '@/doc/copybutton/rich-doc';
import { StylesDoc } from '@/doc/copybutton/styles-doc';
import { TargetDoc } from '@/doc/copybutton/target-doc';
import { PTComponent } from '@/doc/copybutton/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular CopyButton Component - ExhaustiveUI"
        header="CopyButton"
        description="CopyButton copies a value, the result of an async function or the text of an input or a code block to the clipboard, with an optional HTML version for a rich copy. It reuses the Button styles, shows a check and announces the result, falls back to execCommand outside secure contexts and comes with a pCopyToClipboard directive for any element. It has no dependency."
        [docs]="docs"
        [apiDocs]="['CopyButton', 'CopyToClipboard']"
        [ptDocs]="ptComponent"
        themeDocs="copybutton"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class CopyButtonDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'styles', label: 'Button Styles', component: StylesDoc },
        { id: 'target', label: 'Copy from a Target', component: TargetDoc },
        { id: 'async', label: 'Async Value', component: AsyncDoc },
        { id: 'rich', label: 'Rich Copy', component: RichDoc },
        { id: 'directive', label: 'Directive', component: DirectiveDoc },
        { id: 'feedback', label: 'Feedback and Events', component: FeedbackDoc },
        { id: 'labels', label: 'Labels', component: LabelsDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
