import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';

@Component({
    selector: 'rtl-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                For Arabic, Hebrew, Persian or Urdu, set <i>dir="rtl"</i> on the <i>html</i> element, or on a container. The components read the direction from the page, so there is nothing to configure: layouts mirror, directional icons point the
                other way, the horizontal arrow keys swap, and user text next to library text is isolated. Options that name a physical side, such as <i>position="left"</i> of Drawer, keep it.
            </p>
            <app-code [code]="code" [hideToggleCode]="true"></app-code>
            <p>The <a [routerLink]="'/guides/rtl'">RTL guide</a> details the behaviour, the exceptions, and the helpers for custom components.</p>
        </app-docsectiontext>
    `
})
export class RtlDoc {
    code: Code = {
        html: `<html lang="ar" dir="rtl">`
    };
}
