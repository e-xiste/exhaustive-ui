import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MapMarker, MapModule } from '@exhaustive-ui/core/map';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'fit-doc',
    standalone: true,
    imports: [MapModule, FormsModule, SelectButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>fitMarkers</i>, the map shows all the markers each time they change, instead of using <i>center</i> and <i>zoom</i>. A map without <i>center</i> also fits its markers at first, and shows the world when it has none. The
                <i>fitToMarkers</i> method does the same on demand.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-3">
                <span id="tour-label" class="font-medium">Tour</span>
                <p-select-button [options]="tours" [(ngModel)]="tour" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="tour-label" />
            </div>
            <p-map [markers]="tours[tour()].places" fitMarkers height="22rem" ariaLabel="Tour of Paris" />
        </div>
        <app-code></app-code>
    `
})
export class FitDoc {
    tour = signal(0);

    tours: { label: string; value: number; places: MapMarker[] }[] = [
        {
            label: 'Left Bank',
            value: 0,
            places: [
                { id: 'eiffel', lat: 48.8584, lng: 2.2945, title: 'Eiffel Tower' },
                { id: 'invalides', lat: 48.8565, lng: 2.3125, title: 'Les Invalides' },
                { id: 'pantheon', lat: 48.8462, lng: 2.3464, title: 'Panthéon' },
                { id: 'luxembourg', lat: 48.8462, lng: 2.3372, title: 'Luxembourg Garden' }
            ]
        },
        {
            label: 'Right Bank',
            value: 1,
            places: [
                { id: 'arc', lat: 48.8738, lng: 2.295, title: 'Arc de Triomphe' },
                { id: 'opera', lat: 48.872, lng: 2.3316, title: 'Palais Garnier' },
                { id: 'sacre-coeur', lat: 48.8867, lng: 2.3431, title: 'Sacré-Cœur' },
                { id: 'vosges', lat: 48.8556, lng: 2.3655, title: 'Place des Vosges' }
            ]
        },
        {
            label: 'Day trips',
            value: 2,
            places: [
                { id: 'versailles', lat: 48.8049, lng: 2.1204, title: 'Palace of Versailles' },
                { id: 'fontainebleau', lat: 48.4021, lng: 2.6996, title: 'Palace of Fontainebleau' },
                { id: 'giverny', lat: 49.0754, lng: 1.5336, title: "Monet's House and Gardens, Giverny" }
            ]
        }
    ];
}
