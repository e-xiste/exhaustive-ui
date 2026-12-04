import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';

/** The stability level of an API, see /stability. Stable APIs have none. */
export type Stability = 'experimental' | 'developer-preview';

/**
 * The badge of an experimental or developer preview API: a dashed violet outline with a flask for experimental, a plain
 * gray outline for developer preview. A link to the matching section of /stability, unless it sits inside another link.
 */
@Component({
    selector: 'app-stability-badge',
    standalone: true,
    imports: [RouterLink, NgTemplateOutlet],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        @if (level(); as level) {
            @if (link()) {
                <a routerLink="/stability" [fragment]="level" [class]="classes()" [attr.title]="title()">
                    <ng-container *ngTemplateOutlet="content" />
                </a>
            } @else {
                <span [class]="classes()" [attr.title]="title()"><ng-container *ngTemplateOutlet="content" /></span>
            }
        }
        <ng-template #content>
            @if (level() === 'experimental') {
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M6 2h4M7 2v4L3.5 12.5A1 1 0 0 0 4.4 14h7.2a1 1 0 0 0 .9-1.5L9 6V2" />
                </svg>
            }
            {{ label() }}
        </ng-template>
    `
})
export class AppStabilityBadge {
    level = input<Stability | null | undefined>();

    /** A link to /stability; false inside another link, such as a menu item. */
    link = input<boolean>(true);

    /** "Preview" instead of "Developer preview", where space is short. */
    compact = input<boolean>(false);

    label = computed(() => (this.level() === 'experimental' ? 'Experimental' : this.compact() ? 'Preview' : 'Developer preview'));

    title = computed(() => (this.level() === 'experimental' ? 'Experimental: may change or be removed in any minor release' : 'Developer preview: may still change in a minor release, announced in the changelog'));

    classes = computed(() => (this.level() === 'experimental' ? 'site-badge-stability' : 'site-badge-stability site-badge-stability-preview'));
}
