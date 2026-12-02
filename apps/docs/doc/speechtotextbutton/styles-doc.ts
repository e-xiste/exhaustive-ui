import { Component } from '@angular/core';
import { SpeechToTextButtonModule } from '@exhaustive-ui/core/speechtotextbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'styles-doc',
    standalone: true,
    imports: [SpeechToTextButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                SpeechToTextButton is a Button: <i>severity</i>, <i>variant</i> (<i>text</i> or <i>outlined</i>), <i>size</i>, <i>rounded</i> and <i>raised</i> work the same way. It is <i>secondary</i> by default and turns <i>danger</i> while
                listening, with a stop icon and a pulsing ring; <i>listeningSeverity</i> changes that color, <i>null</i> keeps the severity. <i>iconOnly</i> hides the text, which stays the accessible name; add <i>tooltip</i> to show it on hover and
                focus.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-6">
            <div class="flex flex-wrap items-center justify-center gap-3">
                <p-speech-to-text-button [iconOnly]="true" [rounded]="true" [tooltip]="true" />
                <p-speech-to-text-button [iconOnly]="true" variant="text" [rounded]="true" [tooltip]="true" />
                <p-speech-to-text-button [iconOnly]="true" variant="outlined" [tooltip]="true" />
                <p-speech-to-text-button severity="primary" listeningSeverity="contrast" />
                <p-speech-to-text-button variant="outlined" [rounded]="true" />
            </div>
            <div class="flex flex-wrap items-center justify-center gap-3">
                <p-speech-to-text-button size="small" [iconOnly]="true" [rounded]="true" />
                <p-speech-to-text-button [iconOnly]="true" [rounded]="true" />
                <p-speech-to-text-button size="large" [iconOnly]="true" [rounded]="true" [raised]="true" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class StylesDoc {}
