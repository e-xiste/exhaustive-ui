import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SliderModule } from '@exhaustive-ui/core/slider';
import { StampConfig, StampDesignerModule } from '@exhaustive-ui/core/stampdesigner';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'ink-doc',
    standalone: true,
    imports: [FormsModule, StampDesignerModule, SliderModule, ToggleSwitchModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>color</i> is an ink preset, <i>'blue'</i>, <i>'red'</i>, <i>'black'</i>, <i>'green'</i> or <i>'violet'</i>, or a hexadecimal, <i>rgb()</i> or <i>hsl()</i> color; any other value falls back to blue. The ink is data, not theme: it
                stays the same in the dark color scheme. <i>opacity</i> and <i>rotation</i> give a hand-applied look, and <i>texture</i> wears the ink with an SVG filter, whose pattern comes from <i>textureSeed</i>: the same stamp always looks the
                same, on the screen, on the server and in the exports.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col md:flex-row gap-8 items-center justify-center">
            <div class="flex flex-wrap justify-center gap-6">
                @for (ink of inks; track ink) {
                    <p-stamp [value]="stampOf(ink)" style="width: 8rem" />
                }
            </div>
            <div class="flex flex-col gap-4 w-full md:w-64">
                <div class="flex items-center gap-2">
                    <p-toggle-switch inputId="ink-texture" [(ngModel)]="texture" />
                    <label for="ink-texture">Worn ink</label>
                </div>
                <div class="flex flex-col gap-3">
                    <span id="ink-wear">Wear: {{ intensity }}%</span>
                    <p-slider [(ngModel)]="intensity" [min]="0" [max]="100" ariaLabelledBy="ink-wear" />
                </div>
                <div class="flex flex-col gap-3">
                    <span id="ink-rotation">Rotation: {{ rotation }}°</span>
                    <p-slider [(ngModel)]="rotation" [min]="-30" [max]="30" ariaLabelledBy="ink-rotation" />
                </div>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class InkDoc {
    inks = ['blue', 'red', 'black', 'green', 'violet', '#b45309'];

    texture = true;

    intensity = 50;

    rotation = -6;

    stampOf(color: string): StampConfig {
        return { topText: 'ACME SAS', bottomText: 'ARCHIVES', lines: ['FILED'], color, texture: this.texture, textureIntensity: this.intensity / 100, textureSeed: color.length, rotation: this.rotation };
    }
}
