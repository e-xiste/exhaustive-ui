import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'tiles-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                By default the map shows the standard <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer" class="doc-link">OpenStreetMap</a> tiles,
                <i>https://tile.openstreetmap.org/{{ '{' }}z{{ '}' }}/{{ '{' }}x{{ '}' }}/{{ '{' }}y{{ '}' }}.png</i>, with the attribution their license requires, <i>© OpenStreetMap contributors</i>, which cannot be removed with these tiles. No key
                and no account are needed.
            </p>
            <p>
                These tiles are run by volunteers, and the
                <a href="https://operations.osmfoundation.org/policies/tiles/" target="_blank" rel="noopener noreferrer" class="doc-link">OpenStreetMap tile usage policy</a> forbids heavy traffic: they are fine for development, demos and light use.
                For an application with real traffic, point <i>tileUrl</i> at your own tile server, which you can build from the OpenStreetMap data, or at another tile provider whose terms you accept, and give its <i>attribution</i>, as trusted HTML.
                <i>minZoom</i> and <i>maxZoom</i> follow the zoom levels of the source, and a <i>null</i> <i>tileUrl</i> shows no tiles, for a map whose layers you add yourself.
            </p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class TilesDoc {
    code: Code = {
        html: `<p-map
    [center]="{ lat: 48.8566, lng: 2.3522 }"
    [zoom]="13"
    tileUrl="https://tiles.example.com/{z}/{x}/{y}.png"
    attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors, tiles by Example Maps"
    [maxZoom]="18"
/>`
    };
}
