import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'migrate-section',
    standalone: true,
    imports: [RouterModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <section class="home-section home-migrate" aria-labelledby="migrate-title">
            <div class="home-field" aria-hidden="true"></div>
            <div class="home-migrate-content">
                <h2 id="migrate-title" class="home-h2">Already on PrimeNG?</h2>
                <p class="home-lead">The API is the one you know. A schematic swaps the packages and rewrites the imports; the guide covers the rest.</p>
                <div class="home-code home-migrate-command">
                    <pre tabindex="0" aria-label="Migration command"><code><span class="home-prompt" aria-hidden="true">$</span> ng generate &#64;exhaustive-ui/core:migrate-from-primeng</code></pre>
                </div>
                <div class="home-actions">
                    <a routerLink="/migration/primeng" class="home-btn home-btn-grad">Read the migration guide</a>
                    <a routerLink="/migration/optimus" class="home-btn">Coming from Optimus UI</a>
                </div>
            </div>
        </section>
    `
})
export class MigrateSectionComponent {}
