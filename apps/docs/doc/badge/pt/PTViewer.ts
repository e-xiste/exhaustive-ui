import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { BadgeModule } from '@exhaustive-ui/core/badge';
import { OverlayBadgeModule } from '@exhaustive-ui/core/overlaybadge';
import { bell } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'badge-pt-viewer',
    standalone: true,
    imports: [SvgIcon, CommonModule, AppDocPtViewer, BadgeModule, OverlayBadgeModule],
    template: `
        <app-docptviewer [docs]="docs">
            <div class="flex flex-wrap gap-8">
                <p-badge value="2"></p-badge>
                <p-overlay-badge value="3">
                    <svg pIcon [icon]="bell" style="font-size: 2rem"></svg>
                </p-overlay-badge>
            </div>
        </app-docptviewer>
    `
})
export class PTViewer {
    bell = bell;

    docs = [
        {
            data: getPTOptions('Badge'),
            key: 'Badge'
        },
        {
            data: getPTOptions('OverlayBadge'),
            key: 'OverlayBadge'
        }
    ];
}
