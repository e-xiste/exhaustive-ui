import { Component } from '@angular/core';
import { ImageEditorModule } from '@exhaustive-ui/core/imageeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'transform-doc',
    standalone: true,
    imports: [ImageEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The rotate and flip tool turns the image by quarter turns and flips it horizontally or vertically; the straighten slider adds a fine angle from -45 to 45 degrees, and the image grows to the bounding box of the rotated image with
                transparent corners, which a crop removes. Consecutive rotations merge into one operation, and a flip done twice cancels itself. The resize tool scales the image to a width and a height, with the aspect ratio kept by default. The
                annotations follow every geometric operation. The same edits are available as methods: <i>rotate(degrees)</i>, <i>flip(direction)</i>, <i>crop(rect, shape)</i> and <i>resize(width, height)</i>.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-image-editor src="/demo/galleria/galleria3.jpg" alt="A coast" tool="transform" [toolbar]="['transform', 'resize', 'separator', 'undo', 'redo', 'reset', 'separator', 'zoomOut', 'zoomIn', 'fit']" />
        </div>
        <app-code></app-code>
    `
})
export class TransformDoc {}
