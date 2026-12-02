import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FilterBuilderExpression, FilterBuilderField, FilterBuilderModule } from '@exhaustive-ui/core/filterbuilder';
import { RatingModule } from '@exhaustive-ui/core/rating';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [FormsModule, FilterBuilderModule, RatingModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                An <i>ng-template</i> with the <i>pFilterBuilderEditor</i> directive replaces the value editor of the fields it names, here a Rating for the <i>rating</i> field; without a name it replaces the editor of every field. The context gives
                the <i>value</i> as the implicit variable, the <i>field</i>, the <i>operator</i>, a <i>setValue</i> function, the <i>ariaLabel</i> to give to the editor, and the <i>invalid</i> and <i>disabled</i> states.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-filter-builder [(ngModel)]="filter" [fields]="fields" ariaLabel="Review filter">
                <ng-template pFilterBuilderEditor="rating" let-value let-setValue="setValue" let-ariaLabel="ariaLabel" let-disabled="disabled">
                    <span role="group" [attr.aria-label]="ariaLabel" class="flex items-center min-h-10">
                        <p-rating [ngModel]="value" (ngModelChange)="setValue($event)" [disabled]="disabled" />
                    </span>
                </ng-template>
            </p-filter-builder>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    fields: FilterBuilderField[] = [
        { name: 'product', label: 'Product', type: 'text' },
        { name: 'rating', label: 'Rating', type: 'number', operators: ['gte', 'lte', 'equals'] }
    ];

    filter: FilterBuilderExpression = {
        logic: 'and',
        filters: [{ field: 'rating', operator: 'gte', value: 4 }]
    };
}
