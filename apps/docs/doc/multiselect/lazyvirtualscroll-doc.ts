import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MultiSelectLazyLoadEvent, MultiSelectModule } from '@exhaustive-ui/core/multiselect';

interface Item {
    id: number;
    name: string;
}

@Component({
    selector: 'lazyvirtualscroll-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, FormsModule, MultiSelectModule],
    template: `
        <app-docsectiontext>
            <p>
                With <i>lazy</i> enabled, the options are loaded on demand: <i>onLazyLoad</i> is called with the <i>first</i> and <i>last</i> indexes to load and the current <i>filter</i>, and <i>options</i> holds the total number of options with
                only the loaded ones set. The options are not filtered on the client, the loaded data has to match the filter. When the options of the values may not be loaded, such as values restored from a saved record,
                <i>lazySelectedOptions</i> provides them so that their labels are shown. Selecting or unselecting all applies to the loaded options and keeps the other values; to select every option, bind <i>selectAll</i> and handle
                <i>onSelectAllChange</i>.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-multi-select
                [options]="items()"
                [(ngModel)]="selectedItems"
                optionLabel="name"
                optionValue="id"
                [lazySelectedOptions]="savedItems"
                placeholder="Select Items"
                ariaLabel="Items"
                [filter]="true"
                [virtualScroll]="true"
                [virtualScrollItemSize]="32"
                [lazy]="true"
                [loading]="loading()"
                (onLazyLoad)="onLazyLoad($event)"
                class="w-full md:w-80"
            />
        </div>
        <app-code></app-code>
    `
})
export class LazyVirtualScrollDoc {
    database: Item[] = Array.from({ length: 10000 }, (_, i) => ({ id: i, name: `Item #${i}` }));

    savedItems: Item[] = [this.database[5000], this.database[7500]];

    selectedItems: number[] = this.savedItems.map((item) => item.id);

    items = signal<Item[] | null>(null);

    loading = signal<boolean>(false);

    currentFilter: string | null = null;

    loadLazyTimeout = null;

    onLazyLoad(event: MultiSelectLazyLoadEvent) {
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
