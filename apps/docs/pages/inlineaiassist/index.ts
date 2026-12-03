import { AccessibilityDoc } from '@/doc/inlineaiassist/accessibility-doc';
import { AdapterDoc } from '@/doc/inlineaiassist/adapter-doc';
import { BasicDoc } from '@/doc/inlineaiassist/basic-doc';
import { CustomizationDoc } from '@/doc/inlineaiassist/customization-doc';
import { DirectiveDoc } from '@/doc/inlineaiassist/directive-doc';
import { ImportDoc } from '@/doc/inlineaiassist/import-doc';
import { PTComponent } from '@/doc/inlineaiassist/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular InlineAIAssist Component - ExhaustiveUI"
        header="InlineAIAssist"
        description="InlineAIAssist rewrites the selected text of a field with AI: improve, fix, shorten, change the tone or follow your own instructions, with the answer streamed into a preview to replace, retry or discard. It works with any model through a small adapter to your own backend, and the replacement is undone with Ctrl+Z."
        [docs]="docs"
        [apiDocs]="['InlineAIAssist', 'InlineAIAssistField']"
        [ptDocs]="ptComponent"
        themeDocs="inlineaiassist"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class InlineAIAssistDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'directive', label: 'Directive', component: DirectiveDoc },
        { id: 'adapter', label: 'Adapter and Streaming', component: AdapterDoc },
        { id: 'customization', label: 'Customization', component: CustomizationDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
