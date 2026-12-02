import { Component } from '@angular/core';
import { MapMarker, MapModule, MapReadyEvent } from '@exhaustive-ui/core/map';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'leaflet-doc',
    standalone: true,
    imports: [MapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>onReady</i> gives the Leaflet map and the Leaflet namespace once the map is ready, for everything the inputs do not cover: lines, areas, GeoJSON or any Leaflet plugin. Install <i>&#64;types/leaflet</i> to type them. Here a walk
                along the Seine is drawn with a polyline.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-map [markers]="stops" fitMarkers (onReady)="drawWalk($event)" height="20rem" ariaLabel="Walk along the Seine" />
        </div>
        <app-code></app-code>
    `
})
export class LeafletDoc {
    stops: MapMarker[] = [
        { id: 'notre-dame', lat: 48.853, lng: 2.3499, title: 'Notre-Dame de Paris' },
        { id: 'pont-neuf', lat: 48.8572, lng: 2.3413, title: 'Pont Neuf' },
        { id: 'orsay', lat: 48.86, lng: 2.3266, title: "Musée d'Orsay" },
        { id: 'concorde', lat: 48.8656, lng: 2.3212, title: 'Place de la Concorde' }
    ];

    drawWalk({ map, leaflet }: MapReadyEvent) {
        leaflet
            .polyline(
                this.stops.map((stop) => [stop.lat, stop.lng]),
                { color: '#e11d48', weight: 4, dashArray: '6 8' }
            )
            .addTo(map);
    }
}
