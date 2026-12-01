import { Component } from '@angular/core';
import { CommandPaletteFilter, CommandPaletteItem, CommandPaletteModule } from '@exhaustive-ui/core/commandpalette';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { download, filePlus, home, shoppingCart, users } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'filter-doc',
    standalone: true,
    imports: [CommandPaletteModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The built-in filter matches the characters of the query in order, ignoring case and accents, in the label and the <i>keywords</i>; consecutive characters, word starts and exact matches rank higher, and the matched characters of the
                label are highlighted. A <i>filter</i> function replaces it: it receives an item and the query and returns <i>false</i> to hide the item, or a score, higher first. Here only the words that start with the query match, and a match on
                the label outranks one on a keyword. <i>commandPaletteFuzzyMatch</i> is exported to build on the built-in matching.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-command-palette inline [items]="items" [filter]="filter" [shortcut]="false" scrollHeight="14rem" />
        </div>
        <app-code></app-code>
    `
})
export class FilterDoc {
    items: CommandPaletteItem[] = [
        { label: 'Go to Dashboard', icon: home, keywords: ['home', 'overview'] },
        { label: 'Go to Orders', icon: shoppingCart, keywords: ['sales', 'purchases'] },
        { label: 'Go to Customers', icon: users, keywords: ['clients', 'accounts'] },
        { label: 'Create Invoice', icon: filePlus, keywords: ['bill', 'sales'] },
        { label: 'Export Report', icon: download, keywords: ['csv', 'excel'] }
    ];

    filter: CommandPaletteFilter = (item, query) => {
        const startsWord = (text: string) =>
            text
                .toLowerCase()
                .split(/\s+/)
                .some((word) => word.startsWith(query.trim().toLowerCase()));
        if (startsWord(item.label ?? '')) {
            return 2;
        }
        return (item.keywords ?? []).some(startsWord) ? 1 : false;
    };
}
