import { AccessibilityDoc } from '@/doc/map/accessibility-doc';
import { BasicDoc } from '@/doc/map/basic-doc';
import { EventsDoc } from '@/doc/map/events-doc';
import { FitDoc } from '@/doc/map/fit-doc';
import { ImportDoc } from '@/doc/map/import-doc';
import { InteractionDoc } from '@/doc/map/interaction-doc';
import { LeafletDoc } from '@/doc/map/leaflet-doc';
import { MarkersDoc } from '@/doc/map/markers-doc';
import { TemplateDoc } from '@/doc/map/template-doc';
import { TilesDoc } from '@/doc/map/tiles-doc';
import { PTComponent } from '@/doc/map/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Map Component - ExhaustiveUI"
        header="Map"
        description="Map shows places on an interactive OpenStreetMap map, with popups rendered by Angular, two-way center and zoom, and a list of the places as its accessible alternative. It uses Leaflet, an optional peer dependency loaded in the browser only: no API key, no account and no stylesheet to add."
        [docs]="docs"
        [apiDocs]="['Map']"
        [ptDocs]="ptComponent"
        themeDocs="map"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class MapDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'markers', label: 'Markers and Popups', component: MarkersDoc },
        { id: 'events', label: 'Center, Zoom and Events', component: EventsDoc },
        { id: 'fit', label: 'Fit to Markers', component: FitDoc },
        { id: 'tiles', label: 'Tile Source', component: TilesDoc },
        { id: 'interaction', label: 'Scroll Wheel and Static Map', component: InteractionDoc },
        { id: 'template', label: 'Template', component: TemplateDoc },
        { id: 'leaflet', label: 'Leaflet API', component: LeafletDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
