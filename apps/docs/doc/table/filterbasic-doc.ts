import { RouterModule } from '@angular/router';
import { Customer, Representative } from '@/domain/customer';
import { CustomerService } from '@/service/customerservice';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Table, TableModule } from '@exhaustive-ui/core/table';
import { TagModule } from '@exhaustive-ui/core/tag';
import { IconFieldModule } from '@exhaustive-ui/core/iconfield';
import { InputIconModule } from '@exhaustive-ui/core/inputicon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { MultiSelectModule } from '@exhaustive-ui/core/multiselect';
import { SelectModule } from '@exhaustive-ui/core/select';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';
import { DeferredDemo } from '@/components/demo/deferreddemo';
import { checkCircle, search as searchIcon, timesCircle } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'filterbasic-doc',
    standalone: true,
    imports: [SvgIcon, CommonModule, FormsModule, TableModule, TagModule, IconFieldModule, InputIconModule, InputTextModule, MultiSelectModule, SelectModule, RouterModule, AppDocSectionText, AppCode, DeferredDemo],
    template: ` <app-docsectiontext>
            <p>
                Data filtering is enabled by defining the <i>filters</i> property, an object of <i>FilterMetadata</i> keyed by field. Each column to filter also requires a <i>p-column-filter</i> element. Built-in filter element is an input field and
                using the <i>filter</i> template of <i>p-column-filter</i>, it is possible to customize the filtering with your own UI.
            </p>
            <p>The optional global filtering searches the data against a single value that is bound to the <i>global</i> key of the <i>filters</i> object. The fields to search against is defined with the <i>globalFilterFields</i>.</p>
            <p>
                Text filters and sorting follow the <i>filterLocale</i> of the table, then the <i>locale</i> of <i>provideExhaustive</i>, then the <i>LOCALE_ID</i>: texts are sorted in the order of the locale, with numbers compared by value, and
                <i>provideExhaustive({{ '{' }} filterIgnoreAccents: true {{ '}' }})</i> makes the filters ignore every accent. See the <a routerLink="/configuration" fragment="filter-locale">configuration</a>.
            </p>
        </app-docsectiontext>
        <p-deferred-demo (load)="loadDemoData()">
            <div class="card">
                <p-table
                    #dt2
                    [value]="customers"
                    dataKey="id"
                    [rows]="10"
                    [rowsPerPageOptions]="[10, 25, 50]"
                    [loading]="loading"
                    [paginator]="true"
                    [globalFilterFields]="['name', 'country.name', 'representative.name', 'status']"
                    [tableStyle]="{ 'min-width': '75rem' }"
                >
                    <ng-template #caption>
                        <div class="flex">
                            <p-icon-field iconPosition="left" class="ml-auto">
                                <p-input-icon>
                                    <svg pIcon [icon]="searchIcon"></svg>
                                </p-input-icon>
                                <input pInputText type="text" (input)="dt2.filterGlobal($event.target.value, 'contains')" placeholder="Search keyword" />
                            </p-icon-field>
                        </div>
                    </ng-template>
                    <ng-template #header>
                        <tr>
                            <th style="width:22%">Name</th>
                            <th style="width:22%">Country</th>
                            <th style="width:22%">Agent</th>
                            <th style="width:22%">Status</th>
                            <th style="width:12%">Verified</th>
                        </tr>
                        <tr>
                            <th>
                                <p-column-filter type="text" field="name" placeholder="Type to search" ariaLabel="Filter Name" filterOn="input"></p-column-filter>
                            </th>
                            <th>
                                <p-column-filter type="text" field="country.name" placeholder="Enter key to search" ariaLabel="Filter Country"></p-column-filter>
                            </th>
                            <th>
                                <p-column-filter field="representative" matchMode="in" [showMenu]="false">
                                    <ng-template #filter let-value let-filter="filterCallback">
                                        <p-multi-select
                                            [ngModel]="value"
                                            [options]="representatives"
                                            placeholder="Any"
                                            ariaLabel="Filter Agent"
                                            (onChange)="filter($event.value)"
                                            optionLabel="name"
                                            style="min-width: 14rem"
                                            [panelStyle]="{ minWidth: '16rem' }"
                                        >
                                            <ng-template let-option #item>
                                                <div class="flex items-center gap-2">
                                                    <img alt="" src="https://exhaustive-ui.com/demo/avatar/{{ option.image }}" style="width: 32px" />
                                                    <span>{{ option.name }}</span>
                                                </div>
                                            </ng-template>
                                        </p-multi-select>
                                    </ng-template>
                                </p-column-filter>
                            </th>
                            <th>
                                <p-column-filter field="status" matchMode="equals" [showMenu]="false">
                                    <ng-template #filter let-value let-filter="filterCallback">
                                        <p-select [ngModel]="value" [options]="statuses" (onChange)="filter($event.value)" placeholder="Select One" ariaLabel="Filter Status" [showClear]="true" style="min-width: 12rem">
                                            <ng-template let-option #item>
                                                <p-tag [value]="option.value" [severity]="getSeverity(option.value)" />
                                            </ng-template>
                                        </p-select>
                                    </ng-template>
                                </p-column-filter>
                            </th>
                            <th>
                                <p-column-filter type="boolean" field="verified" ariaLabel="Filter Verified"></p-column-filter>
                            </th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-customer>
                        <tr>
                            <td>
                                {{ customer.name }}
                            </td>
                            <td>
                                <div class="flex items-center gap-2">
                                    <img src="https://exhaustive-ui.com/demo/flag/flag_placeholder.png" alt="" [class]="'flag flag-' + customer.country.code" style="width: 20px" />
                                    <span>{{ customer.country.name }}</span>
                                </div>
                            </td>
                            <td>
                                <div class="flex items-center gap-2">
                                    <img alt="" src="https://exhaustive-ui.com/demo/avatar/{{ customer.representative.image }}" width="32" style="vertical-align: middle" />
                                    <span>{{ customer.representative.name }}</span>
                                </div>
                            </td>
                            <td>
                                <p-tag [value]="customer.status" [severity]="getSeverity(customer.status)" />
                            </td>
                            <td>
                                <svg pIcon [icon]="customer.verified ? checkCircle : timesCircle" [class]="customer.verified ? 'text-green-500' : 'text-red-500'"></svg>
                            </td>
                        </tr>
                    </ng-template>
                    <ng-template #emptymessage>
                        <tr>
                            <td colspan="5">No customers found.</td>
                        </tr>
                    </ng-template>
                </p-table>
            </div>
        </p-deferred-demo>
        <app-code></app-code>`,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class FilterBasicDoc {
    checkCircle = checkCircle;
    timesCircle = timesCircle;
    searchIcon = searchIcon;

    customers!: Customer[];

    representatives!: Representative[];

    statuses!: any[];

    loading: boolean = true;

    activityValues: number[] = [0, 100];

    constructor(
        private customerService: CustomerService,
        private cd: ChangeDetectorRef
    ) {}

    loadDemoData() {
        this.customerService.getCustomersLarge().then((customers) => {
            this.customers = customers;
            this.loading = false;

            this.customers.forEach((customer) => (customer.date = new Date(<Date>customer.date)));

            this.cd.markForCheck();
        });

        this.representatives = [
            { name: 'Amy Elsner', image: 'amyelsner.png' },
            { name: 'Anna Fali', image: 'annafali.png' },
            { name: 'Asiya Javayant', image: 'asiyajavayant.png' },
            { name: 'Bernardo Dominic', image: 'bernardodominic.png' },
            { name: 'Elwin Sharvill', image: 'elwinsharvill.png' },
            { name: 'Ioni Bowcher', image: 'ionibowcher.png' },
            { name: 'Ivan Magalhaes', image: 'ivanmagalhaes.png' },
            { name: 'Onyama Limba', image: 'onyamalimba.png' },
            { name: 'Stephen Shaw', image: 'stephenshaw.png' },
            { name: 'Xuxue Feng', image: 'xuxuefeng.png' }
        ];

        this.statuses = [
            { label: 'Unqualified', value: 'unqualified' },
            { label: 'Qualified', value: 'qualified' },
            { label: 'New', value: 'new' },
            { label: 'Negotiation', value: 'negotiation' },
            { label: 'Renewal', value: 'renewal' },
            { label: 'Proposal', value: 'proposal' }
        ];
    }

    clear(table: Table) {
        table.clear();
    }

    getSeverity(status: string) {
        switch (status) {
            case 'unqualified':
                return 'danger';

            case 'qualified':
                return 'success';

            case 'new':
                return 'info';

            case 'negotiation':
                return 'warn';

            case 'renewal':
                return null;
        }
    }
}
