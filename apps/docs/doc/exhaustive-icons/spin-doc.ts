import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { Icon } from '@exhaustive-ui/core/icon';
import { refresh, spinner } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'spin-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, Icon],
    template: `
        <app-docsectiontext>
            <p><i>spin</i> rotates the icon continuously, for a loading indicator. The icon stays still when the user prefers reduced motion; give the loading state a text or a label so it is not conveyed by the motion alone.</p>
            <app-code [code]="code" [hideToggleCode]="true" [hideStackBlitz]="true" />
        </app-docsectiontext>
        <div class="card flex items-center justify-center gap-6 text-3xl">
            <p-icon [icon]="spinner" spin label="Loading" />
            <p-icon [icon]="refresh" spin />
        </div>
    `
})
export class SpinDoc {
    spinner = spinner;

    refresh = refresh;

    code: Code = {
        typescript: `<p-icon [icon]="spinner" spin label="Loading" />`
    };
}
