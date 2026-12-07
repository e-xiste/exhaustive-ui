import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { EmojiPickerModule, EmojiPickerSelectEvent } from '@exhaustive-ui/core/emojipicker';
import { PopoverModule } from '@exhaustive-ui/core/popover';
import { faceSmile } from '@exhaustive-ui/icons/round';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Reaction {
    unicode: string;
    label: string;
    count: number;
}

@Component({
    selector: 'popover-doc',
    standalone: true,
    imports: [EmojiPickerModule, ButtonModule, PopoverModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Placed in a <i>Popover</i>, the picker opens from a button. With <i>autofocus</i>, the search field takes the focus when the popover opens, so the user can type at once; Escape empties the search first, then closes the popover. Hide
                the popover in the <i>emojiSelect</i> handler to close it after a choice.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p class="m-0">Lunch is ready in the kitchen, come and grab a plate.</p>
            <div class="flex flex-wrap items-center justify-center gap-2">
                @for (reaction of reactions(); track reaction.unicode) {
                    <p-button [label]="reaction.unicode + ' ' + reaction.count" [ariaLabel]="reaction.unicode + ' ' + reaction.count + ' ' + reaction.label" severity="secondary" [rounded]="true" size="small" (onClick)="react(reaction)" />
                }
                <p-button [icon]="faceSmile" label="React" severity="secondary" [outlined]="true" [rounded]="true" size="small" (onClick)="op.toggle($event)" />
            </div>
            <p-popover #op ariaLabel="Choose a reaction">
                <p-emoji-picker [autofocus]="true" (emojiSelect)="add($event); op.hide()" />
            </p-popover>
        </div>
        <app-code></app-code>
    `
})
export class PopoverDoc {
    faceSmile = faceSmile;

    reactions = signal<Reaction[]>([{ unicode: '🎉', label: 'party popper', count: 3 }]);

    add(event: EmojiPickerSelectEvent) {
        const existing = this.reactions().find((reaction) => reaction.unicode === event.unicode);
        if (existing) {
            this.react(existing);
        } else {
            this.reactions.update((reactions) => [...reactions, { unicode: event.unicode, label: event.label, count: 1 }]);
        }
    }

    react(reaction: Reaction) {
        this.reactions.update((reactions) => reactions.map((item) => (item === reaction ? { ...item, count: item.count + 1 } : item)));
    }
}
