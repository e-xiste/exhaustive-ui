import { AccessibilityDoc } from '@/doc/commandpalette/accessibility-doc';
import { AsyncDoc } from '@/doc/commandpalette/async-doc';
import { BasicDoc } from '@/doc/commandpalette/basic-doc';
import { FilterDoc } from '@/doc/commandpalette/filter-doc';
import { GroupsDoc } from '@/doc/commandpalette/groups-doc';
import { ImportDoc } from '@/doc/commandpalette/import-doc';
import { InlineDoc } from '@/doc/commandpalette/inline-doc';
import { PagesDoc } from '@/doc/commandpalette/pages-doc';
import { TemplateDoc } from '@/doc/commandpalette/template-doc';
import { PTComponent } from '@/doc/commandpalette/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Command Palette Component - ExhaustiveUI"
        header="CommandPalette"
        description="CommandPalette is a command menu opened with Ctrl+K or ⌘K: a search input above a list of commands filtered with fuzzy matching, with groups, nested pages, recent commands, async search and full keyboard support, in a modal dialog or in place."
        [docs]="docs"
        [apiDocs]="['CommandPalette']"
        [ptDocs]="ptComponent"
        themeDocs="commandpalette"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class CommandPaletteDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'groups', label: 'Groups', component: GroupsDoc },
        { id: 'pages', label: 'Nested Pages', component: PagesDoc },
        { id: 'filter', label: 'Custom Filter', component: FilterDoc },
        { id: 'async', label: 'Async Search', component: AsyncDoc },
        { id: 'inline', label: 'Inline and Recent', component: InlineDoc },
        { id: 'template', label: 'Template', component: TemplateDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
