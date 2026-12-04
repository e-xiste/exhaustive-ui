import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectLazyLoadEvent, SelectModule } from '@exhaustive-ui/core/select';

interface Item {
    id: number;
    name: string;
}

@Component({
    selector: 'lazyvirtualscroll-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, FormsModule, SelectModule],
    template: `
        <app-docsectiontext>
            <p>
                With <i>lazy</i> enabled, the options are loaded on demand: <i>onLazyLoad</i> is called with the <i>first</i> and <i>last</i> indexes to load and the current <i>filter</i>, and <i>options</i> holds the total number of options with
                only the loaded ones set. The options are not filtered on the client, the loaded data has to match the filter. When the option of the value may not be loaded, such as a value restored from a saved record,
                <i>lazySelectedOption</i> provides it so that its label is shown.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-select
                [options]="items()"
                [(ngModel)]="selectedItem"
                optionLabel="name"
                optionValue="id"
                [lazySelectedOption]="savedItem"
                placeholder="Select Item"
                [filter]="true"
                [virtualScroll]="true"
                [virtualScrollItemSize]="32"
                [lazy]="true"
                [loading]="loading()"
                (onLazyLoad)="onLazyLoad($event)"
                class="w-full md:w-56"
            />
        </div>
        <app-code></app-code>
    `
})
export class LazyVirtualScrollDoc {
    database: Item[] = Array.from({ length: 10000 }, (_, i) => ({ id: i, name: `Item #${i}` }));

    savedItem: Item = this.database[5000];

    selectedItem: number | undefined = this.savedItem.id;

    items = signal<Item[] | null>(null);

    loading = signal<boolean>(false);

    currentFilter: string | null = null;

    loadLazyTimeout = null;

    onLazyLoad(event: SelectLazyLoadEvent) {
        this.loading.set(true);

        if (this.loadLazyTimeout) {
            clearTimeout(this.loadLazyTimeout);
        }

        // imitate the delay of a backend call
        this.loadLazyTimeout = setTimeout(
            () => {
                const { first, last, filter } = event;
                const rows = filter ? this.database.filter((item) => item.name.toLowerCase().includes(filter.toLowerCase())) : this.database;

                const items = filter === this.currentFilter && this.items() ? [...this.items()] : new Array<Item>(rows.length);
                this.currentFilter = filter;

                rows.slice(first, last).forEach((row, i) => (items[first + i] = row));

                this.items.set(items);
                this.loading.set(false);
            },
            Math.random() * 1000 + 250
        );
    }
}
