import { Component, signal } from '@angular/core';
import { FilterBuilderExpression, FilterBuilderField, FilterBuilderModule, filterBuilderCount } from '@exhaustive-ui/core/filterbuilder';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'validation-doc',
    standalone: true,
    imports: [FilterBuilderModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A rule is incomplete while its field, its operator or the value its operator needs is missing. Once the focus leaves an incomplete rule, the rule and its missing controls are shown as invalid, with a message linked to the rule;
                <i>markAllAsTouched()</i> or the <i>touched</i> input shows every incomplete rule at once. The <i>valid()</i> and <i>incomplete()</i> signals and the <i>onChange</i> event tell the state, and the form control gets a
                <i>filterBuilder</i> error.
            </p>
            <p>
                <i>onlyValid</i> emits the filter without its incomplete rules and empty groups, and only when this complete part changes: picking a field or typing in a new rule does not emit it. Use it to run a search only when the filter really
                changes; <i>filterBuilderPrune</i> gives the same result from any value.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <p-filter-builder [fields]="fields" ariaLabel="Product filter" (onlyValid)="onlyValid($event)" />
            <p class="m-0 text-sm" aria-live="polite">Searches run: {{ searches() }}. Rules applied: {{ applied() }}.</p>
        </div>
        <app-code></app-code>
    `
})
export class ValidationDoc {
    fields: FilterBuilderField[] = [
        { name: 'name', label: 'Name', type: 'text' },
        { name: 'price', label: 'Price', type: 'number' },
        { name: 'category', label: 'Category', type: 'select', options: ['Accessories', 'Clothing', 'Electronics', 'Fitness'] }
    ];

    searches = signal(0);

    applied = signal(0);

    onlyValid(filter: FilterBuilderExpression) {
        this.searches.update((count) => count + 1);
        this.applied.set(filterBuilderCount(filter));
    }
}
