import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FilterBuilderExpression, FilterBuilderField, FilterBuilderModule } from '@exhaustive-ui/core/filterbuilder';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [FormsModule, FilterBuilderModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                FilterBuilder is bound with <i>ngModel</i> and needs the <i>fields</i> the rules can filter on, each with a <i>name</i>, a <i>label</i> and a <i>type</i>. A rule is a field, an operator and a value; the operators and the value editor
                follow the type of the field. The value is a plain, serializable tree: a group with a <i>logic</i> and its <i>filters</i>, ready to store or to send to an API.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-filter-builder [(ngModel)]="filter" [fields]="fields" ariaLabel="Product filter" />
            <pre class="text-sm font-mono m-0 p-3 rounded-border bg-surface-100 dark:bg-surface-800 overflow-auto">{{ json(filter) }}</pre>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    fields: FilterBuilderField[] = [
        { name: 'name', label: 'Name', type: 'text' },
        { name: 'price', label: 'Price', type: 'number' },
        { name: 'category', label: 'Category', type: 'select', options: ['Accessories', 'Clothing', 'Electronics', 'Fitness'] }
    ];

    filter: FilterBuilderExpression = {
        logic: 'and',
        filters: [
            { field: 'category', operator: 'equals', value: 'Accessories' },
            { field: 'price', operator: 'lt', value: 100 }
        ]
    };

    json(value: unknown) {
        return JSON.stringify(value, null, 2);
    }
}
