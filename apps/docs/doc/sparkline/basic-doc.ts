import { Component } from '@angular/core';
import { SparklineModule } from '@exhaustive-ui/core/sparkline';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [SparklineModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Sparkline draws its <i>data</i>, an array of numbers, as a small chart the size of a word, in pure SVG. It is <i>6em</i> wide and <i>1.5em</i> high by default, so it follows the font size of the text around it; <i>width</i> and
                <i>height</i> take any CSS length or a number of pixels, and the chart stretches to any width, <i>100%</i> included. It is rendered on the server.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p class="m-0">Weekly downloads <p-sparkline [data]="data" ariaLabel="Weekly downloads" /> 2,410 this week.</p>
            <p class="m-0 text-2xl">Larger text <p-sparkline [data]="data" ariaLabel="Weekly downloads, larger" /> grows with it.</p>
            <p-sparkline [data]="data" width="100%" height="4rem" ariaLabel="Weekly downloads, full width" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    data = [1210, 1340, 1180, 1520, 1610, 1490, 1870, 1760, 2050, 1980, 2240, 2410];
}
