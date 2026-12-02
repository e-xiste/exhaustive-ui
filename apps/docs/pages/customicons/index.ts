import { FontAwesomeDoc } from '@/doc/customicons/fontawesome-doc';
import { ImageDoc } from '@/doc/customicons/image-doc';
import { MaterialDoc } from '@/doc/customicons/material-doc';
import { SVGDoc } from '@/doc/customicons/svg-doc';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';
import { IconsSpaceTabs } from '@/pages/exhaustive-icons/icons-space-tabs';

@Component({
    standalone: true,
    imports: [AppDoc, IconsSpaceTabs],
    template: ` <app-icons-space-tabs />
        <app-doc docTitle="Custom Icons - ExhaustiveUI" header="Custom Icons" description="ExhaustiveUI components can be used with any icon library using the templating features." [docs]="docs" docType="page"></app-doc>`
})
export class CustomIconsDemo {
    docs = [
        {
            id: 'material',
            label: 'Material',
            component: MaterialDoc
        },
        {
            id: 'fontawesome',
            label: 'Font Awesome',
            component: FontAwesomeDoc
        },
        {
            id: 'svg',
            label: 'SVG',
            component: SVGDoc
        },
        {
            id: 'image',
            label: 'Image',
            component: ImageDoc
        }
    ];
}
