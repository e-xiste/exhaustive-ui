import { Component, signal } from '@angular/core';
import { EmojiPickerModule, EmojiPickerSelectEvent } from '@exhaustive-ui/core/emojipicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [EmojiPickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                EmojiPicker shows the emojis by category, with tabs to jump to a category, a search, a skin tone button and a preview of the emoji under the pointer or the focus. Choosing an emoji emits <i>emojiSelect</i> with the emoji, the text to
                insert with the selected skin tone, its name and its shortcodes. The emojis are drawn with the fonts of the system, and only the rows in view are in the page, so the thousands of emojis open and scroll smoothly.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap items-start justify-center gap-6">
            <p-emoji-picker (emojiSelect)="selected.set($event)" />
            <div class="flex flex-col gap-2 min-w-48">
                <span class="font-medium">Chosen emoji</span>
                @if (selected(); as choice) {
                    <span class="text-5xl leading-none">{{ choice.unicode }}</span>
                    <span>{{ choice.label }}</span>
                    @if (choice.shortcodes.length) {
                        <code class="text-sm">:{{ choice.shortcodes[0] }}:</code>
                    }
                } @else {
                    <span class="text-muted-color">None yet</span>
                }
            </div>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    selected = signal<EmojiPickerSelectEvent | null>(null);
}
