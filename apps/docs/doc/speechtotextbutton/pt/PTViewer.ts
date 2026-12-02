import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { SpeechToTextButtonModule } from '@exhaustive-ui/core/speechtotextbutton';

@Component({
    selector: 'speechtotextbutton-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, SpeechToTextButtonModule],
    template: `
        <app-docptviewer [docs]="docs">
            <div class="flex flex-wrap justify-center gap-4">
                <p-speech-to-text-button />
                <p-speech-to-text-button [iconOnly]="true" [tooltip]="true" variant="outlined" [rounded]="true" />
            </div>
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('SpeechToTextButton'), key: 'SpeechToTextButton' }];
}
