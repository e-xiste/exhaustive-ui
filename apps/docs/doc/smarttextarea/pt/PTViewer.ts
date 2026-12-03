import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { SmartTextareaModule } from '@exhaustive-ui/core/smarttextarea';

@Component({
    selector: 'smarttextarea-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, SmartTextareaModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-smart-textarea [adapter]="adapter" [phrases]="phrases" ariaLabel="Message" [rows]="3" class="w-full max-w-md" />
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('SmartTextarea'), key: 'SmartTextarea' }];

    adapter = fakeAIAssistAdapter({ respond: () => 'Done.' });

    phrases = ['Thank you for your message.'];
}
