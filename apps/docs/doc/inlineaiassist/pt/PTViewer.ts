import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { InlineAIAssistModule } from '@exhaustive-ui/core/inlineaiassist';
import { TextareaModule } from '@exhaustive-ui/core/textarea';

@Component({
    selector: 'inlineaiassist-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, InlineAIAssistModule, TextareaModule],
    template: `
        <app-docptviewer [docs]="docs">
            <div class="flex flex-col gap-3 w-full max-w-md">
                <label for="pt-ia-notes" class="font-medium">Notes</label>
                <textarea #field id="pt-ia-notes" pTextarea rows="3" class="w-full">Select some text, then ask AI.</textarea>
                <p-inline-ai-assist [for]="field" [adapter]="adapter" />
            </div>
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('InlineAIAssist'), key: 'InlineAIAssist' }];

    adapter = fakeAIAssistAdapter({ respond: () => 'Done.' });
}
