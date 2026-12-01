import { Component, OnInit } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';
import { TieredMenuModule } from '@exhaustive-ui/core/tieredmenu';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { comments, copy, file, fileEdit, folderOpen, image, phone, plus, print, search, shareAlt, times, video } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'popup-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, TieredMenuModule, ButtonModule],
    template: `
        <app-docsectiontext>
            <p>Popup mode is enabled by adding <i>popup</i> property and calling <i>toggle</i> method with an event of the target.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-button label="Toggle" (click)="menu.toggle($event)" />
            <p-tiered-menu #menu [model]="items" [popup]="true" />
        </div>
        <app-code></app-code>
    `
})
export class PopupDoc implements OnInit {
    items: MenuItem[] | undefined;

    ngOnInit() {
        this.items = [
            {
                label: 'File',
                icon: file,
                items: [
                    {
                        label: 'New',
                        icon: plus,
                        items: [
                            {
                                label: 'Document',
                                icon: file
                            },
                            {
                                label: 'Image',
                                icon: image
                            },
                            {
                                label: 'Video',
                                icon: video
                            }
                        ]
                    },
                    {
                        label: 'Open',
                        icon: folderOpen
                    },
                    {
                        label: 'Print',
                        icon: print
                    }
                ]
            },
            {
                label: 'Edit',
                icon: fileEdit,
                items: [
                    {
                        label: 'Copy',
                        icon: copy
                    },
                    {
                        label: 'Delete',
                        icon: times
                    }
                ]
            },
            {
                label: 'Search',
                icon: search
            },
            {
                separator: true
            },
            {
                label: 'Share',
                icon: shareAlt,
                items: [
                    {
                        label: 'Slack',
                        icon: comments
                    },
                    {
                        label: 'Whatsapp',
                        icon: phone
                    }
                ]
            }
        ];
    }
}
