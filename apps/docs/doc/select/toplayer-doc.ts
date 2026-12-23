import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'toplayer-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, RouterModule],
    template: `
        <app-docsectiontext>
            <p>
                By default the overlay is positioned in the page: an ancestor with <i>overflow: hidden</i> or a <i>transform</i> clips it unless <i>appendTo</i> moves it to the body, and an element with a higher z-index, such as a sticky header or a
                component of another library, covers it. With the <i>topLayer</i> option of the configuration, the overlay is shown in the browser top layer instead, above the rest of the page and without <i>appendTo</i> or z-index. Use it when
                Selects are inside clipping or scrolling containers, Dialogs or the overlays of another library. Popover, ConfirmPopup, Tooltip, Toast, the Image preview, the Galleria full screen and Tour are not in the top layer yet. The option is
                experimental and applies to every overlay of the application, see the <a routerLink="/configuration" fragment="toplayer">Configuration</a>.
            </p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
    `
})
export class TopLayerDoc {
    code: Code = {
        typescript: `provideExhaustive({ topLayer: true })`
    };
}
