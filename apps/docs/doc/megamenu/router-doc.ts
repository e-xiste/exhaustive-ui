import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MegaMenuItem } from '@exhaustive-ui/core/api';
import { MegaMenuModule } from '@exhaustive-ui/core/megamenu';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { home, link, palette } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'router-doc',
    standalone: true,
    imports: [MegaMenuModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Menu items support navigation via routerLink, programmatic routing using commands, or external URLs.</p>
        </app-docsectiontext>
        <div class="card">
            <p-mega-menu [model]="items" />
        </div>
        <app-code></app-code>
    `
})
export class RouterDoc implements OnInit {
    items: MegaMenuItem[] | undefined;

    constructor(private router: Router) {}

    ngOnInit() {
        this.items = [
            {
                label: 'Router',
                icon: palette,
                items: [
                    [
                        {
                            label: 'RouterLink',
                            items: [{ label: 'Theming', routerLink: '/theming' }]
                        }
                    ]
                ]
            },
            {
                label: 'Programmatic',
                icon: link,
                command: () => {
                    this.router.navigate(['/installation']);
                }
            },
            {
                label: 'External',
                icon: home,
                items: [
                    [
                        {
                            label: 'External',
                            items: [
                                { label: 'Angular', url: 'https://angular.dev/' },
                                {
                                    label: 'Vite.js',
                                    url: 'https://vitejs.dev/'
                                }
                            ]
                        }
                    ]
                ]
            }
        ];
    }
}
