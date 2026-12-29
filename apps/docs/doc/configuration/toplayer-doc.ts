import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'toplayer-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>topLayer</i> option shows the overlays of the application, such as the panel of a Select, in the browser top layer with the native
                <a href="https://developer.mozilla.org/en-US/docs/Web/API/Popover_API" target="_blank" rel="noopener noreferrer">Popover API</a>. An overlay then stays next to its target in the DOM, is never clipped by an <i>overflow</i> or
                <i>transform</i> ancestor and shows above every element of the page, such as a Dialog, a sticky header or a component of another library, whatever its z-index. Staying in place also keeps it usable inside a modal
                <i>dialog</i> element, which makes everything outside of it inert. <i>appendTo</i>, <i>autoZIndex</i> and <i>baseZIndex</i> are not used then; they are kept for browsers without the Popover API, which keep the legacy behaviour, so
                leaving them set is safe.
            </p>
            <p>
                The option applies to the whole application, not to one component, so that all the layered components stack the same way. The overlays keep their own outside click, escape key and focus handling, their events and their enter and leave
                motion, and they are still placed next to their target. Elements stacked with a z-index, such as a Tooltip, a Toast or a sticky header, are displayed below an overlay in the top layer: when the page scrolls, the overlay follows its
                target and can cover a sticky header the target has gone under. Server-side rendering outputs the same markup as the browser.
            </p>
            <p>
                Dialog, ConfirmDialog, DynamicDialog and Drawer are shown in the top layer too, with their mask, in a native <i>dialog</i> element opened in place: with <i>showModal()</i> when they are modal, which makes the rest of the page inert,
                or as a popover otherwise. They stack in the order they open, above the page and each other, and an overlay opened from one of them shows above it. Their escape key, which still closes only the topmost one, mask, focus handling,
                events and motion are unchanged; without <i>focusOnShow</i>, a modal one takes the focus itself, as the element focused before it is now inert. The page behind a modal one is inert, so a floating element of another library appended to
                the body cannot be used while it is open. On the server they render as without the option.
            </p>
            <p>
                Popover, ConfirmPopup, Tooltip, Toast, the Image preview, the Galleria full screen and Tour are not in the top layer yet: they keep their z-index, so they show below a Dialog or a Drawer in the top layer, and one opened from a modal
                Dialog or Drawer is hidden behind it and cannot be used. Keep them out of the modal ones, or leave the option off, until they move to the top layer.
            </p>
            <p>The option is experimental: the Popover API is Baseline only since January 2025, so it may still change or be removed in a minor release. It will become stable once it has had some use.</p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
    `
})
export class TopLayerDoc {
    code: Code = {
        typescript: `import { provideExhaustive } from '@exhaustive-ui/core/config';

export const appConfig: ApplicationConfig = {
    providers: [
        provideExhaustive({
            topLayer: true
        })
    ]
};`
    };
}
