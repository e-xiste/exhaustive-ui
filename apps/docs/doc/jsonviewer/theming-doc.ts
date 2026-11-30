import { Component } from '@angular/core';
import { JsonViewerModule } from '@exhaustive-ui/core/jsonviewer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'theming-doc',
    standalone: true,
    imports: [JsonViewerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The colours of the keys and of each type come from the <i>jsonviewer</i> design tokens, with a light and a dark value in the four presets that meet the WCAG AA contrast ratio. Override them for the whole application in the preset, or
                for one viewer with the <i>dt</i> property, as this viewer does with a palette of its own. The monospace font, the indentation and the highlight of the matches are tokens too: see the Theming tab for the full list.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-json-viewer [value]="config" [dt]="palette" [expandDepth]="2" />
        </div>
        <app-code></app-code>
    `
})
export class ThemingDoc {
    config = {
        name: 'checkout',
        replicas: 3,
        autoscale: true,
        region: null,
        ports: [8080, 8443],
        env: { NODE_ENV: 'production', LOG_LEVEL: 'warn' }
    };

    palette = {
        root: {
            fontSize: '0.8125rem'
        },
        node: {
            indent: '1.5rem'
        },
        colorScheme: {
            light: {
                key: { color: '{teal.800}' },
                value: { stringColor: '{rose.700}', numberColor: '{indigo.700}', booleanColor: '{amber.800}' }
            },
            dark: {
                key: { color: '{teal.300}' },
                value: { stringColor: '{rose.300}', numberColor: '{indigo.300}', booleanColor: '{amber.300}' }
            }
        }
    };
}
