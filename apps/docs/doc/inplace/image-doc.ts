import { Component } from '@angular/core';
import { InplaceModule } from '@exhaustive-ui/core/inplace';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { image as imageIcon } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'image-doc',
    standalone: true,
    imports: [SvgIcon, AppDocSectionText, AppCodeModule, InplaceModule],
    template: `
        <app-docsectiontext>
            <p>Any content such as an image can be placed inside an Inplace.</p>
        </app-docsectiontext>
        <div class="card">
            <p-inplace>
                <ng-template #display>
                    <span class="inline-flex items-center gap-2">
                        <svg pIcon [icon]="imageIcon" style="vertical-align: middle"></svg>
                        <span class="ml-2">View Photo</span>
                    </span>
                </ng-template>
                <ng-template #content>
                    <img class="w-full sm:w-80 shadow-md" src="https://exhaustive-ui.com/demo/galleria/galleria5.jpg" alt="Nature" />
                </ng-template>
            </p-inplace>
        </div>
        <app-code></app-code>
    `
})
export class ImageDoc {
    imageIcon = imageIcon;
}
