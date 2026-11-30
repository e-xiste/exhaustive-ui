import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SignaturePadModule } from '@exhaustive-ui/core/signaturepad';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [FormsModule, SignaturePadModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                SignaturePad is bound with <i>ngModel</i>. Draw with the mouse, a pen or a finger: the line gets thinner when the pointer moves faster, and follows the pressure of a pen. The value is a PNG data URL by default, and <i>null</i> while
                the pad is empty. The canvas is drawn at the pixel density of the screen, and the drawing is kept when the pad is resized.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-signature-pad [(ngModel)]="signature" />
            <p class="m-0 text-sm text-muted-color">{{ signature ? 'Signed: a PNG of ' + signature.length + ' characters' : 'Not signed yet' }}</p>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    signature: string | null = null;
}
