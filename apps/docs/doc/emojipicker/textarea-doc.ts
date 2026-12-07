import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { EmojiPickerModule, EmojiPickerSelectEvent } from '@exhaustive-ui/core/emojipicker';
import { PopoverModule } from '@exhaustive-ui/core/popover';
import { TextareaModule } from '@exhaustive-ui/core/textarea';
import { faceSmile } from '@exhaustive-ui/icons/round';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'textarea-doc',
    standalone: true,
    imports: [EmojiPickerModule, ButtonModule, PopoverModule, TextareaModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                To insert the emoji where the user was typing, replace the selection of the field with <i>setRangeText</i>: a text area keeps its caret while the popover has the focus. Give the focus back to the field afterwards, the caret is after
                the emoji.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <div class="flex flex-col gap-2 w-full max-w-md">
                <label for="emojipicker-message" class="font-medium">Message</label>
                <textarea #area id="emojipicker-message" pTextarea rows="4" class="w-full" [value]="text()" (input)="text.set(area.value)"></textarea>
                <div class="flex items-center justify-between gap-2">
                    <span class="text-sm text-muted-color">{{ text().length }} characters</span>
                    <p-button [icon]="faceSmile" label="Insert emoji" severity="secondary" [outlined]="true" size="small" (onClick)="op.toggle($event)" />
                </div>
                <p-popover #op ariaLabel="Insert emoji">
                    <p-emoji-picker [autofocus]="true" (emojiSelect)="insert($event, area); op.hide()" />
                </p-popover>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class TextareaDoc {
    faceSmile = faceSmile;

    text = signal('See you at the picnic on Saturday ');

    insert(event: EmojiPickerSelectEvent, area: HTMLTextAreaElement) {
        area.setRangeText(event.unicode, area.selectionStart, area.selectionEnd, 'end');
        this.text.set(area.value);
        area.focus();
    }
}
