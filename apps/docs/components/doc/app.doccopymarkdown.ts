import { DocsNavigation } from '@/components/layout/docs-navigation';
import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, OnDestroy, PLATFORM_ID, signal } from '@angular/core';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { check, copy, file } from '@exhaustive-ui/icons/round';

/**
 * The Markdown version of the page, which the site serves at the address of the page followed by .md: a button that copies
 * it, for an AI assistant, and a link to it.
 */
@Component({
    selector: 'app-doccopymarkdown',
    standalone: true,
    imports: [SvgIcon],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <button type="button" class="doc-intro-button" (click)="copyMarkdown()" [disabled]="state() === 'loading'">
            <svg pIcon [icon]="state() === 'copied' ? check : copy"></svg>
            <span>{{ state() === 'copied' ? 'Copied' : state() === 'failed' ? 'Copy failed, try again' : 'Copy page as Markdown' }}</span>
        </button>
        <a class="doc-intro-button" [href]="markdownUrl()" target="_blank" rel="noopener"><svg pIcon [icon]="file"></svg><span>View as .md</span></a>
        <span class="sr-only" aria-live="polite">{{ state() === 'copied' ? 'Page copied as Markdown' : state() === 'failed' ? 'The page could not be copied' : '' }}</span>
    `,
    host: { class: 'doc-intro-actions' }
})
export class AppDocCopyMarkdown implements OnDestroy {
    readonly copy = copy;
    readonly check = check;
    readonly file = file;

    /** The name of the component documented on the page, used when the page is not served as Markdown, during development. */
    componentName = input<string>('');

    docType = input<'component' | 'page'>('component');

    readonly state = signal<'idle' | 'loading' | 'copied' | 'failed'>('idle');

    private readonly navigation = inject(DocsNavigation);

    private readonly platformId = inject(PLATFORM_ID);

    private resetTimer: ReturnType<typeof setTimeout> | undefined;

    /** The Markdown version of the page: /table.md for /table, /theming/styled.md for /theming/styled. */
    readonly markdownUrl = computed(() => `${this.navigation.path()}.md`);

    /** The file of public/llms the .md address is published from, served by the development server too. */
    private readonly sourceUrl = computed(() => {
        const name = this.navigation.path().split('/').pop();
        return this.docType() === 'page' ? `/llms/pages/${name}.md` : `/llms/components/${(this.componentName() || name).toLowerCase()}.md`;
    });

    async copyMarkdown() {
        if (!isPlatformBrowser(this.platformId)) return;

        this.state.set('loading');
        try {
            const markdown = (await this.fetchMarkdown(this.markdownUrl())) ?? (await this.fetchMarkdown(this.sourceUrl()));
            if (markdown === null) throw new Error('No Markdown version of the page');
            await navigator.clipboard.writeText(markdown);
            this.state.set('copied');
        } catch {
            this.state.set('failed');
        }

        clearTimeout(this.resetTimer);
        this.resetTimer = setTimeout(() => this.state.set('idle'), 2000);
    }

    /** The text of a Markdown file, or null when the address answers with something else, such as the HTML of the app. */
    private async fetchMarkdown(url: string): Promise<string | null> {
        try {
            const response = await fetch(url);
            const type = response.headers.get('content-type') ?? '';
            return response.ok && !type.includes('text/html') ? await response.text() : null;
        } catch {
            return null;
        }
    }

    ngOnDestroy() {
        clearTimeout(this.resetTimer);
    }
}
