import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';
import { IconGallery } from './icongallery';

@Component({
    selector: 'gallery-doc',
    standalone: true,
    imports: [AppDocSectionText, IconGallery],
    template: `
        <app-docsectiontext>
            <p>
                Every icon, in both styles and all variants. Hover an icon for the name of its constant. The gallery loads the data of all icons, about 55 KB compressed, only when it scrolls into view, so this page stays light; an app only bundles
                the icons it imports.
            </p>
        </app-docsectiontext>
        <div class="card">
            @defer (on viewport) {
                <icon-gallery />
            } @placeholder {
                <p class="text-muted-color">The gallery loads when it scrolls into view.</p>
            }
        </div>
    `
})
export class GalleryDoc {}
