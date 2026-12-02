import { Component } from '@angular/core';
import { BarcodeModule } from '@exhaustive-ui/core/barcode';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'sizing-doc',
    standalone: true,
    imports: [BarcodeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>width</i> is the width of the narrowest bar, a module, in pixels: 2 by default. Whole pixels keep the edges sharp on screen. <i>height</i> is the height of the bars without the text, 80 pixels by default. <i>margin</i> is the quiet
                zone on each side, in modules; leave it to the default of the format, as scanners need that light space to find the bars. The SVG shrinks to the width of its container on small screens.
            </p>
            <p>
                <i>color</i> paints the bars and the text, <i>background</i> the background and the quiet zones; both accept any CSS color and default to the <i>barcode.foreground</i> and <i>barcode.background</i> design tokens, black on white in
                both color schemes. Scanners read the contrast between dark bars and a light background: keep the bars dark, avoid red bars, which laser scanners cannot see, and inverted colors.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-8">
            <p-barcode value="SMALL-01" [width]="1" [height]="40" [fontSize]="12" />
            <p-barcode value="LARGE-01" [width]="3" [height]="100" [fontSize]="20" />
            <div class="flex flex-wrap justify-center gap-8">
                <p-barcode value="4006381333931" format="ean13" color="#1e3a8a" background="#dbeafe" />
                <p-barcode value="96385074" format="ean8" color="#14532d" background="#f0fdf4" [margin]="10" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class SizingDoc {}
