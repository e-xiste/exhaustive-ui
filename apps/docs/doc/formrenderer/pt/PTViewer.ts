import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { FormRendererModule, FormSchema } from '@exhaustive-ui/core/formrenderer';

@Component({
    selector: 'formrenderer-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, FormRendererModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-form-renderer [schema]="schema" [headingLevel]="3" class="w-full" />
        </app-docptviewer>
    `
})
export class PTViewer {
    schema: FormSchema = {
        version: 1,
        title: 'Newsletter',
        sections: [
            {
                id: 'you',
                title: 'You',
                columns: 2,
                fields: [
                    { key: 'name', type: 'text', label: 'Name', required: true },
                    { key: 'email', type: 'email', label: 'Email', required: true }
                ]
            }
        ]
    };

    docs = [{ data: getPTOptions('FormRenderer'), key: 'FormRenderer' }];
}
