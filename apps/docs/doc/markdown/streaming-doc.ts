import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { highlightJs, MarkdownModule } from '@exhaustive-ui/core/markdown';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { replay, stop as stopIcon } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'streaming-doc',
    standalone: true,
    imports: [MarkdownModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                An AI answer arrives token by token: append each token to <i>value</i> and set <i>streaming</i> until the last one. Markdown closes provisionally what is still open at the end of the text, so the reader never sees a stray <i>**</i>, a
                half written link or a table row as plain text: emphasis and code spans are closed, a link shows its text until its URL is complete, an image appears once its URL is complete, a table shows as soon as its header row is written, and a
                code block grows inside its frame. A caret follows the last character and the root has <i>aria-busy</i>.
            </p>
            <p>
                Each top level block keeps its object and its DOM while its source does not change, so only the block being written is rendered again: an answer of any length stays cheap to update. When <i>streaming</i> turns off, the text is
                rendered exactly as written.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-3">
                <p-button [label]="streaming() ? 'Stop' : 'Replay the answer'" [icon]="streaming() ? stopIcon : replay" size="small" (onClick)="streaming() ? stop() : start()" />
                <span class="text-sm text-muted-color">{{ streaming() ? 'Generating…' : 'Answer complete' }}</span>
            </div>
            <div class="p-4 rounded-border border border-surface">
                <p-markdown [value]="value()" [streaming]="streaming()" [highlighter]="highlighter" linkTarget="_blank" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class StreamingDoc {
    stopIcon = stopIcon;
    replay = replay;
    readonly answer = [
        'Here is how to **debounce** a search box with Angular signals.',
        '',
        '1. Keep the query in a `signal`',
        '2. Derive a debounced value with a `resource`',
        '3. Show the results with `@for`',
        '',
        '```ts',
        "import { signal, resource } from '@angular/core';",
        '',
        "query = signal('');",
        '',
        'results = resource({',
        '    params: () => this.query(),',
        '    loader: async ({ params, abortSignal }) => {',
        '        await new Promise((r) => setTimeout(r, 300));',
        '        const response = await fetch(`/api/search?q=${params}`, { signal: abortSignal });',
        '        return response.json();',
        '    }',
        '});',
        '```',
        '',
        '| Approach | Cancels stale requests | Lines |',
        '| --- | :---: | ---: |',
        '| `resource` | Yes | 9 |',
        '| RxJS `switchMap` | Yes | 12 |',
        '| `setTimeout` only | No | 6 |',
        '',
        '> The `abortSignal` cancels the request when the query changes.',
        '',
        'See the [Angular documentation](https://angular.dev/guide/signals/resource) for more.'
    ].join('\n');

    readonly value = signal(this.answer);

    readonly streaming = signal(false);

    highlighter = highlightJs(() => import('highlight.js/lib/common'));

    private timer?: ReturnType<typeof setInterval>;

    constructor() {
        inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    }

    start() {
        this.stop();
        let index = 0;
        this.value.set('');
        this.streaming.set(true);
        this.timer = setInterval(() => {
            // a token is a few characters, as with a language model
            index = Math.min(this.answer.length, index + 2 + Math.floor(Math.random() * 5));
            this.value.set(this.answer.slice(0, index));
            if (index >= this.answer.length) {
                this.stop();
            }
        }, 30);
    }

    stop() {
        clearInterval(this.timer);
        this.timer = undefined;
        this.streaming.set(false);
    }
}
