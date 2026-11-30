import { Component } from '@angular/core';
import { JsonViewerModule } from '@exhaustive-ui/core/jsonviewer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'large-doc',
    standalone: true,
    imports: [JsonViewerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Only the expanded nodes are rendered, and the children of an object or an array larger than <i>pageSize</i> (100 by default) are split into groups such as <i>[0 … 99]</i>, which expand on demand; very large arrays get groups of
                groups. This array of 10,000 events opens at once, and the search still finds every match and expands only the groups that contain the first ones. <i>Expand all</i> leaves the groups collapsed.
            </p>
            <p>
                Strings longer than <i>maxStringLength</i> (200 characters by default, 0 to turn it off) are cut, with a button, or the <i>right arrow</i>, to show them whole. An object that contains itself is shown as <i>[Circular]</i> instead of
                looping.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-json-viewer [value]="log" [maxStringLength]="80" filter toolbar scrollHeight="24rem" ariaLabel="Event log" />
        </div>
        <app-code></app-code>
    `
})
export class LargeDoc {
    log: Record<string, unknown>;

    constructor() {
        const levels = ['info', 'warn', 'error', 'debug'];
        const events = Array.from({ length: 10000 }, (_, index) => ({
            id: index + 1,
            level: levels[index % levels.length],
            service: index % 7 === 0 ? 'billing' : 'api',
            durationMs: (index * 37) % 1000,
            message: index === 4242 ? 'Payment provider timeout' : `Request ${index + 1} handled`
        }));
        const meta: Record<string, unknown> = {
            source: 'gateway-eu-1',
            note: 'Every request of the last hour, newest last. The gateway keeps the raw logs for thirty days; this summary drops the headers and bodies to stay small enough to inspect in the browser.'
        };
        meta['self'] = meta;
        this.log = { meta, count: events.length, events };
    }
}
