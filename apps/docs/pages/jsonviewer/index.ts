import { DatesDoc } from '@/doc/jsonviewer/dates-doc';
import { AccessibilityDoc } from '@/doc/jsonviewer/accessibility-doc';
import { BasicDoc } from '@/doc/jsonviewer/basic-doc';
import { CopyDoc } from '@/doc/jsonviewer/copy-doc';
import { ExpandDoc } from '@/doc/jsonviewer/expand-doc';
import { ImportDoc } from '@/doc/jsonviewer/import-doc';
import { LargeDoc } from '@/doc/jsonviewer/large-doc';
import { ParseDoc } from '@/doc/jsonviewer/parse-doc';
import { SearchDoc } from '@/doc/jsonviewer/search-doc';
import { TemplateDoc } from '@/doc/jsonviewer/template-doc';
import { ThemingDoc } from '@/doc/jsonviewer/theming-doc';
import { PTComponent } from '@/doc/jsonviewer/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular JSON Viewer Component - ExhaustiveUI"
        header="JsonViewer"
        description="JsonViewer shows any JSON value as a read-only, collapsible tree: typed colours, object and array sizes, search with highlighted matches, copy of values and paths, JSON text parsing with a clear error, and large arrays split into pages. It follows the WAI-ARIA tree pattern and has no dependency."
        [docs]="docs"
        [apiDocs]="['JsonViewer']"
        [ptDocs]="ptComponent"
        themeDocs="jsonviewer"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class JsonViewerDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'expand', label: 'Depth and Expand All', component: ExpandDoc },
        { id: 'search', label: 'Search', component: SearchDoc },
        { id: 'copy', label: 'Copy and Paths', component: CopyDoc },
        { id: 'large', label: 'Large Data', component: LargeDoc },
        { id: 'parse', label: 'Parsing a JSON String', component: ParseDoc },
        { id: 'template', label: 'Template', component: TemplateDoc },
        { id: 'theming', label: 'Theming', component: ThemingDoc },
        { id: 'dates', label: 'Dates and Time Zones', component: DatesDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
