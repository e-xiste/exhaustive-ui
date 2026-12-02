import { Component } from '@angular/core';
import { MapMarker, MapModule } from '@exhaustive-ui/core/map';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [MapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Give the map a <i>center</i>, as a latitude and a longitude, and a <i>zoom</i> level; <i>markers</i> adds places, each with an <i>id</i>, a position and a <i>title</i>. The tiles come from
                <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer" class="doc-link">OpenStreetMap</a>, whose attribution is always shown. The scroll wheel zooms with <i>ctrl</i> or <i>⌘</i> held, so that the page keeps
                scrolling over the map.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-map [center]="{ lat: 48.8584, lng: 2.2945 }" [zoom]="15" [markers]="markers" height="22rem" ariaLabel="Map of the Eiffel Tower" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    markers: MapMarker[] = [{ id: 'eiffel', lat: 48.8584, lng: 2.2945, title: 'Eiffel Tower', description: 'Champ de Mars, 7th arrondissement' }];
}
