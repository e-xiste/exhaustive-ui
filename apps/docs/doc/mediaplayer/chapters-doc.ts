import { Component } from '@angular/core';
import { MediaPlayerChapter, MediaPlayerModule, MediaPlayerSource, MediaPlayerTrack } from '@exhaustive-ui/core/mediaplayer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'chapters-doc',
    standalone: true,
    imports: [MediaPlayerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A track of kind <i>chapters</i> divides the media into chapters: they are listed in the chapters menu with their start time, marked on the seek slider, named in the time tooltip and read with the position by screen readers.
                <i>chapters</i> sets them from code instead, with a <i>start</i> in seconds and a <i>title</i>; the end of each chapter is the start of the next one.
            </p>
        </app-docsectiontext>
        <div class="card grid gap-6 lg:grid-cols-2">
            <p-media-player [sources]="sources" [tracks]="tracks" ariaLabel="Clip with a chapters track" />
            <p-media-player [sources]="sources" [chapters]="chapters" ariaLabel="Clip with chapters from code" />
        </div>
        <app-code></app-code>
    `
})
export class ChaptersDoc {
    sources: MediaPlayerSource[] = [
        { src: '/demo/media/sample.webm', type: 'video/webm' },
        { src: '/demo/media/sample.mp4', type: 'video/mp4' }
    ];

    tracks: MediaPlayerTrack[] = [{ kind: 'chapters', src: '/demo/media/chapters.vtt', srclang: 'en' }];

    chapters: MediaPlayerChapter[] = [
        { start: 0, title: 'Opening' },
        { start: 6, title: 'Second half' }
    ];
}
