import { BrandMark } from '@/components/brand/brand-mark.component';
import { AnalyticsService } from '@/service/analyticsservice';
import { EXISTE_URL, GITHUB_DISCUSSIONS_URL, GITHUB_REPO_URL } from '@/utils/constants';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';

interface FooterLink {
    label: string;
    route?: string;
    href?: string;
}

@Component({
    selector: 'footer-section',
    standalone: true,
    imports: [RouterModule, BrandMark],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <footer class="catalogue-footer">
            <div class="catalogue-footer-brand">
                <app-brand-mark [size]="40" />
                <p>Angular components, MIT licensed for good.</p>
            </div>
            <nav class="catalogue-footer-columns" aria-label="Footer">
                @for (column of columns; track column.title) {
                    <div>
                        <h2>{{ column.title }}</h2>
                        <ul>
                            @for (link of column.links; track link.label) {
                                <li>
                                    @if (link.route) {
                                        <a [routerLink]="link.route">{{ link.label }}</a>
                                    } @else {
                                        <a [href]="link.href" target="_blank" rel="noopener noreferrer">{{ link.label }}</a>
                                    }
                                </li>
                            }
                            @if (column.title === 'Support') {
                                <li><button type="button" class="layout-consent-link" (click)="analytics.reset()">Cookie settings</button></li>
                            }
                        </ul>
                    </div>
                }
            </nav>
            <p class="catalogue-footer-note">
                A community fork of PrimeNG v21, the last version under the MIT license; PrimeTek now ships PrimeNG under a commercial license.
                <a href="https://primeui.dev/nextchapter" target="_blank" rel="noopener noreferrer">Read their announcement</a>. Not affiliated with PrimeTek. Maintained by <a [href]="existeUrl" target="_blank" rel="noopener noreferrer">e-xiste</a>.
            </p>
        </footer>
    `
})
export class FooterSectionComponent {
    readonly analytics = inject(AnalyticsService);

    readonly existeUrl = EXISTE_URL;

    readonly columns: { title: string; links: FooterLink[] }[] = [
        {
            title: 'Docs',
            links: [
                { label: 'Get started', route: '/installation' },
                { label: 'Configuration', route: '/configuration' },
                { label: 'Theming', route: '/theming' },
                { label: 'Tailwind CSS', route: '/tailwind' },
                { label: 'Icons', route: '/exhaustive-icons' }
            ]
        },
        {
            title: 'Migrate',
            links: [
                { label: 'From PrimeNG', route: '/migration/primeng' },
                { label: 'From Optimus UI', route: '/migration/optimus' },
                { label: 'Update ExhaustiveUI', route: '/migration/update' }
            ]
        },
        {
            title: 'Project',
            links: [
                { label: 'Philosophy', route: '/philosophy' },
                { label: 'Comparison', route: '/comparison' },
                { label: 'Roadmap', route: '/roadmap' },
                { label: 'Changelog', href: `${GITHUB_REPO_URL}/blob/main/CHANGELOG.md` },
                { label: 'Contribution', route: '/contribution' }
            ]
        },
        {
            title: 'Support',
            links: [
                { label: 'FAQ', route: '/faq' },
                { label: 'GitHub Discussions', href: GITHUB_DISCUSSIONS_URL },
                { label: 'Source code', href: GITHUB_REPO_URL }
            ]
        }
    ];
}
