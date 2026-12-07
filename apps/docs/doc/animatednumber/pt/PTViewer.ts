import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { AnimatedNumberModule } from '@exhaustive-ui/core/animatednumber';

@Component({
    selector: 'animatednumber-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, AnimatedNumberModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-animated-number [value]="1234.5" locale="en-US" [format]="{ style: 'currency', currency: 'USD' }" prefix="~" suffix=" / mo" class="text-3xl font-semibold" />
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('AnimatedNumber'), key: 'AnimatedNumber' }];
}
