import { Doc } from '@/domain/doc';
import { CommonModule, DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, OnChanges, OnInit, Renderer2, signal, SimpleChanges, ViewEncapsulation } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap, from, catchError, of, map } from 'rxjs';
import { Meta, Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { DocsNavigation } from '@/components/layout/docs-navigation';
import { AppDocCopyMarkdown } from './app.doccopymarkdown';
import { AppDocService } from './app.doc.service';
import { SeoService } from '@/service/seoservice';
import { AppDocApiSection } from './app.docapisection';
import { AppDocFeaturesSection } from './app.docfeaturessection';
import { AppDocPtSection } from './app.docptsection';
import { AppDocThemingSection } from './app.docthemingsection';
import { AppDocIssuesSection } from './app.docissuessection';

@Component({
    selector: 'app-doc',
    standalone: true,
    imports: [CommonModule, RouterLink, AppDocFeaturesSection, AppDocApiSection, AppDocThemingSection, AppDocPtSection, AppDocIssuesSection, AppDocCopyMarkdown],
    providers: [AppDocService],
    template: ` <div class="doc-component">
        <header class="doc-intro">
            <nav class="doc-intro-breadcrumb" aria-label="Docs location">
                <ol>
                    @if (isComponentDoc()) {
                        <li><a routerLink="/components">Components</a></li>
                    } @else {
                        <li>{{ navigation.link()?.section ?? 'Docs' }}</li>
                    }
                    <li aria-current="page">{{ pageName() }}</li>
                </ol>
            </nav>
            <h1>{{ pageName() }}</h1>
            @if (description()) {
                <p>{{ description() }}</p>
            }
            <app-doccopymarkdown [componentName]="isComponentDoc() ? _componentName() : ''" [docType]="docType()" />
        </header>
        @if (isComponentDoc()) {
            <aside class="doc-agent-banner" aria-label="For your agent">
                <strong>For your agent</strong>
                <span
                    >The MCP server returns this page with <code>get_component("{{ routeName() }}")</code> and checks templates with <code>validate_usage</code>.</span
                >
                <a routerLink="/mcp">Set it up</a>
            </aside>
        }
        <ul class="doc-tabmenu">
            @if (isComponentDoc()) {
                <li [ngClass]="{ 'doc-tabmenu-active': docService.activeTab() === 0 }">
                    <button type="button" (click)="activateTab(0)" [attr.aria-current]="docService.activeTab() === 0 ? 'true' : null">Features</button>
                </li>
            }
            @if (apiDocs()) {
                <li [ngClass]="{ 'doc-tabmenu-active': docService.activeTab() === 1 }">
                    <button type="button" (click)="activateTab(1)" [attr.aria-current]="docService.activeTab() === 1 ? 'true' : null">API</button>
                </li>
            }
            @if (themeDocs()) {
                <li [ngClass]="{ 'doc-tabmenu-active': docService.activeTab() === 2 }">
                    <button type="button" (click)="activateTab(2)" [attr.aria-current]="docService.activeTab() === 2 ? 'true' : null">Theming</button>
                </li>
            }
            @if (ptDocs()) {
                <li [ngClass]="{ 'doc-tabmenu-active': docService.activeTab() === 3 }">
                    <button type="button" (click)="activateTab(3)" [attr.aria-current]="docService.activeTab() === 3 ? 'true' : null">Pass-through</button>
                </li>
            }
            @if (isComponentDoc() && githubIssuesCount() > 0) {
                <li [ngClass]="{ 'doc-tabmenu-active': docService.activeTab() === 4 }">
                    <button type="button" (click)="activateTab(4)" [attr.aria-current]="docService.activeTab() === 4 ? 'true' : null">
                        Known issues <span class="doc-tabmenu-count">{{ githubIssuesCount() }}</span>
                    </button>
                </li>
            }
        </ul>
        <div class="doc-tabpanels">
            @if (docs()) {
                <app-docfeaturessection
                    [header]="header() ?? _componentName()"
                    [description]="description()"
                    [docs]="docs()"
                    [componentName]="isComponentDoc() ? _componentName() : ''"
                    [docType]="docType()"
                    [ngStyle]="{ display: docService.activeTab() === 0 ? 'flex' : 'none' }"
                />
            }
            @if (apiDocs()) {
                @defer (when docService.activeTab() === 1) {
                    <app-docapisection [docs]="apiDocs()" [header]="header() ?? _componentName()" class="doc-tabpanel" [ngStyle]="{ display: docService.activeTab() === 1 ? 'flex' : 'none' }" />
                }
            }

            @if (themeDocs()) {
                @defer (when docService.activeTab() === 2) {
                    <app-docthemingsection [header]="header()" [docs]="themeDocs()" [componentName]="_componentName()" class="doc-tabpanel" [ngStyle]="{ display: docService.activeTab() === 2 ? 'flex' : 'none' }" />
                }
            }
            @if (ptDocs()) {
                @defer (when docService.activeTab() === 3) {
                    <app-docptsection [ptComponent]="ptDocs()" [componentName]="_componentName()" class="doc-tabpanel" [ngStyle]="{ display: docService.activeTab() === 3 ? 'flex' : 'none' }" />
                }
            }
            @if (isComponentDoc() && githubIssuesCount() > 0) {
                @defer (when docService.activeTab() === 4) {
                    <app-docissuessection [count]="githubIssuesCount() ?? 0" [componentName]="_componentName()" [githubUrl]="githubIssuesUrl()" class="doc-tabpanel" [ngStyle]="{ display: docService.activeTab() === 4 ? 'flex' : 'none' }" />
                }
            }
        </div>
        @if (docType() === 'page' && navigation.pager(); as pager) {
            <nav class="doc-pager" aria-label="Previous and next pages">
                @if (pager.previous) {
                    <a [routerLink]="pager.previous.routerLink" rel="prev"><small>Previous</small>{{ pager.previous.name }}</a>
                }
                @if (pager.next) {
                    <a [routerLink]="pager.next.routerLink" rel="next" class="doc-pager-next"><small>Next</small>{{ pager.next.name }}</a>
                }
            </nav>
        }
    </div>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None
})
export class AppDoc implements OnInit, OnChanges {
    docTitle = input<string>('');

    docs = input<Doc[]>();

    description = input<string>('');

    apiDocs = input<string[]>();

    themeDocs = input<string>('');

    header = input<string>('');

    componentName = input<string>('');

    docType = input<'component' | 'page'>('component');

    _componentName = computed(() => {
        return this.componentName() || this.themeDocs() || this.header();
    });

    isComponentDoc = computed(() => !!(this.docs() && (this.apiDocs() || this.themeDocs() || this.ptDocs())));

    ptDocs = input<any>();

    docService = inject(AppDocService);

    navigation = inject(DocsNavigation);

    /** The title of the page. */
    pageName = computed(() => this.header() || this._componentName());

    /** The name the MCP server knows the component by: the route of its page. */
    routeName = computed(() => this.navigation.path().split('/').pop());

    activeTab = signal<number>(0);

    githubIssuesUrl = computed(() => {
        const name = this._componentName();
        return name ? `https://github.com/e-xiste/exhaustive-ui/issues?q=${encodeURIComponent(`is:issue state:open label:"Component: ${name}"`)}` : null;
    });

    githubIssuesCount = toSignal(
        toObservable(this._componentName).pipe(
            switchMap((name) => {
                if (!name) return of(0);
                const query = encodeURIComponent(`repo:e-xiste/exhaustive-ui is:issue state:open label:"Component: ${name}"`);
                return from(fetch(`https://api.github.com/search/issues?q=${query}&per_page=1`).then((res) => res.json())).pipe(
                    map((data: any) => data.total_count ?? 0),
                    catchError(() => of(0))
                );
            })
        ),
        { initialValue: 0 }
    );

    router = inject(Router);

    titleService = inject(Title);

    metaService = inject(Meta);

    seoService = inject(SeoService);

    scrollListener!: any;

    renderer = inject(Renderer2);

    public document: Document = inject(DOCUMENT);

    ngOnInit() {
        this.navigate();
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes.docTitle && changes.docTitle.currentValue) {
            this.titleService.setTitle(changes.docTitle.currentValue);
        }

        if (changes.description && changes.description.currentValue) {
            this.metaService.updateTag({ name: 'description', content: changes.description.currentValue });
        }

        this.seoService.refresh();
    }

    activateTab(index) {
        this.docService.activeTab.set(index);
    }

    navigate() {
        if (this.router.url.includes('#api')) {
            this.activateTab(1);
        }
        if (this.router.url.toLowerCase().includes('classes') || this.router.url.toLowerCase().includes('designtokens')) {
            this.activateTab(2);
        }
        if (this.router.url.includes('#pt')) {
            this.activateTab(3);
        }
    }

    ngOnDestroy() {
        this.activateTab(0);
    }
}
