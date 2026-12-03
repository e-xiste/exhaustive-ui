import { Component, signal } from '@angular/core';
import { FormBuilderModule } from '@exhaustive-ui/core/formbuilder';
import { FormRendererModule, FormSchema } from '@exhaustive-ui/core/formrenderer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'render-doc',
    standalone: true,
    imports: [FormBuilderModule, FormRendererModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The schema is plain JSON: save it to a server, then render it anywhere with FormRenderer. Steps and sections are managed from the canvas header with <i>Add section</i> and <i>Add step</i>; select a section or a step to edit its title,
                description, columns and visibility. Here the form below follows the builder as you edit it.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-6">
            <p-form-builder [(schema)]="schema" [showPreview]="false" ariaLabel="Steps builder" />
            <p-form-renderer [schema]="schema()" [headingLevel]="3" />
        </div>
        <app-code></app-code>
    `
})
export class RenderDoc {
    schema = signal<FormSchema>({
        version: 1,
        title: 'Job application',
        steps: [
            {
                id: 'about',
                title: 'About you',
                sections: [
                    {
                        id: 'identity',
                        columns: 2,
                        fields: [
                            { key: 'name', type: 'text', label: 'Name', required: true },
                            { key: 'email', type: 'email', label: 'Email', required: true }
                        ]
                    }
                ]
            },
            {
                id: 'experience',
                title: 'Experience',
                sections: [
                    {
                        id: 'skills',
                        fields: [
                            { key: 'years', type: 'slider', label: 'Years of experience', default: 3, maximum: 30 },
                            { key: 'cv', type: 'file', label: 'Resume', required: true }
                        ]
                    }
                ]
            }
        ]
    });
}
