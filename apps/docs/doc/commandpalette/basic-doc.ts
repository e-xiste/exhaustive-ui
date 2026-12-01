import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CommandPaletteItem, CommandPaletteModule } from '@exhaustive-ui/core/commandpalette';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { bars, file, folderOpen, save, search as searchIcon, shareAlt, signOut } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [CommandPaletteModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                CommandPalette opens a search input above a list of commands in a modal dialog. It listens to <i>Ctrl+K</i>, or <i>⌘K</i> on a Mac, anywhere on the page: press it now, or use the button. Typing filters the commands with fuzzy
                matching, the arrow keys move the active command and <i>enter</i> runs its <i>command</i> callback. <i>visible</i> opens and closes it, and the focus goes back to where it was when it closes.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-button label="Search commands" [icon]="searchIcon" severity="secondary" (onClick)="visible.set(true)" />
            <p class="m-0 text-muted-color">Last command: {{ last() }}</p>
            <p-command-palette [items]="items" [(visible)]="visible" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    searchIcon = searchIcon;

    visible = signal(false);

    last = signal('none');

    items: CommandPaletteItem[] = [
        { label: 'New File', icon: file, command: () => this.last.set('New File') },
        { label: 'Open Folder', icon: folderOpen, command: () => this.last.set('Open Folder') },
        { label: 'Save All', icon: save, command: () => this.last.set('Save All') },
        { label: 'Toggle Sidebar', icon: bars, command: () => this.last.set('Toggle Sidebar') },
        { label: 'Share', icon: shareAlt, keywords: ['link', 'invite'], command: () => this.last.set('Share') },
        { label: 'Sign Out', icon: signOut, command: () => this.last.set('Sign Out') }
    ];
}
