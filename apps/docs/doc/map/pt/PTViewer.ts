import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { MapMarker, MapModule } from '@exhaustive-ui/core/map';

@Component({
    selector: 'map-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, MapModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-map [center]="{ lat: 48.853, lng: 2.3499 }" [zoom]="15" [markers]="markers" list="visible" height="16rem" class="w-full" />
        </app-docptviewer>
    `
})
export class PTViewer {
    markers: MapMarker[] = [{ id: 'notre-dame', lat: 48.853, lng: 2.3499, title: 'Notre-Dame de Paris', description: 'Gothic cathedral on the Île de la Cité' }];

    docs = [{ data: getPTOptions('Map'), key: 'Map' }];
}
