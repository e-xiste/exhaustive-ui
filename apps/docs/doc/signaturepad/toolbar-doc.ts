import { Component } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { SignaturePadModule } from '@exhaustive-ui/core/signaturepad';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { refresh, trash, undo as undoIcon } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'toolbar-doc',
    standalone: true,
    imports: [ButtonModule, SignaturePadModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The toolbar under the pad undoes the last stroke, redoes it and clears the pad; Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z (⌘ on macOS) do the same after drawing. Clearing can be undone too. Set <i>showToolbar</i> to false to build your own
                controls with the <i>undo</i>, <i>redo</i> and <i>clear</i> methods, and the <i>canUndo</i>, <i>canRedo</i> and <i>isEmpty</i> signals. The toolbar is laid out from right to left in right-to-left pages.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-signature-pad #pad [showToolbar]="false" [allowTyping]="false" ariaLabel="Signature with custom controls" />
            <div class="flex flex-wrap gap-2">
                <p-button [icon]="undoIcon" label="Undo" severity="secondary" outlined [disabled]="!pad.canUndo()" (onClick)="pad.undo()" />
                <p-button [icon]="refresh" label="Redo" severity="secondary" outlined [disabled]="!pad.canRedo()" (onClick)="pad.redo()" />
                <p-button [icon]="trash" label="Start over" severity="danger" outlined [disabled]="pad.isEmpty()" (onClick)="pad.clear()" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class ToolbarDoc {
    undoIcon = undoIcon;
    refresh = refresh;
    trash = trash;
}
