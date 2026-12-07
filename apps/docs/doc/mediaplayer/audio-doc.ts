import { Component } from '@angular/core';
import { MediaPlayerModule, MediaPlayerTrack } from '@exhaustive-ui/core/mediaplayer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'audio-doc',
    standalone: true,
    imports: [MediaPlayerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>type</i> set to <i>audio</i> plays an audio element in a compact bar: the current time, the seek slider and the duration sit between the play button and the volume, and there is no video area, no fullscreen and no
                Picture-in-Picture. Captions are displayed above the bar, as a transcript line for listeners who cannot hear the sound. The controls never hide.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-media-player type="audio" src="/demo/media/chord.m4a" [tracks]="tracks" ariaLabel="A major chord" download="chord.m4a" class="max-w-xl mx-auto" />
        </div>
        <app-code></app-code>
    `
})
export class AudioDoc {
    tracks: MediaPlayerTrack[] = [{ kind: 'captions', src: '/demo/media/chord-captions.vtt', srclang: 'en', label: 'English', default: true }];
}
