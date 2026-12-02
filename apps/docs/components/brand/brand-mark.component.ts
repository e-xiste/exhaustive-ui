import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The ExhaustiveUI mark drawn inline, so it takes the theme's primary color in light and dark mode
 * instead of an image that has to be inverted.
 */
@Component({
    selector: 'app-brand-mark',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
            <rect x="2" y="2" width="60" height="60" rx="14" fill="var(--p-primary-color)" />
            <rect x="16" y="15" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
            <rect x="16" y="28.5" width="24" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
            <rect x="16" y="42" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
        </svg>
    `,
    host: { class: 'inline-flex shrink-0' }
})
export class BrandMark {
    size = input(28);
}
