import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';

/** The two pages of the icons space, as links styled like tabs, at the top of /exhaustive-icons and /customicons. */
@Component({
    selector: 'app-icons-space-tabs',
    standalone: true,
    imports: [RouterModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <nav class="icons-space-tabs" aria-label="Icons">
            <a routerLink="/exhaustive-icons" routerLinkActive="is-active" ariaCurrentWhenActive="page">Exhaustive Icons</a>
            <a routerLink="/customicons" routerLinkActive="is-active" ariaCurrentWhenActive="page">Custom icons</a>
        </nav>
    `,
    styles: `
        :host {
            display: block;
            margin-bottom: 24px;
        }

        .icons-space-tabs {
            display: flex;
            flex-wrap: wrap;
            gap: 4px;
            border-bottom: 1px solid var(--site-line);
        }

        a {
            padding: 10px 14px;
            margin-bottom: -1px;
            border-bottom: 2px solid transparent;
            font-size: 14px;
            font-weight: 500;
            color: var(--site-muted);
            text-decoration: none;

            &:hover {
                color: var(--site-text);
            }

            &:focus-visible {
                outline: 2px solid var(--site-accent);
                outline-offset: -2px;
                border-radius: 6px 6px 0 0;
            }

            &.is-active {
                color: var(--site-text);
                border-image: var(--site-grad) 1;
                border-bottom-width: 2px;
                border-bottom-style: solid;
            }
        }
    `
})
export class IconsSpaceTabs {}
