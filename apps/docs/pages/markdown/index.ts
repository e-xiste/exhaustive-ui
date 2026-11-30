import { AccessibilityDoc } from '@/doc/markdown/accessibility-doc';
import { BasicDoc } from '@/doc/markdown/basic-doc';
import { CodeDoc } from '@/doc/markdown/code-doc';
import { GfmDoc } from '@/doc/markdown/gfm-doc';
import { HeadingsDoc } from '@/doc/markdown/headings-doc';
import { ImportDoc } from '@/doc/markdown/import-doc';
import { SecurityDoc } from '@/doc/markdown/security-doc';
import { StreamingDoc } from '@/doc/markdown/streaming-doc';
import { TemplateDoc } from '@/doc/markdown/template-doc';
import { PTComponent } from '@/doc/markdown/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Markdown Component - ExhaustiveUI"
        header="Markdown"
        description="Markdown renders GitHub flavoured Markdown, from a static text or an AI answer streamed token by token: tables, task lists, highlighted code blocks with a copy button and line numbers, heading anchors and a table of contents. It runs during server-side rendering, without dependency, and its output is sanitized."
        [docs]="docs"
        [apiDocs]="['Markdown']"
        [ptDocs]="ptComponent"
        themeDocs="markdown"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class MarkdownDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'gfm', label: 'GitHub Flavored Markdown', component: GfmDoc },
        { id: 'code', label: 'Code Blocks', component: CodeDoc },
        { id: 'streaming', label: 'Streaming', component: StreamingDoc },
        { id: 'security', label: 'Security and HTML', component: SecurityDoc },
        { id: 'headings', label: 'Headings and Table of Contents', component: HeadingsDoc },
        { id: 'template', label: 'Template', component: TemplateDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
