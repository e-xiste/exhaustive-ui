import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DiagramEdge, DiagramModule, DiagramNode } from '@exhaustive-ui/core/diagram';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'controls-doc',
    standalone: true,
    imports: [DiagramModule, SelectButtonModule, ToggleSwitchModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The controls, shown unless <i>showControls</i> is false, zoom in and out, fit the view and show the list of the nodes and their connections. <i>showMinimap</i> adds a map of the whole diagram: click or drag in it to move the view.
                <i>background</i> draws <i>dots</i>, <i>lines</i> or <i>none</i>, every <i>backgroundGap</i> pixels. With <i>snapToGrid</i>, dragged nodes and arrow key moves snap to a grid of <i>snapGrid</i> pixels.
            </p>
            <p>
                The wheel scrolls the page, so that a diagram never traps the scroll: zoom with Ctrl or ⌘ and the wheel, a pinch, the controls or the + and - keys on the canvas, or set <i>zoomOnScroll</i>. <i>minZoom</i> and <i>maxZoom</i> limit the
                zoom. Bind the position and zoom with <i>[(viewport)]</i>, and use <i>fitView</i>, <i>zoomIn</i>, <i>zoomOut</i>, <i>zoomTo</i>, <i>setCenter</i> and <i>setViewport</i> from code.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex flex-wrap items-center gap-4 mb-4">
                <p-select-button [(ngModel)]="background" [options]="backgrounds" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="diagram-controls-background" />
                <span id="diagram-controls-background" class="sr-only">Background</span>
                <div class="flex items-center gap-2">
                    <p-toggle-switch [(ngModel)]="minimap" inputId="diagram-controls-minimap" />
                    <label for="diagram-controls-minimap">Minimap</label>
                </div>
                <div class="flex items-center gap-2">
                    <p-toggle-switch [(ngModel)]="snap" inputId="diagram-controls-snap" />
                    <label for="diagram-controls-snap">Snap to grid</label>
                </div>
            </div>
            <p-diagram [(nodes)]="nodes" [(edges)]="edges" [background]="background" [showMinimap]="minimap" [snapToGrid]="snap" [snapGrid]="20" fitViewOnInit ariaLabel="Pipeline" style="height: 24rem" />
        </div>
        <app-code></app-code>
    `
})
export class ControlsDoc {
    background: 'dots' | 'lines' | 'none' = 'dots';

    backgrounds = [
        { label: 'Dots', value: 'dots' },
        { label: 'Lines', value: 'lines' },
        { label: 'None', value: 'none' }
    ];

    minimap = true;

    snap = false;

    nodes: DiagramNode[] = [
        { id: 'commit', position: { x: 0, y: 100 }, data: { label: 'Commit' } },
        { id: 'lint', position: { x: 220, y: 0 }, data: { label: 'Lint' } },
        { id: 'test', position: { x: 220, y: 100 }, data: { label: 'Test' } },
        { id: 'build', position: { x: 220, y: 200 }, data: { label: 'Build' } },
        { id: 'deploy', position: { x: 440, y: 100 }, data: { label: 'Deploy' } },
        { id: 'notify', position: { x: 660, y: 100 }, data: { label: 'Notify' } }
    ];

    edges: DiagramEdge[] = [
        { id: 'c-l', source: 'commit', target: 'lint' },
        { id: 'c-t', source: 'commit', target: 'test' },
        { id: 'c-b', source: 'commit', target: 'build' },
        { id: 'l-d', source: 'lint', target: 'deploy' },
        { id: 't-d', source: 'test', target: 'deploy' },
        { id: 'b-d', source: 'build', target: 'deploy' },
        { id: 'd-n', source: 'deploy', target: 'notify' }
    ];
}
