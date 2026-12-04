import { Component, signal } from '@angular/core';
import { MarkdownHeading, MarkdownModule } from '@exhaustive-ui/core/markdown';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'headings-doc',
    standalone: true,
    imports: [MarkdownModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>headingAnchors</i> gives the top level headings an id built from their text, such as <i>install-the-cli</i>, and a link to themselves shown on hover and focus. <i>headingIds</i> sets the ids without the links, and
                <i>headingIdPrefix</i> keeps them unique when a page shows several documents.
            </p>
            <p>
                <i>onHeadingsChange</i> emits the headings with their id, text and level whenever they change, also while the text streams, to build a table of contents; the <i>headings</i> signal gives the same list. <i>scrollTo</i> scrolls to a
                heading and moves the focus to it, and links to an anchor of the document do the same.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col md:flex-row gap-6">
            <nav class="md:w-56 shrink-0" aria-labelledby="md-toc-title">
                <span id="md-toc-title" class="font-semibold block mb-2">Contents</span>
                <ul class="list-none p-0 m-0 flex flex-col gap-1">
                    @for (heading of headings(); track heading.id) {
                        <li [style.padding-inline-start.rem]="(heading.level - 2) * 1">
                            <a [href]="'#' + heading.id" class="inline-flex min-h-6 items-center text-primary hover:underline" (click)="$event.preventDefault(); markdown.scrollTo(heading.id)">{{ heading.text }}</a>
                        </li>
                    }
                </ul>
            </nav>
            <p-markdown #markdown class="flex-1 min-w-0" [value]="text" headingAnchors headingIdPrefix="guide-" (onHeadingsChange)="headings.set($event)" />
        </div>
        <app-code></app-code>
    `
})
export class HeadingsDoc {
    headings = signal<MarkdownHeading[]>([]);

    text = [
        '## Install the CLI',
        '',
        'Install the command line tool globally with your package manager.',
        '',
        '## Create a project',
        '',
        'Run `create` in an empty folder and answer the questions.',
        '',
        '### Choose a template',
        '',
        'The minimal template has no router; the full template adds routing and server-side rendering.',
        '',
        '### Pick a theme',
        '',
        'Every preset has a light and a dark color scheme.',
        '',
        '## Deploy',
        '',
        'Build the project and upload the `dist` folder. Go back to [Install the CLI](#guide-install-the-cli) to update it.'
    ].join('\n');
}
