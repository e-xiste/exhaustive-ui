import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'toplayer-doc',
    standalone: true,
    imports: [AppDocSectionText, RouterModule],
    template: `
        <app-docsectiontext>
            <p>
                With the <i>topLayer</i> option of the configuration, the Drawer and its mask are shown in the browser top layer, in a native <i>dialog</i> element opened in place: with <i>showModal()</i> when it is modal, which makes the rest of the
                page inert, or as a popover otherwise. It is never clipped, and it shows above the page, a sticky header or a component of another library whatever its z-index, and above the dialogs opened before it. <i>appendTo</i>,
                <i>autoZIndex</i> and <i>baseZIndex</i> are not used then. Popover, ConfirmPopup, Tooltip, Toast, the Image preview, the Galleria full screen and Tour are not in the top layer yet: one opened from a modal Drawer is hidden behind it.
                The option is experimental and applies to the whole application, see the <a routerLink="/configuration" fragment="toplayer">Configuration</a>.
            </p>
        </app-docsectiontext>
    `
})
export class TopLayerDoc {}
