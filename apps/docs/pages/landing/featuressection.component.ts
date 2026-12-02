import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';

interface Feature {
    title: string;
    text: string;
    link?: { label: string; route: string };
}

@Component({
    selector: 'features-section',
    standalone: true,
    imports: [RouterModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <section class="catalogue-section" aria-labelledby="features-title">
            <header class="catalogue-section-header">
                <h2 id="features-title">Written for the Angular of today</h2>
                <p>Everything the PrimeNG v21 codebase offered, moved to the APIs Angular recommends now, and kept there with each Angular major.</p>
            </header>
            <dl class="catalogue-features">
                @for (feature of features; track feature.title) {
                    <div>
                        <dt>{{ feature.title }}</dt>
                        <dd>
                            {{ feature.text }}
                            @if (feature.link) {
                                <a [routerLink]="feature.link.route">{{ feature.link.label }}</a>
                            }
                        </dd>
                    </div>
                }
            </dl>
        </section>
    `
})
export class FeaturesSectionComponent {
    readonly features: Feature[] = [
        {
            title: 'Angular 22',
            text: 'ExhaustiveUI majors follow Angular’s, and ng update moves your code from one to the next.',
            link: { label: 'Update guide', route: '/migration/update' }
        },
        {
            title: 'Signals everywhere',
            text: 'Every input, two-way property, output and query is a signal, ready for Signal Forms.'
        },
        {
            title: 'Zoneless and standalone',
            text: 'OnPush change detection and the built-in control flow, tested without zone.js.'
        },
        {
            title: 'Styled or unstyled',
            text: 'Start from the Aura, Material, Lara or Nora preset and change its design tokens, or drop the styles and bring your own.',
            link: { label: 'Theming', route: '/theming' }
        },
        {
            title: 'Tailwind CSS v4',
            text: 'Theme colors and animation utilities from a single @import, and a migration for PrimeFlex classes.',
            link: { label: 'Tailwind guide', route: '/tailwind' }
        },
        {
            title: 'Accessible',
            text: 'Keyboard support and ARIA on every component, aiming at WCAG 2.1 AA. Every demo of this site passes an automated axe audit.',
            link: { label: 'Accessibility guide', route: '/guides/accessibility' }
        },
        {
            title: 'Made for coding agents too',
            text: 'An llms.txt, a Markdown copy of each page and an MCP server give AI assistants the current API instead of a guess.',
            link: { label: 'AI tools', route: '/llms' }
        },
        {
            title: 'One command to switch',
            text: 'Schematics move a PrimeNG v21 or Optimus UI project across: imports, renamed APIs, icons and styles.',
            link: { label: 'Migration guide', route: '/migration/primeng' }
        }
    ];
}
