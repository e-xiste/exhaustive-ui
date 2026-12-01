import { CommonModule } from '@angular/common';
import { booleanAttribute, Component, Input } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { StyleClass } from '@exhaustive-ui/core/styleclass';
import { Tag } from '@exhaustive-ui/core/tag';
import { MenuItem } from './app.menu.component';
import { angleDown, arrowUp, book, compass, directions, eye, heart, home, palette, question, search, sparkles, users } from '@exhaustive-ui/icons/round';
import { provideIcons, SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: '[app-menuitem]',
    template: `
        <button *ngIf="root && item.children" pButton type="button" class="px-link" pStyleClass="@next" enterFromClass="hidden" enterActiveClass="animate-slidedown" leaveToClass="hidden" leaveActiveClass="animate-slideup">
            <div class="menu-icon">
                <svg pIcon [name]="item.icon"></svg>
            </div>
            <span>{{ item.name }}</span>
            <span class="menu-toggle">
                <p-tag *ngIf="item.badge" [value]="item.badge" />
                <svg pIcon [icon]="angleDown" class="menu-toggle-icon"></svg>
            </span>
        </button>
        <a *ngIf="item.href" [href]="item.href" target="_blank" rel="noopener noreferrer">
            <div *ngIf="item.icon && root" class="menu-icon">
                <svg pIcon [name]="item.icon"></svg>
            </div>
            <span>{{ item.name }}</span>
            <p-tag *ngIf="item.badge" [value]="item.badge" />
        </a>
        <a *ngIf="item.routerLink" [routerLink]="item.routerLink" routerLinkActive="router-link-active" [routerLinkActiveOptions]="{ paths: 'exact', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored' }">
            <div *ngIf="item.icon && root" class="menu-icon">
                <svg pIcon [name]="item.icon"></svg>
            </div>
            <span>{{ item.name }}</span>
            <p-tag *ngIf="item.badge" [value]="item.badge" />
        </a>
        <span *ngIf="!root && item.children" class="menu-child-category">{{ item.name }}</span>
        <div *ngIf="item.children" class="overflow-y-hidden transition-all duration-400 ease-in-out" [ngClass]="{ hidden: item.children && root && isActiveRootMenuItem(item) }">
            <ol>
                <li *ngFor="let child of item.children" app-menuitem [root]="false" [item]="child"></li>
            </ol>
        </div>
    `,
    standalone: true,
    imports: [SvgIcon, CommonModule, StyleClass, RouterModule, Tag],
    // the icons named in assets/data/menu.json
    providers: [provideIcons([arrowUp, book, compass, directions, eye, heart, home, palette, question, search, sparkles, users])]
})
export class AppMenuItemComponent {
    angleDown = angleDown;

    @Input() item: MenuItem;

    @Input({ transform: booleanAttribute }) root: boolean = true;

    constructor(private router: Router) {}

    isActiveRootMenuItem(menuitem: MenuItem): boolean {
        const url = this.router.url.split('#')[0];
        return menuitem.children && !menuitem.children.some((item) => item.routerLink === `${url}` || (item.children && item.children.some((it) => it.routerLink === `${url}`)));
    }
}
