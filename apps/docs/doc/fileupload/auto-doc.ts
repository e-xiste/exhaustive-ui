import { Component } from '@angular/core';
import { MessageService } from '@exhaustive-ui/core/api';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { FileUploadModule } from '@exhaustive-ui/core/fileupload';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { upload as uploadIcon } from '@exhaustive-ui/icons/round';

interface UploadEvent {
    originalEvent: Event;
    files: File[];
}

@Component({
    selector: 'auto-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, FileUploadModule, ToastModule],
    template: `
        <app-docsectiontext>
            <p>When <i>auto</i> property is enabled, a file gets uploaded instantly after selection.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-toast />
            <p-file-upload mode="basic" name="demo[]" [chooseIcon]="uploadIcon" url="https://exhaustive-ui.com/api/upload" accept="image/*" maxFileSize="1000000" (onUpload)="onBasicUploadAuto($event)" [auto]="true" chooseLabel="Browse" />
        </div>
        <app-code></app-code>
    `,
    providers: [MessageService]
})
export class AutoDoc {
    uploadIcon = uploadIcon;

    constructor(private messageService: MessageService) {}

    onBasicUploadAuto(event: UploadEvent) {
        this.messageService.add({ severity: 'info', summary: 'Success', detail: 'File Uploaded with Auto Mode' });
    }
}
