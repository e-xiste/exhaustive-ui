import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { STAMP_TEMPLATES, StampConfig, StampDesignerModule, StampTemplate } from '@exhaustive-ui/core/stampdesigner';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'templates-doc',
    standalone: true,
    imports: [FormsModule, StampDesignerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The designer starts from the templates of <i>STAMP_TEMPLATES</i>: a company stamp, Paid, Received, Approved and Confidential, with neutral example data. A dated template gets the date of the day. Give your own list to
                <i>templates</i>, each with an <i>id</i>, a <i>label</i> and a <i>config</i>, or hide them with <i>showTemplates</i> set to <i>false</i>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-6">
            <div class="flex flex-wrap justify-center items-center gap-6">
                @for (template of builtIn; track template.id) {
                    <p-stamp [value]="template.config" [style.width]="template.config.shape === 'round' ? '8rem' : '11rem'" />
                }
            </div>
            <p-stamp-designer [(ngModel)]="stamp" [templates]="custom" ariaLabel="Stamp designer with custom templates" />
        </div>
        <app-code></app-code>
    `
})
export class TemplatesDoc {
    builtIn = STAMP_TEMPLATES.map((template) => ({ ...template, config: { ...template.config, date: template.dated ? '2026-12-02' : null } }));

    custom: StampTemplate[] = [
        { id: 'draft', label: 'Draft', config: { shape: 'rectangle', lines: ['DRAFT'], color: 'black', borderStyle: 'dashed', rotation: -10, separator: 'none' } },
        { id: 'copy', label: 'Copy', config: { shape: 'rectangle', lines: ['COPY'], color: 'violet', borderStyle: 'single', separator: 'none' } },
        { id: 'checked', label: 'Checked', dated: true, config: { shape: 'oval', topText: 'CHECKED', bottomText: 'ACME SAS', color: 'green', separator: 'star' } }
    ];

    stamp: StampConfig = { shape: 'rectangle', lines: ['DRAFT'], color: 'black', borderStyle: 'dashed', rotation: -10, separator: 'none' };
}
