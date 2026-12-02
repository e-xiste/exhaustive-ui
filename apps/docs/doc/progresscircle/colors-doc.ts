import { Component } from '@angular/core';
import { ProgressCircleModule } from '@exhaustive-ui/core/progresscircle';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'colors-doc',
    standalone: true,
    imports: [ProgressCircleModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>severity</i> colors the indicator: <i>secondary</i>, <i>success</i>, <i>info</i>, <i>warn</i>, <i>danger</i> or <i>contrast</i>, with a contrast of 3:1 or more against the background in both color schemes. <i>color</i> and
                <i>trackColor</i> take any CSS color, and <i>rounded</i> set to false draws square ends.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-8">
            <div class="flex flex-wrap justify-center items-center gap-6">
                <p-progress-circle [value]="65" ariaLabel="Primary" />
                <p-progress-circle [value]="65" severity="secondary" ariaLabel="Secondary" />
                <p-progress-circle [value]="65" severity="success" ariaLabel="Success" />
                <p-progress-circle [value]="65" severity="info" ariaLabel="Info" />
                <p-progress-circle [value]="65" severity="warn" ariaLabel="Warn" />
                <p-progress-circle [value]="65" severity="danger" ariaLabel="Danger" />
                <p-progress-circle [value]="65" severity="contrast" ariaLabel="Contrast" />
            </div>
            <div class="flex flex-wrap justify-center items-center gap-6">
                <p-progress-circle [value]="65" color="#7c3aed" trackColor="color-mix(in srgb, #7c3aed, transparent 80%)" ariaLabel="Custom colors" />
                <p-progress-circle [value]="65" [rounded]="false" ariaLabel="Square ends" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class ColorsDoc {}
