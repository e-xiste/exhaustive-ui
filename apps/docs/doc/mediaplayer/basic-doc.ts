import { Component } from '@angular/core';
import { MediaPlayerModule, MediaPlayerSource } from '@exhaustive-ui/core/mediaplayer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [MediaPlayerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                MediaPlayer wraps a native video element with its own controls: play and pause, a seek slider that shows the buffered part and the time under the pointer, the current and total time, the volume, the playback speed, and fullscreen and
                Picture-in-Picture where the browser supports them. <i>src</i> takes a single file; <i>sources</i> lists several formats, and the browser plays the first one it supports. <i>poster</i> is displayed until the video plays.
            </p>
            <p>The controls hide during playback after a few seconds without activity, and come back when the pointer moves or a key is pressed. Click the video to play or pause it, double-click it for fullscreen.</p>
        </app-docsectiontext>
        <div class="card">
            <p-media-player [sources]="sources" poster="/demo/media/poster.jpg" ariaLabel="Test pattern clip" class="max-w-2xl mx-auto" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    sources: MediaPlayerSource[] = [
        { src: '/demo/media/sample.webm', type: 'video/webm' },
        { src: '/demo/media/sample.mp4', type: 'video/mp4' }
    ];
}
