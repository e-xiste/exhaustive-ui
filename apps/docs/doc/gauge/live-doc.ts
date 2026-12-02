import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GaugeModule, GaugeRange } from '@exhaustive-ui/core/gauge';
import { SliderModule } from '@exhaustive-ui/core/slider';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'live-doc',
    standalone: true,
    imports: [GaugeModule, SliderModule, ToggleSwitchModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The gauge follows its <i>value</i>: the arc, the needle and the pointer move smoothly to the new value. <i>animate</i> set to false removes the transition, which is also disabled when the user prefers reduced motion. Move the slider
                to change the value of the three gauges.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-8">
            <div class="flex flex-wrap items-center justify-center gap-6 w-full max-w-xl">
                <p-slider [ngModel]="value()" (ngModelChange)="value.set($event)" ariaLabel="Value" class="flex-1 min-w-48" />
                <div class="flex items-center gap-2">
                    <p-toggle-switch inputId="gauge-live-animate" [ngModel]="animate()" (ngModelChange)="animate.set($event)" />
                    <label for="gauge-live-animate">Animate</label>
                </div>
            </div>
            <div class="flex flex-wrap items-center justify-center gap-8 w-full">
                <p-gauge [value]="value()" [ranges]="ranges" [animate]="animate()" label="Arc" />
                <p-gauge type="radial" [value]="value()" [ranges]="ranges" [animate]="animate()" label="Radial" />
                <p-gauge type="linear" orientation="vertical" [value]="value()" [ranges]="ranges" [animate]="animate()" size="14rem" label="Linear" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class LiveDoc {
    value = signal(40);

    animate = signal(true);

    ranges: GaugeRange[] = [
        { from: 0, to: 50, label: 'Low' },
        { from: 50, to: 80, label: 'Medium' },
        { from: 80, to: 100, label: 'High' }
    ];
}
