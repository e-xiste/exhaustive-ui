import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { PanelMenu } from '@exhaustive-ui/core/panelmenu';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { bookmark, eraser, heart, home, link, palette, star } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'router-doc',
    standalone: true,
    imports: [PanelMenu, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Menu items support navigation via routerLink, programmatic routing using commands, or external URLs.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-panel-menu [model]="items" class="w-full md:w-80" />
        </div>
        <app-code></app-code>
    `,
    providers: [MessageService]
})
export class RouterDoc implements OnInit {
    items: MenuItem[];

    constructor(private router: Router) {}

    ngOnInit() {
        this.items = [
            {
                label: 'Router',
                icon: palette,
                items: [
                    {
                        label: 'Installation',
                        icon: eraser,
                        routerLink: '/installation'
                    },
                    {
                        label: 'Configuration',
                        icon: heart,
                        routerLink: '/configuration'
                    }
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
                    {
                        label: 'Angular',
                        icon: star,
                        url: 'https://angular.io/'
                    },
                    {
                        label: 'Vite.js',
                        icon: bookmark,
                        url: 'https://vitejs.dev/'
                    }
                ]
            }
        ];
    }
}
