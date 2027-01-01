import { Component, signal } from '@angular/core';
import { DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { FormsModule } from '@angular/forms';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'responsive-doc',
    standalone: true,
    imports: [DockLayoutModule, FormsModule, ToggleSwitchModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Below <i>stackBelow</i>, 576 pixels by default, every open panel is a tab of a single group: splits would be too narrow to use. It is the width of the component that counts, not the one of the screen. The layout itself does not
                change, so it comes back when there is room again, with the panel used last in front. <i>stackBelow="0"</i> never does it.
            </p>
            <p>Panels can be closed there, with the button or the <i>Delete</i> key, but not moved: the menu of the group is not shown.</p>
            <p>
                The server does not know the width. A page it renders shows the splits first, then the single group as soon as the page runs on a small screen. If that matters, render the layout in the browser only, with <i>&#64;defer</i> and a
                placeholder of the same height.
            </p>
            <p>With a finger, a swipe scrolls the tabs, and a long press takes one to move it. Tabs that do not fit scroll too, and the active one is always in view.</p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex items-center gap-2 mb-4">
                <p-toggle-switch inputId="dock-narrow" [ngModel]="narrow()" (ngModelChange)="narrow.set($event)" />
                <label for="dock-narrow">As on a phone</label>
            </div>
            <div style="height: 22rem" [style.max-width]="narrow() ? '22rem' : null">
                <p-dock-layout [layout]="layout" ariaLabel="Recipe">
                    <ng-template pDockPanel="recipe" header="Recipe"><p class="m-0 p-4">Lemon tart, for eight people</p></ng-template>
                    <ng-template pDockPanel="ingredients" header="Ingredients"><p class="m-0 p-4">4 lemons, 5 eggs, 150 g of sugar</p></ng-template>
                    <ng-template pDockPanel="timer" header="Timer"><p class="m-0 p-4">Bake for 25 minutes</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class ResponsiveDoc {
    narrow = signal(true);

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.6, 0.4],
            children: [
                { panels: ['recipe'] },
                {
                    direction: 'column',
                    sizes: [0.5, 0.5],
                    children: [{ panels: ['ingredients'] }, { panels: ['timer'] }]
                }
            ]
        }
    };
}
