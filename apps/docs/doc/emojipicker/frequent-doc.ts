import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { EmojiPickerModule, EmojiPickerSkinTone } from '@exhaustive-ui/core/emojipicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'frequent-doc',
    standalone: true,
    imports: [EmojiPickerModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The skin tone button applies one of the five skin tones to the emojis that have them; <i>skinTone</i> binds it both ways. The chosen emojis are counted and shown first, under Frequently used, most used first;
                <i>defaultFrequent</i> lists the hexcodes shown before any choice and <i>frequentLimit</i> the number shown. The list is refreshed when the focus leaves the picker, so that it never moves under the pointer.
            </p>
            <p>
                The tone and the counts are kept in the local storage under <i>storageKey</i>, read in the browser only. Give each kind of picker its own key, set it to null to keep them in memory, or turn the section off with <i>frequentlyUsed</i>.
                <i>clearFrequent()</i> forgets the counts.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap items-start justify-center gap-6">
            <p-emoji-picker #picker [(skinTone)]="tone" [defaultFrequent]="defaults" [frequentLimit]="16" storageKey="emojipicker-doc-frequent" />
            <div class="flex flex-col items-start gap-3 min-w-48">
                <span><span class="font-medium">Skin tone:</span> {{ tone() }}</span>
                <p-button label="Forget frequently used" severity="secondary" [outlined]="true" size="small" (onClick)="picker.clearFrequent()" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class FrequentDoc {
    tone = signal<EmojiPickerSkinTone>('default');

    defaults = ['1F44D', '2764', '1F602', '1F389', '1F64F', '1F525', '1F440', '2705'];
}
