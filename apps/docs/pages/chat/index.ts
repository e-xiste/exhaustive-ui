import { DatesDoc } from '@/doc/chat/dates-doc';
import { AccessibilityDoc } from '@/doc/chat/accessibility-doc';
import { ActionsDoc } from '@/doc/chat/actions-doc';
import { AttachmentsDoc } from '@/doc/chat/attachments-doc';
import { BasicDoc } from '@/doc/chat/basic-doc';
import { HistoryDoc } from '@/doc/chat/history-doc';
import { ImportDoc } from '@/doc/chat/import-doc';
import { IntegrationDoc } from '@/doc/chat/integration-doc';
import { StreamingDoc } from '@/doc/chat/streaming-doc';
import { SuggestionsDoc } from '@/doc/chat/suggestions-doc';
import { TemplateDoc } from '@/doc/chat/template-doc';
import { PTComponent } from '@/doc/chat/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Chat Component - ExhaustiveUI"
        header="Chat"
        description="Chat is an accessible conversation UI for AI assistants: answers streamed as Markdown with a stop button, a composer with attachments and suggestions, copy, regenerate, feedback and edit actions, older messages loaded on scroll, and screen reader announcements of each complete answer. It works with any model or backend."
        [docs]="docs"
        [apiDocs]="['Chat']"
        [ptDocs]="ptComponent"
        themeDocs="chat"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class ChatDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'streaming', label: 'Streaming and Stop', component: StreamingDoc },
        { id: 'suggestions', label: 'Suggestions', component: SuggestionsDoc },
        { id: 'attachments', label: 'Attachments', component: AttachmentsDoc },
        { id: 'actions', label: 'Actions', component: ActionsDoc },
        { id: 'history', label: 'History', component: HistoryDoc },
        { id: 'template', label: 'Template', component: TemplateDoc },
        { id: 'integration', label: 'Integration', component: IntegrationDoc },
        { id: 'dates', label: 'Dates and Time Zones', component: DatesDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
