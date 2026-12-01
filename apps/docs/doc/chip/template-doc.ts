import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { ChipModule } from '@exhaustive-ui/core/chip';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, ChipModule],
    template: `
        <app-docsectiontext>
            <p>Content can easily be customized with the dynamic content instead of using the built-in modes.</p>
        </app-docsectiontext>
        <div class="card">
            <p-chip class="py-0! pl-0! pr-4!">
                <span class="bg-primary text-primary-contrast rounded-full w-8 h-8 flex items-center justify-center">E</span>
                <span class="ml-2 font-medium">ExhaustiveUI</span>
            </p-chip>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {}
