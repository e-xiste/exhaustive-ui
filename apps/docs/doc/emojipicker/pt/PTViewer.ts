import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { EmojiPickerModule } from '@exhaustive-ui/core/emojipicker';

@Component({
    selector: 'emojipicker-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, EmojiPickerModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-emoji-picker storageKey="emojipicker-doc-pt" />
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('EmojiPicker'), key: 'EmojiPicker' }];
}
