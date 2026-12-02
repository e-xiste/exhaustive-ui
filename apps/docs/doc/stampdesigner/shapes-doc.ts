import { Component } from '@angular/core';
import { StampConfig, StampDesignerModule } from '@exhaustive-ui/core/stampdesigner';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'shapes-doc',
    standalone: true,
    imports: [StampDesignerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>shape</i> is <i>'round'</i>, <i>'oval'</i> or <i>'rectangle'</i>. <i>borderStyle</i> is <i>'single'</i>, <i>'double'</i> or <i>'dashed'</i>, <i>borderWidth</i> goes from 1 to 8, and <i>cornerRadius</i> rounds the corners of a
                rectangle, whose height follows its lines. A round or oval stamp has a ring between the curved texts and the centre, removed with <i>innerBorder</i> set to <i>false</i>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center items-center gap-8">
            <p-stamp [value]="round" />
            <p-stamp [value]="oval" style="width: 14rem" />
            <p-stamp [value]="rectangle" style="width: 15rem" />
        </div>
        <app-code></app-code>
    `
})
export class ShapesDoc {
    round: StampConfig = { shape: 'round', topText: 'ACME SAS', bottomText: 'PARIS', lines: ['ACME'], borderStyle: 'double' };

    oval: StampConfig = { shape: 'oval', topText: 'ACME SAS', bottomText: 'LOGISTICS', lines: ['SHIPPED'], borderStyle: 'single', borderWidth: 2.5, separator: 'dot' };

    rectangle: StampConfig = {
        shape: 'rectangle',
        topText: 'ACME SAS',
        lines: ['1 Example Street', '75000 Paris', 'Reg. No. 000 000 000'],
        borderStyle: 'dashed',
        borderWidth: 2,
        cornerRadius: 14,
        separator: 'none'
    };
}
