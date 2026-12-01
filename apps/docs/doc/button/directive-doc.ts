import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { check } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'directive-doc',
    standalone: true,
    imports: [SvgIcon, AppCode, AppDocSectionText, ButtonModule],
    template: `
        <app-docsectiontext>
            <p>Button can also be used as directive using <i>pButton</i> along with <i>pButtonLabel</i> and <i>pButtonIcon</i> helper directives.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <button pButton>
                <svg pIcon [icon]="check" pButtonIcon></svg>
                <span pButtonLabel>Save</span>
            </button>
        </div>
        <app-code></app-code>
    `
})
export class DirectiveDoc {
    check = check;
}
