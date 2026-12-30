import { AccessibilityDoc } from '@/doc/codeeditor/accessibility-doc';
import { AiDoc } from '@/doc/codeeditor/ai-doc';
import { BasicDoc } from '@/doc/codeeditor/basic-doc';
import { CompletionDoc } from '@/doc/codeeditor/completion-doc';
import { DiagnosticsDoc } from '@/doc/codeeditor/diagnostics-doc';
import { FormDoc } from '@/doc/codeeditor/form-doc';
import { FormattingDoc } from '@/doc/codeeditor/formatting-doc';
import { ImportDoc } from '@/doc/codeeditor/import-doc';
import { JsonSchemaDoc } from '@/doc/codeeditor/jsonschema-doc';
import { LanguagesDoc } from '@/doc/codeeditor/languages-doc';
import { ReadonlyDoc } from '@/doc/codeeditor/readonly-doc';
import { RtlDoc } from '@/doc/codeeditor/rtl-doc';
import { SearchDoc } from '@/doc/codeeditor/search-doc';
import { SizeDoc } from '@/doc/codeeditor/size-doc';
import { SqlDoc } from '@/doc/codeeditor/sql-doc';
import { ThemingDoc } from '@/doc/codeeditor/theming-doc';
import { ToolbarDoc } from '@/doc/codeeditor/toolbar-doc';
import { PTComponent } from '@/doc/codeeditor/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Code Editor Component - ExhaustiveUI"
        header="CodeEditor"
        description="CodeEditor edits JSON, SQL, TypeScript, HTML, CSS, Markdown or a language of your own in a form: syntax colors, completion from your data, a SQL or a JSON schema, problems listed under the code, search and replace, formatting, and an AI assistant whose proposals are reviewed line by line before they are applied. It is built on CodeMirror 6, loaded only when an editor is shown."
        [docs]="docs"
        [apiDocs]="['CodeEditor']"
        [ptDocs]="ptComponent"
        themeDocs="codeeditor"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class CodeEditorDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'form', label: 'Form Field and Validation', component: FormDoc },
        { id: 'languages', label: 'Languages', component: LanguagesDoc },
        { id: 'completion', label: 'Completion', component: CompletionDoc },
        { id: 'sql', label: 'SQL Schema', component: SqlDoc },
        { id: 'jsonschema', label: 'JSON Schema', component: JsonSchemaDoc },
        { id: 'diagnostics', label: 'Problems and Validator', component: DiagnosticsDoc },
        { id: 'formatting', label: 'Formatting', component: FormattingDoc },
        { id: 'ai', label: 'AI Assistant', component: AiDoc },
        { id: 'search', label: 'Search and Methods', component: SearchDoc },
        { id: 'readonly', label: 'Readonly and Disabled', component: ReadonlyDoc },
        { id: 'size', label: 'Wrapping and Size', component: SizeDoc },
        { id: 'toolbar', label: 'Toolbar', component: ToolbarDoc },
        { id: 'rtl', label: 'Right to Left', component: RtlDoc },
        { id: 'theming', label: 'Theming', component: ThemingDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
