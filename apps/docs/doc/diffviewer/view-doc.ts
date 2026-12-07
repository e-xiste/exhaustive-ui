import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DiffViewerModule } from '@exhaustive-ui/core/diffviewer';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'view-doc',
    standalone: true,
    imports: [DiffViewerModule, SelectButtonModule, ToggleSwitchModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>view</i> is <i>split</i> by default, the two texts side by side, or <i>unified</i>, one column where the removed lines of a change come before the added ones. <i>[lineNumbers]="false"</i> hides the line numbers, and
                <i>wrapLines</i> wraps long lines instead of scrolling horizontally. <i>inlineDiff</i> highlights the changed <i>word</i>s of a modified line (the default), its changed <i>char</i>acters, or nothing with <i>none</i>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-6">
                <p-select-button [(ngModel)]="view" [options]="views" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="dv-view-label" />
                <span id="dv-view-label" class="sr-only">View</span>
                <p-select-button [(ngModel)]="inline" [options]="inlineModes" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="dv-inline-label" />
                <span id="dv-inline-label" class="sr-only">Inline highlight</span>
                <div class="flex items-center gap-2">
                    <p-toggle-switch [(ngModel)]="lineNumbers" inputId="dv-line-numbers" />
                    <label for="dv-line-numbers">Line numbers</label>
                </div>
                <div class="flex items-center gap-2">
                    <p-toggle-switch [(ngModel)]="wrap" inputId="dv-wrap" />
                    <label for="dv-wrap">Wrap lines</label>
                </div>
            </div>
            <p-diff-viewer [oldValue]="before" [newValue]="after" [view]="view()" [inlineDiff]="inline()" [lineNumbers]="lineNumbers()" [wrapLines]="wrap()" oldTitle="Draft" newTitle="Final" />
        </div>
        <app-code></app-code>
    `
})
export class ViewDoc {
    view = signal<'split' | 'unified'>('unified');

    inline = signal<'word' | 'char' | 'none'>('word');

    lineNumbers = signal(true);

    wrap = signal(false);

    views = [
        { label: 'Split', value: 'split' },
        { label: 'Unified', value: 'unified' }
    ];

    inlineModes = [
        { label: 'Words', value: 'word' },
        { label: 'Characters', value: 'char' },
        { label: 'None', value: 'none' }
    ];

    before = `Thank you for your order.
Your parcel will be shipped within 3 business days.
You can follow it from your account, in the Orders section.
Returns are accepted for 14 days after delivery.
Questions? Reply to this email and our team will answer within a day.`;

    after = `Thank you for your order!
Your parcel will be shipped within 2 business days.
You can follow it from your account, in the Orders section.
Returns are free and accepted for 30 days after delivery.
Questions? Reply to this email and our team will answer within a day.`;
}
