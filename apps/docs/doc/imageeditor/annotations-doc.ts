import { Component } from '@angular/core';
import { ImageEditorModule, ImageEditorState } from '@exhaustive-ui/core/imageeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'annotations-doc',
    standalone: true,
    imports: [ImageEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The annotate tool draws over the image with a pen, a line, an arrow, a rectangle, an ellipse, a text or a redaction that pixelates a region. Pick a drawing tool and drag on the image; Shift keeps lines at 45 degree steps and
                rectangles square. The select tool picks an annotation to move it, resize it with its handles, change its color with the ColorPicker, its stroke width, its fill, its text, font and size, or delete it. The panel also lists the
                annotations, to select or delete them without a pointer. With the keyboard, Enter on the image adds a shape of the chosen kind in the middle of the view.
            </p>
            <p>
                Annotations are part of the <i>state</i>, in pixels of the edited image, so they can be saved and restored, here an arrow and a label. <i>defaultColor</i> and <i>defaultStrokeWidth</i> set the style of the new ones, and
                <i>addAnnotation()</i> and <i>removeAnnotation()</i> edit them from code.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-image-editor src="/demo/galleria/galleria5.jpg" alt="A lake" tool="annotate" [(state)]="state" defaultColor="#facc15" [toolbar]="['annotate', 'separator', 'undo', 'redo', 'reset', 'separator', 'zoomOut', 'zoomIn', 'fit']" />
        </div>
        <app-code></app-code>
    `
})
export class AnnotationsDoc {
    state: ImageEditorState = {
        operations: [],
        adjustments: { brightness: 0, contrast: 0, saturation: 0, exposure: 0, temperature: 0, hue: 0, grayscale: 0, sepia: 0, blur: 0, sharpen: 0 },
        annotations: [
            {
                id: 'arrow',
                type: 'arrow',
                points: [
                    { x: 180, y: 120 },
                    { x: 330, y: 250 }
                ],
                color: '#facc15',
                strokeWidth: 8
            },
            { id: 'label', type: 'text', x: 60, y: 60, width: 260, height: 50, rotation: 0, text: 'Our next stop', fontSize: 40, fontFamily: 'system-ui, sans-serif', color: '#ffffff', strokeWidth: 1 }
        ]
    };
}
