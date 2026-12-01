import { Component } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { MarkdownModule } from '@exhaustive-ui/core/markdown';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { copy as copyIcon, externalLink } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, MarkdownModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>code</i> template replaces the code blocks of the languages listed in <i>codeTemplateLanguages</i>, or every code block when it is not set, to render a diagram, a chart or a custom frame. It receives the code, its
                <i>language</i>, a <i>closed</i> flag that is false while the block is still streaming, the <i>highlighted</i> HTML and a <i>copy</i> function that copies and announces the code.
            </p>
            <p>The <i>link</i> template receives the <i>href</i>, the <i>text</i>, the <i>title</i> and an <i>external</i> flag, and the <i>image</i> template the <i>src</i>, the <i>alt</i> text and the <i>title</i>.</p>
        </app-docsectiontext>
        <div class="card">
            <p-markdown [value]="text" [codeTemplateLanguages]="['shell']">
                <ng-template #code let-code let-copy="copy">
                    <div class="flex items-center gap-3 p-3 rounded-border bg-surface-950 text-surface-0 font-mono text-sm">
                        <span aria-hidden="true" class="text-surface-400">$</span>
                        <span class="flex-1 overflow-x-auto whitespace-pre">{{ code }}</span>
                        <p-button [icon]="copyIcon" [text]="true" severity="contrast" size="small" ariaLabel="Copy command" (onClick)="copy()" />
                    </div>
                </ng-template>
                <ng-template #link let-href let-text="text" let-external="external">
                    <a [href]="href" class="text-primary underline" [attr.target]="external ? '_blank' : null" [attr.rel]="external ? 'noopener noreferrer' : null"
                        >{{ text }}
                        @if (external) {
                            <svg pIcon [icon]="externalLink" class="text-xs" aria-hidden="true"></svg><span class="sr-only"> (opens in a new tab)</span>
                        }
                    </a>
                </ng-template>
                <ng-template #image let-src let-alt="alt" let-title="title">
                    <figure class="m-0 inline-flex flex-col gap-2">
                        <img [src]="src" [alt]="alt" class="rounded-border max-w-full" width="160" height="90" />
                        @if (title) {
                            <figcaption class="text-sm text-muted-color">{{ title }}</figcaption>
                        }
                    </figure>
                </ng-template>
            </p-markdown>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    copyIcon = copyIcon;
    externalLink = externalLink;

    text = [
        'Install the package:',
        '',
        '```shell',
        'npm install @exhaustive-ui/core @exhaustive-ui/themes',
        '```',
        '',
        'Then read the [installation guide](https://exhaustive-ui.com/installation) or the [theming page](/theming/styled).',
        '',
        '![Galleria thumbnail](https://primefaces.org/cdn/primeng/images/galleria/galleria1s.jpg "A thumbnail with a caption")',
        '',
        '```ts',
        "import { Markdown } from '@exhaustive-ui/core/markdown';",
        '```'
    ].join('\n');
}
