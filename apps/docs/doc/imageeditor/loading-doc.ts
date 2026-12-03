import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FileInputModule } from '@exhaustive-ui/core/fileinput';
import { ImageEditorModule } from '@exhaustive-ui/core/imageeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';

@Component({
    selector: 'loading-doc',
    standalone: true,
    imports: [FormsModule, FileInputModule, ImageEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>src</i> takes an URL, a data URL, a <i>File</i> or a <i>Blob</i>, for instance the file picked with FileInput below. Files and Blobs are decoded with <i>createImageBitmap</i> and their EXIF orientation, so a photo taken in portrait
                stays upright. Without a source, the stage is a drop zone with an open button, and the open button of the toolbar shows the file dialog of the browser; <i>load()</i> and <i>open()</i> do the same from code.
            </p>
            <p>
                A remote image can only be edited when its server sends CORS headers: set <i>crossOrigin</i> to <i>anonymous</i>. Without them the browser taints the canvas, and the editor shows a clear error, emits <i>onImageError</i> with the
                <i>tainted</i> reason and offers to retry. The <i>loading</i>, <i>error</i> and <i>empty</i> templates replace the default messages.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-file-input [(ngModel)]="file" accept="image/*" [multiple]="false" />
            <p-image-editor [src]="file" ariaLabel="Your image" />
        </div>
        <app-code></app-code>
        <app-code [code]="remote" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class LoadingDoc {
    file: File | null = null;

    remote: Code = {
        html: `<p-image-editor src="https://cdn.example.com/photo.jpg" crossOrigin="anonymous" (onImageError)="onError($event)">
    <ng-template #error let-reason="reason" let-reload="reload">
        <span>{{ reason === 'tainted' ? 'This image can not be edited.' : 'The image could not be loaded.' }}</span>
        <button type="button" (click)="reload()">Retry</button>
    </ng-template>
</p-image-editor>`
    };
}
