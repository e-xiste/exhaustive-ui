import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FilterBuilderExpression, FilterBuilderField, FilterBuilderModule } from '@exhaustive-ui/core/filterbuilder';

@Component({
    selector: 'filterbuilder-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, FormsModule, FilterBuilderModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-filter-builder [(ngModel)]="value" [fields]="fields" ariaLabel="Product filter" class="w-full" />
        </app-docptviewer>
    `
})
export class PTViewer {
    fields: FilterBuilderField[] = [
        { name: 'name', label: 'Name', type: 'text' },
        { name: 'price', label: 'Price', type: 'number' }
    ];

    value: FilterBuilderExpression = {
        logic: 'and',
        filters: [
            { field: 'name', operator: 'contains', value: 'watch' },
            { logic: 'or', filters: [{ field: 'price', operator: 'between', value: [10, 50] }] }
        ]
    };

    docs = [{ data: getPTOptions('FilterBuilder'), key: 'FilterBuilder' }];
}
