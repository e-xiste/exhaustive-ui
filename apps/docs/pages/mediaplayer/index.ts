import { AccessibilityDoc } from '@/doc/mediaplayer/accessibility-doc';
import { ApiDoc } from '@/doc/mediaplayer/api-doc';
import { AudioDoc } from '@/doc/mediaplayer/audio-doc';
import { BasicDoc } from '@/doc/mediaplayer/basic-doc';
import { CaptionsDoc } from '@/doc/mediaplayer/captions-doc';
import { ChaptersDoc } from '@/doc/mediaplayer/chapters-doc';
import { ImportDoc } from '@/doc/mediaplayer/import-doc';
import { LimitationsDoc } from '@/doc/mediaplayer/limitations-doc';
import { OptionsDoc } from '@/doc/mediaplayer/options-doc';
import { TemplateDoc } from '@/doc/mediaplayer/template-doc';
import { PTComponent } from '@/doc/mediaplayer/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular MediaPlayer Component - ExhaustiveUI"
        header="MediaPlayer"
        description="MediaPlayer plays a video or an audio file with accessible custom controls: a seek slider with the buffered range and chapter markers, volume, playback speed, captions rendered by the component, Picture-in-Picture, fullscreen and keyboard shortcuts. It wraps the native media element, with no dependency."
        [docs]="docs"
        [apiDocs]="['MediaPlayer']"
        [ptDocs]="ptComponent"
        themeDocs="mediaplayer"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class MediaPlayerDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'captions', label: 'Captions and Subtitles', component: CaptionsDoc },
        { id: 'chapters', label: 'Chapters', component: ChaptersDoc },
        { id: 'audio', label: 'Audio', component: AudioDoc },
        { id: 'options', label: 'Options', component: OptionsDoc },
        { id: 'api', label: 'Events and Methods', component: ApiDoc },
        { id: 'template', label: 'Templates', component: TemplateDoc },
        { id: 'limitations', label: 'Limitations', component: LimitationsDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
