import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'import-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                Map draws its map with <a href="https://leafletjs.com" target="_blank" rel="noopener noreferrer" class="doc-link">Leaflet</a> 1.9 (BSD-2-Clause), an optional peer dependency: install it, and that is all. There is no API key, no
                account, no token and no stylesheet to add: the Leaflet layout rules ship with the Map styles and follow the theme, light and dark. Leaflet is loaded with a dynamic import, in the browser only, when a map is displayed, so it weighs
                nothing on the pages without a map nor during server-side rendering.
            </p>
        </app-docsectiontext>
        <app-code [code]="install" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                Leaflet 1.9 is published as CommonJS: add <i>leaflet</i> to <i>allowedCommonJsDependencies</i> in <i>angular.json</i> to silence the build warning about it. In unstyled mode the Leaflet layout rules are left out with the rest of the
                styles: import <i>leaflet/dist/leaflet.css</i> and style the classes yourself. Clustering of many markers is not built in.
            </p>
            <p>The class is named <i>Map</i>, like the element <i>p-map</i>. In a file that also uses the JavaScript <i>Map</i>, import the component under another name, or import <i>MapModule</i>.</p>
        </app-docsectiontext>
        <app-code [code]="alias" [hideToggleCode]="true"></app-code>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { Map } from '@exhaustive-ui/core/map';`
    };

    install: Code = {
        command: `npm install leaflet`
    };

    alias: Code = {
        typescript: `import { Map as MapComponent } from '@exhaustive-ui/core/map';

@Component({
    imports: [MapComponent],
    template: \`<p-map [center]="{ lat: 48.8584, lng: 2.2945 }" [zoom]="15" />\`
})
export class StoreLocator {
    private cache = new Map<string, string>(); // the JavaScript Map
}`
    };
}
