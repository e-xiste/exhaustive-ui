import { Component, signal } from '@angular/core';
import { DiffViewerModule, DiffViewerHunkEvent } from '@exhaustive-ui/core/diffviewer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'review-doc',
    standalone: true,
    imports: [DiffViewerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>review</i> turns the viewer into a review of suggested edits, such as the rewrite of an AI assistant like InlineAIAssist: each change gets a header row with its position, its status and <i>Accept</i> and <i>Reject</i> toggle
                buttons, and the header gets <i>Accept all</i> and <i>Reject all</i>. Accepted changes take the modified lines, the other ones keep the original lines. <i>hunkAccept</i> and <i>hunkReject</i> emit the change and the merged text,
                <i>resultChange</i> emits the merged text after every decision, and the <i>result</i> signal holds it. The decisions are cleared when the texts change. Use the <i>acceptHunk</i>, <i>rejectHunk</i>, <i>acceptAll</i>,
                <i>rejectAll</i> and <i>resetDecisions</i> methods from code.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-diff-viewer
                [oldValue]="original"
                [newValue]="suggestion"
                review
                view="unified"
                [contextLines]="1"
                oldTitle="Your text"
                newTitle="Suggested rewrite"
                (resultChange)="result.set($event)"
                (hunkAccept)="onDecision($event, 'Accepted')"
                (hunkReject)="onDecision($event, 'Rejected')"
            />
            <div class="flex flex-col gap-2">
                <span class="font-semibold">Result</span>
                <pre class="m-0 p-3 rounded-border border border-surface whitespace-pre-wrap">{{ result() }}</pre>
                <span class="text-sm text-surface-600 dark:text-surface-300" aria-live="polite">{{ lastDecision() }}</span>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class ReviewDoc {
    original = `Hi team,

We has finished the migration of the billing service last night.
There was few errors, all of them are fixed now.
The old database will be shutdown on friday.
Let me know if you sees anything strange.

Thanks,
Camille`;

    suggestion = `Hi team,

We finished the migration of the billing service last night.
There were a few errors, and all of them are fixed now.
The old database will be shut down on Friday.
Let me know if you see anything unusual.

Thanks,
Camille`;

    result = signal(this.original);

    lastDecision = signal('');

    onDecision(event: DiffViewerHunkEvent, decision: string) {
        this.lastDecision.set(`${decision} change ${event.index + 1}: ${event.hunk.removed} line(s) replaced by ${event.hunk.added}.`);
    }
}
