import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { DateAdapter, NativeDateAdapter, provideNativeDateAdapter } from '@exhaustive-ui/core/date';
import { LuxonDateAdapter, provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';
import type { FilterBuilderExpression, FilterBuilderField } from '@exhaustive-ui/core/types/filterbuilder';
import { FilterBuilder, FilterBuilderEditor } from './filterbuilder';
import {
    FILTERBUILDER_OPERATORS,
    filterBuilderCount,
    filterBuilderIncomplete,
    filterBuilderIsRuleComplete,
    filterBuilderOperatorLabel,
    filterBuilderPrune,
    filterBuilderToPredicate,
    filterBuilderToTableFilters,
    filterBuilderToText,
    filterBuilderValueKind
} from './filterbuilder.utils';

const FIELDS: FilterBuilderField[] = [
    { name: 'name', label: 'Name', type: 'text' },
    { name: 'price', label: 'Price', type: 'number' },
    { name: 'released', label: 'Released', type: 'date' },
    { name: 'inStock', label: 'In stock', type: 'boolean' },
    {
        name: 'status',
        label: 'Status',
        type: 'select',
        options: [
            { label: 'Active', value: 'active' },
            { label: 'Archived', value: 'archived' },
            { label: 'Draft', value: 'draft' }
        ]
    },
    { name: 'tags', label: 'Tags', type: 'multiselect', options: ['new', 'sale', 'eco'] },
    { name: 'maker.country', label: 'Country', type: 'text' }
];

const ITEMS = [
    { id: 1, name: 'Écran Pro', price: 300, released: new Date(2026, 0, 5), inStock: true, status: 'active', tags: ['new', 'sale'], maker: { country: 'France' } },
    { id: 2, name: 'Keyboard', price: 80, released: '2025-06-01', inStock: false, status: 'archived', tags: [], maker: { country: 'Japan' } },
    { id: 3, name: 'Mouse', price: 25, released: new Date(2026, 2, 10), inStock: true, status: 'draft', tags: ['eco'], maker: { country: 'France' } },
    { id: 4, name: null, price: null, released: null, inStock: null, status: null, tags: null, maker: null }
];

const ids = (expression: FilterBuilderExpression) => ITEMS.filter(filterBuilderToPredicate(expression, FIELDS)).map((item) => item.id);

describe('FilterBuilder utilities', () => {
    it('should give operators and value kinds per type', () => {
        expect(FILTERBUILDER_OPERATORS.text).toContain('startsWith');
        expect(FILTERBUILDER_OPERATORS.date).toContain('before');
        expect(filterBuilderValueKind('between', 'number')).toBe('range');
        expect(filterBuilderValueKind('in', 'select')).toBe('list');
        expect(filterBuilderValueKind('equals', 'multiselect')).toBe('list');
        expect(filterBuilderValueKind('isEmpty', 'text')).toBe('none');
        expect(filterBuilderValueKind('equals', 'text')).toBe('single');
        expect(filterBuilderOperatorLabel('in', 'multiselect')).toBe('has any of');
        expect(filterBuilderOperatorLabel('in', 'select')).toBe('is any of');
        expect(filterBuilderOperatorLabel('gt', 'number', { operators: { gt: '>' } as any })).toBe('>');
    });

    it('should tell complete rules', () => {
        expect(filterBuilderIsRuleComplete({ field: null, operator: null }, FIELDS)).toBe(false);
        expect(filterBuilderIsRuleComplete({ field: 'name', operator: 'contains', value: '  ' }, FIELDS)).toBe(false);
        expect(filterBuilderIsRuleComplete({ field: 'name', operator: 'contains', value: 'a' }, FIELDS)).toBe(true);
        expect(filterBuilderIsRuleComplete({ field: 'name', operator: 'isEmpty' }, FIELDS)).toBe(true);
        expect(filterBuilderIsRuleComplete({ field: 'price', operator: 'between', value: [1, null] }, FIELDS)).toBe(false);
        expect(filterBuilderIsRuleComplete({ field: 'price', operator: 'between', value: [1, 0] }, FIELDS)).toBe(true);
        expect(filterBuilderIsRuleComplete({ field: 'status', operator: 'in', value: [] }, FIELDS)).toBe(false);
        expect(filterBuilderIsRuleComplete({ field: 'inStock', operator: 'equals', value: false }, FIELDS)).toBe(true);
        expect(filterBuilderIsRuleComplete({ field: 'unknown', operator: 'equals', value: 1 }, FIELDS)).toBe(false);
        expect(filterBuilderIsRuleComplete({ field: 'unknown', operator: 'equals', value: 1 })).toBe(true);
        expect(filterBuilderIsRuleComplete({ field: 'name', operator: 'nope' as any, value: 1 }, FIELDS)).toBe(false);
    });

    it('should count, prune and validate', () => {
        const expression: FilterBuilderExpression = {
            logic: 'and',
            filters: [
                { field: 'name', operator: 'contains', value: 'o' },
                { field: 'price', operator: null },
                { logic: 'or', not: true, filters: [{ field: null, operator: null }] }
            ]
        };
        expect(filterBuilderCount(expression, FIELDS)).toBe(1);
        expect(filterBuilderIncomplete(expression, FIELDS)).toBe(2);
        expect(filterBuilderPrune(expression, FIELDS)).toEqual({ logic: 'and', filters: [{ field: 'name', operator: 'contains', value: 'o' }] });
        expect(filterBuilderIncomplete(null)).toBe(0);
    });

    it('should filter text without case and accents, and nested paths', () => {
        expect(ids({ logic: 'and', filters: [{ field: 'name', operator: 'contains', value: 'ecran' }] })).toEqual([1]);
        expect(ids({ logic: 'and', filters: [{ field: 'name', operator: 'startsWith', value: 'K' }] })).toEqual([2]);
        expect(ids({ logic: 'and', filters: [{ field: 'name', operator: 'endsWith', value: 'SE' }] })).toEqual([3]);
        expect(ids({ logic: 'and', filters: [{ field: 'name', operator: 'equals', value: 'mouse' }] })).toEqual([3]);
        expect(ids({ logic: 'and', filters: [{ field: 'name', operator: 'notEquals', value: 'mouse' }] })).toEqual([1, 2, 4]);
        expect(ids({ logic: 'and', filters: [{ field: 'name', operator: 'notContains', value: 'o' }] })).toEqual([4]);
        expect(ids({ logic: 'and', filters: [{ field: 'name', operator: 'isEmpty' }] })).toEqual([4]);
        expect(ids({ logic: 'and', filters: [{ field: 'maker.country', operator: 'equals', value: 'france' }] })).toEqual([1, 3]);
        const sensitive = ITEMS.filter(filterBuilderToPredicate({ logic: 'and', filters: [{ field: 'name', operator: 'contains', value: 'mouse' }] }, FIELDS, { caseSensitive: true }));
        expect(sensitive).toEqual([]);
    });

    it('should filter numbers, dates, booleans, selects and arrays', () => {
        expect(ids({ logic: 'and', filters: [{ field: 'price', operator: 'gt', value: 50 }] })).toEqual([1, 2]);
        expect(ids({ logic: 'and', filters: [{ field: 'price', operator: 'lte', value: 80 }] })).toEqual([2, 3]);
        expect(ids({ logic: 'and', filters: [{ field: 'price', operator: 'between', value: [300, 80] }] })).toEqual([1, 2]);
        expect(ids({ logic: 'and', filters: [{ field: 'price', operator: 'isNotEmpty' }] })).toEqual([1, 2, 3]);
        expect(ids({ logic: 'and', filters: [{ field: 'released', operator: 'before', value: new Date(2026, 0, 5, 18) }] })).toEqual([2]);
        expect(ids({ logic: 'and', filters: [{ field: 'released', operator: 'equals', value: '2026-01-05' }] })).toEqual([1]);
        expect(ids({ logic: 'and', filters: [{ field: 'released', operator: 'after', value: '2026-01-05T10:00:00' }] })).toEqual([3]);
        expect(ids({ logic: 'and', filters: [{ field: 'released', operator: 'between', value: ['2025-01-01', new Date(2026, 0, 5)] }] })).toEqual([1, 2]);
        expect(ids({ logic: 'and', filters: [{ field: 'inStock', operator: 'equals', value: false }] })).toEqual([2]);
        expect(ids({ logic: 'and', filters: [{ field: 'status', operator: 'in', value: ['active', 'draft'] }] })).toEqual([1, 3]);
        expect(ids({ logic: 'and', filters: [{ field: 'status', operator: 'notIn', value: ['active'] }] })).toEqual([2, 3, 4]);
        expect(ids({ logic: 'and', filters: [{ field: 'status', operator: 'notEquals', value: 'active' }] })).toEqual([2, 3, 4]);
        expect(ids({ logic: 'and', filters: [{ field: 'tags', operator: 'in', value: ['sale', 'eco'] }] })).toEqual([1, 3]);
        expect(ids({ logic: 'and', filters: [{ field: 'tags', operator: 'notIn', value: ['new'] }] })).toEqual([2, 3, 4]);
        expect(ids({ logic: 'and', filters: [{ field: 'tags', operator: 'equals', value: ['sale', 'new'] }] })).toEqual([1]);
        expect(ids({ logic: 'and', filters: [{ field: 'tags', operator: 'isEmpty' }] })).toEqual([2, 4]);
    });

    it('should combine groups with AND, OR and NOT and ignore incomplete parts', () => {
        expect(ids({ logic: 'and', filters: [] })).toEqual([1, 2, 3, 4]);
        expect(
            ids({
                logic: 'or',
                filters: [
                    { field: 'price', operator: 'lt', value: 30 },
                    {
                        logic: 'and',
                        filters: [
                            { field: 'status', operator: 'equals', value: 'archived' },
                            { field: 'inStock', operator: 'equals', value: false }
                        ]
                    }
                ]
            })
        ).toEqual([2, 3]);
        expect(ids({ logic: 'and', not: true, filters: [{ field: 'maker.country', operator: 'equals', value: 'France' }] })).toEqual([2, 4]);
        expect(
            ids({
                logic: 'and',
                filters: [
                    { field: 'price', operator: 'gt', value: 50 },
                    { field: 'name', operator: null },
                    { logic: 'or', not: true, filters: [] }
                ]
            })
        ).toEqual([1, 2]);
        expect(filterBuilderToPredicate(null)({})).toBe(true);
    });

    it('should write a text summary', () => {
        const expression: FilterBuilderExpression = {
            logic: 'and',
            filters: [
                { field: 'price', operator: 'between', value: [10, 1000] },
                {
                    logic: 'or',
                    filters: [
                        { field: 'status', operator: 'in', value: ['active', 'draft'] },
                        { logic: 'and', not: true, filters: [{ field: 'name', operator: 'contains', value: 'pro' }] },
                        { field: 'inStock', operator: 'equals', value: true }
                    ]
                },
                { field: 'tags', operator: 'isNotEmpty' },
                { field: 'name', operator: null }
            ]
        };
        expect(filterBuilderToText(expression, FIELDS, { locale: 'en-US' })).toBe('Price is between 10 and 1,000 AND (Status is any of Active, Draft OR NOT (Name contains "pro") OR In stock is Yes) AND Tags is not empty');
        expect(filterBuilderToText({ logic: 'and', filters: [{ field: 'released', operator: 'after', value: '2026-01-05' }] }, FIELDS, { locale: 'en-US' })).toBe('Released is after Jan 5, 2026');
        expect(filterBuilderToText({ logic: 'and', filters: [{ field: 'x', operator: 'equals', value: 3 }] })).toBe('x is "3"');
        expect(filterBuilderToText({ logic: 'and', filters: [] })).toBe('');
        expect(filterBuilderToText({ logic: 'or', filters: [{ field: 'name', operator: 'isEmpty' }] }, FIELDS, { labels: { or: 'OU', operators: { isEmpty: 'est vide' } as any } })).toBe('Name est vide');
    });

    it('should map to the filters of a Table when it can', () => {
        expect(
            filterBuilderToTableFilters(
                {
                    logic: 'and',
                    filters: [
                        { field: 'name', operator: 'contains', value: 'o' },
                        { field: 'released', operator: 'after', value: '2026-01-01' },
                        {
                            logic: 'or',
                            filters: [
                                { field: 'price', operator: 'lt', value: 30 },
                                { field: 'price', operator: 'gt', value: 200 }
                            ]
                        },
                        { field: 'status', operator: 'in', value: ['active'] }
                    ]
                },
                FIELDS
            )
        ).toEqual({
            name: [{ value: 'o', matchMode: 'contains', operator: 'and' }],
            released: [{ value: '2026-01-01', matchMode: 'dateAfter', operator: 'and' }],
            price: [
                { value: 30, matchMode: 'lt', operator: 'or' },
                { value: 200, matchMode: 'gt', operator: 'or' }
            ],
            status: [{ value: ['active'], matchMode: 'in', operator: 'and' }]
        });
        expect(
            filterBuilderToTableFilters(
                {
                    logic: 'or',
                    filters: [
                        { field: 'name', operator: 'equals', value: 'a' },
                        { field: 'name', operator: 'equals', value: 'b' }
                    ]
                },
                FIELDS
            )
        ).toEqual({
            name: [
                { value: 'a', matchMode: 'equals', operator: 'or' },
                { value: 'b', matchMode: 'equals', operator: 'or' }
            ]
        });
        expect(
            filterBuilderToTableFilters(
                {
                    logic: 'or',
                    filters: [
                        { field: 'name', operator: 'equals', value: 'a' },
                        { field: 'price', operator: 'gt', value: 1 }
                    ]
                },
                FIELDS
            )
        ).toBeNull();
        expect(filterBuilderToTableFilters({ logic: 'and', not: true, filters: [{ field: 'name', operator: 'equals', value: 'a' }] }, FIELDS)).toBeNull();
        expect(filterBuilderToTableFilters({ logic: 'and', filters: [{ field: 'name', operator: 'isEmpty' }] }, FIELDS)).toBeNull();
        expect(filterBuilderToTableFilters({ logic: 'and', filters: [{ field: 'tags', operator: 'in', value: ['eco'] }] }, FIELDS)).toBeNull();
        expect(filterBuilderToTableFilters({ logic: 'and', filters: [{ field: 'released', operator: 'equals', value: '2026-01-01' }] }, FIELDS)).toEqual({
            released: [{ value: '2026-01-01', matchMode: 'dateIs', operator: 'and' }]
        });
        expect(filterBuilderToTableFilters({ logic: 'and', filters: [] }, FIELDS)).toEqual({});
    });
});

@Component({
    standalone: true,
    imports: [FilterBuilder, FormsModule],
    template: `<p-filter-builder [(ngModel)]="value" [fields]="fields" [disabled]="disabled()" />`
})
class NgModelHost {
    fields = FIELDS;
    value = signal<FilterBuilderExpression | null>({ logic: 'or', filters: [{ field: 'name', operator: 'contains', value: 'pro' }] });
    disabled = signal(false);
}

@Component({
    standalone: true,
    imports: [FilterBuilder, ReactiveFormsModule],
    template: `<p-filter-builder [formControl]="control" [fields]="fields" />`
})
class ReactiveHost {
    fields = FIELDS;
    control = new FormControl<FilterBuilderExpression | null>({ logic: 'and', filters: [{ field: 'price', operator: 'gt', value: null }] });
}

@Component({
    standalone: true,
    imports: [FilterBuilder, FormField],
    template: `<p-filter-builder [formField]="f.filter" [fields]="fields" />`
})
class SignalFormsHost {
    fields = FIELDS;
    model = signal<{ filter: FilterBuilderExpression }>({ filter: { logic: 'and', filters: [{ field: 'status', operator: 'equals', value: 'active' }] } });
    f = form(this.model);
}

@Component({
    standalone: true,
    imports: [FilterBuilder, FilterBuilderEditor, FormsModule],
    template: `
        <p-filter-builder [(ngModel)]="value" [fields]="fields">
            <ng-template pFilterBuilderEditor="rating" let-value let-setValue="setValue" let-ariaLabel="ariaLabel" let-operator="operator">
                <input class="custom-rating" type="range" min="0" max="5" [attr.aria-label]="ariaLabel" [attr.data-operator]="operator" [value]="value ?? 0" (input)="setValue(+$any($event.target).value)" />
            </ng-template>
        </p-filter-builder>
    `
})
class TemplateHost {
    fields: FilterBuilderField[] = [...FIELDS, { name: 'rating', label: 'Rating', type: 'number', operators: ['gte', 'lte'] }];
    value: FilterBuilderExpression = {
        logic: 'and',
        filters: [
            { field: 'rating', operator: 'gte', value: 3 },
            { field: 'price', operator: 'gt', value: 5 }
        ]
    };
}

describe('FilterBuilder', () => {
    let fixture: ComponentFixture<FilterBuilder>;
    let component: FilterBuilder;
    let host: HTMLElement;
    let changes: any[];

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [FilterBuilder, NgModelHost, ReactiveHost, SignalFormsHost, TemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(FilterBuilder);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        document.body.appendChild(host);
        fixture.componentRef.setInput('fields', FIELDS);
        changes = [];
        component.registerOnChange((value: any) => changes.push(value));
        fixture.detectChanges();
        await fixture.whenStable();
    });

    afterEach(() => {
        host.remove();
    });

    const render = async () => {
        await fixture.whenStable();
        fixture.detectChanges();
        await fixture.whenStable();
    };

    const write = async (value: FilterBuilderExpression | null) => {
        component.writeValue(value);
        await render();
    };

    const rules = (root: HTMLElement = host) => Array.from(root.querySelectorAll<HTMLElement>('.p-filterbuilder-rule'));
    const groups = (root: HTMLElement = host) => Array.from(root.querySelectorAll<HTMLElement>('.p-filterbuilder-group'));
    const live = () => host.querySelector('[aria-live]')!.textContent!.trim();
    const button = (label: string, root: HTMLElement = host) => root.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
    const click = async (label: string, root: HTMLElement = host) => {
        button(label, root).click();
        await render();
    };
    const ruleIds = () => {
        const ids: string[] = [];
        const visit = (group: any) => group.children.forEach((child: any) => (child.kind === 'group' ? visit(child) : ids.push(child.id)));
        visit(component.root());
        return ids;
    };

    describe('Rendering', () => {
        it('should render an empty root group with a message and add buttons', () => {
            expect(host.classList).toContain('p-filterbuilder');
            const root = groups()[0];
            expect(root.getAttribute('role')).toBe('group');
            expect(root.getAttribute('aria-label')).toBe('Group 1');
            expect(host.querySelector('.p-filterbuilder-empty-message')!.textContent!.trim()).toBe('No filter yet. Add a rule to start.');
            expect(button('Add rule to group 1')).toBeTruthy();
            expect(button('Add rule to group 1').textContent).toContain('Add rule');
            expect(button('Add group to group 1')).toBeTruthy();
            expect(button('Remove group 1')).toBeNull();
            expect(host.querySelector('p-select-button')).toBeTruthy();
            expect(host.querySelector('p-toggle-button')!.getAttribute('aria-pressed')).toBe('false');
            expect(component.value()).toEqual({ logic: 'and', filters: [] });
        });

        it('should render a value tree', async () => {
            await write({
                logic: 'or',
                not: true,
                filters: [
                    { field: 'name', operator: 'contains', value: 'pro' },
                    {
                        logic: 'and',
                        filters: [
                            { field: 'price', operator: 'between', value: [1, 2] },
                            { field: 'tags', operator: 'isEmpty' }
                        ]
                    }
                ]
            });
            expect(groups().length).toBe(2);
            expect(groups()[1].getAttribute('aria-label')).toBe('Group 1.1');
            expect(groups()[0].classList).toContain('p-filterbuilder-group-negated');
            expect(host.querySelector('p-toggle-button')!.getAttribute('aria-pressed')).toBe('true');
            expect(rules().length).toBe(3);
            expect(rules()[0].getAttribute('aria-label')).toBe('Rule 1 in group 1');
            expect(rules()[1].getAttribute('aria-label')).toBe('Rule 1 in group 1.1');
            expect((rules()[0].querySelector('input[pInputText]') as HTMLInputElement).value).toBe('pro');
            expect(rules()[1].querySelectorAll('p-input-number').length).toBe(2);
            expect(rules()[1].querySelector('.p-filterbuilder-range-separator')!.textContent!.trim()).toBe('and');
            expect(rules()[2].querySelector('.p-filterbuilder-value')).toBeNull();
            const connectors = Array.from(host.querySelectorAll('.p-filterbuilder-connector')).map((item) => item.textContent!.trim());
            expect(connectors).toEqual(['OR', 'AND']);
            expect(host.querySelector('.p-filterbuilder-empty-message')).toBeNull();
        });

        it('should pick the value editor of each type', async () => {
            await write({
                logic: 'and',
                filters: [
                    { field: 'released', operator: 'after', value: '2026-01-05' },
                    { field: 'inStock', operator: 'equals', value: true },
                    { field: 'status', operator: 'equals', value: 'active' },
                    { field: 'status', operator: 'in', value: ['active'] },
                    { field: 'tags', operator: 'in', value: ['eco'] },
                    { field: 'price', operator: 'gt', value: 3 }
                ]
            });
            const [date, bool, select, list, tags, number] = rules();
            expect(date.querySelector('p-date-picker')).toBeTruthy();
            expect((date.querySelector('p-date-picker input') as HTMLInputElement).getAttribute('aria-label')).toBe('Value for rule 1 in group 1');
            expect(bool.querySelector('p-toggle-switch')).toBeTruthy();
            expect(bool.querySelector('p-toggle-switch input')!.getAttribute('aria-label')).toBe('Value for rule 2 in group 1');
            expect(select.querySelectorAll('p-select').length).toBe(3);
            expect(list.querySelector('p-multi-select')).toBeTruthy();
            expect(tags.querySelector('p-multi-select')).toBeTruthy();
            expect(number.querySelector('p-input-number input')!.getAttribute('aria-label')).toBe('Value for rule 6 in group 1');
        });

        it('should label every control of a rule', async () => {
            await write({
                logic: 'and',
                filters: [
                    { field: null, operator: null },
                    { field: 'price', operator: 'between', value: [null, null] }
                ]
            });
            const [, second] = rules();
            const comboboxes = second.querySelectorAll('[role=combobox]');
            expect(comboboxes[0].getAttribute('aria-label')).toBe('Field for rule 2 in group 1');
            expect(comboboxes[1].getAttribute('aria-label')).toBe('Operator for rule 2 in group 1');
            const inputs = second.querySelectorAll('p-input-number input');
            expect(inputs[0].getAttribute('aria-label')).toBe('Start value for rule 2 in group 1');
            expect(inputs[1].getAttribute('aria-label')).toBe('End value for rule 2 in group 1');
            expect(button('Duplicate rule 2 in group 1', second)).toBeTruthy();
            expect(button('Remove rule 2 in group 1', second)).toBeTruthy();
            expect(rules()[0].querySelector('.p-filterbuilder-value')).toBeNull();
            expect(rules()[0].querySelectorAll('p-select')[1].classList).toContain('p-disabled');
        });

        it('should hide add group at the maximum depth and the NOT toggle', async () => {
            fixture.componentRef.setInput('maxDepth', 2);
            fixture.componentRef.setInput('showNot', false);
            await write({ logic: 'and', filters: [{ logic: 'and', filters: [] }] });
            expect(button('Add group to group 1')).toBeTruthy();
            expect(button('Add group to group 1.1')).toBeNull();
            expect(host.querySelector('p-toggle-button')).toBeNull();
            fixture.componentRef.setInput('maxDepth', 1);
            await render();
            expect(button('Add group to group 1')).toBeNull();
        });
    });

    describe('Editing', () => {
        it('should add a rule, announce it and focus its field', async () => {
            await click('Add rule to group 1');
            expect(rules().length).toBe(1);
            expect(live()).toBe('Rule 1 added to group 1');
            await render();
            expect(document.activeElement).toBe(rules()[0].querySelector('[role=combobox]'));
            expect(changes.at(-1)).toEqual({ logic: 'and', filters: [{ field: null, operator: null }] });
            expect(component.valid()).toBe(false);
            expect(component.incomplete()).toBe(1);
        });

        it('should set the field with its default operator and value', async () => {
            await click('Add rule to group 1');
            const [id] = ruleIds();
            component.setField(id, 'inStock');
            await render();
            expect(changes.at(-1).filters[0]).toEqual({ field: 'inStock', operator: 'equals', value: true });
            component.setField(id, 'price');
            await render();
            expect(changes.at(-1).filters[0]).toEqual({ field: 'price', operator: 'equals', value: null });
            component.setField(id, 'tags');
            expect(changes.at(-1).filters[0]).toEqual({ field: 'tags', operator: 'in', value: [] });
            fixture.componentRef.setInput('fields', [{ ...FIELDS[1], defaultOperator: 'gte' }]);
            component.setField(id, 'price');
            expect(changes.at(-1).filters[0].operator).toBe('gte');
        });

        it('should convert the value when the operator changes', async () => {
            await write({ logic: 'and', filters: [{ field: 'price', operator: 'equals', value: 5 }] });
            const [id] = ruleIds();
            component.setOperator(id, 'between');
            expect(changes.at(-1).filters[0].value).toEqual([5, null]);
            component.setValue(id, 9, 1);
            expect(changes.at(-1).filters[0].value).toEqual([5, 9]);
            component.setOperator(id, 'gt');
            expect(changes.at(-1).filters[0].value).toBe(5);
            component.setOperator(id, 'isEmpty');
            expect(changes.at(-1).filters[0]).toEqual({ field: 'price', operator: 'isEmpty' });
            component.setOperator(id, 'lt');
            expect(changes.at(-1).filters[0].value).toBeNull();
        });

        it('should edit a text value by typing', async () => {
            await write({ logic: 'and', filters: [{ field: 'name', operator: 'contains', value: '' }] });
            const input = rules()[0].querySelector('input[pInputText]') as HTMLInputElement;
            input.value = 'abc';
            input.dispatchEvent(new Event('input', { bubbles: true }));
            await render();
            expect(changes.at(-1)).toEqual({ logic: 'and', filters: [{ field: 'name', operator: 'contains', value: 'abc' }] });
        });

        it('should add a group with a rule and focus it', async () => {
            await click('Add group to group 1');
            expect(groups().length).toBe(2);
            expect(rules().length).toBe(1);
            expect(live()).toBe('Group 1.1 added');
            await render();
            expect(document.activeElement).toBe(rules()[0].querySelector('[role=combobox]'));
            expect(changes.at(-1)).toEqual({ logic: 'and', filters: [{ logic: 'and', filters: [{ field: null, operator: null }] }] });
            await click('Add rule to group 1.1');
            expect(rules().length).toBe(2);
            expect(live()).toBe('Rule 2 added to group 1.1');
        });

        it('should duplicate a rule after it', async () => {
            await write({
                logic: 'and',
                filters: [
                    { field: 'status', operator: 'in', value: ['active'] },
                    { field: 'name', operator: 'isEmpty' }
                ]
            });
            await click('Duplicate rule 1 in group 1');
            expect(changes.at(-1).filters).toEqual([
                { field: 'status', operator: 'in', value: ['active'] },
                { field: 'status', operator: 'in', value: ['active'] },
                { field: 'name', operator: 'isEmpty' }
            ]);
            expect(live()).toBe('Rule 2 added to group 1, a copy');
            await render();
            expect(rules()[1].contains(document.activeElement)).toBe(true);
            // The copy does not share its array with the original
            const [first, second] = ruleIds();
            component.setValue(second, ['draft']);
            expect(changes.at(-1).filters[0].value).toEqual(['active']);
            expect(first).not.toBe(second);
        });

        it('should remove a rule and move the focus to the next, the previous or the add button', async () => {
            await write({
                logic: 'and',
                filters: [
                    { field: 'name', operator: 'isEmpty' },
                    { field: 'price', operator: 'isEmpty' }
                ]
            });
            await click('Remove rule 1 in group 1');
            expect(live()).toBe('Rule 1 removed from group 1');
            await render();
            expect(document.activeElement).toBe(rules()[0].querySelector('[role=combobox]'));
            expect(changes.at(-1).filters).toEqual([{ field: 'price', operator: 'isEmpty' }]);
            await click('Remove rule 1 in group 1');
            await render();
            expect(document.activeElement).toBe(button('Add rule to group 1'));
            expect(host.querySelector('.p-filterbuilder-empty-message')).toBeTruthy();
        });

        it('should remove a group', async () => {
            await write({
                logic: 'and',
                filters: [
                    { logic: 'or', filters: [{ field: 'name', operator: 'isEmpty' }] },
                    { field: 'price', operator: 'isEmpty' }
                ]
            });
            await click('Remove group 1.1');
            expect(live()).toBe('Group 1.1 removed');
            expect(groups().length).toBe(1);
            await render();
            expect(document.activeElement).toBe(rules()[0].querySelector('[role=combobox]'));
        });

        it('should set the logic and NOT of a group', async () => {
            await write({
                logic: 'and',
                filters: [
                    { field: 'name', operator: 'isEmpty' },
                    { field: 'price', operator: 'isEmpty' }
                ]
            });
            const or = Array.from(host.querySelectorAll<HTMLElement>('p-select-button [role=button], p-select-button p-toggle-button')).find((item) => item.textContent!.trim() === 'OR')!;
            or.click();
            await render();
            expect(changes.at(-1).logic).toBe('or');
            expect(host.querySelector('.p-filterbuilder-connector')!.textContent!.trim()).toBe('OR');
            (host.querySelector('.p-filterbuilder-not-button') as HTMLElement).click();
            await render();
            expect(changes.at(-1).not).toBe(true);
            component.setNot(component.root().id, false);
            expect('not' in changes.at(-1)).toBe(false);
        });

        it('should emit onChange and onlyValid when the complete part changes', async () => {
            const events: any[] = [];
            const valid: any[] = [];
            component.onChange.subscribe((event) => events.push(event));
            component.onlyValid.subscribe((event) => valid.push(event));
            await click('Add rule to group 1');
            const [id] = ruleIds();
            expect(events.at(-1)).toMatchObject({ valid: false, incomplete: 1 });
            expect(valid.length).toBe(0);
            component.setField(id, 'name');
            expect(valid.length).toBe(0);
            component.setValue(id, 'a');
            expect(valid.at(-1)).toEqual({ logic: 'and', filters: [{ field: 'name', operator: 'contains', value: 'a' }] });
            expect(events.at(-1)).toMatchObject({ valid: true, incomplete: 0 });
            await click('Add rule to group 1');
            expect(valid.length).toBe(1);
            component.clear();
            expect(valid.at(-1)).toEqual({ logic: 'and', filters: [] });
            expect(changes.at(-1)).toEqual({ logic: 'and', filters: [] });
        });

        it('should do nothing while disabled', async () => {
            fixture.componentRef.setInput('disabled', true);
            await render();
            expect(button('Add rule to group 1').disabled).toBe(true);
            component.addRule();
            component.addGroup();
            expect(component.root().children.length).toBe(0);
            expect(host.classList).toContain('p-disabled');
        });
    });

    describe('Validation', () => {
        it('should highlight an incomplete rule once the focus leaves it', async () => {
            await write({ logic: 'and', filters: [{ field: 'name', operator: 'contains', value: '' }] });
            const rule = rules()[0];
            expect(rule.classList).not.toContain('p-filterbuilder-rule-invalid');
            const input = rule.querySelector('input[pInputText]') as HTMLInputElement;
            input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: rule.querySelector('[role=combobox]') }));
            await render();
            expect(rules()[0].classList).not.toContain('p-filterbuilder-rule-invalid');
            input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
            await render();
            const invalid = rules()[0];
            expect(invalid.classList).toContain('p-filterbuilder-rule-invalid');
            const message = invalid.querySelector('.p-filterbuilder-rule-message')!;
            expect(message.textContent!.trim()).toBe('Complete or remove this rule.');
            expect(invalid.getAttribute('aria-describedby')).toBe(message.id);
            expect((invalid.querySelector('input[pInputText]') as HTMLInputElement).getAttribute('aria-invalid')).toBe('true');
            component.setValue(ruleIds()[0], 'x');
            await render();
            expect(rules()[0].classList).not.toContain('p-filterbuilder-rule-invalid');
        });

        it('should highlight every incomplete rule when touched or marked', async () => {
            await write({
                logic: 'and',
                filters: [
                    { field: null, operator: null },
                    { field: 'name', operator: 'isEmpty' }
                ]
            });
            component.markAllAsTouched();
            await render();
            expect(rules()[0].classList).toContain('p-filterbuilder-rule-invalid');
            expect(rules()[0].querySelector('p-select')!.classList).toContain('p-invalid');
            expect(rules()[1].classList).not.toContain('p-filterbuilder-rule-invalid');
            await write({ logic: 'and', filters: [{ field: null, operator: null }] });
            expect(rules()[0].classList).not.toContain('p-filterbuilder-rule-invalid');
            fixture.componentRef.setInput('touched', true);
            await render();
            expect(rules()[0].classList).toContain('p-filterbuilder-rule-invalid');
        });

        it('should validate the form control', () => {
            expect(component.validate(new FormControl({ logic: 'and', filters: [{ field: 'name', operator: null }] }))).toEqual({ filterBuilder: { incomplete: 1 } });
            expect(component.validate(new FormControl({ logic: 'and', filters: [] }))).toBeNull();
            expect(component.validate(new FormControl(null))).toBeNull();
        });
    });

    describe('Forms', () => {
        it('should work with ngModel and keep the tree on the value it sent', async () => {
            const f = TestBed.createComponent(NgModelHost);
            document.body.appendChild(f.nativeElement);
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            const el: HTMLElement = f.nativeElement;
            expect(rules(el).length).toBe(1);
            expect((el.querySelector('input[pInputText]') as HTMLInputElement).value).toBe('pro');
            const builder = f.debugElement.children[0].componentInstance as FilterBuilder;
            const before = builder.root().children[0].id;
            await (async () => {
                button('Add rule to group 1', el).click();
                f.detectChanges();
                await f.whenStable();
                f.detectChanges();
            })();
            expect(f.componentInstance.value()!.filters.length).toBe(2);
            expect(builder.root().children[0].id).toBe(before);
            f.componentInstance.disabled.set(true);
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            expect(button('Add rule to group 1', el).disabled).toBe(true);
            f.componentInstance.value.set(null);
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            expect(rules(el).length).toBe(0);
            f.nativeElement.remove();
        });

        it('should work with reactive forms and add the filterBuilder error', async () => {
            const f = TestBed.createComponent(ReactiveHost);
            document.body.appendChild(f.nativeElement);
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            const control = f.componentInstance.control;
            expect(control.errors).toEqual({ filterBuilder: { incomplete: 1 } });
            const builder = f.debugElement.children[0].componentInstance as FilterBuilder;
            builder.setValue(builder.root().children[0].id, 10);
            expect(control.value).toEqual({ logic: 'and', filters: [{ field: 'price', operator: 'gt', value: 10 }] });
            expect(control.valid).toBe(true);
            control.setValue({
                logic: 'or',
                filters: [
                    { field: 'name', operator: 'isEmpty' },
                    { field: 'price', operator: 'isEmpty' }
                ]
            });
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            expect(rules(f.nativeElement).length).toBe(2);
            control.disable();
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            expect(button('Add rule to group 1', f.nativeElement).disabled).toBe(true);
            f.nativeElement.remove();
        });

        it('should work with Signal Forms', async () => {
            const f = TestBed.createComponent(SignalFormsHost);
            document.body.appendChild(f.nativeElement);
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            const el: HTMLElement = f.nativeElement;
            expect(rules(el).length).toBe(1);
            button('Add rule to group 1', el).click();
            f.detectChanges();
            await f.whenStable();
            expect(f.componentInstance.model().filter.filters.length).toBe(2);
            expect(rules(el).length).toBe(2);
            f.componentInstance.model.set({ filter: { logic: 'or', filters: [] } });
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            expect(rules(el).length).toBe(0);
            f.nativeElement.remove();
        });
    });

    describe('Templates', () => {
        it('should replace the editor of a field with a template', async () => {
            const f = TestBed.createComponent(TemplateHost);
            document.body.appendChild(f.nativeElement);
            f.detectChanges();
            await f.whenStable();
            f.detectChanges();
            const el: HTMLElement = f.nativeElement;
            const custom = el.querySelector('.custom-rating') as HTMLInputElement;
            expect(custom).toBeTruthy();
            expect(custom.getAttribute('aria-label')).toBe('Value for rule 1 in group 1');
            expect(custom.getAttribute('data-operator')).toBe('gte');
            expect(custom.value).toBe('3');
            expect(el.querySelectorAll('.custom-rating').length).toBe(1);
            expect(rules(el)[1].querySelector('p-input-number')).toBeTruthy();
            custom.value = '4';
            custom.dispatchEvent(new Event('input', { bubbles: true }));
            f.detectChanges();
            await f.whenStable();
            expect(f.componentInstance.value.filters[0]).toEqual({ field: 'rating', operator: 'gte', value: 4 });
            f.nativeElement.remove();
        });
    });

    describe('Options', () => {
        it('should replace the texts with labels', async () => {
            fixture.componentRef.setInput('labels', { groupLabel: 'Groupe {0}', addRule: 'Ajouter', addRuleLabel: 'Ajouter une règle au groupe {0}', and: 'ET', operators: { contains: 'contient' } });
            await write({
                logic: 'and',
                filters: [
                    { field: 'name', operator: 'contains', value: 'a' },
                    { field: 'name', operator: 'isEmpty' }
                ]
            });
            expect(groups()[0].getAttribute('aria-label')).toBe('Groupe 1');
            expect(button('Ajouter une règle au groupe 1').textContent).toContain('Ajouter');
            expect(host.querySelector('.p-filterbuilder-connector')!.textContent!.trim()).toBe('ET');
            expect(rules()[0].querySelectorAll('p-select')[1].textContent).toContain('contient');
        });

        it('should use the filterBuilder section of the translation and follow its changes', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ filterBuilder: { emptyMessage: 'Aucun filtre.', groupLabel: 'Groupe {0}', operators: { contains: 'contient' } } });
            await render();
            expect(host.querySelector('.p-filterbuilder-empty-message')!.textContent!.trim()).toBe('Aucun filtre.');
            expect(groups()[0].getAttribute('aria-label')).toBe('Groupe 1');
            config.setTranslation({ filterBuilder: { emptyMessage: 'Pas encore de filtre.' } });
            await render();
            expect(host.querySelector('.p-filterbuilder-empty-message')!.textContent!.trim()).toBe('Pas encore de filtre.');
            expect(groups()[0].getAttribute('aria-label')).toBe('Groupe 1');
            await write({ logic: 'and', filters: [{ field: 'name', operator: 'contains', value: 'a' }] });
            expect(rules()[0].querySelectorAll('p-select')[1].textContent).toContain('contient');
            expect(component.mergedLabels().operators.startsWith).toBe('starts with');
        });

        it('should prefer the labels input to the translation, key by key in the nested groups', async () => {
            TestBed.inject(Exhaustive).setTranslation({ filterBuilder: { and: 'ET', operators: { contains: 'contient', isEmpty: 'est vide' } } });
            fixture.componentRef.setInput('labels', { and: 'UND', operators: { contains: 'enthält' } });
            await write({
                logic: 'and',
                filters: [
                    { field: 'name', operator: 'contains', value: 'a' },
                    { field: 'name', operator: 'isEmpty' }
                ]
            });
            expect(host.querySelector('.p-filterbuilder-connector')!.textContent!.trim()).toBe('UND');
            expect(rules()[0].querySelectorAll('p-select')[1].textContent).toContain('enthält');
            expect(rules()[1].querySelectorAll('p-select')[1].textContent).toContain('est vide');
        });

        it('should take every text from the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({
                filterBuilder: {
                    fieldPlaceholder: 'Champ',
                    operatorPlaceholder: 'Opérateur',
                    valuePlaceholder: 'Valeur',
                    yes: 'Oui',
                    no: 'Non',
                    ruleAddedMessage: 'Règle {0} ajoutée au groupe {1}',
                    multiselectOperators: { in: 'contient l’un de' }
                }
            });
            await render();
            await click('Add rule to group 1');
            expect(live()).toBe('Règle 1 ajoutée au groupe 1');
            expect(rules()[0].querySelector('p-select')!.textContent).toContain('Champ');
            const labels = component.mergedLabels();
            expect([labels.operatorPlaceholder, labels.valuePlaceholder, labels.yes, labels.no, labels.multiselectOperators.in, labels.multiselectOperators.notIn]).toEqual(['Opérateur', 'Valeur', 'Oui', 'Non', 'contient l’un de', 'has none of']);
        });

        it('should use the operators of a type or a field', async () => {
            fixture.componentRef.setInput('operators', { number: ['gt', 'lt'] });
            await write({ logic: 'and', filters: [{ field: 'price', operator: null }] });
            component.setField(ruleIds()[0], null);
            component.setField(ruleIds()[0], 'price');
            expect(changes.at(-1).filters[0].operator).toBe('gt');
        });

        it('should apply pass-through options and unstyled', async () => {
            fixture.componentRef.setInput('pt', { root: { 'data-test': 'root' }, rule: { 'data-test': 'rule' }, group: { 'data-test': 'group' } });
            await write({ logic: 'and', filters: [{ field: 'name', operator: 'isEmpty' }] });
            expect(host.getAttribute('data-test')).toBe('root');
            expect(rules()[0].getAttribute('data-test')).toBe('rule');
            expect(groups()[0].getAttribute('data-test')).toBe('group');
            fixture.componentRef.setInput('unstyled', true);
            await render();
            expect(host.classList).not.toContain('p-filterbuilder');
        });

        it('should track the focus and mark the control as touched', async () => {
            const focus = vi.fn();
            const blur = vi.fn();
            component.onFocus.subscribe(focus);
            component.onBlur.subscribe(blur);
            let touched = 0;
            component.registerOnTouched(() => touched++);
            const add = button('Add rule to group 1');
            add.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
            await render();
            expect(host.getAttribute('data-p')).toContain('focus');
            add.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: button('Add group to group 1') }));
            expect(blur).not.toHaveBeenCalled();
            add.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
            expect(focus).toHaveBeenCalledTimes(1);
            expect(blur).toHaveBeenCalledTimes(1);
            expect(touched).toBe(1);
        });

        it('should focus the first control', () => {
            component.focus();
            expect(host.contains(document.activeElement)).toBe(true);
        });

        it('should ignore a value that is not a group', async () => {
            await write({ foo: 1 } as any);
            expect(component.value()).toEqual({ logic: 'and', filters: [] });
        });
    });
});

describe('FilterBuilder dates and time zones', () => {
    const DATED = [
        { id: 1, released: '2026-12-09T23:00:00Z' },
        { id: 2, released: '2026-12-09T12:00:00Z' }
    ];
    const ids = (expression: FilterBuilderExpression, dateAdapter?: DateAdapter) => DATED.filter(filterBuilderToPredicate(expression, FIELDS, { dateAdapter })).map((item) => item.id);
    const equalsDay = (value: unknown): FilterBuilderExpression => ({ logic: 'and', filters: [{ field: 'released', operator: 'equals', value }] });

    it('compares the calendar days in the display zone of the adapter', () => {
        const paris = new LuxonDateAdapter({ zone: 'Europe/Paris' });
        expect(ids(equalsDay('2026-12-10'), paris)).toEqual([1]);
        expect(ids(equalsDay('2026-12-09'), paris)).toEqual([2]);
        expect(ids({ logic: 'and', filters: [{ field: 'released', operator: 'after', value: '2026-12-09' }] }, paris)).toEqual([1]);
        const utc = new NativeDateAdapter({ zone: 'utc', valueType: 'iso' });
        expect(ids(equalsDay('2026-12-09'), utc)).toEqual([1, 2]);
        expect(ids(equalsDay('2026-12-10'), utc)).toEqual([]);
    });

    it('formats the dates of the summary in the display zone of the adapter', () => {
        const expression = equalsDay('2026-12-09T23:00:00Z');
        expect(filterBuilderToText(expression, FIELDS, { dateAdapter: new LuxonDateAdapter({ zone: 'Europe/Paris' }), locale: 'en-US' })).toBe('Released is Dec 10, 2026');
        expect(filterBuilderToText(expression, FIELDS, { dateAdapter: new NativeDateAdapter({ zone: 'utc' }), locale: 'en-US' })).toBe('Released is Dec 9, 2026');
        expect(filterBuilderToText(expression, FIELDS, { dateAdapter: new LuxonDateAdapter({ zone: 'Europe/Paris' }), locale: 'fr-FR' })).toBe('Released is 10 déc. 2026');
    });

    const create = (providers: any[]) => {
        TestBed.configureTestingModule({ imports: [FilterBuilder], providers: [provideZonelessChangeDetection(), ...providers] });
        const fixture = TestBed.createComponent(FilterBuilder);
        fixture.componentRef.setInput('fields', FIELDS);
        const component = fixture.componentInstance;
        component.writeValue(equalsDay(null));
        fixture.detectChanges();
        const ruleId = (component.root().children[0] as any).id as string;
        return { component, ruleId };
    };

    it('keeps Date values with the default adapter', () => {
        const { component, ruleId } = create([]);
        const picked = new Date(2026, 11, 10);
        component.setValue(ruleId, picked);
        expect((component.value().filters[0] as any).value).toEqual(picked);
        expect(component.toPickerDate('2026-12-10')).toEqual(new Date(2026, 11, 10));
    });

    it('reads and writes the dates through the Luxon adapter, in Paris', () => {
        const { component, ruleId } = create([provideLuxonDateAdapter({ zone: 'Europe/Paris' })]);
        const shown = component.toPickerDate('2026-12-09T23:00:00Z') as any;
        expect(shown.toISODate()).toBe('2026-12-10');
        component.setValue(ruleId, shown);
        expect((component.value().filters[0] as any).value).toBe('2026-12-09T23:00:00.000Z');
    });

    it('reads and writes the dates through the native adapter in UTC with ISO values', () => {
        const { component, ruleId } = create([provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' })]);
        const shown = component.toPickerDate('2026-12-09T23:00:00Z') as Date;
        expect(shown.getUTCDate()).toBe(9);
        expect(shown.getUTCHours()).toBe(23);
        component.setValue(ruleId, new Date(Date.UTC(2026, 11, 9)));
        expect((component.value().filters[0] as any).value).toBe('2026-12-09T00:00:00.000Z');
    });
});
