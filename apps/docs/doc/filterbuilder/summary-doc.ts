import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FilterBuilderExpression, FilterBuilderField, FilterBuilderModule, filterBuilderToText } from '@exhaustive-ui/core/filterbuilder';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'summary-doc',
    standalone: true,
    imports: [FormsModule, FilterBuilderModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>filterBuilderToText(expression, fields)</i> writes a readable summary of the filter, for a collapsed filter bar, a saved search or a confirmation. The fields give the labels of the fields and of the options; the
                <i>locale</i> option formats the dates and numbers, and the <i>labels</i> option translates the words. The incomplete rules are left out, and an empty filter gives an empty string.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-filter-builder [ngModel]="filter()" (ngModelChange)="filter.set($event)" [fields]="fields" ariaLabel="Ticket filter" />
            <p class="m-0 p-3 rounded-border bg-surface-100 dark:bg-surface-800">{{ summary() || 'All tickets' }}</p>
        </div>
        <app-code></app-code>
    `
})
export class SummaryDoc {
    fields: FilterBuilderField[] = [
        { name: 'title', label: 'Title', type: 'text' },
        {
            name: 'priority',
            label: 'Priority',
            type: 'select',
            options: [
                { label: 'Low', value: 1 },
                { label: 'Medium', value: 2 },
                { label: 'High', value: 3 }
            ]
        },
        { name: 'created', label: 'Created', type: 'date' },
        { name: 'assigned', label: 'Assigned', type: 'boolean' }
    ];

    filter = signal<FilterBuilderExpression>({
        logic: 'and',
        filters: [
            { field: 'priority', operator: 'in', value: [2, 3] },
            {
                logic: 'or',
                filters: [
                    { field: 'assigned', operator: 'equals', value: false },
                    { field: 'created', operator: 'before', value: new Date(2026, 10, 1) }
                ]
            },
            { logic: 'and', not: true, filters: [{ field: 'title', operator: 'contains', value: 'test' }] }
        ]
    });

    summary = computed(() => filterBuilderToText(this.filter(), this.fields, { locale: 'en-US' }));
}
