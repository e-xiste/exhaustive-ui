import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ContextMenuModule } from '@exhaustive-ui/core/contextmenu';
import { comment, copy, fileEdit, send, shareAlt } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'contextmenu-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, ContextMenuModule],
    template: `
        <app-docptviewer [docs]="docs">
            <img #image src="https://exhaustive-ui.com/demo/nature/nature2.jpg" alt="Logo" aria-haspopup="true" class="w-full md:w-80 rounded-sm shadow-lg" (contextmenu)="cm.show($event)" />
            <p-context-menu #cm [target]="image" [model]="items" />
        </app-docptviewer>
    `
})
export class PTViewer {
    items = [
        {
            label: 'Copy',
            icon: copy
        },
        {
            label: 'Rename',
            icon: fileEdit
        },
        {
            separator: true
        },
        {
            label: 'Share',
            icon: shareAlt,
            items: [
                {
                    label: 'Facebook',
                    icon: send
                },
                {
                    label: 'Twitter',
                    icon: comment
                }
            ]
        }
    ];

    docs = [
        {
            data: getPTOptions('ContextMenu'),
            key: 'ContextMenu'
        }
    ];
}
