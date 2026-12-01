import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CommandPaletteItem, CommandPaletteModule } from '@exhaustive-ui/core/commandpalette';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { language as languageIcon, palette, refresh, sitemap } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'pages-doc',
    standalone: true,
    imports: [CommandPaletteModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                An item with <i>children</i> opens a page of other commands instead of running. The search starts again on the new page, with the <i>placeholder</i> of the item, and a breadcrumb leads back to the previous pages. <i>backspace</i> in
                the empty input goes back one page, and <i>onPageChange</i> follows the navigation. Pages can be nested at any depth.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-button label="Open" [icon]="sitemap" severity="secondary" (onClick)="visible.set(true)" />
            <p class="m-0 text-muted-color">Theme: {{ theme() }}, language: {{ language() }}</p>
            <p-command-palette [items]="items" [(visible)]="visible" [shortcut]="false" />
        </div>
        <app-code></app-code>
    `
})
export class PagesDoc {
    sitemap = sitemap;

    visible = signal(false);

    theme = signal('System');

    language = signal('English');

    items: CommandPaletteItem[] = [
        {
            label: 'Change Theme…',
            icon: palette,
            placeholder: 'Choose a theme',
            children: ['Light', 'Dark', 'System'].map((theme) => ({ label: theme, command: () => this.theme.set(theme) }))
        },
        {
            label: 'Change Language…',
            icon: languageIcon,
            placeholder: 'Choose a language',
            children: [
                {
                    label: 'European',
                    items: ['English', 'Français', 'Deutsch', 'Español', 'Italiano'].map((language) => ({ label: language, command: () => this.language.set(language) }))
                },
                {
                    label: 'Asian',
                    items: ['日本語', '한국어', '中文'].map((language) => ({ label: language, command: () => this.language.set(language) }))
                }
            ]
        },
        { label: 'Reset Preferences', icon: refresh, command: () => (this.theme.set('System'), this.language.set('English')) }
    ];
}
