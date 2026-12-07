import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'limitations-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>MediaPlayer relies on the media elements of the browser, without a dependency, which sets a few limits:</p>
            <ul>
                <li>it plays the formats the browser supports, from a URL: no adaptive streaming (HLS or DASH) out of the box, though the native element from <i>media</i> can be given to a streaming library;</li>
                <li>tracks and media on another origin need CORS headers and the <i>crossOrigin</i> input; captions are WebVTT files, rendered as plain text without the positions and styles of the cues;</li>
                <li>Picture-in-Picture is not available in every browser yet: its button only appears where the browser supports it, and the captions of the component are not shown in the Picture-in-Picture window;</li>
                <li>on iPhone, where pages cannot go fullscreen, the fullscreen button opens the player of the system, which shows its own controls and draws the captions itself;</li>
                <li>browsers block playback with sound until the user interacts with the page, and some of them block audio elements until then even when muted;</li>
                <li>during the server rendering, the media element and the controls are rendered, and the fullscreen and Picture-in-Picture buttons appear once the page runs in the browser.</li>
            </ul>
        </app-docsectiontext>
    `
})
export class LimitationsDoc {}
