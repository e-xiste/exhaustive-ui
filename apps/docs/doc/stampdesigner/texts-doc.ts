import { Component } from '@angular/core';
import { StampConfig, StampDesignerModule } from '@exhaustive-ui/core/stampdesigner';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'texts-doc',
    standalone: true,
    imports: [StampDesignerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>topText</i> follows the top arc and <i>bottomText</i> the bottom arc, read from left to right, with a <i>separator</i> between them: <i>'star'</i>, <i>'dot'</i>, <i>'diamond'</i> or <i>'none'</i>. The texts fit their room: a long
                curved text gets a smaller font, a long centre line shrinks to the width of the circle at its height, and many lines shrink together. The size is the same on the server and in every browser, so no text ever overflows.
                <i>textScale</i> makes the automatic sizes larger or smaller, and <i>topFontSize</i>, <i>centerFontSize</i> and <i>bottomFontSize</i> set them, still within the room they have.
            </p>
            <p>
                The <i>date</i> line shows an ISO date in <i>dateFormat</i>, with <i>dateLabel</i> around it, like "Received on {{ '{' }}date{{ '}' }}". Arabic and Hebrew texts keep their reading order. <i>fontFamily</i> picks one of the system fonts
                of <i>STAMP_FONTS</i>, or any CSS font family.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center items-center gap-8">
            <p-stamp [value]="long" />
            <p-stamp [value]="dated" style="width: 14rem" />
            <p-stamp [value]="rtl" />
        </div>
        <app-code></app-code>
    `
})
export class TextsDoc {
    long: StampConfig = {
        topText: 'ACME INTERNATIONAL TRADING COMPANY',
        bottomText: 'EST. 1999',
        lines: ['ACME', '1 Example Street, 75000 Paris', 'Reg. No. 000 000 000'],
        separator: 'diamond',
        fontFamily: 'serif',
        color: 'violet'
    };

    dated: StampConfig = { shape: 'oval', topText: 'RECEIVED', bottomText: 'ACME SAS', date: '2026-12-02', dateLabel: 'on {date}', dateFormat: 'd MMM yyyy', separator: 'star', fontFamily: 'mono' };

    rtl: StampConfig = { topText: 'شركة أكمي', bottomText: 'باريس', lines: ['مدفوع'], color: 'green', separator: 'dot' };
}
