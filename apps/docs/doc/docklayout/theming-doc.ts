import { Component } from '@angular/core';
import { DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'theming-doc',
    standalone: true,
    imports: [DockLayoutModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Every color, size and radius is a design token, in light and dark: <i>group</i>, <i>header</i>, <i>tab</i>, <i>separator</i>, <i>dropIndicator</i>, <i>rail</i> and others. Change them for the whole application in your preset, or for
                one layout with <i>dt</i>, as here. <i>gap</i> sets the space between the groups, in pixels.
            </p>
            <p>
                The <i>#header</i> template draws the tabs, with the text, the <i>panel</i>, <i>active</i>, <i>unsaved</i> and <i>badge</i> as context; <i>headerTemplate</i> does it for one panel. A tab is a button: put text and icons in it, not
                other controls.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div style="height: 20rem">
                <p-dock-layout [layout]="layout" [dt]="tokens" [gap]="12" ariaLabel="Themed workspace">
                    <ng-template #header let-header let-active="active">
                        <span>{{ header }}</span>
                        @if (active) {
                            <span aria-hidden="true">·</span>
                        }
                    </ng-template>
                    <ng-template pDockPanel="agenda" header="Agenda"><p class="m-0 p-4">Two visits today</p></ng-template>
                    <ng-template pDockPanel="visits" header="Visits"><p class="m-0 p-4">Café Lumen at 10:00</p></ng-template>
                    <ng-template pDockPanel="report" header="Report"><p class="m-0 p-4">Due on Friday</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class ThemingDoc {
    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.5, 0.5],
            children: [{ panels: ['agenda', 'visits'] }, { panels: ['report'] }]
        }
    };

    tokens = {
        group: { borderRadius: '14px' },
        header: { height: '2.75rem' },
        tab: { fontSize: '0.875rem', padding: '0 1.125rem' },
        colorScheme: {
            light: { header: { background: '{surface.100}' } },
            dark: { header: { background: '{surface.800}' } }
        }
    };
}
