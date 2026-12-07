import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { MediaPlayerChapter, MediaPlayerModule, MediaPlayerTrack } from '@exhaustive-ui/core/mediaplayer';

@Component({
    selector: 'mediaplayer-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, MediaPlayerModule],
    template: `
        <app-docptviewer [docs]="docs">
            <div class="flex flex-col gap-6 w-full max-w-2xl mx-auto">
                <p-media-player src="/demo/media/sample.webm" poster="/demo/media/poster.jpg" [tracks]="tracks" [chapters]="chapters" [autoHide]="false" ariaLabel="Video" />
                <p-media-player type="audio" src="/demo/media/chord.m4a" ariaLabel="Audio" />
            </div>
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('MediaPlayer'), key: 'MediaPlayer' }];

    tracks: MediaPlayerTrack[] = [{ kind: 'captions', src: '/demo/media/captions-en.vtt', srclang: 'en', label: 'English' }];

    chapters: MediaPlayerChapter[] = [
        { start: 0, title: 'Test pattern' },
        { start: 4, title: 'Gradient' },
        { start: 8, title: 'Fractal' }
    ];
}
