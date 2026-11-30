import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SignaturePadModule, SignaturePadMode } from '@exhaustive-ui/core/signaturepad';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'typed-doc',
    standalone: true,
    imports: [FormsModule, SignaturePadModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Drawing needs a pointer, so the signature can also be typed: the Type tab shows a text field, and the name is drawn on the pad in a handwriting font, then exported like a drawn signature, as a PNG, an SVG text or points.
                <i>mode</i> is a model, <i>'draw'</i> or <i>'type'</i>, and the value follows the active mode; the drawing is kept while the user types, and the other way round. <i>typedFont</i> sets the font family, a stack of handwriting fonts
                shipped with the common systems by default, and <i>allowTyping</i> set to false removes the tabs.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-signature-pad [(ngModel)]="signature" [(mode)]="mode" valueFormat="svg" typedFont="'Brush Script MT', 'Segoe Script', 'Bradley Hand', cursive" ariaLabel="Signature, drawn or typed" />
            <p class="m-0 text-sm text-muted-color">Mode: {{ mode }}. {{ signature ? 'The value is an SVG of ' + signature.length + ' characters.' : 'No signature yet.' }}</p>
        </div>
        <app-code></app-code>
    `
})
export class TypedDoc {
    signature: string | null = null;

    mode: SignaturePadMode = 'type';
}
