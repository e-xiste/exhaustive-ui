import { Component } from '@angular/core';
import { MediaPlayerModule, MediaPlayerSource, MediaPlayerTrack } from '@exhaustive-ui/core/mediaplayer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'captions-doc',
    standalone: true,
    imports: [MediaPlayerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>tracks</i> lists WebVTT files. Captions and subtitles appear in the captions menu with an <i>Off</i> item, and the track marked <i>default</i> is on from the start. The player displays the captions itself rather than letting the
                browser draw them: they are styled by the design tokens, they move up when the controls are visible so that the two never overlap, they keep their size relative to the player, and they stay on screen in fullscreen. The <i>C</i> key
                turns them on and off.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-media-player [sources]="sources" [tracks]="tracks" poster="/demo/media/poster.jpg" ariaLabel="Test pattern clip with captions" class="max-w-2xl mx-auto" />
        </div>
        <app-code></app-code>
    `
})
export class CaptionsDoc {
    sources: MediaPlayerSource[] = [
        { src: '/demo/media/sample.webm', type: 'video/webm' },
        { src: '/demo/media/sample.mp4', type: 'video/mp4' }
    ];

    tracks: MediaPlayerTrack[] = [
        { kind: 'captions', src: '/demo/media/captions-en.vtt', srclang: 'en', label: 'English', default: true },
        { kind: 'subtitles', src: '/demo/media/captions-fr.vtt', srclang: 'fr', label: 'Français' }
    ];
}
