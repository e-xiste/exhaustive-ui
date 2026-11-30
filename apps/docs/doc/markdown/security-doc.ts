import { Component } from '@angular/core';
import { MarkdownModule, MarkdownUrlTransform } from '@exhaustive-ui/core/markdown';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'security-doc',
    standalone: true,
    imports: [MarkdownModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Markdown is safe to render from users or language models. The text is never parsed as HTML: raw HTML is shown as text, and only the <i>http</i>, <i>https</i>, <i>mailto</i>, <i>tel</i> and relative URLs are kept for links, plus images
                in data URLs. A link with any other URL, such as <i>javascript:</i>, is rendered as its text.
            </p>
            <p>
                Set <i>allowHtml</i> to render the raw HTML of trusted content. It still goes through the Angular sanitizer, which removes scripts, event handlers and unsafe URLs. <i>linkTarget</i> opens the links to other sites in a new tab; they
                get <i>rel="noopener noreferrer"</i>, which <i>linkRel</i> changes. <i>urlTransform</i> rewrites or removes a URL after the built-in check, here to remove the images of other sites.
            </p>
        </app-docsectiontext>
        <div class="card grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="flex flex-col gap-2 min-w-0">
                <span class="font-semibold">Default</span>
                <p-markdown [value]="text" linkTarget="_blank" [urlTransform]="sameSiteImages" />
            </div>
            <div class="flex flex-col gap-2 min-w-0">
                <span class="font-semibold">allowHtml</span>
                <p-markdown [value]="text" allowHtml linkTarget="_blank" [urlTransform]="sameSiteImages" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class SecurityDoc {
    text = [
        'Press <kbd>Ctrl</kbd> + <kbd>K</kbd> to search.',
        '',
        '<details><summary>More</summary>Hidden until opened.</details>',
        '',
        '<b onmouseover="alert(1)">Bold</b>, [a script link](javascript:alert(1)) and [the docs](https://exhaustive-ui.com).',
        '',
        '![External image](https://example.com/tracker.png)'
    ].join('\n');

    sameSiteImages: MarkdownUrlTransform = (url, kind) => (kind === 'image' && /^(https?:)?\/\//.test(url) ? null : url);
}
