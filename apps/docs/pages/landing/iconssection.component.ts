import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import * as R from '@exhaustive-ui/icons/round';
import * as S from '@exhaustive-ui/icons/sharp';

type Weight = 'light' | 'regular' | 'bold' | null;

/** A sample of Exhaustive Icons, in both styles and several weights. */
const SAMPLE: { icon: typeof R.search; weight: Weight }[] = [
    { icon: R.search, weight: 'regular' },
    { icon: R.check, weight: 'regular' },
    { icon: R.home, weight: 'regular' },
    { icon: R.user, weight: 'regular' },
    { icon: S.bell, weight: 'regular' },
    { icon: S.calendar, weight: 'regular' },
    { icon: R.heart, weight: 'regular' },
    { icon: R.star, weight: 'regular' },
    { icon: R.walletSolid, weight: null },
    { icon: R.plus, weight: 'bold' },
    { icon: R.trash, weight: 'light' },
    { icon: S.envelope, weight: 'regular' },
    { icon: R.lock, weight: 'regular' },
    { icon: S.chartBar, weight: 'regular' },
    { icon: R.arrowRight, weight: 'regular' },
    { icon: R.sparklesSolid, weight: null }
];

@Component({
    selector: 'icons-section',
    standalone: true,
    imports: [RouterModule, SvgIcon],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <section class="home-section home-icons-section" aria-labelledby="icons-title">
            <div class="home-card home-split home-icons">
                <div class="home-icons-text">
                    <span class="site-badge-new">New in 22.12</span>
                    <h2 id="icons-title">Exhaustive Icons, drawn for this library</h2>
                    <p>Round and Sharp styles in four weights, as tree-shakable SVG data: no icon font to download. They follow your Tailwind text size, color and weight.</p>
                    <a routerLink="/exhaustive-icons" class="home-btn">Browse the icons</a>
                </div>
                <div class="home-icons-grid" aria-hidden="true">
                    @for (item of sample; track $index) {
                        <span><svg pIcon [icon]="item.icon" [weight]="item.weight"></svg></span>
                    }
                </div>
            </div>
        </section>
    `
})
export class IconsSectionComponent {
    readonly sample = SAMPLE;
}
