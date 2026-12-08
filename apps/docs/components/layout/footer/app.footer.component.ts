import { GITHUB_DISCUSSIONS_URL, GITHUB_REPO_URL } from '@/utils/constants';
import { Component, inject } from '@angular/core';
import { AnalyticsService } from '@/service/analyticsservice';
import { RouterModule } from '@angular/router';

/** The one-line footer of every page but the landing page. */
@Component({
    selector: 'app-footer',
    standalone: true,
    imports: [RouterModule],
    template: `
        <footer class="layout-footer">
            <span>ExhaustiveUI, MIT licensed. Not affiliated with PrimeTek.</span>
            <nav aria-label="Project">
                <a href="/demos/dashboard" target="_blank" rel="noopener">Demo<span class="sr-only"> (opens in a new tab)</span></a>
                <a routerLink="/roadmap">Roadmap</a>
                <a [href]="changelogUrl" target="_blank" rel="noopener noreferrer">Changelog</a>
                <a routerLink="/contribution">Contribution</a>
                <a [href]="githubDiscussionsUrl" target="_blank" rel="noopener noreferrer">GitHub Discussions</a>
                <a [href]="githubRepoUrl" target="_blank" rel="noopener noreferrer">Source code</a>
                <button type="button" class="layout-consent-link" (click)="analytics.reset()">Cookie settings</button>
            </nav>
        </footer>
    `
})
export class AppFooterComponent {
    readonly analytics = inject(AnalyticsService);

    readonly githubRepoUrl = GITHUB_REPO_URL;

    readonly githubDiscussionsUrl = GITHUB_DISCUSSIONS_URL;

    readonly changelogUrl = `${GITHUB_REPO_URL}/blob/main/CHANGELOG.md`;
}
