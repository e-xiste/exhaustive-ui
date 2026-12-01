import { Component, OnInit } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { ContextMenuModule } from '@exhaustive-ui/core/contextmenu';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { caretRight, language, pause, print, volumeUp } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'document-doc',
    standalone: true,
    imports: [ContextMenuModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Setting <i>global</i> property to <i>true</i> attaches the context menu to the document.</p>
        </app-docsectiontext>
        <div class="card text-center">
            <p class="mb-0">Right-Click anywhere on this page to view the global ContextMenu.</p>
            <p-context-menu [model]="items" [global]="true" />
        </div>
        <app-code></app-code>
    `
})
export class DocumentDoc implements OnInit {
    items: MenuItem[] | undefined;

    ngOnInit() {
        this.items = [
            {
                label: 'Translate',
                icon: language
            },
            {
                label: 'Speech',
                icon: volumeUp,
                items: [
                    {
                        label: 'Start',
                        icon: caretRight
                    },
                    {
                        label: 'Stop',
                        icon: pause
                    }
                ]
            },
            {
                separator: true
            },
            {
                label: 'Print',
                icon: print
            }
        ];
    }
}
