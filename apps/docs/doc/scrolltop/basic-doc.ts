import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';
import { ScrollTop, ScrollTopModule } from '@exhaustive-ui/core/scrolltop';
import { angleDown } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [SvgIcon, AppDocSectionText, AppCode, ScrollTopModule],
    template: `
        <app-docsectiontext>
            <p>ScrollTop listens window scroll by default.</p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center">
            <p>Scroll down the page to display the ScrollTo component.</p>
            <svg pIcon [icon]="angleDown" class="animate-fadeout animate-duration-1000 animate-infinite" style="fontsize: 2rem; margin-bottom: 30rem"></svg>
            <p-scroll-top buttonAriaLabel="Scroll to top" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    angleDown = angleDown;
}
