import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';

@Component({
    selector: 'formfield-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, FormFieldModule, InputTextModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-form-field label="Username" hint="Letters and digits only." error="This username is already taken." [counter]="true" class="w-full sm:w-80">
                <input pInputText maxlength="20" required value="ada" class="w-full" />
            </p-form-field>
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('FormField'), key: 'FormField' }];
}
