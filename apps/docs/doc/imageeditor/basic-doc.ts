import { Component } from '@angular/core';
import { ImageEditorModule, ImageEditorState } from '@exhaustive-ui/core/imageeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [ImageEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                ImageEditor edits an image in the browser, on a canvas and without any dependency: crop, rotate, flip, resize, adjust the colors, apply a filter and draw annotations. The toolbar opens a tool panel beside the image, or in a bottom
                sheet on narrow containers. The original image is never changed: <i>[(state)]</i> holds the list of edits, which can be undone and redone, saved and applied again later.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-image-editor src="/demo/galleria/galleria1.jpg" alt="A mountain lake" [(state)]="state" />
            <p class="mt-4 mb-0 text-sm text-muted-color">{{ state?.operations?.length ?? 0 }} operations, {{ state?.annotations?.length ?? 0 }} annotations</p>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    state: ImageEditorState | null = null;
}
