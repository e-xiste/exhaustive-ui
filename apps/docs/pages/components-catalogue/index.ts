import { SeoService } from '@/service/seoservice';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { search } from '@exhaustive-ui/icons/round';
import { CATALOGUE_COUNT, CATALOGUE_GROUPS, CATALOGUE_NEW_COUNT } from './catalogue.data';

/** The /components page: every component and directive of the docs, grouped like the menu, with a filter. */
import { AppStabilityBadge } from '@/components/doc/app.stabilitybadge';
@Component({
    selector: 'components-catalogue',
    standalone: true,
    imports: [RouterModule, SvgIcon, AppStabilityBadge],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <div class="catalogue-page">
            <div class="catalogue-page-head">
                <div class="catalogue-page-intro">
                    <h1>Components</h1>
                    <p>All {{ count }} components and directives, grouped like the docs. <span class="site-badge-new">New</span> marks the {{ newCount }} added since the fork.</p>
                </div>
                <label class="catalogue-page-search">
                    <svg pIcon [icon]="search" aria-hidden="true"></svg>
                    <span class="sr-only">Find a component</span>
                    <input type="search" placeholder="Find a component" autocomplete="off" [value]="query()" (input)="query.set($any($event.target).value)" />
                </label>
            </div>
            <p class="sr-only" aria-live="polite">{{ query().trim() ? matchCount() + ' of ' + count + ' components' : '' }}</p>

            <div class="catalogue-page-groups">
                @for (group of groups(); track group.name) {
                    <section class="catalogue-page-group" [attr.aria-labelledby]="'catalogue-' + group.name">
                        <h2 [id]="'catalogue-' + group.name">
                            {{ group.name }} <span>{{ group.entries.length }}</span>
                        </h2>
                        <ul>
                            @for (entry of group.entries; track entry.route) {
                                <li>
                                    <a [routerLink]="entry.route"
                                        >{{ entry.name }}
                                        @if (entry.isNew) {
                                            <span class="site-badge-new">New</span>
                                        }
                                        @if (entry.stability) {
                                            <app-stability-badge [level]="entry.stability" [link]="false" [compact]="true" />
                                        }
                                    </a>
                                </li>
                            }
                        </ul>
                    </section>
                } @empty {
                    <p class="catalogue-page-empty">No component is called “{{ query() }}”. Try a shorter name.</p>
                }
            </div>
        </div>
    `,
    styles: `
        :host {
            display: block;
        }

        .catalogue-page {
            max-width: 1180px;
            margin: 0 auto;
            padding: 56px 0 96px;
            display: flex;
            flex-direction: column;
            gap: 32px;
            color: var(--site-text);
        }

        .catalogue-page-head {
            display: flex;
            flex-wrap: wrap;
            align-items: flex-end;
            justify-content: space-between;
            gap: 24px;
        }

        .catalogue-page-intro {
            display: flex;
            flex-direction: column;
            gap: 12px;
            max-width: 640px;

            h1 {
                margin: 0;
                font-family: var(--font-display);
                font-weight: 500;
                font-size: clamp(36px, 6vw, 52px);
                line-height: 1.08;
                letter-spacing: -0.025em;
                color: var(--site-text);
            }

            p {
                margin: 0;
                font-size: 17px;
                line-height: 1.6;
                color: var(--site-muted);
            }
        }

        .catalogue-page-search {
            display: flex;
            align-items: center;
            gap: 10px;
            height: 44px;
            padding: 0 14px;
            border: 1px solid var(--site-line-strong);
            border-radius: 10px;
            background: var(--site-card);
            width: 100%;
            max-width: 420px;
            box-sizing: border-box;
            color: var(--site-faint);
            font-size: 16px;

            &:focus-within {
                border-color: var(--site-ink);
                outline: 2px solid var(--site-accent);
                outline-offset: 2px;
            }

            input {
                flex: 1;
                min-width: 0;
                border: 0;
                outline: 0;
                background: none;
                color: var(--site-text);
                font: inherit;
                font-size: 15px;

                &::placeholder {
                    color: var(--site-faint);
                }
            }
        }

        .catalogue-page-groups {
            columns: 4 240px;
            column-gap: 16px;
        }

        .catalogue-page-group {
            break-inside: avoid;
            margin: 0 0 16px;
            padding: 20px 20px 14px;
            background: var(--site-card);
            border: 1px solid var(--site-line);
            border-radius: 16px;

            h2 {
                display: flex;
                justify-content: space-between;
                margin: 0 0 8px;
                font-family: var(--font-text);
                font-size: 14px;
                font-weight: 600;
                letter-spacing: 0;
                color: var(--site-text);

                span {
                    color: var(--site-faint);
                    font-weight: 500;
                }
            }

            ul {
                list-style: none;
                margin: 0;
                padding: 0;
            }

            a {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 5px 8px;
                margin: 0 -8px;
                border-radius: 8px;
                font-size: 14px;
                color: var(--site-muted);
                text-decoration: none;

                &:hover {
                    background: var(--site-soft);
                    color: var(--site-text);
                }

                &:focus-visible {
                    outline: 2px solid var(--site-accent);
                    outline-offset: -2px;
                }
            }
        }

        .catalogue-page-empty {
            margin: 0;
            color: var(--site-muted);
        }
    `
})
export class ComponentsCatalogueDemo implements OnInit {
    private titleService = inject(Title);
    private metaService = inject(Meta);
    private seoService = inject(SeoService);

    readonly search = search;
    readonly count = CATALOGUE_COUNT;
    readonly newCount = CATALOGUE_NEW_COUNT;

    readonly query = signal('');

    readonly groups = computed(() => {
        const query = this.query().trim().toLowerCase();

        if (!query) return CATALOGUE_GROUPS;

        return CATALOGUE_GROUPS.map((group) => ({ ...group, entries: group.entries.filter((entry) => entry.name.toLowerCase().includes(query)) })).filter((group) => group.entries.length);
    });

    readonly matchCount = computed(() => this.groups().reduce((total, group) => total + group.entries.length, 0));

    ngOnInit() {
        this.titleService.setTitle('Angular Components - ExhaustiveUI');
        this.metaService.updateTag({ name: 'description', content: `All ${this.count} ExhaustiveUI components and directives for Angular, grouped by category.` });
        this.seoService.refresh();
    }
}
