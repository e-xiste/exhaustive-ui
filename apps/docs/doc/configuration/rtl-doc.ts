import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';

@Component({
    selector: 'rtl-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                Components follow the direction of the page. For Arabic, Hebrew, Persian or Urdu, set <i>dir="rtl"</i> on the <i>html</i> element, or on any container to render only a part of the page right-to-left. There is nothing to configure in
                ExhaustiveUI: components read the direction from the computed style, so changing <i>dir</i> at runtime takes effect at once.
            </p>
        </app-docsectiontext>
        <app-code [code]="htmlCode" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>In a right-to-left context:</p>
            <ul>
                <li>layouts mirror: paddings, margins, overlays anchored to the start, the side submenus open on, table gridlines and the like use logical CSS properties;</li>
                <li>directional icons point the other way: submenu and tree chevrons, previous and next buttons, paginator and picklist arrows;</li>
                <li>the horizontal arrow keys swap, as WAI-ARIA asks: ArrowLeft moves to the next tab, menu item, step or day, opens a submenu or expands a tree node, and increases a slider; ArrowRight does the reverse;</li>
                <li>user text placed next to library text, such as the label of a meter, is isolated so that its own direction does not reorder the punctuation around it.</li>
            </ul>
            <p>
                Options that name a physical side keep it: a Drawer or Dock with <i>position="left"</i> stays on the left, as do <i>tooltipPosition</i>, the Galleria <i>indicatorsPosition</i> and the Timeline <i>align</i>. Canvases (Map, Diagram,
                ImageCropper) do not mirror either, and their arrow keys move a shape in the direction of the arrow.
            </p>
            <p>Custom components can use the same helpers as the library to handle the arrow keys:</p>
        </app-docsectiontext>
        <app-code [code]="keyCode" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                Contributors: the component styles use logical properties (<i>inset-inline-start</i>, <i>margin-inline-end</i>, <i>padding-inline-start</i>, <i>border-inline-end</i>, <i>border-start-start-radius</i>, <i>text-align: start</i>...).
                <i>pnpm rtl:check</i>, run by the CI, fails on a physical declaration (<i>left</i>, <i>margin-right</i>, <i>text-align: left</i>, a four-value <i>padding</i> whose left and right differ...) in packages/styles/src and the component
                style folders, unless the side is really physical and the line says why with an allow comment. On the docs dev server, add <i>?dir=rtl</i> to a page URL to render it right-to-left, and <i>pnpm rtl:screenshots</i> captures a set of
                pages in that mode.
            </p>
        </app-docsectiontext>
        <app-code [code]="allowCode" [hideToggleCode]="true"></app-code>
    `
})
export class RtlDoc {
    htmlCode: Code = {
        html: `<html lang="ar" dir="rtl">`
    };

    keyCode: Code = {
        typescript: `import { logicalArrowKey } from '@exhaustive-ui/core/utils';

onKeyDown(event: KeyboardEvent) {
    // ArrowLeft in RTL comes back as ArrowRight: the key that means "next"
    switch (logicalArrowKey(event.code, event.target as Element)) {
        case 'ArrowRight':
            this.next();
            break;
        case 'ArrowLeft':
            this.previous();
            break;
    }
}`
    };

    allowCode: Code = {
        scss: `.p-dock-left {
    left: 0; /* rtl-physical: position="left" is a physical side */
}`
    };
}
