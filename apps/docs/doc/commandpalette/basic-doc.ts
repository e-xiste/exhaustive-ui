import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CommandPaletteItem, CommandPaletteModule } from '@exhaustive-ui/core/commandpalette';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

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
            <p-button label="Search commands" icon="pi pi-search" severity="secondary" (onClick)="visible.set(true)" />
            <p class="m-0 text-muted-color">Last command: {{ last() }}</p>
            <p-command-palette [items]="items" [(visible)]="visible" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    visible = signal(false);

    last = signal('none');

    items: CommandPaletteItem[] = [
        { label: 'New File', icon: 'pi pi-file', command: () => this.last.set('New File') },
        { label: 'Open Folder', icon: 'pi pi-folder-open', command: () => this.last.set('Open Folder') },
        { label: 'Save All', icon: 'pi pi-save', command: () => this.last.set('Save All') },
        { label: 'Toggle Sidebar', icon: 'pi pi-bars', command: () => this.last.set('Toggle Sidebar') },
        { label: 'Share', icon: 'pi pi-share-alt', keywords: ['link', 'invite'], command: () => this.last.set('Share') },
        { label: 'Sign Out', icon: 'pi pi-sign-out', command: () => this.last.set('Sign Out') }
    ];
}
