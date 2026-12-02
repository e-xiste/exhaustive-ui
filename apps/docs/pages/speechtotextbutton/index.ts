import { AccessibilityDoc } from '@/doc/speechtotextbutton/accessibility-doc';
import { BasicDoc } from '@/doc/speechtotextbutton/basic-doc';
import { ChatDoc } from '@/doc/speechtotextbutton/chat-doc';
import { ImportDoc } from '@/doc/speechtotextbutton/import-doc';
import { InterimDoc } from '@/doc/speechtotextbutton/interim-doc';
import { LabelsDoc } from '@/doc/speechtotextbutton/labels-doc';
import { LanguageDoc } from '@/doc/speechtotextbutton/language-doc';
import { ProviderDoc } from '@/doc/speechtotextbutton/provider-doc';
import { StylesDoc } from '@/doc/speechtotextbutton/styles-doc';
import { TargetDoc } from '@/doc/speechtotextbutton/target-doc';
import { UnsupportedDoc } from '@/doc/speechtotextbutton/unsupported-doc';
import { PTComponent } from '@/doc/speechtotextbutton/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular SpeechToTextButton Component - ExhaustiveUI"
        header="SpeechToTextButton"
        description="SpeechToTextButton dictates text into an input, a textarea, a Chat composer or a model, with the interim words replaced as the user speaks. It uses the speech recognition of the browser, with no service, key or dependency, accepts your own engine, and is disabled with an explanation where the browser cannot recognize speech."
        [docs]="docs"
        [apiDocs]="['SpeechToTextButton', 'SpeechToText']"
        [ptDocs]="ptComponent"
        themeDocs="speechtotextbutton"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class SpeechToTextButtonDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'target', label: 'Fill an Input', component: TargetDoc },
        { id: 'interim', label: 'Interim Results and Events', component: InterimDoc },
        { id: 'language', label: 'Language', component: LanguageDoc },
        { id: 'chat', label: 'Chat Composer', component: ChatDoc },
        { id: 'styles', label: 'Button Styles', component: StylesDoc },
        { id: 'unsupported', label: 'Unsupported Browsers', component: UnsupportedDoc },
        { id: 'provider', label: 'Custom Provider', component: ProviderDoc },
        { id: 'labels', label: 'Labels', component: LabelsDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
