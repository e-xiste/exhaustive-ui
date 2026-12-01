import { Component } from '@angular/core';
import { OverlayBadgeModule } from '@exhaustive-ui/core/overlaybadge';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { bell, calendar, envelope } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'overlay-doc',
    standalone: true,
    imports: [SvgIcon, OverlayBadgeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>A badge can be added to any element by encapsulating the content with the <i>OverlayBadge</i> component.</p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center gap-6">
            <p-overlay-badge value="2">
                <svg pIcon [icon]="bell" style="font-size: 2rem"></svg>
            </p-overlay-badge>
            <p-overlay-badge value="4" severity="danger">
                <svg pIcon [icon]="calendar" style="font-size: 2rem"></svg>
            </p-overlay-badge>
            <p-overlay-badge severity="danger">
                <svg pIcon [icon]="envelope" style="font-size: 2rem"></svg>
            </p-overlay-badge>
        </div>
        <app-code></app-code>
    `
})
export class OverlayDoc {
    bell = bell;
    calendar = calendar;
    envelope = envelope;
}
