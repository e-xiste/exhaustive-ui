import { Component } from '@angular/core';
import { ImageEditorCropPreset, ImageEditorModule } from '@exhaustive-ui/core/imageeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'crop-doc',
    standalone: true,
    imports: [ImageEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The crop tool is the ImageCropper component working on a snapshot of the edited image: the crop area moves, resizes with a free ratio and zooms with the mouse, a finger or the keyboard, and Apply adds a <i>crop</i> operation. The
                default presets are Free, Original, Square, 4:3, 3:2, 16:9, 3:4, 9:16 and Circle, which keeps the inscribed ellipse with transparent corners. <i>cropPresets</i> replaces them with your own ratios; a label that is a key of the labels,
                such as <i>cropSquare</i>, is translated. <i>[(tool)]</i> opens a tool from code, here the crop tool.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-image-editor src="/demo/galleria/galleria2.jpg" alt="A forest" tool="crop" [cropPresets]="presets" [toolbar]="['crop', 'separator', 'undo', 'redo', 'reset']" />
        </div>
        <app-code></app-code>
    `
})
export class CropDoc {
    presets: ImageEditorCropPreset[] = [
        { label: 'cropSquare', ratio: 1 },
        { label: 'Banner 3:1', ratio: 3 },
        { label: 'Story 9:16', ratio: 9 / 16 },
        { label: 'Avatar', ratio: 1, shape: 'circle' }
    ];
}
