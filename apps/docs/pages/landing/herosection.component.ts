import DocsPackage from '@/package.json';
import { CATALOGUE_COUNT } from '@/pages/components-catalogue/catalogue.data';
import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, PLATFORM_ID, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { check, copy, externalLink } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'hero-section',
    standalone: true,
    imports: [RouterModule, SvgIcon],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <section class="home-hero" aria-labelledby="hero-title">
            <div class="home-field" aria-hidden="true"></div>
            <div class="home-hero-content">
                <a routerLink="/configuration" fragment="toplayer" class="home-pill">
                    <span
                        ><strong class="site-grad-text">ExhaustiveUI {{ version }} is out</strong> with dialogs and overlays in the browser top layer</span
                    >
                    <span class="home-pill-action">See what's new</span>
                </a>
                <h1 id="hero-title" class="home-hero-title">Every component an Angular app needs</h1>
                <p class="home-hero-lead">Exhaustive UI brings {{ count }} accessible components and directives to Angular, built on Signals, MIT licensed for good and maintained in the open.</p>
                <div class="home-actions">
                    <a routerLink="/installation" class="home-btn home-btn-grad">Get started</a>
                    <a href="/demos/dashboard" target="_blank" rel="noopener" class="home-btn"
                        >See a dashboard demo<svg pIcon [icon]="externalLink" class="home-btn-external" aria-hidden="true"></svg><span class="sr-only"> (opens in a new tab)</span></a
                    >
                    <a routerLink="/migration/primeng" class="home-btn">Migrate from PrimeNG</a>
                </div>
                <div class="home-install">
                    <code><span class="home-prompt" aria-hidden="true">$</span> {{ installCommand }}</code>
                    <button type="button" class="home-icon-btn" (click)="copyInstallCommand()" [attr.aria-label]="copied() ? 'Install command copied' : 'Copy install command'">
                        <svg pIcon [icon]="copied() ? check : copy" aria-hidden="true"></svg>
                    </button>
                    <span class="sr-only" aria-live="polite">{{ copied() ? 'Copied to the clipboard' : '' }}</span>
                </div>
                <p class="home-hero-note">Working with a coding agent? <code>ng add</code> also connects it to the <a routerLink="/mcp">ExhaustiveUI MCP server</a>.</p>
            </div>
        </section>
    `
})
export class HeroSectionComponent {
    private platformId = inject(PLATFORM_ID);
    private timer?: ReturnType<typeof setTimeout>;

    readonly check = check;

    readonly externalLink = externalLink;
    readonly copy = copy;

    /** The minor version of the docs, "22.13" for 22.13.2. */
    readonly version = DocsPackage.version.split('.').slice(0, 2).join('.');

    readonly count = CATALOGUE_COUNT;

    readonly installCommand = 'ng add @exhaustive-ui/core';

    readonly copied = signal(false);

    constructor() {
        inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    }

    copyInstallCommand() {
        if (!isPlatformBrowser(this.platformId)) return;

        navigator.clipboard?.writeText(this.installCommand).then(() => {
            this.copied.set(true);
            clearTimeout(this.timer);
            this.timer = setTimeout(() => this.copied.set(false), 2000);
        });
    }
}
