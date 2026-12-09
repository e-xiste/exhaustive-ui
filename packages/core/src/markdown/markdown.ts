import { Clipboard } from '@angular/cdk/clipboard';
import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, effect, inject, InjectionToken, input, NgModule, output, Provider, signal, TemplateRef, untracked, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { injectLabels } from '@exhaustive-ui/core/config';
import type {
    HighlightJsLike,
    MarkdownBlock,
    MarkdownCodeBlock,
    MarkdownCodeTemplateContext,
    MarkdownCopyEvent,
    MarkdownHeading,
    MarkdownHighlighter,
    MarkdownImageTemplateContext,
    MarkdownInline,
    MarkdownLabels,
    MarkdownLinkTemplateContext,
    MarkdownPassThrough,
    MarkdownUrlTransform
} from '@exhaustive-ui/core/types/markdown';
import { createMarkdownParseCache, markdownPlainText, parseMarkdown } from './markdown.parser';
import { MarkdownStyle } from './style/markdownstyle';

/**
 * Default texts of Markdown.
 * @group Constants
 */
export const MARKDOWN_DEFAULT_LABELS: MarkdownLabels = {
    copy: 'Copy',
    copyLanguage: 'Copy {0} code',
    copyCode: 'Copy code',
    copied: 'Copied',
    copiedAnnouncement: 'Code copied to the clipboard',
    copyFailed: 'The code could not be copied',
    anchor: 'Link to section {0}',
    table: 'Table'
};

/**
 * Highlighter used by the Markdown components that have no highlighter input.
 * @group Constants
 */
export const MARKDOWN_HIGHLIGHTER = new InjectionToken<MarkdownHighlighter>('MARKDOWN_HIGHLIGHTER');

/**
 * Provides the highlighter of the code blocks of every Markdown component.
 *
 * ```ts
 * provideMarkdownHighlighter(highlightJs(() => import('highlight.js/lib/common')))
 * ```
 * @group Functions
 */
export function provideMarkdownHighlighter(highlighter: MarkdownHighlighter): Provider {
    return { provide: MARKDOWN_HIGHLIGHTER, useValue: highlighter };
}

/**
 * Creates a highlighter from highlight.js, loaded with the given function the first time a code block with a language is displayed.
 * Once loaded, it highlights synchronously. Code blocks keep their plain text when highlight.js can not be loaded or does not know the language.
 * @group Functions
 */
export function highlightJs(load: () => Promise<HighlightJsLike | { default: HighlightJsLike }>): MarkdownHighlighter {
    let instance: HighlightJsLike | null | undefined;
    let loading: Promise<HighlightJsLike | null> | undefined;
    const run = (hljs: HighlightJsLike | null, code: string, language: string) => (hljs && language && hljs.getLanguage(language) ? hljs.highlight(code, { language, ignoreIllegals: true }).value : null);
    return (code, language) => {
        if (!language) {
            return null;
        }
        if (instance !== undefined) {
            return run(instance, code, language);
        }
        loading ??= load()
            .then((module) => ((module as { default?: HighlightJsLike }).default ?? module) as HighlightJsLike)
            .catch(() => null)
            .then((hljs) => (instance = hljs));
        return loading.then((hljs) => run(hljs, code, language));
    };
}

const format = (text: string, ...values: (string | number)[]) => values.reduce<string>((acc, value, index) => acc.replace(`{${index}}`, String(value)), text);

const COPY_ICON = 'M9 9h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2zM5 15a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2';

const CHECK_ICON = 'M5 12l5 5L20 7';

const HIGHLIGHT_CACHE_SIZE = 200;

/**
 * Renders one top level block. Unchanged blocks keep the same object, so this OnPush view is not checked again while the text grows.
 * @internal Rendering detail of Markdown, not part of the public API: it may change or stop being exported in a minor version.
 */
@Component({
    selector: 'p-markdown-block-view',
    standalone: true,
    imports: [NgTemplateOutlet, BindModule],
    template: `
        <ng-container *ngTemplateOutlet="blockTemplate; context: { $implicit: block(), tail: tail(), tight: false }" />

        <ng-template #blocksTemplate let-blocks let-tail="tail" let-tight="tight">
            @for (child of blocks; track $index; let last = $last) {
                <ng-container *ngTemplateOutlet="blockTemplate; context: { $implicit: child, tail: tail && last, tight: tight }" />
            }
        </ng-template>

        <ng-template #blockTemplate let-block let-tail="tail" let-tight="tight">
            @switch (block.type) {
                @case ('heading') {
                    @switch (block.level) {
                        @case (1) {
                            <h1 [class]="md.cx('heading', { level: 1 })" [attr.id]="md.headingId(block)" [pBind]="md.ptm('heading')"><ng-container *ngTemplateOutlet="headingTemplate; context: { $implicit: block, tail: tail }" /></h1>
                        }
                        @case (2) {
                            <h2 [class]="md.cx('heading', { level: 2 })" [attr.id]="md.headingId(block)" [pBind]="md.ptm('heading')"><ng-container *ngTemplateOutlet="headingTemplate; context: { $implicit: block, tail: tail }" /></h2>
                        }
                        @case (3) {
                            <h3 [class]="md.cx('heading', { level: 3 })" [attr.id]="md.headingId(block)" [pBind]="md.ptm('heading')"><ng-container *ngTemplateOutlet="headingTemplate; context: { $implicit: block, tail: tail }" /></h3>
                        }
                        @case (4) {
                            <h4 [class]="md.cx('heading', { level: 4 })" [attr.id]="md.headingId(block)" [pBind]="md.ptm('heading')"><ng-container *ngTemplateOutlet="headingTemplate; context: { $implicit: block, tail: tail }" /></h4>
                        }
                        @case (5) {
                            <h5 [class]="md.cx('heading', { level: 5 })" [attr.id]="md.headingId(block)" [pBind]="md.ptm('heading')"><ng-container *ngTemplateOutlet="headingTemplate; context: { $implicit: block, tail: tail }" /></h5>
                        }
                        @default {
                            <h6 [class]="md.cx('heading', { level: 6 })" [attr.id]="md.headingId(block)" [pBind]="md.ptm('heading')"><ng-container *ngTemplateOutlet="headingTemplate; context: { $implicit: block, tail: tail }" /></h6>
                        }
                    }
                }
                @case ('paragraph') {
                    @if (tight) {
                        <ng-container *ngTemplateOutlet="paragraphContentTemplate; context: { $implicit: block, tail: tail }" />
                    } @else {
                        <p [class]="md.cx('paragraph')" [pBind]="md.ptm('paragraph')"><ng-container *ngTemplateOutlet="paragraphContentTemplate; context: { $implicit: block, tail: tail }" /></p>
                    }
                }
                @case ('code') {
                    @if (md.codeTemplateFor(block); as template) {
                        <ng-container *ngTemplateOutlet="template; context: md.codeContext(block)" />
                        @if (tail) {
                            <span [class]="md.cx('caret')" aria-hidden="true" [pBind]="md.ptm('caret')"></span>
                        }
                    } @else {
                        <div [class]="md.cx('codeBlock')" [attr.data-language]="block.language || null" [pBind]="md.ptm('codeBlock')">
                            @if (block.language || md.copyButton()) {
                                <div [class]="md.cx('codeHeader')" [pBind]="md.ptm('codeHeader')">
                                    <span [class]="md.cx('codeLanguage')" [pBind]="md.ptm('codeLanguage')">{{ block.language }}</span>
                                    @if (md.copyButton()) {
                                        <button type="button" [class]="md.cx('copyButton', { copied: md.copiedBlock() === block })" [attr.aria-label]="md.copyLabel(block)" (click)="md.copy(block)" [pBind]="md.ptm('copyButton')">
                                            <svg [class]="md.cx('copyIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                                <path [attr.d]="md.copiedBlock() === block ? checkIcon : copyIcon" />
                                            </svg>
                                            <span>{{ md.copiedBlock() === block ? md.labelOf('copied') : md.labelOf('copy') }}</span>
                                        </button>
                                    }
                                </div>
                            }
                            <pre
                                [class]="md.cx('pre')"
                                tabindex="0"
                                [pBind]="md.ptm('pre')"
                            >@if (md.lineNumbers()) {<span [class]="md.cx('lineNumbers')" aria-hidden="true" [pBind]="md.ptm('lineNumbers')">{{ md.lineNumbersOf(block) }}</span>}<code [class]="md.cx('code', { language: block.language })">@if (md.highlighted(block); as html) {<span [innerHTML]="html"></span>} @else {{{ block.code }}}@if (tail) {<span [class]="md.cx('caret')" aria-hidden="true" [pBind]="md.ptm('caret')"></span>}</code></pre>
                        </div>
                    }
                }
                @case ('blockquote') {
                    <blockquote [class]="md.cx('blockquote')" [pBind]="md.ptm('blockquote')"><ng-container *ngTemplateOutlet="blocksTemplate; context: { $implicit: block.children, tail: tail, tight: false }" /></blockquote>
                }
                @case ('list') {
                    @if (block.ordered) {
                        <ol [class]="md.cx('list', { block })" [attr.start]="block.start !== 1 ? block.start : null" [pBind]="md.ptm('list')">
                            <ng-container *ngTemplateOutlet="itemsTemplate; context: { $implicit: block, tail: tail }" />
                        </ol>
                    } @else {
                        <ul [class]="md.cx('list', { block })" [pBind]="md.ptm('list')">
                            <ng-container *ngTemplateOutlet="itemsTemplate; context: { $implicit: block, tail: tail }" />
                        </ul>
                    }
                }
                @case ('table') {
                    <div [class]="md.cx('tableContainer')" tabindex="0" role="group" [attr.aria-label]="md.labelOf('table')" [pBind]="md.ptm('tableContainer')">
                        <table [class]="md.cx('table')" [pBind]="md.ptm('table')">
                            <thead>
                                <tr>
                                    @for (cell of block.header; track $index; let last = $last) {
                                        <th scope="col" [class]="md.cx('tableHeaderCell')" [style.text-align]="block.align[$index]" [pBind]="md.ptm('tableHeaderCell')">
                                            <ng-container *ngTemplateOutlet="inlineTemplate; context: { $implicit: cell }" />
                                            @if (tail && last && !block.rows.length) {
                                                <span [class]="md.cx('caret')" aria-hidden="true" [pBind]="md.ptm('caret')"></span>
                                            }
                                        </th>
                                    }
                                </tr>
                            </thead>
                            @if (block.rows.length) {
                                <tbody>
                                    @for (row of block.rows; track $index; let lastRow = $last) {
                                        <tr>
                                            @for (cell of row; track $index; let last = $last) {
                                                <td [class]="md.cx('tableCell')" [style.text-align]="block.align[$index]" [pBind]="md.ptm('tableCell')">
                                                    <ng-container *ngTemplateOutlet="inlineTemplate; context: { $implicit: cell }" />
                                                    @if (tail && lastRow && last) {
                                                        <span [class]="md.cx('caret')" aria-hidden="true" [pBind]="md.ptm('caret')"></span>
                                                    }
                                                </td>
                                            }
                                        </tr>
                                    }
                                </tbody>
                            }
                        </table>
                    </div>
                }
                @case ('hr') {
                    <hr [class]="md.cx('separator')" [pBind]="md.ptm('separator')" />
                    @if (tail) {
                        <span [class]="md.cx('caret')" aria-hidden="true" [pBind]="md.ptm('caret')"></span>
                    }
                }
                @case ('html') {
                    <div [class]="md.cx('html')" [innerHTML]="block.html"></div>
                    @if (tail) {
                        <span [class]="md.cx('caret')" aria-hidden="true" [pBind]="md.ptm('caret')"></span>
                    }
                }
            }
        </ng-template>

        <ng-template #headingTemplate let-block let-tail="tail">
            @if (block.html) {
                <span [innerHTML]="block.html"></span>
            } @else {
                <ng-container *ngTemplateOutlet="inlineTemplate; context: { $implicit: block.children }" />
            }
            @if (tail) {
                <span [class]="md.cx('caret')" aria-hidden="true" [pBind]="md.ptm('caret')"></span>
            }
            @if (md.headingAnchors() && block.id) {
                <a [class]="md.cx('anchor')" [attr.href]="'#' + block.id" [attr.aria-label]="md.anchorLabel(block)" (click)="md.onLinkClick($event, '#' + block.id)" [pBind]="md.ptm('anchor')"><span aria-hidden="true">#</span></a>
            }
        </ng-template>

        <ng-template #paragraphContentTemplate let-block let-tail="tail">
            @if (block.html) {
                <span [innerHTML]="block.html"></span>
            } @else {
                <ng-container *ngTemplateOutlet="inlineTemplate; context: { $implicit: block.children }" />
            }
            @if (tail) {
                <span [class]="md.cx('caret')" aria-hidden="true" [pBind]="md.ptm('caret')"></span>
            }
        </ng-template>

        <ng-template #itemsTemplate let-block let-tail="tail">
            @for (item of block.items; track $index; let last = $last) {
                <li [class]="md.cx('listItem', { item })" [pBind]="md.ptm('listItem')">
                    @if (item.task) {
                        <input type="checkbox" [class]="md.cx('taskCheckbox')" disabled [checked]="item.checked" [attr.aria-labelledby]="item.id" [pBind]="md.ptm('taskCheckbox')" />
                        <div [class]="md.cx('taskContent')" [attr.id]="item.id">
                            <ng-container *ngTemplateOutlet="blocksTemplate; context: { $implicit: item.children, tail: tail && last, tight: !block.loose }" />
                        </div>
                    } @else {
                        <ng-container *ngTemplateOutlet="blocksTemplate; context: { $implicit: item.children, tail: tail && last, tight: !block.loose }" />
                    }
                    @if (tail && last && !item.children.length) {
                        <span [class]="md.cx('caret')" aria-hidden="true" [pBind]="md.ptm('caret')"></span>
                    }
                </li>
            }
        </ng-template>

        <!-- the text is bound without the whitespace around it, which would add spaces between inline nodes -->
        <ng-template #textTemplate let-text>{{ text }}</ng-template>

        <ng-template #inlineTemplate let-nodes>
            @for (node of nodes; track $index) {
                @switch (node.type) {
                    @case ('text') {
                        <ng-container *ngTemplateOutlet="textTemplate; context: { $implicit: node.text }" />
                    }
                    @case ('strong') {
                        <strong><ng-container *ngTemplateOutlet="inlineTemplate; context: { $implicit: node.children }" /></strong>
                    }
                    @case ('em') {
                        <em><ng-container *ngTemplateOutlet="inlineTemplate; context: { $implicit: node.children }" /></em>
                    }
                    @case ('del') {
                        <del><ng-container *ngTemplateOutlet="inlineTemplate; context: { $implicit: node.children }" /></del>
                    }
                    @case ('code') {
                        <code [class]="md.cx('inlineCode')" [pBind]="md.ptm('inlineCode')">{{ node.text }}</code>
                    }
                    @case ('br') {
                        <br />
                    }
                    @case ('html') {
                        <span [innerHTML]="node.html"></span>
                    }
                    @case ('link') {
                        @if (md.linkTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template; context: md.linkContext(node)" />
                        } @else if (node.href) {
                            <a
                                [class]="md.cx('link')"
                                [attr.href]="node.href"
                                [attr.title]="node.title"
                                [attr.target]="node.external ? md.linkTarget() || null : null"
                                [attr.rel]="node.external ? md.linkRel() || null : null"
                                (click)="md.onLinkClick($event, node.href)"
                                [pBind]="md.ptm('link')"
                                ><ng-container *ngTemplateOutlet="inlineTemplate; context: { $implicit: node.children }"
                            /></a>
                        } @else {
                            <ng-container *ngTemplateOutlet="inlineTemplate; context: { $implicit: node.children }" />
                        }
                    }
                    @case ('image') {
                        @if (md.imageTemplate(); as template) {
                            <ng-container *ngTemplateOutlet="template; context: md.imageContext(node)" />
                        } @else if (node.src) {
                            <img [class]="md.cx('image')" [attr.src]="node.src" [attr.alt]="node.alt" [attr.title]="node.title" loading="lazy" [pBind]="md.ptm('image')" />
                        } @else {
                            <ng-container *ngTemplateOutlet="textTemplate; context: { $implicit: node.alt }" />
                        }
                    }
                }
            }
        </ng-template>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        class: 'p-markdown-block',
        style: 'display: contents'
    }
})
export class MarkdownBlockView {
    readonly block = input.required<MarkdownBlock>();

    /**
     * Whether the block is the last one of a text being written, which shows the caret.
     */
    readonly tail = input<boolean>(false);

    readonly md = inject(Markdown);

    readonly copyIcon = COPY_ICON;

    readonly checkIcon = CHECK_ICON;
}

/**
 * Markdown renders GitHub flavoured Markdown, from a static text or an AI answer streamed token by token: tables, task lists, code blocks with highlighting, line numbers and a copy button, heading anchors and a table of contents. The output is rendered with Angular templates and sanitized.
 * @group Components
 */
@Component({
    selector: 'p-markdown',
    standalone: true,
    imports: [MarkdownBlockView, SharedModule, BindModule],
    template: `
        @for (block of blocks(); track $index; let last = $last) {
            <p-markdown-block-view [block]="block" [tail]="streaming() && last" />
        } @empty {
            @if (streaming()) {
                <span [class]="cx('caret')" aria-hidden="true" [pBind]="ptm('caret')"></span>
            }
        }
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
    `,
    providers: [MarkdownStyle, { provide: PARENT_INSTANCE, useExisting: Markdown }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.aria-busy]': 'streaming() || null',
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class Markdown extends BaseComponent<MarkdownPassThrough> {
    componentName = 'Markdown';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(MarkdownStyle);

    private clipboard = inject(Clipboard);

    private providedHighlighter = inject(MARKDOWN_HIGHLIGHTER, { optional: true });

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
        effect(() => {
            const headings = this.headings();
            untracked(() => this.onHeadingsChange.emit(headings));
        });
    }

    onDestroy() {
        clearTimeout(this.copiedTimer);
    }

    /******************** Inputs ********************/

    /**
     * The Markdown text.
     * @group Props
     */
    readonly value = input<string | null | undefined>('');
    /**
     * Whether the text is still being written, such as an AI answer arriving token by token. Unclosed emphasis, code spans, links and tables at the end are closed provisionally, a caret follows the last character and the root is aria-busy.
     * @defaultValue false
     * @group Props
     */
    readonly streaming = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether raw HTML in the Markdown is rendered. It is sanitized by Angular: scripts, event handlers and javascript URLs are removed. When false, raw HTML is shown as text.
     * @defaultValue false
     * @group Props
     */
    readonly allowHtml = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether a single line break in a paragraph is rendered as a line break, as in GitHub comments and chat messages.
     * @defaultValue false
     * @group Props
     */
    readonly breaks = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Target of the links to other sites, such as `_blank`. Relative links and anchors are not affected.
     * @group Props
     */
    readonly linkTarget = input<string | null | undefined>();
    /**
     * Rel attribute of the links to other sites.
     * @defaultValue 'noopener noreferrer'
     * @group Props
     */
    readonly linkRel = input<string | null | undefined>('noopener noreferrer');
    /**
     * Rewrites or removes the URLs of the links and images, after the built-in check that only keeps http, https, mailto, tel and relative URLs.
     * @group Props
     */
    readonly urlTransform = input<MarkdownUrlTransform | null | undefined>();
    /**
     * Whether the top level headings have an id, built from their text.
     * @defaultValue false
     * @group Props
     */
    readonly headingIds = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the top level headings have an id and a link to themselves, shown on hover and focus.
     * @defaultValue false
     * @group Props
     */
    readonly headingAnchors = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Prefix of the heading ids, to keep them unique when a page shows several documents.
     * @defaultValue ''
     * @group Props
     */
    readonly headingIdPrefix = input<string | null | undefined>('');
    /**
     * Whether code blocks have a copy button.
     * @defaultValue true
     * @group Props
     */
    readonly copyButton = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether code blocks show line numbers.
     * @defaultValue false
     * @group Props
     */
    readonly lineNumbers = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether code blocks are highlighted, with the highlighter input or the one given with provideMarkdownHighlighter.
     * @defaultValue true
     * @group Props
     */
    readonly highlight = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Highlights the code blocks, called in the browser only. Use `highlightJs(() => import('highlight.js/lib/common'))` to load highlight.js on the first code block.
     * @group Props
     */
    readonly highlighter = input<MarkdownHighlighter | null | undefined>();
    /**
     * Languages of the code blocks rendered with the code template, such as `['mermaid']`. When not set, the code template renders every code block.
     * @group Props
     */
    readonly codeTemplateLanguages = input<string[] | null | undefined>();
    /**
     * Texts of the component, merged with the `markdown` section of the translation and the default ones.
     * @group Props
     */
    readonly labels = input<Partial<MarkdownLabels> | null | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the top level headings change, with their ids, texts and levels, to build a table of contents.
     * @param {MarkdownHeading[]} value - Headings.
     * @group Emits
     */
    onHeadingsChange = output<MarkdownHeading[]>();
    /**
     * Callback to invoke when the code of a code block is copied.
     * @param {MarkdownCopyEvent} event - Copy event.
     * @group Emits
     */
    onCopy = output<MarkdownCopyEvent>();

    /******************** Templates ********************/

    /**
     * Custom code block template.
     * @param {MarkdownCodeTemplateContext} context - code block context.
     * @see {@link MarkdownCodeTemplateContext}
     * @group Templates
     */
    readonly codeTemplate = contentChild<TemplateRef<MarkdownCodeTemplateContext>>('code', { descendants: false });
    /**
     * Custom link template.
     * @param {MarkdownLinkTemplateContext} context - link context.
     * @see {@link MarkdownLinkTemplateContext}
     * @group Templates
     */
    readonly linkTemplate = contentChild<TemplateRef<MarkdownLinkTemplateContext>>('link', { descendants: false });
    /**
     * Custom image template.
     * @param {MarkdownImageTemplateContext} context - image context.
     * @see {@link MarkdownImageTemplateContext}
     * @group Templates
     */
    readonly imageTemplate = contentChild<TemplateRef<MarkdownImageTemplateContext>>('image', { descendants: false });

    /******************** State ********************/

    private parseCache = createMarkdownParseCache();

    /**
     * The parsed document. The top level blocks whose source did not change keep the same object.
     */
    readonly parsed = computed(() =>
        parseMarkdown(
            this.value(),
            {
                allowHtml: this.allowHtml(),
                breaks: this.breaks(),
                streaming: this.streaming(),
                headingIdPrefix: this.headingIdPrefix() ?? '',
                urlTransform: this.urlTransform() ?? null
            },
            this.parseCache
        )
    );

    /**
     * Top level blocks of the document.
     */
    readonly blocks = computed(() => this.parsed().blocks);

    /**
     * Top level headings of the document, with the id of their element.
     */
    readonly headings = computed<MarkdownHeading[]>(() => this.parsed().headings, {
        equal: (a, b) => a.length === b.length && a.every((heading, index) => heading.id === b[index].id && heading.text === b[index].text && heading.level === b[index].level)
    });

    /**
     * Texts of the component: the labels input, then the `markdown` section of the translation, then English.
     */
    readonly mergedLabels = injectLabels<MarkdownLabels>('markdown', MARKDOWN_DEFAULT_LABELS, this.labels);

    readonly announcement = signal('');

    readonly copiedBlock = signal<MarkdownCodeBlock | null>(null);

    readonly dataP = computed(() => this.cn({ streaming: this.streaming() }));

    private readonly highlightVersion = signal(0);

    private highlightCache = new Map<string, string | null>();

    private lineNumbersCache = new WeakMap<MarkdownCodeBlock, string>();

    private copiedTimer?: ReturnType<typeof setTimeout>;

    private announceToggle = false;

    /******************** Template helpers ********************/

    labelOf(key: keyof MarkdownLabels): string {
        return this.mergedLabels()[key];
    }

    headingId(block: { id: string | null }): string | null {
        return this.headingIds() || this.headingAnchors() ? block.id : null;
    }

    anchorLabel(block: { text: string }): string {
        return format(this.labelOf('anchor'), block.text);
    }

    copyLabel(block: MarkdownCodeBlock): string {
        if (this.copiedBlock() === block) {
            return this.labelOf('copied');
        }
        return block.language ? format(this.labelOf('copyLanguage'), block.language) : this.labelOf('copyCode');
    }

    lineNumbersOf(block: MarkdownCodeBlock): string {
        let numbers = this.lineNumbersCache.get(block);
        if (numbers === undefined) {
            const count = block.code.split('\n').length;
            numbers = Array.from({ length: count }, (_, index) => index + 1).join('\n');
            this.lineNumbersCache.set(block, numbers);
        }
        return numbers;
    }

    codeTemplateFor(block: MarkdownCodeBlock): TemplateRef<MarkdownCodeTemplateContext> | null {
        const template = this.codeTemplate();
        if (!template) {
            return null;
        }
        const languages = this.codeTemplateLanguages();
        return !languages || languages.includes(block.language) ? template : null;
    }

    codeContext(block: MarkdownCodeBlock): MarkdownCodeTemplateContext {
        return { $implicit: block.code, code: block.code, language: block.language, closed: block.closed, highlighted: this.highlighted(block), copy: () => this.copy(block) };
    }

    linkContext(node: Extract<MarkdownInline, { type: 'link' }>): MarkdownLinkTemplateContext {
        return { $implicit: node.href, href: node.href, title: node.title, text: markdownPlainText(node.children), external: node.external };
    }

    imageContext(node: Extract<MarkdownInline, { type: 'image' }>): MarkdownImageTemplateContext {
        return { $implicit: node.src, src: node.src, alt: node.alt, title: node.title };
    }

    /**
     * Highlighted HTML of a code block, or null while it loads, without highlighter, and on the server.
     */
    highlighted(block: MarkdownCodeBlock): string | null {
        this.highlightVersion();
        const highlighter = this.highlighter() ?? this.providedHighlighter;
        if (!this.highlight() || !highlighter || !block.code || !isPlatformBrowser(this.platformId)) {
            return null;
        }
        const key = block.language + '\u0000' + block.code;
        if (this.highlightCache.has(key)) {
            return this.highlightCache.get(key) ?? null;
        }
        if (this.highlightCache.size >= HIGHLIGHT_CACHE_SIZE) {
            this.highlightCache.delete(this.highlightCache.keys().next().value!);
        }
        let result: ReturnType<MarkdownHighlighter>;
        try {
            result = highlighter(block.code, block.language);
        } catch {
            result = null;
        }
        if (result && typeof (result as Promise<unknown>).then === 'function') {
            this.highlightCache.set(key, null);
            (result as Promise<string | null | undefined>).then(
                (html) => {
                    if (html && this.highlightCache.has(key)) {
                        this.highlightCache.set(key, html);
                        this.highlightVersion.update((version) => version + 1);
                    }
                },
                () => {}
            );
            return null;
        }
        const html = (result as string | null | undefined) || null;
        this.highlightCache.set(key, html);
        return html;
    }

    /******************** Actions ********************/

    /**
     * Copies the code of a code block to the clipboard and announces it.
     */
    copy(block: MarkdownCodeBlock) {
        const success = this.clipboard.copy(block.code);
        this.announce(this.labelOf(success ? 'copiedAnnouncement' : 'copyFailed'));
        this.copiedBlock.set(success ? block : null);
        clearTimeout(this.copiedTimer);
        if (success) {
            this.copiedTimer = setTimeout(() => this.copiedBlock.set(null), 2000);
        }
        this.onCopy.emit({ code: block.code, language: block.language, success });
    }

    /**
     * Scrolls to the target of a link to an anchor of the page, without leaving the page when the document has a base URL.
     */
    onLinkClick(event: MouseEvent, href: string | null) {
        if (!href?.startsWith('#') || href.length < 2 || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }
        let id = href.slice(1);
        try {
            id = decodeURIComponent(id);
        } catch {
            // keep the raw id
        }
        if (this.scrollTo(id)) {
            event.preventDefault();
        }
    }

    /**
     * Scrolls to the element with the given id, such as a heading, moves the focus to it and updates the hash of the URL.
     * @param {string} id - Identifier of the element.
     * @returns Whether the element was found.
     * @group Method
     */
    scrollTo(id: string): boolean {
        const target = isPlatformBrowser(this.platformId) ? this.document.getElementById(id) : null;
        if (!target) {
            return false;
        }
        const view = this.document.defaultView;
        view?.history?.replaceState(view.history.state, '', `${view.location.pathname}${view.location.search}#${encodeURIComponent(id)}`);
        if (!target.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) {
            target.setAttribute('tabindex', '-1');
        }
        target.scrollIntoView?.({ block: 'start' });
        target.focus({ preventScroll: true });
        return true;
    }

    private announce(message: string) {
        this.announceToggle = !this.announceToggle;
        this.announcement.set(message + (this.announceToggle ? '' : ' '));
    }
}

@NgModule({
    imports: [Markdown, SharedModule],
    exports: [Markdown, SharedModule]
})
export class MarkdownModule {}
