import { AccessibilityDoc } from '@/doc/diffviewer/accessibility-doc';
import { BasicDoc } from '@/doc/diffviewer/basic-doc';
import { CollapseDoc } from '@/doc/diffviewer/collapse-doc';
import { FunctionsDoc } from '@/doc/diffviewer/functions-doc';
import { HighlightDoc } from '@/doc/diffviewer/highlight-doc';
import { ImportDoc } from '@/doc/diffviewer/import-doc';
import { JsonDoc } from '@/doc/diffviewer/json-doc';
import { OptionsDoc } from '@/doc/diffviewer/options-doc';
import { ReviewDoc } from '@/doc/diffviewer/review-doc';
import { ViewDoc } from '@/doc/diffviewer/view-doc';
import { PTComponent } from '@/doc/diffviewer/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular DiffViewer Component - ExhaustiveUI"
        header="DiffViewer"
        description="DiffViewer compares two texts line by line, side by side or in one column, with the changed words highlighted, collapsed unchanged regions, a JSON mode, optional syntax highlighting and a review mode to accept or reject each change of an AI suggestion. It has no dependency and stays fast on files of thousands of lines."
        [docs]="docs"
        [apiDocs]="['DiffViewer']"
        [ptDocs]="ptComponent"
        themeDocs="diffviewer"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class DiffViewerDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'view', label: 'Views', component: ViewDoc },
        { id: 'options', label: 'Whitespace and Case', component: OptionsDoc },
        { id: 'collapse', label: 'Collapsed Lines and Large Files', component: CollapseDoc },
        { id: 'json', label: 'JSON', component: JsonDoc },
        { id: 'highlight', label: 'Syntax Highlighting', component: HighlightDoc },
        { id: 'review', label: 'Review', component: ReviewDoc },
        { id: 'functions', label: 'Diff Functions', component: FunctionsDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
