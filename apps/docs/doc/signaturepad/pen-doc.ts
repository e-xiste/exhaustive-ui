import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { SignaturePadModule } from '@exhaustive-ui/core/signaturepad';
import { SliderModule } from '@exhaustive-ui/core/slider';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'pen-doc',
    standalone: true,
    imports: [FormsModule, SelectButtonModule, SignaturePadModule, SliderModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>penColor</i> sets the color of the new strokes; without it, the pen takes the color of the theme, light in the dark color scheme, while the exported images use the dark export pen color of the theme. <i>minWidth</i> and
                <i>maxWidth</i> bound the width of the line, in CSS pixels, and <i>velocityFilterWeight</i> sets how quickly the width follows the speed. <i>backgroundColor</i> paints the pad, and the exported images, which are transparent otherwise.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-6">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div class="flex flex-col gap-3">
                    <span id="pen-color-label" class="text-sm font-medium">Pen color</span>
                    <p-select-button [options]="colors" [(ngModel)]="penColor" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="pen-color-label" />
                </div>
                <div class="flex flex-col gap-3">
                    <span id="width-label" class="text-sm font-medium">Width {{ widths[0] }} to {{ widths[1] }} px</span>
                    <p-slider [(ngModel)]="widths" [range]="true" [min]="0.5" [max]="10" [step]="0.5" ariaLabelledBy="width-label" />
                </div>
            </div>
            <p-signature-pad [penColor]="penColor" [minWidth]="widths[0]" [maxWidth]="widths[1]" backgroundColor="#fffbeb" ariaLabel="Signature with pen options" />
        </div>
        <app-code></app-code>
    `
})
export class PenDoc {
    colors = [
        { label: 'Black', value: '#111827' },
        { label: 'Blue', value: '#1d4ed8' },
        { label: 'Green', value: '#15803d' }
    ];

    penColor = '#1d4ed8';

    widths = [1, 4];
}
