import { Component } from '@angular/core';
import { MapMarker, MapModule } from '@exhaustive-ui/core/map';
import { TagModule } from '@exhaustive-ui/core/tag';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Museum {
    district: string;
    since: number;
    website: string;
}

@Component({
    selector: 'markers-doc',
    standalone: true,
    imports: [MapModule, TagModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A click on a marker, or <i>enter</i> on a focused one, opens its popup. The default popup shows the <i>title</i> and the <i>description</i> of the marker; the <i>popup</i> template replaces it with your own content, rendered by
                Angular when the popup opens, with its bindings, components and events, never as an HTML string. The <i>data</i> of a marker carries anything else you need.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-map [center]="{ lat: 48.8596, lng: 2.3352 }" [zoom]="14" [markers]="museums" height="24rem" ariaLabel="Museums of Paris">
                <ng-template #popup let-marker>
                    <div class="flex flex-col gap-2">
                        <span class="font-semibold text-base">{{ marker.title }}</span>
                        <span class="text-surface-600 dark:text-surface-300">{{ marker.description }}</span>
                        <div class="flex flex-wrap gap-2">
                            <p-tag [value]="marker.data.district" severity="secondary" />
                            <p-tag [value]="'Since ' + marker.data.since" severity="secondary" />
                        </div>
                        <a [href]="marker.data.website" target="_blank" rel="noopener noreferrer" class="text-primary underline">Official website</a>
                    </div>
                </ng-template>
            </p-map>
        </div>
        <app-code></app-code>
    `
})
export class MarkersDoc {
    museums: MapMarker<Museum>[] = [
        { id: 'louvre', lat: 48.8606, lng: 2.3376, title: 'Louvre Museum', description: 'Antiquities, paintings and the Mona Lisa.', data: { district: '1st arrondissement', since: 1793, website: 'https://www.louvre.fr' } },
        { id: 'orsay', lat: 48.86, lng: 2.3266, title: "Musée d'Orsay", description: 'Impressionist paintings in a former railway station.', data: { district: '7th arrondissement', since: 1986, website: 'https://www.musee-orsay.fr' } },
        { id: 'pompidou', lat: 48.8606, lng: 2.3522, title: 'Centre Pompidou', description: 'Modern and contemporary art.', data: { district: '4th arrondissement', since: 1977, website: 'https://www.centrepompidou.fr' } },
        { id: 'orangerie', lat: 48.8638, lng: 2.3226, title: "Musée de l'Orangerie", description: "Monet's Water Lilies in the Tuileries Garden.", data: { district: '1st arrondissement', since: 1927, website: 'https://www.musee-orangerie.fr' } }
    ];
}
