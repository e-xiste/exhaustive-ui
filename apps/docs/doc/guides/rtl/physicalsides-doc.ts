import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'physicalsides-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Options that name a physical side keep it: a Drawer or Dock with <i>position="left"</i> stays on the left, as do <i>tooltipPosition</i>, the Galleria <i>indicatorsPosition</i>, the Tour placement and the Timeline <i>align</i>.
                Overlays positioned in page coordinates and centred boxes are not mirrored either.
            </p>
            <p>Canvases (Map, Diagram, ImageCropper) do not mirror, and their arrow keys move a shape in the direction of the arrow.</p>
        </app-docsectiontext>
    `
})
export class PhysicalSidesDoc {}
