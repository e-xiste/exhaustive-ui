import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ImageCropperModule } from '@exhaustive-ui/core/imagecropper';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { exclamationCircle, image as imageIcon, spinner as spinnerIcon } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, ButtonModule, ImageCropperModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>empty</i> template replaces the message shown without an image, <i>loading</i> the spinner shown while it loads, and <i>error</i> the message shown when it can not be loaded; the error template receives the source and a
                <i>reload</i> function. <i>onImageLoad</i> gives the size of the image, and <i>onImageError</i> the failed source.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap gap-2">
                <p-button label="Load a photo" severity="secondary" outlined (onClick)="src.set('/demo/galleria/galleria3.jpg')" />
                <p-button label="Load a broken link" severity="secondary" outlined (onClick)="src.set('/demo/galleria/missing.jpg')" />
                <p-button label="Clear" severity="secondary" outlined (onClick)="src.set(null)" />
            </div>
            <p-image-cropper [src]="src()" ariaLabel="Crop with templates">
                <ng-template #empty>
                    <svg pIcon [icon]="imageIcon" class="!text-3xl" aria-hidden="true"></svg>
                    <span>Choose a photo to crop</span>
                </ng-template>
                <ng-template #loading>
                    <svg pIcon [icon]="spinnerIcon" spin class="!text-2xl" aria-hidden="true"></svg>
                    <span>Preparing the photo…</span>
                </ng-template>
                <ng-template #error let-reload="reload">
                    <svg pIcon [icon]="exclamationCircle" class="!text-3xl" aria-hidden="true"></svg>
                    <span>This photo is not available.</span>
                    <p-button label="Try again" size="small" severity="secondary" (onClick)="reload()" />
                </ng-template>
            </p-image-cropper>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    imageIcon = imageIcon;
    spinnerIcon = spinnerIcon;
    exclamationCircle = exclamationCircle;

    src = signal<string | null>(null);
}
