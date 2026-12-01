import { Component } from '@angular/core';
import { ImageModule } from '@exhaustive-ui/core/image';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { search } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, AppDocSectionText, AppCodeModule, ImageModule],
    template: `
        <app-docsectiontext>
            <p>An eye icon is displayed by default when the image is hovered in preview mode. Use the <i>indicator</i> template for custom content.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-image src="https://exhaustive-ui.com/demo/galleria/galleria11.jpg" [preview]="true" alt="Image" width="250">
                <ng-template #indicator>
                    <svg pIcon [icon]="search"></svg>
                </ng-template>
                <ng-template #image>
                    <img src="https://exhaustive-ui.com/demo/galleria/galleria11.jpg" alt="image" width="250" />
                </ng-template>
                <ng-template #preview let-style="style" let-previewCallback="previewCallback">
                    <img src="https://exhaustive-ui.com/demo/galleria/galleria11.jpg" alt="image" [style]="style" (click)="previewCallback()" />
                </ng-template>
            </p-image>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    search = search;
}
