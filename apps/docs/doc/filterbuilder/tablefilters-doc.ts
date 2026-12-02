import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FilterBuilderExpression, FilterBuilderField, FilterBuilderModule, filterBuilderToTableFilters } from '@exhaustive-ui/core/filterbuilder';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'tablefilters-doc',
    standalone: true,
    imports: [FormsModule, FilterBuilderModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>filterBuilderToTableFilters(expression, fields)</i> converts the filter to the <i>filters</i> of a Table, <i>{{ '{' }} [field]: FilterMetadata[] {{ '}' }}</i
                >, for a Table that filters on the server with lazy loading or keeps its own column filters. A Table joins the fields with AND and the rules of one field with a single AND or OR, so the conversion succeeds for an AND group of rules,
                or of sub-groups whose rules all filter the same field, and for an OR group on a single field. It returns <i>null</i> for anything else: a NOT, an OR across fields, the <i>is empty</i>, <i>is not empty</i> and
                <i>is none of</i> operators, <i>multiselect</i> fields and dates compared with <i>between</i>. In those cases, filter with <i>filterBuilderToPredicate</i> or send the expression itself to the server.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-filter-builder [ngModel]="filter()" (ngModelChange)="filter.set($event)" [fields]="fields" [maxDepth]="2" ariaLabel="Customer filter" />
            <pre class="text-sm font-mono m-0 p-3 rounded-border bg-surface-100 dark:bg-surface-800 overflow-auto">{{ tableFilters() }}</pre>
        </div>
        <app-code></app-code>
    `
})
export class TableFiltersDoc {
    fields: FilterBuilderField[] = [
        { name: 'name', label: 'Name', type: 'text' },
        { name: 'balance', label: 'Balance', type: 'number' },
        { name: 'date', label: 'Date', type: 'date' },
        { name: 'status', label: 'Status', type: 'select', options: ['qualified', 'unqualified', 'negotiation', 'new'] }
    ];

    filter = signal<FilterBuilderExpression>({
        logic: 'and',
        filters: [
            { field: 'name', operator: 'startsWith', value: 'J' },
            {
                logic: 'or',
                filters: [
                    { field: 'balance', operator: 'lt', value: 1000 },
                    { field: 'balance', operator: 'gt', value: 50000 }
                ]
            },
            { field: 'status', operator: 'in', value: ['qualified', 'new'] }
        ]
    });

    tableFilters = computed(() => {
        const filters = filterBuilderToTableFilters(this.filter(), this.fields);
        return filters ? JSON.stringify(filters, null, 2) : 'null: a Table cannot express this filter';
    });
}
