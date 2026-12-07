import { Component } from '@angular/core';
import { MediaPlayerModule, MediaPlayerSource } from '@exhaustive-ui/core/mediaplayer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'options-doc',
    standalone: true,
    imports: [MediaPlayerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>playbackRates</i> sets the speeds of the speed menu, and an empty list hides it. <i>showVolume</i>, <i>showSpeed</i>, <i>showCaptions</i>, <i>showChapters</i>, <i>showFullscreen</i> and <i>pictureInPicture</i> hide a control;
                <i>download</i> adds a download link, named after the file or after the string it is given. <i>autoHide</i> set to false keeps the controls visible during playback, <i>hideDelay</i> changes the time before they hide, and
                <i>seekStep</i> and <i>jumpStep</i> the seconds moved by the arrow keys and by <i>J</i> and <i>L</i>.
            </p>
            <p>
                <i>loop</i>, <i>preload</i>, <i>playsInline</i> and <i>crossOrigin</i> are passed to the media element. <i>autoplay</i> only works for muted media in most browsers, so set <i>muted</i> with it: a video that starts on its own with
                sound is blocked, and it surprises users of screen readers.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-media-player [sources]="sources" [playbackRates]="[0.75, 1, 1.5]" [download]="true" [autoHide]="false" [seekStep]="2" [loop]="true" [pictureInPicture]="false" ariaLabel="Looping clip" class="max-w-2xl mx-auto" />
        </div>
        <app-code></app-code>
    `
})
export class OptionsDoc {
    sources: MediaPlayerSource[] = [
        { src: '/demo/media/sample.webm', type: 'video/webm' },
        { src: '/demo/media/sample.mp4', type: 'video/mp4' }
    ];
}
