import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { TagModule } from '@exhaustive-ui/core/tag';
import { user } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'tag-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, TagModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-tag [icon]="user" value="Primary"></p-tag>
        </app-docptviewer>
    `
})
export class PTViewer {
    user = user;

    docs = [
        {
            data: getPTOptions('Tag'),
            key: 'Tag'
        }
    ];
}
