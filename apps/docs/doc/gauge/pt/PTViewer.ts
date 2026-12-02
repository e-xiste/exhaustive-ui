import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { GaugeModule, GaugeRange } from '@exhaustive-ui/core/gauge';

@Component({
    selector: 'gauge-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, GaugeModule],
    template: `
        <app-docptviewer [docs]="docs">
            <div class="flex flex-wrap justify-center gap-6">
                <p-gauge [value]="72" [ranges]="ranges" label="Arc" />
                <p-gauge type="radial" [value]="72" [ranges]="ranges" label="Radial" />
                <p-gauge type="linear" orientation="vertical" [value]="72" [ranges]="ranges" size="12rem" label="Linear" />
            </div>
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('Gauge'), key: 'Gauge' }];

    ranges: GaugeRange[] = [
        { from: 0, to: 60, label: 'Normal' },
        { from: 60, to: 85, label: 'High' },
        { from: 85, to: 100, label: 'Critical' }
    ];
}
