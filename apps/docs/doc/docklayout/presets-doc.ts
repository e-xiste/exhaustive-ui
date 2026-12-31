import { Component, signal } from '@angular/core';
import { DockLayoutChangeEvent, DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { FormsModule } from '@angular/forms';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'presets-doc',
    standalone: true,
    imports: [DockLayoutModule, FormsModule, SelectButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A preset is a layout like any other: write it to <i>layout</i>, and the panels go to their new places with their content. List the panels that a preset leaves out in <i>closed</i>; the others would open. The panels it closes are
                closed at once, without <i>onBeforeClose</i>. The choice of presets belongs to your application, so it uses your own controls.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-select-button [options]="names" [ngModel]="preset()" (ngModelChange)="choose($event)" [allowEmpty]="false" ariaLabelledBy="dock-presets" class="mb-4" />
            <span id="dock-presets" class="p-hidden-accessible">Layout</span>
            <div style="height: 22rem">
                <p-dock-layout [(layout)]="layout" (onLayoutChange)="changed($event)" ariaLabel="Photo editor">
                    <ng-template pDockPanel="photo" header="Photo" [closable]="false"><p class="m-0 p-4">harbour.jpg, 4032 x 3024</p></ng-template>
                    <ng-template pDockPanel="adjust" header="Adjust"><p class="m-0 p-4">Light, contrast and color</p></ng-template>
                    <ng-template pDockPanel="library" header="Library"><p class="m-0 p-4">128 photos</p></ng-template>
                    <ng-template pDockPanel="info" header="Information"><p class="m-0 p-4">Taken on 4 May, 1/250 s, f/8</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class PresetsDoc {
    presets: Record<string, DockLayoutState> = {
        Sort: {
            version: 1,
            root: {
                direction: 'column',
                sizes: [0.6, 0.4],
                children: [
                    {
                        direction: 'row',
                        sizes: [0.7, 0.3],
                        children: [{ panels: ['photo'] }, { panels: ['info'] }]
                    },
                    { panels: ['library'] }
                ]
            },
            closed: ['adjust']
        },
        Edit: {
            version: 1,
            root: {
                direction: 'row',
                sizes: [0.7, 0.3],
                children: [{ panels: ['photo'] }, { panels: ['adjust', 'info'] }]
            },
            minimized: [{ panel: 'library', side: 'bottom' }]
        },
        View: { version: 1, root: { panels: ['photo'] }, closed: ['adjust', 'library', 'info'] }
    };

    names = Object.keys(this.presets);

    preset = signal<string | null>('Sort');

    layout = signal<DockLayoutState | undefined>(this.presets['Sort']);

    choose(name: string) {
        this.preset.set(name);
        this.layout.set(this.presets[name]);
    }

    changed(event: DockLayoutChangeEvent) {
        // a tab in front does not make it another layout
        if (event.action !== 'activate') {
            this.preset.set(null);
        }
    }
}
