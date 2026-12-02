import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { PdfViewerModule, PdfViewerSearchEvent } from '@exhaustive-ui/core/pdfviewer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'search-doc',
    standalone: true,
    imports: [ButtonModule, PdfViewerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The search button, or Ctrl+F (⌘+F on macOS) while the focus is in the viewer, opens the search bar. The matches are highlighted in the text of the pages, the current one stands out, and Enter and Shift+Enter move to the next and the
                previous match, across pages. The search ignores the case and the accents, so <i>e</i> finds <i>é</i>, unless <i>caseSensitive</i> or <i>matchDiacritics</i> is set. The <i>search(text)</i>, <i>findNext()</i> and
                <i>findPrevious()</i> methods search from your own controls, and <i>onSearch</i> tells the number of matches.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-3">
                <p-button label="Find boat" severity="secondary" outlined (onClick)="viewer.search('boat')" />
                <p-button label="Next match" severity="secondary" outlined (onClick)="viewer.findNext()" />
                <span class="text-sm text-muted-color" aria-live="polite">{{ result() }}</span>
            </div>
            <p-pdf-viewer #viewer src="/demo/pdf/sample.pdf" (onSearch)="onSearch($event)" style="height: 32rem" />
        </div>
        <app-code></app-code>
    `
})
export class SearchDoc {
    result = signal('');

    onSearch(event: PdfViewerSearchEvent) {
        this.result.set(event.total ? `Match ${event.current + 1} of ${event.total} for "${event.query}"` : `No match for "${event.query}"`);
    }
}
