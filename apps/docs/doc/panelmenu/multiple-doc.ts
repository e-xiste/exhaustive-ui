import { Component, OnInit } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { PanelMenu } from '@exhaustive-ui/core/panelmenu';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { checkCircle, cloud, cloudDownload, cloudUpload, desktop, file, filePdf, image, mobile, refresh, stop, tablet, users } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'multiple-doc',
    standalone: true,
    imports: [PanelMenu, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Only one single root menuitem can be active by default, enable <i>multiple</i> property to be able to open more than one items.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-panel-menu [model]="items" class="w-full md:w-80" [multiple]="true" />
        </div>
        <app-code></app-code>
    `
})
export class MultipleDoc implements OnInit {
    items: MenuItem[];

    ngOnInit() {
        this.items = [
            {
                label: 'Files',
                icon: file,
                items: [
                    {
                        label: 'Documents',
                        icon: file,
                        items: [
                            {
                                label: 'Invoices',
                                icon: filePdf,
                                items: [
                                    {
                                        label: 'Pending',
                                        icon: stop
                                    },
                                    {
                                        label: 'Paid',
                                        icon: checkCircle
                                    }
                                ]
                            },
                            {
                                label: 'Clients',
                                icon: users
                            }
                        ]
                    },
                    {
                        label: 'Images',
                        icon: image,
                        items: [
                            {
                                label: 'Logos',
                                icon: image
                            }
                        ]
                    }
                ]
            },
            {
                label: 'Cloud',
                icon: cloud,
                items: [
                    {
                        label: 'Upload',
                        icon: cloudUpload
                    },
                    {
                        label: 'Download',
                        icon: cloudDownload
                    },
                    {
                        label: 'Sync',
                        icon: refresh
                    }
                ]
            },
            {
                label: 'Devices',
                icon: desktop,
                items: [
                    {
                        label: 'Phone',
                        icon: mobile
                    },
                    {
                        label: 'Desktop',
                        icon: desktop
                    },
                    {
                        label: 'Tablet',
                        icon: tablet
                    }
                ]
            }
        ];
    }
}
