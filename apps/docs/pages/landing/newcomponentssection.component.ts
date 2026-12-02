import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NEW_COMPONENTS } from './newcomponents.data';

/** Names of the components added since the fork, used by the landing index to mark them. */
export const NEW_COMPONENT_NAMES: readonly string[] = NEW_COMPONENTS.map((component) => component.name);

@Component({
    selector: 'new-components-section',
    standalone: true,
    imports: [RouterModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <section class="catalogue-section" aria-labelledby="additions-title">
            <header class="catalogue-section-header">
                <h2 id="additions-title">Added since the fork</h2>
                <p>{{ components.length }} components PrimeNG v21 never had, built here with the same theming, accessibility and Signals API. Free and MIT, like the rest.</p>
            </header>
            <table class="catalogue-additions">
                <caption class="sr-only">
                    Components added since the fork, newest first
                </caption>
                <thead>
                    <tr>
                        <th scope="col">Component</th>
                        <th scope="col">What it does</th>
                        <th scope="col">Added in</th>
                    </tr>
                </thead>
                <tbody>
                    @for (component of components; track component.id) {
                        <tr>
                            <th scope="row">
                                <a [routerLink]="component.route">{{ component.name }}</a>
                            </th>
                            <td>{{ component.summary }}</td>
                            <td>{{ component.since }}</td>
                        </tr>
                    }
                </tbody>
            </table>
        </section>
    `
})
export class NewComponentsSectionComponent {
    readonly components = NEW_COMPONENTS;
}
