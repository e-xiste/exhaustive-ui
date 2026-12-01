import { Component, OnInit } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { ContextMenuModule } from '@exhaustive-ui/core/contextmenu';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { copy, fileEdit } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [ContextMenuModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                ContextMenu can be attached to a particular element whose local template variable name is defined using the
                <i>target</i> property.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <img #img src="https://exhaustive-ui.com/demo/nature/nature2.jpg" alt="Logo" aria-haspopup="true" class="w-full md:w-120 rounded-sm shadow-lg" />
            <p-context-menu [target]="img" [model]="items" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc implements OnInit {
    items: MenuItem[] | undefined;

    ngOnInit() {
        this.items = [
            { label: 'Copy', icon: copy },
            { label: 'Rename', icon: fileEdit }
        ];
    }
}
