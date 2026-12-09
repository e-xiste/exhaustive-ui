import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';

@Component({
    selector: 'behavior-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>In a right-to-left context:</p>
            <ul>
                <li>layouts mirror: paddings, margins, overlays anchored to the start, the side submenus open on, table gridlines and the like use logical CSS properties;</li>
                <li>directional icons point the other way: submenu and tree chevrons, previous and next buttons, paginator and picklist arrows;</li>
                <li>
                    the horizontal arrow keys swap, as WAI-ARIA asks: ArrowLeft moves to the next tab, menu item, step or day, opens a submenu or expands a tree node, and increases a slider; ArrowRight does the reverse. This applies to Tabs, Menubar,
                    MegaMenu, TieredMenu, ContextMenu, PanelMenu, Tree, TreeTable, CascadeSelect, Steps, Dock, the Carousel indicators, InputOtp, Slider, Splitter and the DatePicker grids;
                </li>
                <li>the submenus of ContextMenu and TieredMenu open toward the inline end, and the dropdowns of Menubar stay in the viewport;</li>
                <li>user text placed next to library text, such as the label of a meter or the path of a folder, is isolated so that its own direction does not reorder the punctuation around it.</li>
            </ul>
            <p>The direction is read from the focused element, so overlays appended to the body follow the direction of the component that opened them.</p>
        </app-docsectiontext>
    `
})
export class BehaviorDoc {}
