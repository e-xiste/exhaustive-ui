import { Component } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CopyButtonModule } from '@exhaustive-ui/core/copybutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { check, link as linkIcon } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'directive-doc',
    standalone: true,
    imports: [SvgIcon, CopyButtonModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>pCopyToClipboard</i> directive copies on a click on any element: a Button, a link, a menu item. Its value is the text, a function or, when empty, the text of the element itself; <i>copyTarget</i>, <i>copyHtml</i>,
                <i>copyFeedbackDuration</i>, <i>copyLabels</i> and <i>copyDisabled</i> work like the inputs of the button. The result is announced to screen readers and the element has a <i>data-p-copy-state</i> attribute, <i>copied</i> or
                <i>failed</i>, during the feedback, to style it. An element that is not a button, a link or a form field gets the button role, enters the tab order and copies with Enter and Space.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-6">
            <button pButton type="button" pCopyToClipboard="https://exhaustive-ui.com/copybutton" #copy="pCopyToClipboard" [outlined]="true">
                <svg pIcon pButtonIcon [icon]="copy.state() === 'copied' ? check : linkIcon"></svg>
                <span pButtonLabel>{{ copy.state() === 'copied' ? 'Link copied' : 'Copy the link' }}</span>
            </button>
            <code pCopyToClipboard aria-label="Copy pnpm add &#64;exhaustive-ui/core" class="copy-chip px-3 py-2 rounded-border bg-surface-100 dark:bg-surface-800 cursor-pointer">pnpm add &#64;exhaustive-ui/core</code>
        </div>
        <app-code></app-code>
    `,
    styles: `
        .copy-chip[data-p-copy-state='copied'] {
            outline: 2px solid var(--p-green-600);
            outline-offset: 2px;
        }
    `
})
export class DirectiveDoc {
    check = check;
    linkIcon = linkIcon;
}
