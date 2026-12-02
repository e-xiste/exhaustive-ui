import { Component } from '@angular/core';
import { MapMarker, MapModule } from '@exhaustive-ui/core/map';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Station {
    line: string;
    color: string;
}

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [MapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>marker</i> template replaces the default pin, anchored on the position of the marker by its bottom center, and the <i>item</i> template the content of a place in the list. Both receive the marker. The marker stays a button
                named by its <i>title</i>, so the visible text of the template has to be part of the title, as the line numbers here.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-map [center]="{ lat: 48.8625, lng: 2.3334 }" [zoom]="14" [markers]="stations" list="visible" height="20rem" ariaLabel="Metro stations near the Louvre">
                <ng-template #marker let-marker>
                    <span class="inline-flex items-center justify-center min-w-8 h-8 px-2 rounded-full text-sm font-bold text-white shadow-md border-2 border-white" [style.background]="marker.data.color">{{ marker.data.line }}</span>
                </ng-template>
                <ng-template #item let-marker>
                    <span class="inline-flex items-center gap-3">
                        <span class="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold text-white" [style.background]="marker.data.color" aria-hidden="true">{{ marker.data.line }}</span>
                        <span>{{ marker.title }}</span>
                    </span>
                </ng-template>
            </p-map>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    stations: MapMarker<Station>[] = [
        { id: 'palais-royal', lat: 48.8625, lng: 2.3364, title: 'Palais Royal – Musée du Louvre, line 1', data: { line: '1', color: '#8a6d00' } },
        { id: 'pyramides', lat: 48.8657, lng: 2.3346, title: 'Pyramides, line 14', data: { line: '14', color: '#62259d' } },
        { id: 'tuileries', lat: 48.8645, lng: 2.3295, title: 'Tuileries, line 1', data: { line: '1', color: '#8a6d00' } },
        { id: 'pont-neuf', lat: 48.8585, lng: 2.3419, title: 'Pont Neuf, line 7', data: { line: '7', color: '#b0477c' } }
    ];
}
