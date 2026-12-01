import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';
import { AvatarModule } from '@exhaustive-ui/core/avatar';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, AvatarModule],
    template: `
        <app-docsectiontext>
            <p>Content can easily be customized with the dynamic content instead of using the built-in modes.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-avatar size="xlarge">
                <svg width="33" height="33" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="block mx-auto" aria-hidden="true">
                    <rect x="2" y="2" width="60" height="60" rx="14" fill="var(--p-primary-color)" />
                    <rect x="16" y="15" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                    <rect x="16" y="28.5" width="24" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                    <rect x="16" y="42" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                </svg>
            </p-avatar>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {}
