import { Component } from '@angular/core';
import { ImageEditorFilterPreset, ImageEditorModule, IMAGEEDITOR_FILTER_PRESETS } from '@exhaustive-ui/core/imageeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'adjustments-doc',
    standalone: true,
    imports: [ImageEditorModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The adjust tool has labelled sliders for the brightness, contrast, saturation, exposure, temperature, hue, grayscale, sepia, blur and sharpness, neutral at 0. The moves of one slider make a single step of the undo history. The color
                adjustments are combined into one color matrix, so that they cost one pass over the pixels whatever their number.
            </p>
            <p>
                The filters tool shows presets with a thumbnail of the image: None, Vivid, Warm, Cool, Mono, Faded, Vintage, Dramatic and Soft. A preset sets the adjustments, which can then be tuned. <i>filterPresets</i> replaces or extends the list,
                here with a Night preset, and <i>applyFilter(name)</i> and <i>setAdjustments(values)</i> do the same from code.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-image-editor src="/demo/galleria/galleria4.jpg" alt="A valley" tool="filters" [filterPresets]="presets" [toolbar]="['adjust', 'filters', 'separator', 'undo', 'redo', 'reset']" />
        </div>
        <app-code></app-code>
    `
})
export class AdjustmentsDoc {
    presets: ImageEditorFilterPreset[] = [...IMAGEEDITOR_FILTER_PRESETS, { name: 'night', label: 'Night', adjustments: { exposure: -35, temperature: -40, saturation: -20, contrast: 15 } }];
}
