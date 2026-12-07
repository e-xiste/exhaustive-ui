import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { TreemapDrillEvent, TreemapModule, TreemapNode } from '@exhaustive-ui/core/treemap';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'budget-doc',
    standalone: true,
    imports: [TreemapModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A budget by department, one level at a time with <i>maxDepth</i> set to 1: a click or Enter on a department displays its teams, then their expenses, and the breadcrumb, Escape or Backspace go back up. The tiles move to their new
                place, unless the user prefers reduced motion. <i>drill</i> gives the node at the top and its path; <i>drillDown</i>, <i>drillUp</i> and <i>resetView</i> do the same from code. Amounts are compact currencies with <i>valueFormat</i>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-2">
                <p-button label="Engineering" severity="secondary" [outlined]="true" (onClick)="treemap.drillDown(budget[0])" />
                <p-button label="Up one level" severity="secondary" [outlined]="true" [disabled]="!path()" (onClick)="treemap.drillUp()" />
                <p-button label="Whole budget" severity="secondary" [outlined]="true" [disabled]="!path()" (onClick)="treemap.resetView()" />
            </div>
            <p-treemap #treemap [value]="budget" [maxDepth]="1" [valueFormat]="currency" (drill)="onDrill($event)" ariaLabel="Budget by department" height="22rem" />
            <p class="m-0">{{ path() ? 'Budget of ' + path() : 'Whole budget' }}</p>
        </div>
        <app-code></app-code>
    `
})
export class BudgetDoc {
    path = signal('');

    currency: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 };

    budget: TreemapNode[] = [
        {
            label: 'Engineering',
            children: [
                {
                    label: 'Platform',
                    children: [
                        { label: 'Salaries', value: 4200000 },
                        { label: 'Cloud', value: 1800000 },
                        { label: 'Tools', value: 420000 }
                    ]
                },
                {
                    label: 'Product',
                    children: [
                        { label: 'Salaries', value: 3600000 },
                        { label: 'Research', value: 650000 },
                        { label: 'Travel', value: 120000 }
                    ]
                },
                {
                    label: 'Security',
                    children: [
                        { label: 'Salaries', value: 1300000 },
                        { label: 'Audits', value: 280000 }
                    ]
                }
            ]
        },
        {
            label: 'Sales',
            children: [
                {
                    label: 'Field sales',
                    children: [
                        { label: 'Salaries', value: 2900000 },
                        { label: 'Commissions', value: 1100000 },
                        { label: 'Travel', value: 540000 }
                    ]
                },
                {
                    label: 'Partners',
                    children: [
                        { label: 'Salaries', value: 800000 },
                        { label: 'Events', value: 260000 }
                    ]
                }
            ]
        },
        {
            label: 'Marketing',
            children: [
                {
                    label: 'Campaigns',
                    children: [
                        { label: 'Online ads', value: 1400000 },
                        { label: 'Print', value: 210000 }
                    ]
                },
                {
                    label: 'Brand',
                    children: [
                        { label: 'Salaries', value: 900000 },
                        { label: 'Agencies', value: 380000 }
                    ]
                }
            ]
        },
        {
            label: 'Operations',
            children: [
                { label: 'Offices', value: 1600000 },
                { label: 'Support', value: 1200000 },
                { label: 'Legal', value: 450000 }
            ]
        },
        {
            label: 'People',
            children: [
                { label: 'Recruiting', value: 520000 },
                { label: 'Training', value: 310000 }
            ]
        }
    ];

    onDrill(event: TreemapDrillEvent) {
        this.path.set(event.path.map((node) => node.label).join(' / '));
    }
}
