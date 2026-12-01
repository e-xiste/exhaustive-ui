import { DecimalPipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ImageCropperModule } from '@exhaustive-ui/core/imagecropper';
import { SliderModule } from '@exhaustive-ui/core/slider';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { arrowsH, refresh, replay, undo } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'controls-doc',
    standalone: true,
    imports: [DecimalPipe, FormsModule, ButtonModule, ImageCropperModule, SliderModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>zoom</i> and <i>rotation</i> are models, bound two-way with sliders here. The zoom stays between <i>minZoom</i> and <i>maxZoom</i>, 1 and 3 by default, and never below what keeps the crop area covered: a rotated image zooms in by
                itself. The <i>rotate</i> method turns the image by a number of degrees and keeps the rotation between -180 and 180; <i>flipHorizontal</i> and <i>flipVertical</i> mirror it, and <i>reset</i> brings everything back.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-image-cropper #cropper src="/demo/galleria/galleria1.jpg" [(zoom)]="zoom" [(rotation)]="rotation" [(flipHorizontal)]="flipped" ariaLabel="Crop with the controls" />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div class="flex flex-col gap-3">
                    <span id="zoom-label" class="text-sm font-medium">Zoom {{ zoom * 100 | number: '1.0-0' }}%</span>
                    <p-slider [(ngModel)]="zoom" [min]="1" [max]="3" [step]="0.01" ariaLabelledBy="zoom-label" />
                </div>
                <div class="flex flex-col gap-3">
                    <span id="rotation-label" class="text-sm font-medium">Rotation {{ rotation | number: '1.0-0' }}°</span>
                    <p-slider [(ngModel)]="rotation" [min]="-180" [max]="180" ariaLabelledBy="rotation-label" />
                </div>
            </div>
            <div class="flex flex-wrap gap-2">
                <p-button [icon]="replay" severity="secondary" outlined ariaLabel="Rotate left" (onClick)="cropper.rotate(-90)" />
                <p-button [icon]="refresh" severity="secondary" outlined ariaLabel="Rotate right" (onClick)="cropper.rotate(90)" />
                <p-button [icon]="arrowsH" label="Mirror" severity="secondary" outlined (onClick)="flipped = !flipped" />
                <p-button [icon]="undo" label="Reset" severity="secondary" outlined (onClick)="cropper.reset()" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class ControlsDoc {
    replay = replay;
    refresh = refresh;
    arrowsH = arrowsH;
    undo = undo;

    zoom = 1;

    rotation = 0;

    flipped = false;
}
