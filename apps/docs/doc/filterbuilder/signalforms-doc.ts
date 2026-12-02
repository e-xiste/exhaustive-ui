import { Component, inject, signal } from '@angular/core';
import { form, FormField, submit, validate } from '@angular/forms/signals';
import { MessageService } from '@exhaustive-ui/core/api';
import { FilterBuilderExpression, FilterBuilderField, FilterBuilderModule, filterBuilderCount, filterBuilderIncomplete } from '@exhaustive-ui/core/filterbuilder';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { MessageModule } from '@exhaustive-ui/core/message';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

const FIELDS: FilterBuilderField[] = [
    { name: 'title', label: 'Title', type: 'text' },
    { name: 'year', label: 'Year', type: 'number' },
    { name: 'genre', label: 'Genre', type: 'multiselect', options: ['Drama', 'Comedy', 'Documentary', 'Animation'] }
];

@Component({
    selector: 'signalforms-doc',
    standalone: true,
    imports: [FormField, FilterBuilderModule, ButtonModule, ToastModule, MessageModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                FilterBuilder can also be used with <a href="https://angular.dev/guide/forms/signals/overview" target="_blank" rel="noopener noreferrer" class="doc-link">Angular Signal Forms</a>. The <i>[formField]</i> directive binds the component
                to a field of the expression type, and sets its <i>touched</i> state, so the incomplete rules are shown once the field is touched or the form submitted. Check the rules in the schema with <i>filterBuilderIncomplete</i> and
                <i>filterBuilderCount</i> in <i>validate</i> rules.
            </p>
        </app-docsectiontext>
        <p-toast />
        <div class="card">
            <form novalidate (submit)="onSubmit($event)" class="flex flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <span id="search-sf" class="font-medium">Saved search</span>
                    <p-filter-builder [formField]="searchForm.filter" [fields]="fields" ariaLabelledBy="search-sf" />
                    @let filter = searchForm.filter();
                    @if (filter.invalid() && filter.touched()) {
                        <p-message severity="error" size="small" variant="simple">{{ filter.errors()[0]?.kind === 'empty' ? 'Add at least one rule.' : 'Complete or remove the incomplete rules.' }}</p-message>
                    }
                </div>
                <button pButton severity="secondary" type="submit" class="self-start"><span pButtonLabel>Save search</span></button>
            </form>
        </div>
        <app-code></app-code>
    `
})
export class SignalFormsDoc {
    messageService = inject(MessageService);

    fields = FIELDS;

    model = signal<{ filter: FilterBuilderExpression }>({ filter: { logic: 'and', filters: [] } });

    searchForm = form(this.model, (f) => {
        validate(f.filter, ({ value }) => (filterBuilderIncomplete(value(), FIELDS) ? { kind: 'incomplete' } : filterBuilderCount(value(), FIELDS) === 0 ? { kind: 'empty' } : null));
    });

    onSubmit(event: Event) {
        event.preventDefault();
        submit(this.searchForm, async () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Search saved', life: 3000 });
            this.searchForm().reset({ filter: { logic: 'and', filters: [] } });
        });
    }
}
