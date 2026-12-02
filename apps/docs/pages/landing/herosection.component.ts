import Menu from '@/assets/data/menu.json';
import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, PLATFORM_ID, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { Button } from '@exhaustive-ui/core/button';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { IconField } from '@exhaustive-ui/core/iconfield';
import { InputIcon } from '@exhaustive-ui/core/inputicon';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { Tooltip } from '@exhaustive-ui/core/tooltip';
import { check, copy, search } from '@exhaustive-ui/icons/round';
import { NEW_COMPONENT_NAMES } from './newcomponentssection.component';

interface IndexEntry {
    name: string;
    route: string;
    isNew: boolean;
}

interface IndexGroup {
    name: string;
    entries: IndexEntry[];
}

interface MenuNode {
    name: string;
    routerLink?: string;
    children?: MenuNode[];
}

/** Groups of the Components menu that are services rather than components. */
const EXCLUDED_GROUPS = new Set(['Utilities']);

/** The Components section of the docs menu, the single source of the index. */
function buildIndex(): IndexGroup[] {
    const components = (Menu.data as MenuNode[]).find((node) => node.name === 'Components');
    const isNew = new Set(NEW_COMPONENT_NAMES);

    return (components?.children ?? [])
        .filter((group) => !EXCLUDED_GROUPS.has(group.name) && group.children?.length)
        .map((group) => ({
            name: group.name,
            entries: group.children!.filter((item) => item.routerLink).map((item) => ({ name: item.name, route: item.routerLink!, isNew: isNew.has(item.name) }))
        }));
}

@Component({
    selector: 'hero-section',
    standalone: true,
    imports: [RouterModule, Button, SvgIcon, IconField, InputIcon, InputText, Tooltip],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <section class="catalogue-hero" aria-labelledby="hero-title">
            <div class="catalogue-hero-intro">
                <h1 id="hero-title" class="catalogue-hero-title">Every component an Angular app needs.</h1>
                <div class="catalogue-hero-aside">
                    <p class="catalogue-hero-lead">{{ count }} accessible components and directives, MIT licensed for good. A community continuation of PrimeNG v21, rebuilt on Signals and maintained in the open.</p>
                    <div class="catalogue-hero-actions">
                        <a [routerLink]="'/installation'" class="catalogue-button catalogue-button-primary">Get started</a>
                        <a [routerLink]="'/migration/primeng'" class="catalogue-button">Migrate from PrimeNG</a>
                    </div>
                    <div class="catalogue-install">
                        <code>{{ installCommand }}</code>
                        <p-button
                            [icon]="commandCopied() ? check : copy"
                            (onClick)="copyInstallCommand()"
                            [pTooltip]="commandCopied() ? 'Copied' : 'Copy command'"
                            tooltipPosition="bottom"
                            ariaLabel="Copy install command"
                            text
                            severity="secondary"
                            size="small"
                        />
                    </div>
                    <p class="catalogue-hero-note">Coming from Optimus UI? <a [routerLink]="'/migration/optimus'">Switch in one command</a>.</p>
                </div>
            </div>

            <div id="components" class="catalogue-index">
                <div class="catalogue-index-bar">
                    <h2 class="catalogue-index-title">Index</h2>
                    <p-icon-field class="catalogue-index-search">
                        <p-input-icon><svg pIcon [icon]="search"></svg></p-input-icon>
                        <input
                            pInputText
                            type="search"
                            [value]="query()"
                            (input)="query.set($any($event.target).value)"
                            (keydown.enter)="openFirstMatch()"
                            placeholder="Find a component"
                            aria-label="Find a component"
                            aria-controls="catalogue-index-list"
                            autocomplete="off"
                        />
                    </p-icon-field>
                    <p class="catalogue-index-legend" aria-live="polite">
                        @if (query()) {
                            {{ matchCount() }} of {{ count }} components
                        } @else {
                            <span class="catalogue-new-mark" aria-hidden="true"></span>
                            {{ newCount }} added since the fork
                        }
                    </p>
                </div>

                <div id="catalogue-index-list" class="catalogue-index-list">
                    @for (group of filteredGroups(); track group.name) {
                        <div class="catalogue-index-group">
                            <h3>
                                {{ group.name }} <span>{{ group.entries.length }}</span>
                            </h3>
                            <ul>
                                @for (entry of group.entries; track entry.route) {
                                    <li>
                                        <a [routerLink]="entry.route"
                                            >{{ entry.name }}
                                            @if (entry.isNew) {
                                                <span class="catalogue-new-mark" aria-hidden="true"></span><span class="sr-only">, added since the fork</span>
                                            }
                                        </a>
                                    </li>
                                }
                            </ul>
                        </div>
                    } @empty {
                        <p class="catalogue-index-empty">No component is called “{{ query() }}”. Try a shorter name, or browse the menu of the docs.</p>
                    }
                </div>
            </div>
        </section>
    `
})
export class HeroSectionComponent {
    private router = inject(Router);
    private platformId = inject(PLATFORM_ID);

    readonly check = check;
    readonly copy = copy;
    readonly search = search;

    readonly installCommand = 'ng add @exhaustive-ui/core';

    readonly groups = buildIndex();
    readonly count = this.groups.reduce((total, group) => total + group.entries.length, 0);
    readonly newCount = this.groups.reduce((total, group) => total + group.entries.filter((entry) => entry.isNew).length, 0);

    readonly query = signal('');
    readonly commandCopied = signal(false);

    readonly filteredGroups = computed(() => {
        const query = this.query().trim().toLowerCase();

        if (!query) return this.groups;

        return this.groups.map((group) => ({ ...group, entries: group.entries.filter((entry) => entry.name.toLowerCase().includes(query)) })).filter((group) => group.entries.length);
    });

    readonly matchCount = computed(() => this.filteredGroups().reduce((total, group) => total + group.entries.length, 0));

    openFirstMatch() {
        const first = this.filteredGroups()[0]?.entries[0];

        if (first && this.query().trim()) {
            this.router.navigateByUrl(first.route);
        }
    }

    copyInstallCommand() {
        if (!isPlatformBrowser(this.platformId)) return;

        navigator.clipboard?.writeText(this.installCommand).then(() => {
            this.commandCopied.set(true);
            setTimeout(() => this.commandCopied.set(false), 2000);
        });
    }
}
