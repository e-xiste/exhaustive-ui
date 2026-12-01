import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CommandPaletteItem, CommandPaletteModule } from '@exhaustive-ui/core/commandpalette';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { calculator, calendar, cog, creditCard, envelope, externalLink, thLarge, user } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'groups-doc',
    standalone: true,
    imports: [CommandPaletteModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                An item with <i>items</i> is a group: its label is a heading above its commands. A command can have an <i>icon</i>, a <i>description</i>, <i>keywords</i> that find it without being shown, a <i>shortcut</i> hint rendered as keys (<i
                    >mod</i
                >
                reads ⌘ on Apple devices and Ctrl elsewhere) and a <i>disabled</i> state. Besides <i>command</i>, a <i>routerLink</i> or a <i>url</i> navigates. While searching, the best matches come first, inside and across groups. A
                <i>shortcut</i> of <i>false</i> leaves the keyboard shortcut to the first palette of this page.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-button label="Open" [icon]="thLarge" severity="secondary" (onClick)="visible.set(true)" />
            <p-command-palette [items]="items" [(visible)]="visible" [shortcut]="false" />
        </div>
        <app-code></app-code>
    `
})
export class GroupsDoc {
    thLarge = thLarge;

    visible = signal(false);

    items: CommandPaletteItem[] = [
        {
            label: 'Suggestions',
            items: [
                { label: 'Calendar', icon: calendar, description: 'Your meetings of the week', shortcut: 'mod+shift+c' },
                { label: 'Search Emails', icon: envelope, keywords: ['mail', 'inbox'], shortcut: 'mod+e' },
                { label: 'Calculator', icon: calculator, disabled: true }
            ]
        },
        {
            label: 'Settings',
            items: [
                { label: 'Profile', icon: user, shortcut: 'mod+p' },
                { label: 'Billing', icon: creditCard, keywords: ['invoice', 'payment'], shortcut: 'mod+b' },
                { label: 'Preferences', icon: cog, shortcut: 'mod+,' }
            ]
        },
        {
            label: 'Links',
            items: [{ label: 'ExhaustiveUI on GitHub', icon: externalLink, url: 'https://github.com/e-xiste/exhaustive-ui', target: '_blank' }]
        }
    ];
}
