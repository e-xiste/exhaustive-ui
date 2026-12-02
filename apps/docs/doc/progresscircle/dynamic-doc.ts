import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ProgressCircleModule } from '@exhaustive-ui/core/progresscircle';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { check } from '@exhaustive-ui/icons/round';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface UploadFile {
    name: string;
    size: number;
    loaded: number;
    state: 'waiting' | 'preparing' | 'uploading' | 'done';
}

@Component({
    selector: 'dynamic-doc',
    standalone: true,
    imports: [ProgressCircleModule, ButtonModule, SvgIcon, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The ring follows the value with a transition, disabled when the user prefers reduced motion. In this upload, each file is indeterminate while it is prepared, then shows the uploaded share; the content template replaces the value with
                a check mark once it is done, and a polite live region announces the end, since a progress bar is not announced when its value changes.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-6">
            <ul class="flex flex-col gap-4 w-full max-w-md m-0 p-0 list-none">
                @for (file of files(); track file.name) {
                    <li class="flex items-center gap-4">
                        <p-progress-circle
                            size="small"
                            [mode]="file.state === 'preparing' ? 'indeterminate' : 'determinate'"
                            [value]="file.loaded"
                            [max]="file.size"
                            [severity]="file.state === 'done' ? 'success' : null"
                            [ariaLabel]="file.name"
                            [ariaValueText]="file.state === 'done' ? 'Uploaded' : file.state === 'waiting' ? 'Waiting' : undefined"
                        >
                            <ng-template #content let-percent="percent">
                                @if (file.state === 'done') {
                                    <svg pIcon [icon]="check" class="text-green-700 dark:text-green-400" style="width: 1.25rem; height: 1.25rem"></svg>
                                } @else if (file.state !== 'preparing') {
                                    <span>{{ round(percent) }}%</span>
                                }
                            </ng-template>
                        </p-progress-circle>
                        <div class="flex flex-col">
                            <span class="font-medium">{{ file.name }}</span>
                            <span class="text-sm text-muted-color">{{ file.loaded }} of {{ file.size }} MB</span>
                        </div>
                    </li>
                }
            </ul>
            <div class="flex gap-2">
                <p-button label="Upload" [disabled]="running()" (onClick)="start()" />
                <p-button label="Reset" severity="secondary" [outlined]="true" (onClick)="reset()" />
            </div>
            <span class="sr-only" aria-live="polite">{{ announcement() }}</span>
        </div>
        <app-code></app-code>
    `
})
export class DynamicDoc {
    check = check;

    files = signal<UploadFile[]>(this.initialFiles());

    running = signal(false);

    announcement = signal('');

    private timer: ReturnType<typeof setInterval> | undefined;

    constructor() {
        inject(DestroyRef).onDestroy(() => this.stop());
    }

    start() {
        this.reset();
        this.running.set(true);
        this.files.update((files) => files.map((file) => ({ ...file, state: 'preparing' })));
        let ticks = 0;

        this.timer = setInterval(() => {
            ticks++;
            this.files.update((files) =>
                files.map((file, i) => {
                    if (file.state === 'done' || ticks < 2 + i) return file;
                    const loaded = Math.min(file.size, file.loaded + Math.ceil(file.size / (4 + i * 2)));

                    return { ...file, loaded, state: loaded >= file.size ? 'done' : 'uploading' };
                })
            );

            if (this.files().every((file) => file.state === 'done')) {
                this.stop();
                this.announcement.set('All files uploaded');
            }
        }, 700);
    }

    reset() {
        this.stop();
        this.announcement.set('');
        this.files.set(this.initialFiles());
    }

    round(value: number) {
        return Math.round(value);
    }

    private stop() {
        clearInterval(this.timer);
        this.timer = undefined;
        this.running.set(false);
    }

    private initialFiles(): UploadFile[] {
        return [
            { name: 'report.pdf', size: 12, loaded: 0, state: 'waiting' },
            { name: 'photos.zip', size: 240, loaded: 0, state: 'waiting' },
            { name: 'video.mp4', size: 860, loaded: 0, state: 'waiting' }
        ];
    }
}
