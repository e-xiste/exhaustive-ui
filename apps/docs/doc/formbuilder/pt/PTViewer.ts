import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component, signal } from '@angular/core';
import { FormBuilderModule } from '@exhaustive-ui/core/formbuilder';
import { FormSchema } from '@exhaustive-ui/core/formrenderer';

@Component({
    selector: 'formbuilder-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, FormBuilderModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-form-builder [(schema)]="schema" [types]="['text', 'email', 'checkbox']" class="w-full" />
        </app-docptviewer>
    `
})
export class PTViewer {
    schema = signal<FormSchema>({ version: 1, fields: [{ key: 'email', type: 'email', label: 'Email' }] });

    docs = [{ data: getPTOptions('FormBuilder'), key: 'FormBuilder' }];
}
