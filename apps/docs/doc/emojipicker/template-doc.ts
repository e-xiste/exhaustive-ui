import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { EmojiPickerModule } from '@exhaustive-ui/core/emojipicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [EmojiPickerModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>empty</i> template replaces the message shown when the search finds nothing; it receives the search text. The <i>emoji</i> template replaces the content of a cell, for example an image in place of the emoji of the system; it
                receives the emoji, the <i>unicode</i> text with the skin tone and whether the cell is <i>active</i>. The name of the cell stays the name of the emoji.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap items-start justify-center gap-6">
            <p-emoji-picker storageKey="emojipicker-doc-template" (emojiSelect)="last.set($event.unicode)">
                <ng-template #empty let-query>
                    <div class="flex flex-col items-center gap-3">
                        <span>No emoji for “{{ query }}”.</span>
                        <p-button label="Use the text" size="small" severity="secondary" [outlined]="true" (onClick)="last.set(query)" />
                    </div>
                </ng-template>
            </p-emoji-picker>
            <span class="min-w-48">{{ last() || 'Search for "unicorn" or "xyz"' }}</span>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    last = signal('');
}
