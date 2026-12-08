import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal, viewChild } from '@angular/core';
import { MessageService, MenuItem } from '@exhaustive-ui/core/api';
import { Breadcrumb } from '@exhaustive-ui/core/breadcrumb';
import { Button } from '@exhaustive-ui/core/button';
import { Dialog } from '@exhaustive-ui/core/dialog';
import { createMemoryFileProvider, FileManager, FileManagerFileOpenEvent, FileManagerItem, FileManagerModule } from '@exhaustive-ui/core/filemanager';
import { FileUpload, FileUploadHandlerEvent, FileUploadModule } from '@exhaustive-ui/core/fileupload';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { ImageEditorModule, ImageEditorSaveEvent, ImageEditorSource } from '@exhaustive-ui/core/imageeditor';
import { MediaPlayerModule } from '@exhaustive-ui/core/mediaplayer';
import { MeterGroup } from '@exhaustive-ui/core/metergroup';
import { PDFVIEWER_OPTIONS, PdfViewerModule, PdfViewerSource } from '@exhaustive-ui/core/pdfviewer';
import { SignaturePad, SignaturePadModule } from '@exhaustive-ui/core/signaturepad';
import { cloudUpload } from '@exhaustive-ui/icons/round';
import { FILE_TREE, PREVIEW_SOURCES, STORAGE_QUOTA } from './files.data';

type PreviewKind = 'pdf' | 'image' | 'video';

interface Preview {
    item: FileManagerItem;
    kind: PreviewKind;
    src: string | Blob;
    objectUrl?: string;
}

interface Usage {
    photos: number;
    videos: number;
    documents: number;
}

const formatSize = (bytes: number) => {
    if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
    if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

const kindOf = (item: FileManagerItem): PreviewKind | null => {
    const mime = item.mimeType ?? '';
    if (mime === 'application/pdf' || item.name.toLowerCase().endsWith('.pdf')) return 'pdf';
    if (mime.startsWith('image/')) return 'image';
    if (mime.startsWith('video/')) return 'video';
    return null;
};

@Component({
    selector: 'dashboard-files-page',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Breadcrumb, Button, Dialog, FileManagerModule, FileUploadModule, SvgIcon, ImageEditorModule, MediaPlayerModule, MeterGroup, PdfViewerModule, SignaturePadModule],
    providers: [{ provide: PDFVIEWER_OPTIONS, useValue: { workerSrc: '/assets/pdfjs/pdf.worker.min.mjs' } }],
    styles: `
        .fl-layout {
            align-items: start;
        }
        .fl-side {
            display: flex;
            flex-direction: column;
            gap: 18px;
            min-width: 0;
        }
        .fl-manager {
            display: block;
            height: 32rem;
            margin-top: 14px;
        }
        .fl-storage-total {
            display: flex;
            align-items: baseline;
            gap: 8px;
            margin: 12px 0 14px;
        }
        .fl-storage-total .dash-big {
            font-size: 26px;
        }
        .fl-pad {
            display: block;
            margin-top: 12px;
        }
        .fl-sign-actions {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 10px;
            margin-top: 12px;
        }
        .fl-upload {
            margin-top: 14px;
        }
        .fl-drop {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            padding: 22px 12px;
            color: var(--dash-muted);
            text-align: center;
        }
        .fl-drop svg {
            width: 2rem;
            height: 2rem;
            color: var(--dash-primary);
        }
        .fl-preview-crumb {
            margin-bottom: 12px;
        }
        .fl-preview-body {
            height: min(70vh, 42rem);
        }
        .fl-preview-body > * {
            height: 100%;
        }
        .fl-video {
            display: flex;
            align-items: center;
            justify-content: center;
            height: auto;
        }
        .fl-video p-media-player {
            width: 100%;
        }
    `,
    template: `
        <div class="dash-page-head">
            <div>
                <h1>Files</h1>
                <p>Invoices, product sheets, photos, contracts and videos of the shop, in one place.</p>
            </div>
        </div>

        <section class="dash-grid fl-layout">
            <article class="dash-card dash-span-2" aria-labelledby="fl-manager-title">
                <div class="dash-card-head">
                    <div>
                        <h2 class="dash-card-title" id="fl-manager-title">Shop files</h2>
                        <p class="dash-card-subtitle">Double-click a PDF, a photo or a video to open it.</p>
                    </div>
                </div>
                <p-file-manager
                    #manager
                    class="fl-manager"
                    [provider]="provider"
                    [(path)]="path"
                    view="list"
                    locale="en-GB"
                    ariaLabelledBy="fl-manager-title"
                    (onFileOpen)="open($event)"
                    (onUpload)="recount()"
                    (onDelete)="recount()"
                    (onCopy)="recount()"
                    (onMove)="recount()"
                />
            </article>

            <div class="fl-side">
                <article class="dash-card" aria-labelledby="fl-storage-title">
                    <h2 class="dash-card-title" id="fl-storage-title">Storage</h2>
                    <p class="dash-card-subtitle">Included in your plan: {{ quota }}</p>
                    <div class="fl-storage-total">
                        <span class="dash-big">{{ usedLabel() }}</span>
                        <span class="dash-muted">used, {{ freeLabel() }} free</span>
                    </div>
                    <p-meter-group [value]="meters()" ariaLabel="Storage used by photos, videos and documents" labelOrientation="vertical" />
                </article>

                <article class="dash-card" aria-labelledby="fl-sign-title">
                    <h2 class="dash-card-title" id="fl-sign-title">Sign the supplier contract</h2>
                    <p class="dash-card-subtitle">Rotin Riviera, rattan furniture, 2027 supply terms.</p>
                    <p-signature-pad #pad class="fl-pad" ariaLabelledBy="fl-sign-title" [fluid]="true" (onChange)="signed.set(false)" />
                    <div class="fl-sign-actions">
                        <p-button label="Sign and file in Contracts" size="small" [rounded]="true" [disabled]="pad.isEmpty() || signing()" [loading]="signing()" (onClick)="sign()" />
                        @if (signed()) {
                            <span class="dash-muted" role="status">Signed copy added to Contracts.</span>
                        }
                    </div>
                </article>
            </div>

            <article class="dash-card dash-span-3" aria-labelledby="fl-upload-title">
                <h2 class="dash-card-title" id="fl-upload-title">Add files to {{ folderName() }}</h2>
                <p class="dash-card-subtitle">Files stay in this browser tab: nothing is sent anywhere.</p>
                <p-file-upload
                    #uploader
                    class="fl-upload"
                    name="files[]"
                    mode="advanced"
                    [multiple]="true"
                    [customUpload]="true"
                    accept="image/*,video/*,.pdf,.txt,.csv,.xlsx,.docx"
                    [maxFileSize]="50000000"
                    chooseLabel="Choose files"
                    uploadLabel="Add to folder"
                    cancelLabel="Clear"
                    (uploadHandler)="upload($event, uploader)"
                >
                    <ng-template #empty>
                        <div class="fl-drop">
                            <svg pIcon [icon]="cloudUpload" aria-hidden="true"></svg>
                            <span>Drag and drop invoices, photos or videos here.</span>
                        </div>
                    </ng-template>
                </p-file-upload>
            </article>
        </section>

        <p-dialog [visible]="!!preview()" (visibleChange)="!$event && closePreview()" [header]="preview()?.item?.name" [modal]="true" [maximizable]="true" [dismissableMask]="true" [style]="{ width: 'min(64rem, 96vw)' }">
            @if (preview(); as current) {
                <p-breadcrumb class="fl-preview-crumb" [model]="previewCrumbs()" [home]="homeCrumb" ariaLabel="Location of the file" />
                @switch (current.kind) {
                    @case ('pdf') {
                        <div class="fl-preview-body">
                            <p-pdf-viewer [src]="pdfSource()" [fileName]="current.item.name" [ariaLabel]="current.item.name" />
                        </div>
                    }
                    @case ('image') {
                        <div class="fl-preview-body">
                            <p-image-editor
                                [src]="imageSource()"
                                [alt]="current.item.name"
                                [filename]="baseName(current.item.name) + ' - edited'"
                                [toolbar]="['crop', 'transform', 'adjust', 'filters', 'separator', 'undo', 'redo', 'reset', 'separator', 'save']"
                                [exportOptions]="{ type: 'image/jpeg', quality: 0.9 }"
                                (onSave)="saveImage($event, current.item)"
                            />
                        </div>
                    }
                    @case ('video') {
                        <div class="fl-video">
                            <p-media-player [src]="videoSource()" poster="/demo/media/poster.jpg" [ariaLabel]="current.item.name" />
                        </div>
                    }
                }
            }
        </p-dialog>
    `
})
export class FilesPage {
    private readonly messages = inject(MessageService);
    private readonly manager = viewChild.required<FileManager>('manager');
    private readonly pad = viewChild.required<SignaturePad>('pad');

    readonly cloudUpload = cloudUpload;
    readonly provider = createMemoryFileProvider(FILE_TREE);
    readonly path = signal('/');
    readonly quota = formatSize(STORAGE_QUOTA);

    readonly preview = signal<Preview | null>(null);
    readonly signing = signal(false);
    readonly signed = signal(false);
    readonly usage = signal<Usage>({ photos: 0, videos: 0, documents: 0 });

    readonly homeCrumb: MenuItem = { label: 'Files', command: () => this.goTo('/') };

    readonly folderName = computed(() => {
        const segments = this.path().split('/').filter(Boolean);
        return segments.length ? segments[segments.length - 1] : 'Files';
    });

    readonly previewCrumbs = computed<MenuItem[]>(() => {
        const current = this.preview();
        if (!current) return [];
        const segments = current.item.path.split('/').filter(Boolean);
        return segments.map((segment, index) => {
            const isFile = index === segments.length - 1;
            const target = '/' + segments.slice(0, index + 1).join('/');
            return isFile ? { label: segment } : { label: segment, command: () => this.goTo(target) };
        });
    });

    readonly pdfSource = computed(() => this.preview()?.src as PdfViewerSource);
    readonly imageSource = computed(() => this.preview()?.src as ImageEditorSource);
    readonly videoSource = computed(() => {
        const current = this.preview();
        return current?.objectUrl ?? (typeof current?.src === 'string' ? current.src : undefined);
    });

    readonly meters = computed(() => {
        const usage = this.usage();
        const percent = (bytes: number) => Math.max(0.5, Math.round((bytes / STORAGE_QUOTA) * 1000) / 10);
        return [
            { label: `Videos ${formatSize(usage.videos)}`, value: percent(usage.videos), color: 'var(--dash-data)' },
            { label: `Photos ${formatSize(usage.photos)}`, value: percent(usage.photos), color: 'var(--dash-data-2)' },
            { label: `Documents ${formatSize(usage.documents)}`, value: percent(usage.documents), color: 'var(--dash-data-3)' }
        ];
    });

    readonly usedLabel = computed(() => {
        const usage = this.usage();
        return formatSize(usage.photos + usage.videos + usage.documents);
    });

    readonly freeLabel = computed(() => {
        const usage = this.usage();
        return formatSize(Math.max(0, STORAGE_QUOTA - usage.photos - usage.videos - usage.documents));
    });

    constructor() {
        this.recount();
        inject(DestroyRef).onDestroy(() => this.revoke(this.preview()));
    }

    baseName(name: string) {
        return name.replace(/\.[^.]+$/, '');
    }

    async recount() {
        const usage: Usage = { photos: 0, videos: 0, documents: 0 };
        const visit = async (path: string) => {
            for (const item of await this.provider.list(path)) {
                if (item.type === 'folder') {
                    await visit(item.path);
                    continue;
                }
                const mime = item.mimeType ?? '';
                const size = item.size ?? 0;
                if (mime.startsWith('image/')) usage.photos += size;
                else if (mime.startsWith('video/')) usage.videos += size;
                else usage.documents += size;
            }
        };
        await visit('/');
        this.usage.set(usage);
    }

    async open(event: FileManagerFileOpenEvent) {
        const item = event.item;
        const kind = kindOf(item);
        if (!kind) {
            this.messages.add({ severity: 'secondary', summary: 'No preview', detail: `${item.name} has no preview here. Download it from the toolbar.`, life: 3500 });
            return;
        }
        let src: string | Blob | undefined = PREVIEW_SOURCES[item.name];
        if (!src) {
            const blob = (await this.provider.download!(item)) as Blob;
            if (blob.size) src = blob;
            else src = kind === 'pdf' ? '/demo/pdf/sample.pdf' : kind === 'video' ? '/demo/media/sample.mp4' : (item.thumbnail ?? undefined);
        }
        if (!src) return;
        this.revoke(this.preview());
        const objectUrl = kind === 'video' && src instanceof Blob ? URL.createObjectURL(src) : undefined;
        this.preview.set({ item, kind, src, objectUrl });
    }

    closePreview() {
        this.revoke(this.preview());
        this.preview.set(null);
    }

    async saveImage(event: ImageEditorSaveEvent, item: FileManagerItem) {
        const folder = item.path.slice(0, item.path.lastIndexOf('/')) || '/';
        const file = new File([event.blob], `${this.baseName(item.name)} - edited.jpg`, { type: event.blob.type || 'image/jpeg' });
        await this.store(file, folder);
        this.messages.add({ severity: 'success', summary: 'Copy saved', detail: `${file.name} was added next to the original.`, life: 3000 });
    }

    async upload(event: FileUploadHandlerEvent, uploader: FileUpload) {
        const folder = this.path();
        for (const file of event.files) await this.store(file, folder);
        uploader.clear();
        const count = event.files.length;
        this.messages.add({ severity: 'success', summary: 'Files added', detail: `${count} ${count > 1 ? 'files' : 'file'} added to ${this.folderName()}.`, life: 3000 });
    }

    async sign() {
        this.signing.set(true);
        try {
            const blob = await this.pad().toBlob('image/png', { scale: 2 });
            if (!blob) return;
            await this.store(new File([blob], 'Rotin Riviera - signature 2026-12-08.png', { type: 'image/png' }), '/Contracts');
            this.pad().clear();
            this.signed.set(true);
            this.messages.add({ severity: 'success', summary: 'Contract signed', detail: 'The signature was filed in Contracts.', life: 3000 });
        } finally {
            this.signing.set(false);
        }
    }

    private async store(file: File, folder: string) {
        const controller = new AbortController();
        await this.provider.upload!(file, folder, { signal: controller.signal, onProgress: () => {} });
        this.manager().refresh();
        await this.recount();
    }

    private goTo(path: string) {
        this.closePreview();
        this.path.set(path);
    }

    private revoke(preview: Preview | null) {
        if (preview?.objectUrl) URL.revokeObjectURL(preview.objectUrl);
    }
}
