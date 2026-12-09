import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { MarkdownBlock, MarkdownCopyEvent, MarkdownHeading, MarkdownInline } from '@exhaustive-ui/core/types/markdown';
import { highlightJs, Markdown, MARKDOWN_DEFAULT_LABELS, provideMarkdownHighlighter } from './markdown';
import { createMarkdownParseCache, parseMarkdown, repairMarkdownInline, sanitizeMarkdownUrl, slugifyMarkdownHeading } from './markdown.parser';

const flush = () => new Promise((resolve) => setTimeout(resolve));

const blocks = (src: string, options = {}) => parseMarkdown(src, options).blocks;

const inline = (src: string, options = {}): MarkdownInline[] => (blocks(src, options)[0] as Extract<MarkdownBlock, { type: 'paragraph' }>).children;

describe('Markdown parser', () => {
    describe('Blocks', () => {
        it('should parse ATX and setext headings', () => {
            const result = blocks('# One\n\n### Three ###\n\nTwo\n---\n\nAlso one\n===');
            expect(result.map((b) => (b.type === 'heading' ? [b.level, b.text] : b.type))).toEqual([
                [1, 'One'],
                [3, 'Three'],
                [2, 'Two'],
                [1, 'Also one']
            ]);
        });

        it('should not take a hash without space for a heading', () => {
            expect(blocks('#hashtag')[0].type).toBe('paragraph');
        });

        it('should parse paragraphs separated by blank lines', () => {
            expect(blocks('a\nb\n\nc').map((b) => b.type)).toEqual(['paragraph', 'paragraph']);
        });

        it('should parse fenced code blocks with their language', () => {
            const [code] = blocks('```ts title="x"\nconst a = 1;\n\nconst b = 2;\n```');
            expect(code).toEqual({ type: 'code', language: 'ts', code: 'const a = 1;\n\nconst b = 2;', closed: true });
        });

        it('should parse tilde fences and keep longer fences open', () => {
            const [code] = blocks('~~~~\n~~~\ninside\n~~~~');
            expect(code).toEqual({ type: 'code', language: '', code: '~~~\ninside', closed: true });
        });

        it('should mark an unclosed fence', () => {
            const [code] = blocks('```js\nlet a');
            expect(code.type === 'code' && code.closed).toBe(false);
        });

        it('should parse indented code', () => {
            expect(blocks('    code line\n    second')[0]).toEqual({ type: 'code', language: '', code: 'code line\nsecond', closed: true });
        });

        it('should parse horizontal rules', () => {
            expect(blocks('***\n\n- - -\n\n___').map((b) => b.type)).toEqual(['hr', 'hr', 'hr']);
        });

        it('should parse nested blockquotes with lazy continuation', () => {
            const [quote] = blocks('> first\nlazy\n> > nested');
            expect(quote.type).toBe('blockquote');
            const children = (quote as Extract<MarkdownBlock, { type: 'blockquote' }>).children;
            expect(children.map((c) => c.type)).toEqual(['paragraph', 'blockquote']);
        });

        it('should parse bullet and ordered lists', () => {
            const result = blocks('- a\n- b\n\n3. c\n4. d');
            expect(result.map((b) => b.type)).toEqual(['list', 'list']);
            const ordered = result[1] as Extract<MarkdownBlock, { type: 'list' }>;
            expect(ordered.ordered).toBe(true);
            expect(ordered.start).toBe(3);
            expect(ordered.items.length).toBe(2);
        });

        it('should parse nested lists', () => {
            const [list] = blocks('- a\n  - b\n  - c\n- d') as Extract<MarkdownBlock, { type: 'list' }>[];
            expect(list.items.length).toBe(2);
            expect(list.items[0].children.map((c) => c.type)).toEqual(['paragraph', 'list']);
        });

        it('should tell tight and loose lists apart', () => {
            expect((blocks('- a\n- b')[0] as Extract<MarkdownBlock, { type: 'list' }>).loose).toBe(false);
            expect((blocks('- a\n\n- b')[0] as Extract<MarkdownBlock, { type: 'list' }>).loose).toBe(true);
        });

        it('should start a new list when the bullet changes', () => {
            expect(blocks('- a\n* b').length).toBe(2);
        });

        it('should parse task list items', () => {
            const [list] = blocks('- [ ] todo\n- [x] done\n- plain') as Extract<MarkdownBlock, { type: 'list' }>[];
            expect(list.items.map((i) => [i.task, i.checked])).toEqual([
                [true, false],
                [true, true],
                [false, false]
            ]);
            expect(new Set(list.items.map((i) => i.id)).size).toBe(3);
        });

        it('should parse tables with alignment, escaped pipes and missing cells', () => {
            const [table] = blocks('| a | b | c |\n|:--|:-:|--:|\n| 1 | 2 \\| 3 |\n| x |') as Extract<MarkdownBlock, { type: 'table' }>[];
            expect(table.type).toBe('table');
            expect(table.align).toEqual(['left', 'center', 'right']);
            expect(table.rows.length).toBe(2);
            expect(table.rows[0][1]).toEqual([{ type: 'text', text: '2 | 3' }]);
            expect(table.rows[1][2]).toEqual([]);
        });

        it('should not take a paragraph with a pipe for a table', () => {
            expect(blocks('a | b\nnot a delimiter')[0].type).toBe('paragraph');
        });

        it('should keep raw HTML as text by default', () => {
            const result = blocks('<div onclick="x">hi</div>');
            expect(result[0].type).toBe('paragraph');
            expect(inline('<b>bold</b>')).toEqual([{ type: 'text', text: '<b>bold</b>' }]);
        });

        it('should keep raw HTML blocks and inline HTML with allowHtml', () => {
            const result = blocks('<div>block</div>\n\ntext <b>bold</b>', { allowHtml: true });
            expect(result[0]).toEqual({ type: 'html', html: '<div>block</div>' });
            expect(result[1].type === 'paragraph' && result[1].html).toBe('text <b>bold</b>');
        });

        it('should use link reference definitions', () => {
            const result = blocks('[docs] and [the site][docs]\n\n[docs]: https://example.com "Docs"');
            const nodes = (result[0] as Extract<MarkdownBlock, { type: 'paragraph' }>).children;
            const links = nodes.filter((n) => n.type === 'link');
            expect(links.length).toBe(2);
            expect(links[0]).toMatchObject({ href: 'https://example.com', title: 'Docs' });
        });

        it('should give unique ids to the top level headings', () => {
            const { headings } = parseMarkdown('# Intro\n\n## Intro\n\n## Café & more!', { headingIdPrefix: 'doc-' });
            expect(headings).toEqual([
                { id: 'doc-intro', text: 'Intro', level: 1 },
                { id: 'doc-intro-1', text: 'Intro', level: 2 },
                { id: 'doc-café--more', text: 'Café & more!', level: 2 }
            ]);
        });

        it('should handle empty and null values', () => {
            expect(parseMarkdown(null).blocks).toEqual([]);
            expect(parseMarkdown('').blocks).toEqual([]);
            expect(parseMarkdown('\n\n  \n').blocks).toEqual([]);
        });

        it('should normalize Windows line endings and tabs', () => {
            expect(blocks('# A\r\n\r\n\tcode')[1]).toEqual({ type: 'code', language: '', code: 'code', closed: true });
        });
    });

    describe('Inline', () => {
        it('should parse emphasis, strong and strikethrough', () => {
            expect(inline('*a* **b** _c_ __d__ ~~e~~')).toEqual([
                { type: 'em', children: [{ type: 'text', text: 'a' }] },
                { type: 'text', text: ' ' },
                { type: 'strong', children: [{ type: 'text', text: 'b' }] },
                { type: 'text', text: ' ' },
                { type: 'em', children: [{ type: 'text', text: 'c' }] },
                { type: 'text', text: ' ' },
                { type: 'strong', children: [{ type: 'text', text: 'd' }] },
                { type: 'text', text: ' ' },
                { type: 'del', children: [{ type: 'text', text: 'e' }] }
            ]);
        });

        it('should nest emphasis', () => {
            expect(inline('***both***')).toEqual([{ type: 'em', children: [{ type: 'strong', children: [{ type: 'text', text: 'both' }] }] }]);
            expect(inline('*a **b** c*')[0].type).toBe('em');
        });

        it('should not emphasize inside words with underscores', () => {
            expect(inline('snake_case_name')).toEqual([{ type: 'text', text: 'snake_case_name' }]);
        });

        it('should keep unmatched delimiters as text', () => {
            expect(inline('2 * 3 and **open')).toEqual([{ type: 'text', text: '2 * 3 and **open' }]);
        });

        it('should parse code spans without emphasis inside', () => {
            expect(inline('`a *b*` and ``c ` d``')).toEqual([
                { type: 'code', text: 'a *b*' },
                { type: 'text', text: ' and ' },
                { type: 'code', text: 'c ` d' }
            ]);
        });

        it('should parse links with titles and nested formatting', () => {
            expect(inline('[a **b**](https://x.dev "T")')).toEqual([
                {
                    type: 'link',
                    href: 'https://x.dev',
                    title: 'T',
                    external: true,
                    children: [
                        { type: 'text', text: 'a ' },
                        { type: 'strong', children: [{ type: 'text', text: 'b' }] }
                    ]
                }
            ]);
        });

        it('should parse relative links as internal', () => {
            expect(inline('[a](/docs) [b](#top)').filter((n) => n.type === 'link')).toEqual([
                { type: 'link', href: '/docs', title: null, external: false, children: [{ type: 'text', text: 'a' }] },
                { type: 'link', href: '#top', title: null, external: false, children: [{ type: 'text', text: 'b' }] }
            ]);
        });

        it('should parse images', () => {
            expect(inline('![The *logo*](/logo.png "Logo")')).toEqual([{ type: 'image', src: '/logo.png', alt: 'The logo', title: 'Logo' }]);
        });

        it('should parse autolinks and GFM bare links', () => {
            const nodes = inline('<https://a.dev> www.b.dev, https://c.dev/x_(y). and me@d.dev');
            const links = nodes.filter((n) => n.type === 'link') as Extract<MarkdownInline, { type: 'link' }>[];
            expect(links.map((l) => l.href)).toEqual(['https://a.dev', 'https://www.b.dev', 'https://c.dev/x_(y)', 'mailto:me@d.dev']);
        });

        it('should parse hard line breaks', () => {
            expect(inline('a  \nb\\\nc\nd').map((n) => n.type)).toEqual(['text', 'br', 'text', 'br', 'text']);
        });

        it('should turn single line breaks into br with breaks', () => {
            expect(inline('a\nb', { breaks: true }).map((n) => n.type)).toEqual(['text', 'br', 'text']);
        });

        it('should decode entities and backslash escapes', () => {
            expect(inline('&amp; &copy; &#65; \\*not em\\*')).toEqual([{ type: 'text', text: '& © A *not em*' }]);
        });
    });

    describe('Security', () => {
        it('should remove unsafe URLs', () => {
            expect(sanitizeMarkdownUrl('javascript:alert(1)', 'link')).toBeNull();
            expect(sanitizeMarkdownUrl(' JaVa\tScRiPt:alert(1)', 'link')).toBeNull();
            expect(sanitizeMarkdownUrl('vbscript:x', 'link')).toBeNull();
            expect(sanitizeMarkdownUrl('data:text/html;base64,xx', 'link')).toBeNull();
            expect(sanitizeMarkdownUrl('data:image/png;base64,xx', 'image')).toBe('data:image/png;base64,xx');
            expect(sanitizeMarkdownUrl('https://a.dev', 'link')).toBe('https://a.dev');
            expect(sanitizeMarkdownUrl('mailto:a@b.c', 'link')).toBe('mailto:a@b.c');
            expect(sanitizeMarkdownUrl('../x', 'image')).toBe('../x');
        });

        it('should keep the text of a link with an unsafe URL', () => {
            expect(inline('[click](javascript:alert(1))')).toEqual([{ type: 'link', href: null, title: null, external: false, children: [{ type: 'text', text: 'click' }] }]);
        });

        it('should apply the url transform after the check', () => {
            const seen: string[] = [];
            const result = inline('[a](https://a.dev) [b](javascript:x) ![c](/c.png)', { urlTransform: (url: string, kind: string) => (seen.push(kind + ':' + url), kind === 'image' ? null : url + '?ref=md') });
            expect(seen).toEqual(['link:https://a.dev', 'image:/c.png']);
            expect((result[0] as Extract<MarkdownInline, { type: 'link' }>).href).toBe('https://a.dev?ref=md');
            expect((result[4] as Extract<MarkdownInline, { type: 'image' }>).src).toBeNull();
        });
    });

    describe('Streaming', () => {
        it('should close emphasis, code and strikethrough provisionally', () => {
            expect(repairMarkdownInline('some **bold')).toBe('some **bold**');
            expect(repairMarkdownInline('a `code')).toBe('a `code`');
            expect(repairMarkdownInline('mix **bold _it')).toBe('mix **bold _it_**');
            expect(repairMarkdownInline('~~gone')).toBe('~~gone~~');
            expect(repairMarkdownInline('done **bold**')).toBe('done **bold**');
        });

        it('should remove a delimiter with nothing after it', () => {
            expect(repairMarkdownInline('Hello **')).toBe('Hello');
            expect(repairMarkdownInline('Use `')).toBe('Use ');
        });

        it('should show the text of a link being written and hide an image being written', () => {
            expect(repairMarkdownInline('see [the docs](https://exa')).toBe('see the docs');
            expect(repairMarkdownInline('see [the do')).toBe('see the do');
            expect(repairMarkdownInline('look ![logo](/lo')).toBe('look ');
        });

        it('should repair only while streaming', () => {
            expect(inline('a **b', { streaming: true })[1].type).toBe('strong');
            expect(inline('a **b')).toEqual([{ type: 'text', text: 'a **b' }]);
        });

        it('should repair the last leaf of a list', () => {
            const [list] = blocks('- one **a**\n- two **b', { streaming: true }) as Extract<MarkdownBlock, { type: 'list' }>[];
            const last = list.items[1].children[0] as Extract<MarkdownBlock, { type: 'paragraph' }>;
            expect(last.children[1].type).toBe('strong');
        });

        it('should render a table being written as a table', () => {
            expect(blocks('| a | b |', { streaming: true })[0].type).toBe('table');
            expect(blocks('| a | b |\n|--', { streaming: true })[0].type).toBe('table');
            expect(blocks('| a | b |')[0].type).toBe('paragraph');
        });

        it('should hide the first backticks of a fence being written', () => {
            expect(blocks('text\n``', { streaming: true })).toEqual([{ type: 'paragraph', children: [{ type: 'text', text: 'text' }] }]);
        });

        it('should keep the unchanged blocks of the previous parse', () => {
            const cache = createMarkdownParseCache();
            const first = parseMarkdown('# Title\n\nFirst paragraph.\n\nSecond', { streaming: true }, cache).blocks;
            const second = parseMarkdown('# Title\n\nFirst paragraph.\n\nSecond one', { streaming: true }, cache).blocks;
            expect(second[0]).toBe(first[0]);
            expect(second[1]).toBe(first[1]);
            expect(second[2]).not.toBe(first[2]);
        });

        it('should keep repeated identical blocks distinct', () => {
            const cache = createMarkdownParseCache();
            parseMarkdown('---\n\n---', {}, cache);
            const result = parseMarkdown('---\n\n---', {}, cache).blocks;
            expect(result[0]).not.toBe(result[1]);
        });

        it('should drop the cache when the options change', () => {
            const cache = createMarkdownParseCache();
            const first = parseMarkdown('a <b>b</b>', {}, cache).blocks;
            const second = parseMarkdown('a <b>b</b>', { allowHtml: true }, cache).blocks;
            expect(second[0]).not.toBe(first[0]);
        });
    });

    it('should slugify headings', () => {
        expect(slugifyMarkdownHeading('Hello, World!')).toBe('hello-world');
        expect(slugifyMarkdownHeading('***')).toBe('section');
    });
});

@Component({
    standalone: true,
    imports: [Markdown],
    template: `
        <p-markdown [value]="value()" [codeTemplateLanguages]="languages()" (onHeadingsChange)="headings = $event">
            <ng-template #code let-code let-language="language" let-copy="copy">
                <div class="custom-code" [attr.data-language]="language">{{ code }}<button type="button" class="custom-copy" (click)="copy()">copy</button></div>
            </ng-template>
            <ng-template #link let-href let-text="text" let-external="external">
                <a class="custom-link" [attr.href]="href" [attr.data-external]="external">{{ text }}!</a>
            </ng-template>
            <ng-template #image let-src let-alt="alt">
                <figure class="custom-image">
                    <img [attr.src]="src" [attr.alt]="alt" />
                </figure>
            </ng-template>
        </p-markdown>
    `
})
class TemplateHost {
    value = signal('```mermaid\ngraph TD\n```\n\n```ts\nlet a = 1;\n```\n\n[Site](https://a.dev) ![Logo](/logo.png)\n\n# Title');
    languages = signal<string[] | null>(['mermaid']);
    headings: MarkdownHeading[] = [];
}

describe('Markdown', () => {
    let fixture: ComponentFixture<Markdown>;
    let component: Markdown;
    let host: HTMLElement;

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        fixture.detectChanges();
    };

    const setValue = async (value: string) => {
        fixture.componentRef.setInput('value', value);
        await render();
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Markdown, TemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(Markdown);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        document.body.appendChild(host);
        await render();
    });

    afterEach(() => {
        host.remove();
    });

    describe('Rendering', () => {
        it('should render the root with its classes', () => {
            expect(host.classList).toContain('p-markdown');
            expect(host.classList).toContain('p-component');
            expect(host.querySelectorAll('.p-markdown-block').length).toBe(0);
        });

        it('should render headings, paragraphs and inline formatting', async () => {
            await setValue('# Title\n\nSome **bold**, *italic*, ~~gone~~ and `code`.');
            expect(host.querySelector('h1')!.textContent!.trim()).toBe('Title');
            expect(host.querySelector('h1')!.classList).toContain('p-markdown-h1');
            const p = host.querySelector('p')!;
            expect(p.querySelector('strong')!.textContent).toBe('bold');
            expect(p.querySelector('em')!.textContent).toBe('italic');
            expect(p.querySelector('del')!.textContent).toBe('gone');
            expect(p.querySelector('code.p-markdown-inline-code')!.textContent).toBe('code');
            expect(p.textContent).toBe('Some bold, italic, gone and code.');
        });

        it('should render all heading levels', async () => {
            await setValue('# 1\n## 2\n### 3\n#### 4\n##### 5\n###### 6');
            expect(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((tag) => host.querySelector(tag)?.textContent?.trim())).toEqual(['1', '2', '3', '4', '5', '6']);
        });

        it('should render lists, task lists and nested lists', async () => {
            await setValue('- [ ] todo\n- [x] done\n  - nested\n\n3. three\n4. four');
            const ul = host.querySelector('ul')!;
            expect(ul.classList).toContain('p-markdown-task-list');
            const boxes = host.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
            expect(boxes.length).toBe(2);
            expect(boxes[0].disabled).toBe(true);
            expect(boxes[0].checked).toBe(false);
            expect(boxes[1].checked).toBe(true);
            const labelled = document.getElementById(boxes[0].getAttribute('aria-labelledby')!)!;
            expect(labelled.textContent!.trim()).toBe('todo');
            expect(host.querySelector('li ul li')!.textContent!.trim()).toBe('nested');
            const ol = host.querySelector('ol')!;
            expect(ol.getAttribute('start')).toBe('3');
            expect(ol.querySelectorAll('li').length).toBe(2);
        });

        it('should render tight list items without paragraphs and loose ones with paragraphs', async () => {
            await setValue('- a\n- b');
            expect(host.querySelector('li p')).toBeNull();
            await setValue('- a\n\n- b');
            expect(host.querySelectorAll('li p').length).toBe(2);
        });

        it('should render tables with header cells, alignment and a focusable region', async () => {
            await setValue('| Name | Count |\n|:--|--:|\n| a | 1 |\n| b | 2 |');
            const region = host.querySelector('.p-markdown-table-container')!;
            expect(region.getAttribute('role')).toBe('group');
            expect(region.getAttribute('tabindex')).toBe('0');
            expect(region.getAttribute('aria-label')).toBe('Table');
            const headers = host.querySelectorAll('th');
            expect(headers.length).toBe(2);
            expect(headers[0].getAttribute('scope')).toBe('col');
            expect((headers[1] as HTMLElement).style.textAlign).toBe('right');
            expect(host.querySelectorAll('tbody tr').length).toBe(2);
        });

        it('should render blockquotes, rules and images', async () => {
            await setValue('> quoted\n\n---\n\n![Alt text](/img.png "Title")');
            expect(host.querySelector('blockquote')!.textContent!.trim()).toBe('quoted');
            expect(host.querySelector('hr')).not.toBeNull();
            const img = host.querySelector('img')!;
            expect(img.getAttribute('src')).toBe('/img.png');
            expect(img.getAttribute('alt')).toBe('Alt text');
            expect(img.getAttribute('title')).toBe('Title');
            expect(img.getAttribute('loading')).toBe('lazy');
        });

        it('should render the alt text of an image with an unsafe URL', async () => {
            await setValue('![Alt](javascript:alert(1))');
            expect(host.querySelector('img')).toBeNull();
            expect(host.textContent).toContain('Alt');
        });

        it('should render line breaks', async () => {
            await setValue('a  \nb');
            expect(host.querySelector('p br')).not.toBeNull();
            await setValue('a\nb');
            expect(host.querySelector('p br')).toBeNull();
            fixture.componentRef.setInput('breaks', true);
            await render();
            expect(host.querySelector('p br')).not.toBeNull();
        });
    });

    describe('Links', () => {
        it('should add rel to external links and no target by default', async () => {
            await setValue('[ext](https://a.dev) [int](/docs)');
            const [ext, int] = Array.from(host.querySelectorAll('a'));
            expect(ext.getAttribute('rel')).toBe('noopener noreferrer');
            expect(ext.getAttribute('target')).toBeNull();
            expect(int.getAttribute('rel')).toBeNull();
            expect(ext.classList).toContain('p-markdown-link');
        });

        it('should use linkTarget and linkRel for external links only', async () => {
            fixture.componentRef.setInput('linkTarget', '_blank');
            fixture.componentRef.setInput('linkRel', 'noopener');
            await setValue('[ext](https://a.dev) [int](/docs)');
            const [ext, int] = Array.from(host.querySelectorAll('a'));
            expect(ext.getAttribute('target')).toBe('_blank');
            expect(ext.getAttribute('rel')).toBe('noopener');
            expect(int.getAttribute('target')).toBeNull();
        });

        it('should render a link with an unsafe URL as text', async () => {
            await setValue('[click me](javascript:alert(1))');
            expect(host.querySelector('a')).toBeNull();
            expect(host.textContent).toContain('click me');
        });

        it('should scroll to an anchor of the page and focus it', async () => {
            fixture.componentRef.setInput('headingIds', true);
            await setValue('[Go](#target)\n\n## Target');
            const heading = host.querySelector('h2')!;
            expect(heading.id).toBe('target');
            const link = host.querySelector('a')!;
            const event = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
            link.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(true);
            expect(document.activeElement).toBe(heading);
            expect(heading.getAttribute('tabindex')).toBe('-1');
            expect(location.hash).toBe('#target');
            history.replaceState(null, '', location.pathname + location.search);
        });

        it('should let modified clicks and unknown anchors through', async () => {
            await setValue('[Go](#missing)');
            const link = host.querySelector('a')!;
            const event = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ctrlKey: true });
            link.addEventListener('click', (e) => e.preventDefault());
            link.dispatchEvent(event);
            expect(document.activeElement).not.toBe(link);
            component.onLinkClick(new MouseEvent('click', { button: 0 }), '#missing');
        });
    });

    describe('Headings', () => {
        it('should not render ids by default', async () => {
            await setValue('# Title');
            expect(host.querySelector('h1')!.hasAttribute('id')).toBe(false);
            expect(host.querySelector('.p-markdown-anchor')).toBeNull();
        });

        it('should render ids and anchors with headingAnchors', async () => {
            fixture.componentRef.setInput('headingAnchors', true);
            fixture.componentRef.setInput('headingIdPrefix', 'doc-');
            await setValue('# Getting started\n\n## Getting started');
            const [h1, h2] = Array.from(host.querySelectorAll<HTMLElement>('h1, h2'));
            expect(h1.id).toBe('doc-getting-started');
            expect(h2.id).toBe('doc-getting-started-1');
            const anchor = h1.querySelector('a.p-markdown-anchor')!;
            expect(anchor.getAttribute('href')).toBe('#doc-getting-started');
            expect(anchor.getAttribute('aria-label')).toBe('Link to section Getting started');
            expect(anchor.querySelector('[aria-hidden="true"]')!.textContent).toBe('#');
        });

        it('should expose the headings and emit them when they change', async () => {
            const emitted: MarkdownHeading[][] = [];
            fixture.componentRef.instance.onHeadingsChange.subscribe((value) => emitted.push(value));
            await setValue('# A\n\nText\n\n## B');
            expect(component.headings()).toEqual([
                { id: 'a', text: 'A', level: 1 },
                { id: 'b', text: 'B', level: 2 }
            ]);
            expect(emitted[emitted.length - 1].length).toBe(2);
            const count = emitted.length;
            await setValue('# A\n\nText changed\n\n## B');
            expect(emitted.length).toBe(count);
        });
    });

    describe('Code blocks', () => {
        it('should render the language, the code and a labelled copy button', async () => {
            await setValue('```ts\nconst a = 1;\n```');
            const block = host.querySelector('.p-markdown-code-block')!;
            expect(block.getAttribute('data-language')).toBe('ts');
            expect(block.querySelector('.p-markdown-code-language')!.textContent).toBe('ts');
            expect(block.querySelector('pre')!.getAttribute('tabindex')).toBe('0');
            expect(block.querySelector('code')!.textContent).toBe('const a = 1;');
            expect(block.querySelector('code')!.classList).toContain('language-ts');
            const button = block.querySelector<HTMLButtonElement>('.p-markdown-copy-button')!;
            expect(button.type).toBe('button');
            expect(button.textContent!.trim()).toBe('Copy');
            expect(button.getAttribute('aria-label')).toBe('Copy ts code');
        });

        it('should copy the code, announce it and reset the button', async () => {
            const events: MarkdownCopyEvent[] = [];
            component.onCopy.subscribe((event) => events.push(event));
            await setValue('```\nhello\n```');
            vi.useFakeTimers();
            const button = host.querySelector<HTMLButtonElement>('.p-markdown-copy-button')!;
            expect(button.getAttribute('aria-label')).toBe('Copy code');
            const copy = vi.spyOn(document, 'execCommand').mockReturnValue(true);
            button.click();
            fixture.detectChanges();
            expect(events).toEqual([{ code: 'hello', language: '', success: true }]);
            expect(button.textContent!.trim()).toBe('Copied');
            expect(button.getAttribute('aria-label')).toBe('Copied');
            expect(button.classList).toContain('p-markdown-copy-button-copied');
            expect(host.querySelector('[aria-live]')!.textContent!.trim()).toBe(MARKDOWN_DEFAULT_LABELS.copiedAnnouncement);
            vi.advanceTimersByTime(2100);
            fixture.detectChanges();
            expect(button.textContent!.trim()).toBe('Copy');
            copy.mockRestore();
            vi.useRealTimers();
        });

        it('should announce a failed copy', async () => {
            await setValue('```\nhello\n```');
            const copy = vi.spyOn(document, 'execCommand').mockReturnValue(false);
            const events: MarkdownCopyEvent[] = [];
            component.onCopy.subscribe((event) => events.push(event));
            host.querySelector<HTMLButtonElement>('.p-markdown-copy-button')!.click();
            fixture.detectChanges();
            expect(events[0].success).toBe(false);
            expect(host.querySelector('[aria-live]')!.textContent!.trim()).toBe(MARKDOWN_DEFAULT_LABELS.copyFailed);
            copy.mockRestore();
        });

        it('should hide the copy button with copyButton false', async () => {
            fixture.componentRef.setInput('copyButton', false);
            await setValue('```\nhello\n```');
            expect(host.querySelector('.p-markdown-copy-button')).toBeNull();
            expect(host.querySelector('.p-markdown-code-header')).toBeNull();
        });

        it('should render line numbers', async () => {
            fixture.componentRef.setInput('lineNumbers', true);
            await setValue('```\na\nb\nc\n```');
            expect(host.classList).toContain('p-markdown-line-numbers');
            const gutter = host.querySelector('.p-markdown-line-numbers-gutter')!;
            expect(gutter.getAttribute('aria-hidden')).toBe('true');
            expect(gutter.textContent).toBe('1\n2\n3');
        });

        it('should highlight with a synchronous highlighter', async () => {
            const highlighter = vi.fn((code: string, language: string) => (language === 'ts' ? `<span class="hljs-keyword">${code}</span>` : null));
            fixture.componentRef.setInput('highlighter', highlighter);
            await setValue('```ts\nconst\n```\n\n```txt\nplain\n```');
            const codes = host.querySelectorAll('code.p-markdown-code');
            expect(codes[0].querySelector('.hljs-keyword')!.textContent).toBe('const');
            expect(codes[1].textContent).toBe('plain');
            expect(codes[1].querySelector('span')).toBeNull();
            const calls = highlighter.mock.calls.length;
            fixture.componentRef.setInput('value', '```ts\nconst\n```\n\n```txt\nplain\n```\n\nmore');
            await render();
            expect(highlighter.mock.calls.length).toBe(calls);
        });

        it('should highlight with an asynchronous highlighter', async () => {
            let resolve!: (html: string) => void;
            fixture.componentRef.setInput('highlighter', () => new Promise<string>((r) => (resolve = r)));
            await setValue('```js\nx\n```');
            expect(host.querySelector('code.p-markdown-code')!.textContent).toBe('x');
            resolve('<span class="hljs-variable">x</span>');
            await render();
            expect(host.querySelector('code .hljs-variable')).not.toBeNull();
        });

        it('should sanitize the HTML of the highlighter', async () => {
            fixture.componentRef.setInput('highlighter', () => '<img src="x" onerror="window.__mdXss = 1"><span class="ok">x</span>');
            await setValue('```js\nx\n```');
            expect(host.querySelector('code [onerror]')).toBeNull();
            expect(host.querySelector('code .ok')).not.toBeNull();
        });

        it('should not highlight with highlight false', async () => {
            const highlighter = vi.fn(() => '<b>x</b>');
            fixture.componentRef.setInput('highlighter', highlighter);
            fixture.componentRef.setInput('highlight', false);
            await setValue('```js\nx\n```');
            expect(highlighter).not.toHaveBeenCalled();
        });

        it('should load highlight.js once with highlightJs and keep the plain code for unknown languages', async () => {
            const hljs = {
                getLanguage: (name: string) => (name === 'js' ? {} : undefined),
                highlight: vi.fn((code: string) => ({ value: `<span class="hljs-title">${code}</span>` }))
            };
            const load = vi.fn(() => Promise.resolve({ default: hljs }));
            const highlighter = highlightJs(load);
            expect(highlighter('a', '')).toBeNull();
            expect(await highlighter('a', 'js')).toBe('<span class="hljs-title">a</span>');
            expect(highlighter('b', 'js')).toBe('<span class="hljs-title">b</span>');
            expect(highlighter('b', 'cobol')).toBeNull();
            expect(load).toHaveBeenCalledTimes(1);
        });

        it('should keep the plain code when highlight.js can not be loaded', async () => {
            const highlighter = highlightJs(() => Promise.reject(new Error('not installed')));
            expect(await highlighter('a', 'js')).toBeNull();
            expect(highlighter('a', 'js')).toBeNull();
        });

        it('should use the provided highlighter', async () => {
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [Markdown],
                providers: [provideZonelessChangeDetection(), provideMarkdownHighlighter((code) => `<i class="provided">${code}</i>`)]
            }).compileComponents();
            const other = TestBed.createComponent(Markdown);
            other.componentRef.setInput('value', '```js\nx\n```');
            other.detectChanges();
            await other.whenStable();
            expect(other.nativeElement.querySelector('code .provided')).not.toBeNull();
        });
    });

    describe('Streaming', () => {
        it('should set aria-busy and show a caret after the last character', async () => {
            fixture.componentRef.setInput('streaming', true);
            await setValue('First paragraph.\n\nSecond **bold');
            expect(host.getAttribute('aria-busy')).toBe('true');
            expect(host.classList).toContain('p-markdown-streaming');
            const carets = host.querySelectorAll('.p-markdown-caret');
            expect(carets.length).toBe(1);
            expect(carets[0].getAttribute('aria-hidden')).toBe('true');
            expect(carets[0].parentElement!.tagName).toBe('P');
            expect(carets[0].parentElement!.textContent).toBe('Second bold');
            expect(host.querySelector('p:last-of-type strong')!.textContent).toBe('bold');
        });

        it('should show a caret when the value is empty', async () => {
            fixture.componentRef.setInput('streaming', true);
            await setValue('');
            expect(host.querySelector('.p-markdown-caret')).not.toBeNull();
        });

        it('should put the caret in an unclosed code block', async () => {
            fixture.componentRef.setInput('streaming', true);
            await setValue('```py\nprint(1)');
            expect(host.querySelector('code .p-markdown-caret')).not.toBeNull();
        });

        it('should remove the caret and aria-busy when streaming ends', async () => {
            fixture.componentRef.setInput('streaming', true);
            await setValue('Text');
            fixture.componentRef.setInput('streaming', false);
            await render();
            expect(host.hasAttribute('aria-busy')).toBe(false);
            expect(host.querySelector('.p-markdown-caret')).toBeNull();
        });

        it('should keep the DOM of the blocks that did not change', async () => {
            fixture.componentRef.setInput('streaming', true);
            await setValue('# Title\n\nFirst paragraph.\n\nSecond');
            const heading = host.querySelector('h1');
            const first = host.querySelectorAll('p')[0];
            const text = 'Second paragraph that grows token by token';
            for (let i = 6; i <= text.length; i += 5) {
                await setValue('# Title\n\nFirst paragraph.\n\n' + text.slice(0, i));
            }
            expect(host.querySelector('h1')).toBe(heading);
            expect(host.querySelectorAll('p')[0]).toBe(first);
            expect(host.querySelectorAll('p')[1].textContent).toContain('grows token');
        });

        it('should render a table while its header is being written', async () => {
            fixture.componentRef.setInput('streaming', true);
            await setValue('| Name | Count |');
            expect(host.querySelector('table th')!.textContent!.trim()).toBe('Name');
            expect(host.querySelector('th:last-child .p-markdown-caret')).not.toBeNull();
        });
    });

    describe('Security', () => {
        it('should show raw HTML as text by default', async () => {
            await setValue('<script>window.__mdXss = 1</script>\n\n<img src=x onerror="window.__mdXss = 1">');
            expect(host.querySelector('script')).toBeNull();
            expect(host.querySelector('img')).toBeNull();
            expect(host.textContent).toContain('<script>');
            expect((window as any).__mdXss).toBeUndefined();
        });

        it('should sanitize raw HTML with allowHtml', async () => {
            fixture.componentRef.setInput('allowHtml', true);
            await setValue('<div class="raw"><b>bold</b><script>window.__mdXss = 1</script><a href="javascript:alert(1)" onclick="x()">x</a></div>\n\ntext <em onclick="x()">em</em>');
            await flush();
            const raw = host.querySelector('.p-markdown-html .raw')!;
            expect(raw.querySelector('b')!.textContent).toBe('bold');
            expect(host.querySelector('script')).toBeNull();
            expect(host.querySelector('[onclick]')).toBeNull();
            expect(raw.querySelector('a')!.getAttribute('href')).not.toMatch(/^javascript:/);
            expect(host.querySelector('p em')!.textContent).toBe('em');
            expect((window as any).__mdXss).toBeUndefined();
        });
    });

    describe('Templates', () => {
        let hostFixture: ComponentFixture<TemplateHost>;
        let el: HTMLElement;

        beforeEach(async () => {
            hostFixture = TestBed.createComponent(TemplateHost);
            el = hostFixture.nativeElement;
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            hostFixture.detectChanges();
        });

        it('should render the code template for its languages only', () => {
            const custom = el.querySelectorAll('.custom-code');
            expect(custom.length).toBe(1);
            expect(custom[0].getAttribute('data-language')).toBe('mermaid');
            expect(custom[0].textContent).toContain('graph TD');
            expect(el.querySelectorAll('.p-markdown-code-block').length).toBe(1);
        });

        it('should render the code template for every code block without languages', async () => {
            hostFixture.componentInstance.languages.set(null);
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            expect(el.querySelectorAll('.custom-code').length).toBe(2);
        });

        it('should give a copy function to the code template', () => {
            const copy = vi.spyOn(document, 'execCommand').mockReturnValue(true);
            el.querySelector<HTMLButtonElement>('.custom-copy')!.click();
            hostFixture.detectChanges();
            expect(el.querySelector('[aria-live]')!.textContent!.trim()).toBe(MARKDOWN_DEFAULT_LABELS.copiedAnnouncement);
            copy.mockRestore();
        });

        it('should render the link and image templates', () => {
            const link = el.querySelector('.custom-link')!;
            expect(link.getAttribute('href')).toBe('https://a.dev');
            expect(link.getAttribute('data-external')).toBe('true');
            expect(link.textContent).toBe('Site!');
            const image = el.querySelector('.custom-image img')!;
            expect(image.getAttribute('src')).toBe('/logo.png');
            expect(image.getAttribute('alt')).toBe('Logo');
        });

        it('should emit the headings to the host', () => {
            expect(hostFixture.componentInstance.headings).toEqual([{ id: 'title', text: 'Title', level: 1 }]);
        });
    });

    describe('Labels', () => {
        it('should merge the labels with the default ones', async () => {
            fixture.componentRef.setInput('labels', { copy: 'Copier', copyLanguage: 'Copier le code {0}', table: 'Tableau' });
            await setValue('```css\na{}\n```\n\n| a |\n|---|\n| b |');
            const button = host.querySelector('.p-markdown-copy-button')!;
            expect(button.textContent!.trim()).toBe('Copier');
            expect(button.getAttribute('aria-label')).toBe('Copier le code css');
            expect(host.querySelector('.p-markdown-table-container')!.getAttribute('aria-label')).toBe('Tableau');
        });

        it('should read the markdown section of the translation and follow setTranslation', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ markdown: { copy: 'Copier', table: 'Tableau' } });
            await setValue('```css\na{}\n```\n\n| a |\n|---|\n| b |');
            const button = host.querySelector('.p-markdown-copy-button')!;
            expect(button.textContent!.trim()).toBe('Copier');
            expect(host.querySelector('.p-markdown-table-container')!.getAttribute('aria-label')).toBe('Tableau');

            config.setTranslation({ markdown: { copy: 'Kopieren' } });
            await render();
            expect(button.textContent!.trim()).toBe('Kopieren');
            expect(button.getAttribute('aria-label')).toBe('Copy css code');
        });

        it('should prefer the labels input to the markdown section', async () => {
            TestBed.inject(Exhaustive).setTranslation({ markdown: { copy: 'Copier', copyCode: 'Copier le code' } });
            fixture.componentRef.setInput('labels', { copy: 'Own copy', copyCode: undefined });
            await setValue('```\nhello\n```');
            const button = host.querySelector('.p-markdown-copy-button')!;
            expect(button.textContent!.trim()).toBe('Own copy');
            expect(button.getAttribute('aria-label')).toBe('Copier le code');
        });

        it('should let every text be overridden', async () => {
            fixture.componentRef.setInput('headingAnchors', true);
            fixture.componentRef.setInput('labels', { copyCode: 'Copier le code', copied: 'Copié', copiedAnnouncement: 'Code copié', copyFailed: 'Copie impossible', anchor: 'Lien vers {0}' });
            await setValue('# Titre\n\n```\nhello\n```');
            expect(host.querySelector('.p-markdown-anchor')!.getAttribute('aria-label')).toBe('Lien vers Titre');
            const button = host.querySelector<HTMLButtonElement>('.p-markdown-copy-button')!;
            expect(button.getAttribute('aria-label')).toBe('Copier le code');
            const copy = vi.spyOn(document, 'execCommand').mockReturnValue(true);
            button.click();
            fixture.detectChanges();
            expect(button.textContent!.trim()).toBe('Copié');
            expect(host.querySelector('[aria-live]')!.textContent!.trim()).toBe('Code copié');
            copy.mockReturnValue(false);
            component.copiedBlock.set(null);
            button.click();
            fixture.detectChanges();
            expect(host.querySelector('[aria-live]')!.textContent!.trim()).toBe('Copie impossible');
            copy.mockRestore();
        });
    });

    describe('Pass Through and unstyled', () => {
        it('should pass attributes through pt', async () => {
            fixture.componentRef.setInput('pt', {
                root: { 'data-test': 'root' },
                heading: { class: 'pt-heading' },
                paragraph: { 'data-test': 'paragraph' },
                link: { class: 'pt-link' },
                codeBlock: { class: 'pt-code' },
                copyButton: { 'data-test': 'copy' },
                table: { class: 'pt-table' },
                listItem: { class: 'pt-item' }
            });
            await setValue('# H\n\nText [l](/x)\n\n```\nc\n```\n\n| a |\n|---|\n| b |\n\n- item');
            expect(host.getAttribute('data-test')).toBe('root');
            expect(host.querySelector('h1')!.classList).toContain('pt-heading');
            expect(host.querySelector('p')!.getAttribute('data-test')).toBe('paragraph');
            expect(host.querySelector('a')!.classList).toContain('pt-link');
            expect(host.querySelector('.p-markdown-code-block')!.classList).toContain('pt-code');
            expect(host.querySelector('.p-markdown-copy-button')!.getAttribute('data-test')).toBe('copy');
            expect(host.querySelector('table')!.classList).toContain('pt-table');
            expect(host.querySelector('li')!.classList).toContain('pt-item');
        });

        it('should render without classes when unstyled', async () => {
            fixture.componentRef.setInput('unstyled', true);
            await setValue('# H\n\nText\n\n```js\nc\n```');
            expect(host.classList).not.toContain('p-markdown');
            expect(host.querySelector('.p-markdown-heading')).toBeNull();
            expect(host.querySelector('.p-markdown-code-block')).toBeNull();
            expect(host.querySelector('h1')).not.toBeNull();
            expect(host.querySelector('pre code')!.textContent).toBe('c');
        });
    });
});
