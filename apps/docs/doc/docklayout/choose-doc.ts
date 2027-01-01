import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'choose-doc',
    standalone: true,
    imports: [AppDocSectionText, RouterLink],
    template: `
        <app-docsectiontext>
            <p>Three components arrange content in an area. See also <a [routerLink]="'/dashboardgrid'">DashboardGrid</a> and <a [routerLink]="'/splitter'">Splitter</a>.</p>
            <ul>
                <li><b>DashboardGrid</b>, for widgets on a page that grows and scrolls: tiles of a set height on columns, that the user can move and resize.</li>
                <li><b>Splitter</b>, with Tabs if needed, for a fixed split: you decide which panels are there and where, and the user only changes their sizes.</li>
                <li><b>DockLayout</b>, when the user arranges the panels of a workspace that fills its area: tabs, splits, floating windows and minimized panels, saved for the next visit.</li>
            </ul>
            <p>Do not confuse it with <a [routerLink]="'/dock'">Dock</a>: Dock is a bar of icons that opens applications or pages, DockLayout arranges the panels of a workspace.</p>
        </app-docsectiontext>
    `
})
export class ChooseDoc {}
