import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputGroupModule } from '@exhaustive-ui/core/inputgroup';
import { InputGroupAddonModule } from '@exhaustive-ui/core/inputgroupaddon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { SpeechToTextButtonModule } from '@exhaustive-ui/core/speechtotextbutton';
import { TextareaModule } from '@exhaustive-ui/core/textarea';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'target-doc',
    standalone: true,
    imports: [SpeechToTextButtonModule, InputGroupModule, InputGroupAddonModule, InputTextModule, TextareaModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>for</i> writes the dictation into an input or a textarea, at the caret it had when it lost the focus, or at the end: put <i>pSpeechToText</i> on the field and pass its reference. The text is written as the user speaks and corrected
                when the phrase is final, and an <i>input</i> event is dispatched on each change, so <i>ngModel</i>, reactive forms and Signal Forms see it. While the dictation runs, <i>Escape</i> in the field stops it and the field has a
                <i>data-p-dictating</i> attribute. <i>for</i> also takes a plain element, an <i>ElementRef</i> or a CSS selector.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-6">
            <div class="flex flex-col gap-2 w-full max-w-[28rem]">
                <label for="stt-target-search">Search</label>
                <p-input-group>
                    <input id="stt-target-search" pInputText pSpeechToText #search="pSpeechToText" [(ngModel)]="query" />
                    <p-input-group-addon>
                        <p-speech-to-text-button [for]="search" [iconOnly]="true" variant="text" [rounded]="true" ariaLabel="Start dictation in the search" [tooltip]="true" />
                    </p-input-group-addon>
                </p-input-group>
            </div>
            <div class="flex flex-col gap-2 w-full max-w-[28rem]">
                <label for="stt-target-notes">Notes</label>
                <textarea id="stt-target-notes" pTextarea pSpeechToText #notes="pSpeechToText" rows="4" class="w-full" [(ngModel)]="text"></textarea>
                <div class="flex justify-end">
                    <p-speech-to-text-button [for]="notes" [continuous]="true" size="small" />
                </div>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class TargetDoc {
    query = '';

    text = 'Meeting notes: ';
}
