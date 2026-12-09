import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MapMarker, MapModule } from '@exhaustive-ui/core/map';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, MapModule, RouterLink],
    template: ` <div>
        <app-docsectiontext>
            <h3>List of Places</h3>
            <p>
                A map is hard to use without sight, so the places it shows are also given as text: a list below the map, shown and hidden by a <i>List of places</i> button with <i>aria-expanded</i>. Each place is a button with its title and its
                description; choosing one moves the map to it and opens its popup, and with the keyboard the focus goes into the popup. <i>list</i> set to <i>'visible'</i> always shows the list, and <i>'none'</i> removes it, when the page already
                lists the places elsewhere. The list is rendered on the server too, before Leaflet is loaded.
            </p>
            <h3>Screen Reader</h3>
            <p>
                The map is a <i>region</i> with the <i>map</i> role description, named by <i>ariaLabel</i>, <i>ariaLabelledBy</i> or the <i>map</i> label (give each map of a page its own name), and described by keyboard instructions. Each marker is a
                button named by its <i>title</i>, with <i>aria-haspopup</i> and <i>aria-expanded</i>; its popup is a dialog named by the same title, whose close button is labelled. The zoom buttons are named <i>Zoom in</i> and <i>Zoom out</i>, from
                the <i>zoomIn</i> and <i>zoomOut</i> aria texts of the translation configuration, and a polite live region announces the new zoom level. While Leaflet loads, the map is <i>aria-busy</i> with a loading status, and an alert tells when
                it could not be loaded.
            </p>
            <p>
                Every text comes from the <i>labels</i> input: the map name and role description, the instructions, the zoom buttons, the close button, the zoom announcement, the scroll hint, the loading and error messages, and the list texts. To
                translate every map of the application, set the <i>map</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, such as
                <i>provideExhaustive({{ '{' }} translation: {{ '{' }} map: {{ '{' }} map: 'Carte', zoomIn: 'Zoomer' {{ '}' }} {{ '}' }} {{ '}' }})</i>; the <i>labels</i> input wins over it, and it wins over the flat aria texts.
            </p>
        </app-docsectiontext>

        <div class="card">
            <p-map [center]="{ lat: 48.8611, lng: 2.3364 }" [zoom]="14" [markers]="gardens" list="visible" ariaLabel="Gardens of central Paris" height="18rem" />
        </div>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Map Keyboard Support</h3>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>Function</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><i>tab</i></td>
                        <td>Moves the focus to the map, then the zoom buttons, the markers, the open popup and the attribution links.</td>
                    </tr>
                    <tr>
                        <td><i>arrow keys</i></td>
                        <td>Moves the map when it has the focus; with <i>shift</i>, by a larger step.</td>
                    </tr>
                    <tr>
                        <td><i>+</i> / <i>-</i></td>
                        <td>Zooms in or out when the map has the focus; with <i>shift</i>, by three levels.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>On a marker, opens its popup, moves the focus into it and emits <i>onMarkerClick</i>.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Closes the open popup and returns the focus to the marker or the place of the list that opened it.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>List Keyboard Support</h3>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>Function</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>On the <i>List of places</i> button, shows or hides the list. On a place, moves the map to it and opens its popup with the focus inside.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    gardens: MapMarker[] = [
        { id: 'tuileries', lat: 48.8634, lng: 2.3275, title: 'Tuileries Garden', description: 'Between the Louvre and the Place de la Concorde' },
        { id: 'palais-royal', lat: 48.8649, lng: 2.3375, title: 'Palais-Royal Garden', description: 'Arcades and the Buren columns' },
        { id: 'vert-galant', lat: 48.8576, lng: 2.3393, title: 'Square du Vert-Galant', description: 'At the tip of the Île de la Cité' }
    ];

    code: Code = {
        html: `<h2 id="stores-title">Our stores</h2>
<p-map [markers]="stores" ariaLabelledBy="stores-title" list="visible" />

<p-map [markers]="stores" [labels]="{ map: 'Carte', roleDescription: 'carte', zoomIn: 'Zoomer', zoomOut: 'Dézoomer', closePopup: 'Fermer', listToggle: 'Liste des lieux ({0})', list: 'Lieux sur la carte' }" />`
    };
}
