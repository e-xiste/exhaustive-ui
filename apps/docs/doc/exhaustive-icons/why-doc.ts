import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'why-doc',
    standalone: true,
    imports: [AppDocSectionText, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                <i>&#64;exhaustive-ui/icons</i> is the SVG icon set of ExhaustiveUI: 278 icons drawn on a 24×24 grid in two styles, Round and Sharp, each with Light, Regular, Bold and Solid variants. An icon is a constant holding one SVG path, and
                the <i>p-icon</i> component of <i>&#64;exhaustive-ui/core/icon</i> draws it as inline SVG.
            </p>
            <ul>
                <li><b>No font and no extra request</b>: an app ships only the icons it imports, inside its JavaScript, instead of the whole font file and its stylesheet.</li>
                <li><b>No render-blocking CSS</b>: the few lines of CSS of the component are added by Angular with the component, and inlined in the page with SSR.</li>
                <li><b>No layout shift</b>: the svg has its size as attributes (<i>1em</i>), so it takes its final place before any CSS or font loads, and never flashes as an empty box or a missing glyph.</li>
                <li><b>Follows the text</b>: size, color and, with Tailwind, the stroke weight come from the surrounding text.</li>
                <li><b>Typed</b>: a missing icon is a compile error, and editors show a preview of each icon.</li>
            </ul>
            <p>The <a [routerLink]="'/icons'">OpenNG Icons</a> font stays available and supported; the two can be used side by side during a migration.</p>
        </app-docsectiontext>
    `
})
export class WhyDoc {}
