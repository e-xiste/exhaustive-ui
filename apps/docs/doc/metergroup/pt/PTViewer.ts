import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MeterGroupModule } from '@exhaustive-ui/core/metergroup';
import { cog, image, inbox, table } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'metergroup-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, MeterGroupModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-meter-group [value]="value" aria-label="Storage usage" />
        </app-docptviewer>
    `
})
export class PTViewer {
    value = [
        { label: 'Apps', color: '#34d399', value: 16, icon: table },
        { label: 'Messages', color: '#fbbf24', value: 8, icon: inbox },
        { label: 'Media', color: '#60a5fa', value: 24, icon: image },
        { label: 'System', color: '#c084fc', value: 10, icon: cog }
    ];

    docs = [
        {
            data: getPTOptions('MeterGroup'),
            key: 'MeterGroup'
        }
    ];
}
