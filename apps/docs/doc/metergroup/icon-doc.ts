import { Component } from '@angular/core';
import { MeterGroupModule } from '@exhaustive-ui/core/metergroup';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { cog, image, inbox, table } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'icon-doc',
    standalone: true,
    imports: [MeterGroupModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Icons can be displayed next to the labels instead of the default marker.</p>
        </app-docsectiontext>
        <div class="card">
            <p-meter-group [value]="value" aria-label="Storage usage" />
        </div>
        <app-code></app-code>
    `
})
export class IconDoc {
    value = [
        { label: 'Apps', color: '#34d399', value: 16, icon: table },
        { label: 'Messages', color: '#fbbf24', value: 8, icon: inbox },
        { label: 'Media', color: '#60a5fa', value: 24, icon: image },
        { label: 'System', color: '#c084fc', value: 10, icon: cog }
    ];
}
