import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { SmartPasteButtonModule } from '@exhaustive-ui/core/smartpastebutton';

@Component({
    selector: 'smartpastebutton-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, SmartPasteButtonModule],
    template: `
        <app-docptviewer [docs]="docs">
            <div class="flex flex-wrap justify-center gap-4">
                <p-smart-paste-button [adapter]="adapter" />
                <p-smart-paste-button [adapter]="adapter" [iconOnly]="true" [rounded]="true" />
            </div>
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('SmartPasteButton'), key: 'SmartPasteButton' }];

    adapter = fakeAIAssistAdapter({ respond: () => 'Done.' });
}
