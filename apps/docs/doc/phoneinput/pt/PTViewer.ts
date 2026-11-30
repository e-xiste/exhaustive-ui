import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';

@Component({
    selector: 'phoneinput-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, FormsModule, PhoneInputModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-phone-input [(ngModel)]="value" defaultCountry="FR" ariaLabel="Phone number" />
        </app-docptviewer>
    `
})
export class PTViewer {
    value: string | null = '+33612345678';

    docs = [{ data: getPTOptions('PhoneInput'), key: 'PhoneInput' }];
}
