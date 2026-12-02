import { Component } from '@angular/core';
import { PdfViewerModule } from '@exhaustive-ui/core/pdfviewer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'password-doc',
    standalone: true,
    imports: [PdfViewerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A protected document asks for its password in the viewer, and a wrong password is announced and asked again. Set the <i>password</i> input to open it without asking, and listen to <i>onPassword</i> to ask in your own way: it tells
                whether the password is required or incorrect. The password of this sample is <i>exhaustive</i>.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-pdf-viewer src="/demo/pdf/protected.pdf" style="height: 28rem" />
        </div>
        <app-code></app-code>
    `
})
export class PasswordDoc {}
