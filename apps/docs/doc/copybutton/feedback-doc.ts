import { Component } from '@angular/core';
import { CopyButtonModule } from '@exhaustive-ui/core/copybutton';
import type { CopyButtonCopyEvent, CopyButtonErrorEvent } from '@exhaustive-ui/core/copybutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { clone, thumbsUp } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'feedback-doc',
    standalone: true,
    imports: [SvgIcon, CopyButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>feedbackDuration</i> is how long, in milliseconds, the check icon and the "Copied" text stay, 2000 by default; 0 keeps the button as it is and only announces the result. <i>copied</i> gives the copied text and HTML,
                <i>copyError</i> the error when nothing could be copied, both with the original event; the button then shows a cross and "Copy failed". <i>copy()</i> starts a copy from your code and resolves to whether it succeeded. The
                <i>icon</i> template replaces the icons, with the state, <i>idle</i>, <i>copied</i> or <i>failed</i>, as context.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <div class="flex flex-wrap items-center justify-center gap-3">
                <p-copy-button value="Short feedback" [feedbackDuration]="600" (copied)="log('copied', $event)" />
                <p-copy-button [value]="failing" severity="danger" variant="outlined" [labels]="{ copy: 'Copy (always fails)' }" (copyError)="log('copyError', $event)" />
                <p-copy-button value="Custom icon" variant="text">
                    <ng-template #icon let-state let-iconClass="class">
                        <svg pIcon [icon]="state === 'copied' ? thumbsUp : clone" [class]="iconClass"></svg>
                    </ng-template>
                </p-copy-button>
            </div>
            <ul class="m-0 p-0 list-none text-sm text-muted-color min-h-20" aria-label="Events">
                @for (entry of events; track entry.id) {
                    <li>{{ entry.text }}</li>
                }
            </ul>
        </div>
        <app-code></app-code>
    `
})
export class FeedbackDoc {
    thumbsUp = thumbsUp;
    clone = clone;
    events: { id: number; text: string }[] = [];

    private id = 0;

    failing = () => Promise.reject(new Error('The server did not answer'));

    log(name: string, event: CopyButtonCopyEvent | CopyButtonErrorEvent) {
        const detail = 'text' in event ? `"${event.text}"` : String((event.error as Error)?.message ?? event.error);
        this.events = [{ id: ++this.id, text: `${name}: ${detail}` }, ...this.events].slice(0, 3);
    }
}
