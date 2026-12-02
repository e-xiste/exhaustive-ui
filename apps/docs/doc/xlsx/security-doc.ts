import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';

@Component({
    selector: 'security-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The workbook never contains a formula. A text that starts like one, with <i>=</i>, <i>+</i>, <i>-</i>, <i>&#64;</i>, a tab or a carriage return, is written as text and marked as such, like the leading apostrophe of Excel: data typed
                by users, such as <i>=HYPERLINK(...)</i>, is displayed and never run, even when the cell is edited.
            </p>
            <p>
                The text is escaped for XML and loses the control characters XML cannot hold; a text longer than the 32,767 characters of a cell is cut. Every part of the file is generated in the browser: no data is sent anywhere and no script or
                macro is included.
            </p>
        </app-docsectiontext>
    `
})
export class SecurityDoc {}
