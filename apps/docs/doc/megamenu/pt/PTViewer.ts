import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MegaMenuModule } from '@exhaustive-ui/core/megamenu';
import { box, clock, mobile } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'megamenu-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, MegaMenuModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-mega-menu [model]="items" />
        </app-docptviewer>
    `
})
export class PTViewer {
    items = [
        {
            label: 'Furniture',
            icon: box,
            items: [
                [
                    {
                        label: 'Living Room',
                        items: [{ label: 'Accessories' }, { label: 'Armchair' }, { label: 'Coffee Table' }, { label: 'Couch' }, { label: 'TV Stand' }]
                    }
                ],
                [
                    {
                        label: 'Kitchen',
                        items: [{ label: 'Bar stool' }, { label: 'Chair' }, { label: 'Table' }]
                    },
                    {
                        label: 'Bathroom',
                        items: [{ label: 'Accessories' }]
                    }
                ]
            ]
        },
        {
            label: 'Electronics',
            icon: mobile,
            items: [
                [
                    {
                        label: 'Computer',
                        items: [{ label: 'Monitor' }, { label: 'Mouse' }, { label: 'Notebook' }, { label: 'Keyboard' }, { label: 'Printer' }, { label: 'Storage' }]
                    }
                ],
                [
                    {
                        label: 'Home Theater',
                        items: [{ label: 'Projector' }, { label: 'Speakers' }, { label: 'TVs' }]
                    }
                ]
            ]
        },
        {
            label: 'Sports',
            icon: clock,
            items: [
                [
                    {
                        label: 'Football',
                        items: [{ label: 'Kits' }, { label: 'Shoes' }, { label: 'Shorts' }, { label: 'Training' }]
                    }
                ],
                [
                    {
                        label: 'Running',
                        items: [{ label: 'Accessories' }, { label: 'Shoes' }, { label: 'T-Shirts' }, { label: 'Shorts' }]
                    }
                ]
            ]
        }
    ];

    docs = [
        {
            data: getPTOptions('MegaMenu'),
            key: 'MegaMenu'
        }
    ];
}
