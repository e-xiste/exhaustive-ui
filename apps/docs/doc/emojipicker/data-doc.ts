import { Component, signal } from '@angular/core';
import { EmojiPickerData, EmojiPickerModule } from '@exhaustive-ui/core/emojipicker';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'data-doc',
    standalone: true,
    imports: [EmojiPickerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>data</i> input takes the emojis from the application, which then needs no dependency: a short list of reactions, a set of custom emojis, or a dataset served by your backend. The emojis have the shape of Emojibase: a
                <i>hexcode</i>, a <i>label</i>, the <i>unicode</i> text and a <i>group</i>, with optional <i>tags</i>, <i>shortcodes</i> and <i>skins</i>. The <i>messages</i> name the groups; a <i>loader</i> input or provider can also return the data
                of a locale, from any source.
            </p>
            <p>
                <i>categories</i> chooses the categories and their order, <i>filter</i> keeps some emojis, <i>columns</i> and <i>scrollHeight</i> set the size of the grid, and the search, the tabs, the skin tones and the preview can each be turned
                off. With a dataset that gives the emoji versions, as emojibase-data does, <i>hideUnsupported</i> hides the emojis newer than the fonts of the device.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap items-start justify-center gap-6">
            <p-emoji-picker
                [data]="reactions"
                [columns]="6"
                scrollHeight="auto"
                [showCategories]="false"
                [showSkinTones]="false"
                [showPreview]="false"
                [frequentlyUsed]="false"
                [storageKey]="null"
                ariaLabel="Reactions"
                (emojiSelect)="last.set($event.unicode + ' ' + $event.label)"
            />
            <span class="min-w-48">{{ last() || 'Choose a reaction' }}</span>
        </div>
        <app-code></app-code>
    `
})
export class DataDoc {
    last = signal('');

    reactions: EmojiPickerData = {
        emojis: [
            { hexcode: '1F44D', unicode: '👍', label: 'thumbs up', group: 0, tags: ['agree', 'yes'], shortcodes: ['+1'] },
            { hexcode: '1F44E', unicode: '👎', label: 'thumbs down', group: 0, tags: ['disagree', 'no'], shortcodes: ['-1'] },
            { hexcode: '2764', unicode: '❤️', label: 'red heart', group: 0, tags: ['love'], shortcodes: ['heart'] },
            { hexcode: '1F602', unicode: '😂', label: 'face with tears of joy', group: 0, tags: ['laugh'], shortcodes: ['joy'] },
            { hexcode: '1F62E', unicode: '😮', label: 'face with open mouth', group: 0, tags: ['wow', 'surprised'], shortcodes: ['open_mouth'] },
            { hexcode: '1F622', unicode: '😢', label: 'crying face', group: 0, tags: ['sad'], shortcodes: ['cry'] },
            { hexcode: '1F389', unicode: '🎉', label: 'party popper', group: 1, tags: ['celebrate'], shortcodes: ['tada'] },
            { hexcode: '1F680', unicode: '🚀', label: 'rocket', group: 1, tags: ['launch', 'ship'], shortcodes: ['rocket'] },
            { hexcode: '1F440', unicode: '👀', label: 'eyes', group: 1, tags: ['look', 'review'], shortcodes: ['eyes'] },
            { hexcode: '2705', unicode: '✅', label: 'check mark button', group: 1, tags: ['done'], shortcodes: ['white_check_mark'] },
            { hexcode: '1F525', unicode: '🔥', label: 'fire', group: 1, tags: ['hot'], shortcodes: ['fire'] },
            { hexcode: '1F914', unicode: '🤔', label: 'thinking face', group: 1, tags: ['hmm'], shortcodes: ['thinking'] }
        ],
        messages: {
            groups: [
                { key: 'reactions', message: 'Reactions', order: 0 },
                { key: 'work', message: 'Work', order: 1 }
            ]
        }
    };
}
