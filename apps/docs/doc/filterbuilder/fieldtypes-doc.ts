import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FilterBuilderExpression, FilterBuilderField, FilterBuilderModule } from '@exhaustive-ui/core/filterbuilder';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'fieldtypes-doc',
    standalone: true,
    imports: [FormsModule, FilterBuilderModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Each type has its operators and its value editor, built from the form components of the library:</p>
            <ul>
                <li><i>text</i>: contains, does not contain, is, is not, starts with, ends with, with an InputText.</li>
                <li><i>number</i>: is, is not, is less than, is at most, is greater than, is at least and between, with one or two InputNumbers.</li>
                <li><i>date</i>: is, is not, is before, is after and between, with one or two DatePickers, compared by calendar day.</li>
                <li><i>boolean</i>: is, with a ToggleSwitch.</li>
                <li><i>select</i>: is and is not with a Select, is any of and is none of with a MultiSelect.</li>
                <li><i>multiselect</i>: for a field whose data is an array, such as tags: has any of, has none of and is exactly, with a MultiSelect.</li>
            </ul>
            <p>
                Every type also has <i>is empty</i> and <i>is not empty</i>. The <i>operators</i> of a field replace the defaults of its type for this field, the <i>operators</i> input replaces them for a whole type, and <i>defaultOperator</i> is
                selected when the field is picked. The <i>options</i> are <i>label</i> and <i>value</i> pairs, or plain values.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-filter-builder [(ngModel)]="filter" [fields]="fields" ariaLabel="Product filter" />
        </div>
        <app-code></app-code>
    `
})
export class FieldTypesDoc {
    fields: FilterBuilderField[] = [
        { name: 'name', label: 'Name', type: 'text', placeholder: 'Product name' },
        { name: 'price', label: 'Price', type: 'number', operators: ['gt', 'lt', 'between'] },
        { name: 'released', label: 'Release date', type: 'date' },
        { name: 'inStock', label: 'In stock', type: 'boolean' },
        {
            name: 'status',
            label: 'Status',
            type: 'select',
            options: [
                { label: 'In stock', value: 'INSTOCK' },
                { label: 'Low stock', value: 'LOWSTOCK' },
                { label: 'Out of stock', value: 'OUTOFSTOCK' }
            ]
        },
        { name: 'tags', label: 'Tags', type: 'multiselect', options: ['new', 'sale', 'eco', 'bestseller'] }
    ];

    filter: FilterBuilderExpression = {
        logic: 'and',
        filters: [
            { field: 'name', operator: 'startsWith', value: 'Bamboo' },
            { field: 'price', operator: 'between', value: [10, 80] },
            { field: 'released', operator: 'after', value: new Date(2026, 0, 1) },
            { field: 'inStock', operator: 'equals', value: true },
            { field: 'status', operator: 'in', value: ['INSTOCK', 'LOWSTOCK'] },
            { field: 'tags', operator: 'in', value: ['eco'] }
        ]
    };
}
