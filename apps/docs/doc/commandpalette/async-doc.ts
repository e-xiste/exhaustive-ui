import { Component, signal } from '@angular/core';
import { CommandPaletteItem, CommandPaletteModule, CommandPaletteSearchEvent } from '@exhaustive-ui/core/commandpalette';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { globe } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'async-doc',
    standalone: true,
    imports: [CommandPaletteModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                For a server-side search, set <i>shouldFilter</i> to false and answer <i>onSearch</i> by setting <i>items</i>: the palette shows them as given. <i>delay</i> waits for a pause in typing before the event, and <i>loading</i> shows a
                spinner in the search row, and a loading message while there is no result yet. Here a fake server answers after 600 milliseconds, and the handler keeps only the latest answer.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-command-palette inline [items]="items()" [shouldFilter]="false" [loading]="loading()" [delay]="250" (onSearch)="search($event)" [shortcut]="false" placeholder="Search a country" scrollHeight="14rem" />
        </div>
        <app-code></app-code>
    `
})
export class AsyncDoc {
    items = signal<CommandPaletteItem[]>([]);

    loading = signal(false);

    private countries = ['Argentina', 'Australia', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Chile', 'Denmark', 'Finland', 'France', 'Germany', 'Greece', 'India', 'Ireland', 'Italy', 'Japan', 'Mexico', 'Norway', 'Portugal', 'Spain', 'Sweden'];

    private request = 0;

    constructor() {
        this.search({ query: '', page: null });
    }

    search(event: CommandPaletteSearchEvent) {
        const request = ++this.request;
        this.loading.set(true);
        setTimeout(() => {
            // An older answer arriving after a newer request is ignored.
            if (request === this.request) {
                const query = event.query.trim().toLowerCase();
                this.items.set(
                    this.countries
                        .filter((country) => country.toLowerCase().includes(query))
                        .slice(0, 8)
                        .map((country) => ({ label: country, icon: globe }))
                );
                this.loading.set(false);
            }
        }, 600);
    }
}
