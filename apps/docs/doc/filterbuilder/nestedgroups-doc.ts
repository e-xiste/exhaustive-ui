import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FilterBuilderExpression, FilterBuilderField, FilterBuilderModule } from '@exhaustive-ui/core/filterbuilder';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'nestedgroups-doc',
    standalone: true,
    imports: [FormsModule, FilterBuilderModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A group joins its rules and sub-groups with <i>AND</i> or <i>OR</i>, and its <i>NOT</i> toggle negates it. <i>Add group</i> adds a sub-group with an empty rule, down to <i>maxDepth</i> levels, the root group being the first one;
                <i>maxDepth</i> 1 allows no sub-group, and <i>showNot</i> removes the NOT toggles. In the value, a sub-group is an item of <i>filters</i> with its own <i>logic</i>, <i>not</i> and <i>filters</i>.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-filter-builder [(ngModel)]="filter" [fields]="fields" [maxDepth]="3" ariaLabel="Order filter" />
        </div>
        <app-code></app-code>
    `
})
export class NestedGroupsDoc {
    fields: FilterBuilderField[] = [
        { name: 'customer', label: 'Customer', type: 'text' },
        { name: 'total', label: 'Total', type: 'number' },
        { name: 'country', label: 'Country', type: 'select', options: ['France', 'Germany', 'Japan', 'United States'] },
        { name: 'paid', label: 'Paid', type: 'boolean' }
    ];

    filter: FilterBuilderExpression = {
        logic: 'and',
        filters: [
            { field: 'total', operator: 'gte', value: 100 },
            {
                logic: 'or',
                filters: [
                    { field: 'country', operator: 'equals', value: 'France' },
                    { logic: 'and', not: true, filters: [{ field: 'paid', operator: 'equals', value: true }] }
                ]
            }
        ]
    };
}
