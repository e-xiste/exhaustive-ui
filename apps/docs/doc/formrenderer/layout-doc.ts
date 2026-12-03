import { Component } from '@angular/core';
import { FormRendererModule, FormSchema } from '@exhaustive-ui/core/formrenderer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'layout-doc',
    standalone: true,
    imports: [FormRendererModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>sections</i> group the fields in fieldsets with a legend and a description, and <i>steps</i> split the sections over a Stepper: <i>Next</i> validates the current step before moving on, and submitting from the last step validates
                them all and opens the first one with an error. <i>columns</i> sets the grid of the form or of a section and <i>colSpan</i> the width of a field; the grid becomes a single column when its container is narrow.
            </p>
            <p>
                A <i>group</i> nests its sub-fields under its key, and an <i>array</i> repeats them, with buttons to add and remove items, <i>minItems</i> and <i>maxItems</i>, and the <i>props.itemLabel</i> of an item, such as
                <i>Guest {{ '{' }}0{{ '}' }}</i
                >.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-form-renderer [schema]="schema" [headingLevel]="3" [showReset]="true" />
        </div>
        <app-code></app-code>
    `
})
export class LayoutDoc {
    schema: FormSchema = {
        version: 1,
        title: 'Book a table',
        steps: [
            {
                id: 'party',
                title: 'Party',
                sections: [
                    {
                        id: 'when',
                        title: 'When',
                        columns: 2,
                        fields: [
                            { key: 'date', type: 'date', label: 'Date', required: true },
                            { key: 'time', type: 'time', label: 'Time', required: true }
                        ]
                    },
                    {
                        id: 'guests',
                        title: 'Guests',
                        description: 'Up to six guests.',
                        fields: [
                            {
                                key: 'guests',
                                type: 'array',
                                label: 'Guests',
                                minItems: 1,
                                maxItems: 6,
                                props: { itemLabel: 'Guest {0}', columns: 2 },
                                fields: [
                                    { key: 'name', type: 'text', label: 'Name', required: true },
                                    { key: 'diet', type: 'select', label: 'Diet', options: ['None', 'Vegetarian', 'Vegan', 'Gluten free'] }
                                ]
                            }
                        ]
                    }
                ]
            },
            {
                id: 'contact',
                title: 'Contact',
                sections: [
                    {
                        id: 'details',
                        columns: 2,
                        fields: [
                            { key: 'name', type: 'text', label: 'Name', required: true },
                            { key: 'phone', type: 'phone', label: 'Phone', required: true },
                            {
                                key: 'address',
                                type: 'group',
                                label: 'Billing address',
                                colSpan: 2,
                                props: { columns: 2 },
                                fields: [
                                    { key: 'street', type: 'text', label: 'Street', colSpan: 2 },
                                    { key: 'city', type: 'text', label: 'City' },
                                    { key: 'zip', type: 'text', label: 'Postal code' }
                                ]
                            }
                        ]
                    }
                ]
            }
        ],
        submitLabel: 'Book'
    };
}
