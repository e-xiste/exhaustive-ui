import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ImageCropperModule } from '@exhaustive-ui/core/imagecropper';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [ButtonModule, ImageCropperModule, AppCode, AppDocSectionText],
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
                    <i class="pi pi-image !text-3xl" aria-hidden="true"></i>
                    <span>Choose a photo to crop</span>
                </ng-template>
                <ng-template #loading>
                    <i class="pi pi-spin pi-spinner !text-2xl" aria-hidden="true"></i>
                    <span>Preparing the photo…</span>
                </ng-template>
                <ng-template #error let-reload="reload">
                    <i class="pi pi-exclamation-circle !text-3xl" aria-hidden="true"></i>
                    <span>This photo is not available.</span>
                    <p-button label="Try again" size="small" severity="secondary" (onClick)="reload()" />
                </ng-template>
            </p-image-cropper>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    src = signal<string | null>(null);
}
