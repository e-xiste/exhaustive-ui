import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StampConfig, StampDesignerModule } from '@exhaustive-ui/core/stampdesigner';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [FormsModule, StampDesignerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                StampDesigner is bound with <i>ngModel</i>. Type the texts, add, remove and reorder the centre lines, pick a shape, a border, a font and an ink, and the preview follows. The value is a <i>StampConfig</i>, a plain object you can store
                as JSON and give back to the designer or to a <i>p-stamp</i>. Start from one of the templates, or from scratch. Everything is drawn in SVG, with no dependency and no font to download.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-stamp-designer [(ngModel)]="stamp" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    stamp: StampConfig = {
        shape: 'round',
        topText: 'ACME SAS',
        bottomText: 'PARIS',
        lines: ['ACME', 'Reg. No. 000 000 000'],
        color: 'blue'
    };
}
