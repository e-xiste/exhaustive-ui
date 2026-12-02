import { DecimalPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { MapClickEvent, MapLatLng, MapMarker, MapMarkerClickEvent, MapModule } from '@exhaustive-ui/core/map';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'events-doc',
    standalone: true,
    imports: [MapModule, ButtonModule, DecimalPipe, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>center</i> and <i>zoom</i> are two-way: move or zoom the map and they follow, set them and the map moves. <i>onMoveEnd</i> also gives the area shown, as <i>north</i>, <i>south</i>, <i>east</i> and <i>west</i> bounds, to load the
                places of that area. <i>onMarkerClick</i> is emitted by a click on a marker, <i>enter</i> or <i>space</i> on a focused one, or a choice in the list of places, and <i>onMapClick</i> gives the position of a click elsewhere on the map.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap gap-2">
                @for (city of cities; track city.name) {
                    <p-button [label]="city.name" severity="secondary" size="small" (onClick)="center.set(city.center); zoom.set(12)" />
                }
            </div>
            <p-map [(center)]="center" [(zoom)]="zoom" [markers]="markers" (onMarkerClick)="onMarker($event)" (onMapClick)="onMap($event)" height="20rem" ariaLabel="City halls of France" />
            <dl class="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 m-0 text-sm">
                <dt class="font-medium">Center</dt>
                <dd class="m-0 tabular-nums">{{ center()?.lat | number: '1.4-4' }}, {{ center()?.lng | number: '1.4-4' }}</dd>
                <dt class="font-medium">Zoom</dt>
                <dd class="m-0 tabular-nums">{{ zoom() }}</dd>
                <dt class="font-medium">Last event</dt>
                <dd class="m-0">{{ lastEvent() }}</dd>
            </dl>
        </div>
        <app-code></app-code>
    `
})
export class EventsDoc {
    center = signal<MapLatLng | undefined>({ lat: 48.8566, lng: 2.3522 });

    zoom = signal<number | undefined>(12);

    lastEvent = signal('Click a marker or the map');

    cities = [
        { name: 'Paris', center: { lat: 48.8566, lng: 2.3522 } },
        { name: 'Lyon', center: { lat: 45.764, lng: 4.8357 } },
        { name: 'Marseille', center: { lat: 43.2965, lng: 5.3698 } }
    ];

    markers: MapMarker[] = [
        { id: 'paris', lat: 48.8566, lng: 2.3522, title: 'Paris City Hall' },
        { id: 'lyon', lat: 45.7676, lng: 4.8344, title: 'Lyon City Hall' },
        { id: 'marseille', lat: 43.2961, lng: 5.3699, title: 'Marseille City Hall' }
    ];

    onMarker(event: MapMarkerClickEvent) {
        this.lastEvent.set(`onMarkerClick: ${event.marker.title}`);
    }

    onMap(event: MapClickEvent) {
        this.lastEvent.set(`onMapClick: ${event.lat.toFixed(4)}, ${event.lng.toFixed(4)}`);
    }
}
