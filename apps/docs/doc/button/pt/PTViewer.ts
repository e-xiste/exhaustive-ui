import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { user } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'button-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, ButtonModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-button label="Profile" [icon]="user" severity="secondary" badge="2" badgeSeverity="contrast" />
        </app-docptviewer>
    `
})
export class PTViewer {
    user = user;

    docs = [
        {
            data: getPTOptions('Button'),
            key: 'Button'
        }
    ];
}
