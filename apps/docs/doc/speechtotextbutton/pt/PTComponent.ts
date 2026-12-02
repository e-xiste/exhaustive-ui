import { AppDocPtTable } from '@/components/doc/app.docpttable';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { AppDocSection } from '@/components/doc/app.docsection';
import { Component } from '@angular/core';
import { PTViewer } from './PTViewer';

@Component({
    selector: 'speechtotextbutton-pt-component',
    standalone: true,
    imports: [AppDocSection],
    template: `
        <div class="doc-main">
            <div class="doc-intro"><h2>SpeechToTextButton Pass Through</h2></div>
            <app-docsection [docs]="docs" />
        </div>
    `
})
export class PTComponent {
    docs = [
        { id: 'pt.viewer', label: 'Viewer', component: PTViewer },
        { id: 'pt.doc.speechtotextbutton', label: 'SpeechToTextButton PT Options', component: AppDocPtTable, data: getPTOptions('SpeechToTextButton') }
    ];
}
