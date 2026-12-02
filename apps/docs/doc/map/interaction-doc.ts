import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MapMarker, MapModule, MapScrollWheelZoom } from '@exhaustive-ui/core/map';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'interaction-doc',
    standalone: true,
    imports: [MapModule, FormsModule, SelectButtonModule, ToggleSwitchModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>scrollWheelZoom</i> decides when the wheel zooms the map. By default, <i>'ctrl'</i>, it zooms with <i>ctrl</i> or <i>⌘</i> held, and a plain wheel scrolls the page with a short hint over the map, so that a long page never gets
                stuck on it; <i>true</i> always zooms and <i>false</i> never does.
            </p>
            <p>
                With <i>interactive</i> set to false, the map is a static view: it cannot be dragged nor zoomed, has no zoom buttons and leaves the tab sequence, while its markers still open their popups. When the user prefers reduced motion, the map
                moves and zooms without animation.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-6">
                <div class="flex items-center gap-3">
                    <span id="wheel-label" class="font-medium">Scroll wheel</span>
                    <p-select-button [options]="wheelOptions" [(ngModel)]="wheel" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="wheel-label" />
                </div>
                <div class="flex items-center gap-3">
                    <p-toggle-switch [(ngModel)]="interactive" inputId="map-interactive" />
                    <label for="map-interactive" class="font-medium">Interactive</label>
                </div>
            </div>
            <p-map [center]="{ lat: 48.8867, lng: 2.3431 }" [zoom]="15" [markers]="markers" [scrollWheelZoom]="wheel()" [interactive]="interactive()" height="20rem" ariaLabel="Montmartre" />
        </div>
        <app-code></app-code>
    `
})
export class InteractionDoc {
    wheel = signal<MapScrollWheelZoom>('ctrl');

    interactive = signal(true);

    wheelOptions = [
        { label: 'With Ctrl or ⌘', value: 'ctrl' },
        { label: 'Always', value: true },
        { label: 'Never', value: false }
    ];

    markers: MapMarker[] = [{ id: 'sacre-coeur', lat: 48.8867, lng: 2.3431, title: 'Sacré-Cœur', description: 'Basilica at the top of the Montmartre hill' }];
}
