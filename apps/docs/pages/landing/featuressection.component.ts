import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { arrowRightArrowLeft, bolt, checkCircle, palette, shield, sync, verified, wavePulse } from '@exhaustive-ui/icons/round';

interface Feature {
    icon: typeof bolt;
    lead: string;
    text: string;
    route: string;
}

@Component({
    selector: 'features-section',
    standalone: true,
    imports: [RouterModule, SvgIcon],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <section class="home-section" aria-labelledby="features-title">
            <div class="home-container">
                <h2 id="features-title" class="home-h2 home-center home-features-title">Written for the Angular of today</h2>
                <ul class="home-features">
                    @for (feature of features; track feature.lead) {
                        <li>
                            <a [routerLink]="feature.route" class="home-card home-feature">
                                <span class="home-feature-icon"><svg pIcon [icon]="feature.icon" aria-hidden="true"></svg></span>
                                <p>
                                    <strong>{{ feature.lead }}</strong> {{ feature.text }}
                                </p>
                            </a>
                        </li>
                    }
                </ul>
            </div>
        </section>
    `
})
export class FeaturesSectionComponent {
    readonly features: Feature[] = [
        { icon: sync, lead: 'Angular 22', text: 'today, and each major follows Angular’s own, so updates stay one command.', route: '/migration/update' },
        { icon: wavePulse, lead: 'Signals everywhere:', text: 'inputs, models and outputs are signals, so OnPush and computed state just work.', route: '/philosophy' },
        { icon: bolt, lead: 'Zoneless and standalone,', text: 'with server rendering and hydration. No NgModule, no zone.js.', route: '/installation' },
        { icon: palette, lead: 'Styled or unstyled:', text: 'presets built on design tokens, or your own CSS through pass-through.', route: '/theming/styled' },
        { icon: checkCircle, lead: 'Tailwind CSS v4', text: 'plugin that maps the design tokens to utilities, in styled and unstyled mode.', route: '/tailwind' },
        { icon: shield, lead: 'Accessible', text: 'by default: WAI-ARIA patterns, full keyboard support, and an axe audit on every demo.', route: '/guides/accessibility' },
        { icon: verified, lead: 'MIT, for good:', text: 'every package is MIT licensed, with no paid tier and none planned.', route: '/philosophy' },
        { icon: arrowRightArrowLeft, lead: 'One command to switch', text: 'from PrimeNG or Optimus UI: a schematic rewrites the imports for you.', route: '/migration/primeng' }
    ];
}
