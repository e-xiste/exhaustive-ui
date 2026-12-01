import { Component } from '@angular/core';
import { QRCodeModule } from '@exhaustive-ui/core/qrcode';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { heartSolid } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'icon-doc',
    standalone: true,
    imports: [QRCodeModule, SvgIcon, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>icon</i> displays an image, such as a logo, in the center of the code. The modules behind it are removed rather than covered, and the error correction level is always <i>H</i> with an icon: the hidden part is rebuilt from the
                redundancy of the code. <i>iconSize</i> sets its width in pixels, 22% of the size by default and 30% at most, so that the code stays readable.
            </p>
            <p>An <i>icon</i> template replaces the image with any content, for example an svg icon. It is displayed over the code, but not included in the exported images.</p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center gap-6">
            <p-qr-code value="https://exhaustive-ui.com" icon="/logo-icon.svg" />
            <p-qr-code value="https://exhaustive-ui.com" [iconSize]="36">
                <ng-template #icon>
                    <svg pIcon [icon]="heartSolid" style="font-size: 2rem; color: #000000"></svg>
                </ng-template>
            </p-qr-code>
        </div>
        <app-code></app-code>
    `
})
export class IconDoc {
    heartSolid = heartSolid;
}
