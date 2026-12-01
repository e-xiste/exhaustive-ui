import { Component, signal } from '@angular/core';
import { CommandPaletteItem, CommandPaletteModule } from '@exhaustive-ui/core/commandpalette';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { code, desktop, megaphone, mobile, palette as paletteIcon, server } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'inline-doc',
    standalone: true,
    imports: [CommandPaletteModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                With <i>inline</i>, the palette is rendered in place, without the dialog, in a sidebar or a launcher page for instance. Its shortcut gives the focus to its search input, and <i>escape</i> clears the query, then leaves the page.
                <i>recent</i> adds a group of the last commands run at the top of the root page, up to <i>recentLimit</i>; with <i>recentStorageKey</i> they are kept in the local storage between visits. Run a command to see it.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-command-palette inline [items]="items" recent [recentLimit]="3" recentStorageKey="docs-commandpalette-recent" [shortcut]="false" scrollHeight="16rem" />
            <p class="m-0 text-muted-color">Last command: {{ last() }}</p>
        </div>
        <app-code></app-code>
    `
})
export class InlineDoc {
    last = signal('none');

    items: CommandPaletteItem[] = [
        {
            label: 'Projects',
            items: [
                { id: 'website', label: 'Website redesign', icon: desktop, command: () => this.last.set('Website redesign') },
                { id: 'mobile', label: 'Mobile app', icon: mobile, command: () => this.last.set('Mobile app') },
                { id: 'api', label: 'Public API', icon: server, command: () => this.last.set('Public API') }
            ]
        },
        {
            label: 'Teams',
            items: [
                { id: 'design', label: 'Design', icon: paletteIcon, command: () => this.last.set('Design') },
                { id: 'engineering', label: 'Engineering', icon: code, command: () => this.last.set('Engineering') },
                { id: 'marketing', label: 'Marketing', icon: megaphone, command: () => this.last.set('Marketing') }
            ]
        }
    ];
}
