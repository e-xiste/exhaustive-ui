import { CATALOGUE_COUNT, CATALOGUE_GROUPS } from '@/pages/components-catalogue/catalogue.data';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';

/** The components the home page starts with, and what they do. */
const FEATURED: { name: string; text: string }[] = [
    { name: 'Kanban', text: 'Drag cards between columns with mouse, touch or keyboard.' },
    { name: 'Scheduler', text: 'Month, week, day and agenda views with drag and drop.' },
    { name: 'Chat', text: 'AI conversations with streamed Markdown answers.' },
    { name: 'CommandPalette', text: 'A Ctrl K menu with fuzzy search and nested pages.' },
    { name: 'DashboardGrid', text: 'Resizable, keyboard-friendly dashboards.' },
    { name: 'Table', text: 'Sorting, filtering, selection, virtual scroll and export.' },
    { name: 'DatePicker', text: 'Dates, ranges and times, inline or in a popup.' },
    { name: 'Select', text: 'Single choice with filtering, groups and templates.' },
    { name: 'PhoneInput', text: 'International numbers, formatted as you type.' },
    { name: 'Dialog', text: 'Modal and non-modal dialogs, draggable and maximizable.' },
    { name: 'Tree', text: 'Hierarchies with lazy loading, checkboxes and drag and drop.' },
    { name: 'Toast', text: 'Notifications that screen readers announce.' }
];

interface FeaturedCard {
    name: string;
    text: string;
    route: string;
    category: string;
    isNew: boolean;
}

/** The featured components, with their route, group and New mark read from the docs menu. */
function featuredCards(): FeaturedCard[] {
    return FEATURED.flatMap(({ name, text }) => {
        const group = CATALOGUE_GROUPS.find((candidate) => candidate.entries.some((entry) => entry.name === name));
        const entry = group?.entries.find((candidate) => candidate.name === name);
        return group && entry ? [{ name, text, route: entry.route, category: group.name, isNew: entry.isNew }] : [];
    });
}

@Component({
    selector: 'featured-section',
    standalone: true,
    imports: [RouterModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <section class="home-section home-band" aria-labelledby="featured-title">
            <div class="home-container">
                <div class="home-featured-head">
                    <div class="home-section-header">
                        <h2 id="featured-title" class="home-h2">{{ count }} components, ready to use</h2>
                        <p>Forms, data, overlays, menus and media, each accessible and themeable. A few to start with:</p>
                    </div>
                    <a routerLink="/components" class="home-btn home-btn-grad">See all {{ count }} components</a>
                </div>
                <ul class="home-featured">
                    @for (card of cards; track card.name) {
                        <li>
                            <a [routerLink]="card.route" class="home-card home-featured-card">
                                <span class="home-featured-title">
                                    <strong>{{ card.name }}</strong>
                                    @if (card.isNew) {
                                        <span class="site-badge-new">New</span>
                                    } @else {
                                        <span class="home-featured-category">{{ card.category }}</span>
                                    }
                                </span>
                                <span class="home-featured-text">{{ card.text }}</span>
                            </a>
                        </li>
                    }
                </ul>
            </div>
        </section>
    `
})
export class FeaturedSectionComponent {
    readonly count = CATALOGUE_COUNT;

    readonly cards = featuredCards();
}
