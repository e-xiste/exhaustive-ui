import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { Button } from '@exhaustive-ui/core/button';
import { ColorPicker } from '@exhaustive-ui/core/colorpicker';
import { FileUpload, FileUploadHandlerEvent, FileUploadModule } from '@exhaustive-ui/core/fileupload';
import { ImageCropper, ImageCropperSource } from '@exhaustive-ui/core/imagecropper';
import { RadioButton } from '@exhaustive-ui/core/radiobutton';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { upload } from '@exhaustive-ui/icons/round';
import { TODAY } from '../data/dashboard-data';
import { CURRENT_LOGO, SHOP_NAME } from './settings.data';

type Density = 'comfortable' | 'compact';

@Component({
    selector: 'dashboard-settings-appearance',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, Button, ColorPicker, FileUploadModule, ImageCropper, RadioButton, SelectButton],
    styles: `
        .st-look {
            display: grid;
            grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
            gap: 22px;
            margin-top: 14px;
        }
        @media (max-width: 900px) {
            .st-look {
                grid-template-columns: minmax(0, 1fr);
            }
        }
        .st-section-title {
            margin: 0 0 8px;
            font-size: 14px;
            font-weight: 700;
        }
        .st-cropper {
            display: block;
            height: 16rem;
            margin: 10px 0;
            border-radius: 12px;
            overflow: hidden;
        }
        .st-logo-actions {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 10px;
        }
        .st-options {
            display: flex;
            flex-direction: column;
            gap: 18px;
        }
        .st-inline {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .st-radios {
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin: 0;
            padding: 0;
            border: 0;
        }
        .st-radios legend {
            margin-bottom: 8px;
            padding: 0;
            font-size: 14px;
            font-weight: 700;
        }
        .st-radio {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .st-preview {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-top: 4px;
            border: 1px solid var(--dash-line-strong);
            border-radius: 14px;
        }
        .st-preview img {
            width: 48px;
            height: 48px;
            border-radius: 10px;
            object-fit: cover;
        }
        .st-preview-button {
            margin-left: auto;
            border: 0;
            border-radius: 999px;
            color: #fff;
            font-weight: 700;
            font-size: 12.5px;
            text-shadow: 0 1px 1px rgb(0 0 0 / 45%);
            cursor: default;
        }
    `,
    template: `
        <h2 class="dash-card-title">Appearance</h2>
        <p class="dash-card-subtitle">How the web shop and the back office look. Preview only: this demo keeps its theme.</p>
        <div class="st-look">
            <div>
                <h3 class="st-section-title" id="st-logo-title">Logo</h3>
                <div class="st-logo-actions">
                    <p-file-upload mode="basic" name="logo" accept="image/*" [maxFileSize]="5000000" [auto]="true" [customUpload]="true" chooseLabel="Upload a new logo" [chooseIcon]="upload" (uploadHandler)="pickLogo($event, uploader)" #uploader />
                    <span class="dash-muted">PNG, JPG or SVG, up to 5 MB.</span>
                </div>
                <p-image-cropper #cropper class="st-cropper" [src]="logoSource()" [aspectRatio]="1" cropShape="round" alt="Shop logo" ariaLabelledBy="st-logo-title" />
                <div class="st-logo-actions">
                    <p-button label="Use this crop" size="small" [rounded]="true" (onClick)="applyLogo()" />
                    <span class="dash-muted">Drag to move, scroll or pinch to zoom.</span>
                </div>
            </div>

            <div class="st-options">
                <div>
                    <h3 class="st-section-title"><label for="st-accent">Accent colour</label></h3>
                    <div class="st-inline">
                        <p-color-picker inputId="st-accent" [(ngModel)]="accent" appendTo="body" />
                        <span class="dash-strong">{{ accent() }}</span>
                    </div>
                </div>
                <div>
                    <h3 class="st-section-title" id="st-density">Density</h3>
                    <p-select-button [options]="densities" [(ngModel)]="density" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="st-density" />
                </div>
                <fieldset class="st-radios">
                    <legend>Date format</legend>
                    @for (format of dateFormats; track format.value) {
                        <div class="st-radio">
                            <p-radio-button name="st-date-format" [inputId]="'st-date-' + format.value" [value]="format.value" [(ngModel)]="dateFormat" />
                            <label [for]="'st-date-' + format.value">{{ format.label }}</label>
                        </div>
                    }
                </fieldset>
                <div>
                    <h3 class="st-section-title">Preview</h3>
                    <div class="st-preview" [style.padding]="density() === 'compact' ? '8px 10px' : '14px 16px'">
                        <img [src]="logoPreview()" alt="" />
                        <div>
                            <div class="dash-strong">{{ shopName }}</div>
                            <div class="dash-muted">Order MS-10432, {{ previewDate() }}</div>
                        </div>
                        <span class="st-preview-button" aria-hidden="true" [style.background]="accent()" [style.padding]="density() === 'compact' ? '6px 12px' : '9px 16px'">Shop now</span>
                    </div>
                </div>
                <div>
                    <p-button label="Save appearance" [rounded]="true" (onClick)="save()" />
                </div>
            </div>
        </div>
    `
})
export class SettingsAppearance {
    private readonly messages = inject(MessageService);
    private readonly cropper = viewChild.required<ImageCropper>('cropper');

    readonly upload = upload;
    readonly shopName = SHOP_NAME;
    readonly logoSource = signal<ImageCropperSource>(CURRENT_LOGO);
    readonly logoPreview = signal<string>(CURRENT_LOGO);
    readonly accent = signal('#2f4fd8');
    readonly density = signal<Density>('comfortable');
    readonly dateFormat = signal('dmy');

    readonly densities = [
        { label: 'Comfortable', value: 'comfortable' },
        { label: 'Compact', value: 'compact' }
    ];

    readonly dateFormats = [
        { label: '08/12/2026 (day first)', value: 'dmy' },
        { label: '12/08/2026 (month first)', value: 'mdy' },
        { label: '2026-12-08 (ISO)', value: 'iso' },
        { label: '8 December 2026', value: 'long' }
    ];

    readonly previewDate = computed(() => {
        const d = String(TODAY.getDate()).padStart(2, '0');
        const m = String(TODAY.getMonth() + 1).padStart(2, '0');
        const y = TODAY.getFullYear();
        switch (this.dateFormat()) {
            case 'mdy':
                return `${m}/${d}/${y}`;
            case 'iso':
                return `${y}-${m}-${d}`;
            case 'long':
                return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(TODAY);
            default:
                return `${d}/${m}/${y}`;
        }
    });

    pickLogo(event: FileUploadHandlerEvent, uploader: FileUpload) {
        const file = event.files[0];
        if (file) this.logoSource.set(file);
        uploader.clear();
    }

    async applyLogo() {
        this.logoPreview.set(await this.cropper().getCroppedDataUrl({ type: 'image/png' }));
        this.messages.add({ severity: 'info', summary: 'Logo cropped', detail: 'See it in the preview. Save to publish it.', life: 3000 });
    }

    save() {
        this.messages.add({ severity: 'success', summary: 'Appearance saved', detail: 'The web shop shows the new look within a minute.', life: 3000 });
    }
}
