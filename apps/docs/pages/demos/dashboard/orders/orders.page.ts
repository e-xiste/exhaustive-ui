import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { AnimatedNumber } from '@exhaustive-ui/core/animatednumber';
import { Avatar } from '@exhaustive-ui/core/avatar';
import { Button } from '@exhaustive-ui/core/button';
import { ConfirmDialog } from '@exhaustive-ui/core/confirmdialog';
import { DatePicker } from '@exhaustive-ui/core/datepicker';
import { Drawer } from '@exhaustive-ui/core/drawer';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { IconField } from '@exhaustive-ui/core/iconfield';
import { InputIcon } from '@exhaustive-ui/core/inputicon';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { MultiSelect } from '@exhaustive-ui/core/multiselect';
import { Select } from '@exhaustive-ui/core/select';
import { SplitButton } from '@exhaustive-ui/core/splitbutton';
import { Table, TableModule } from '@exhaustive-ui/core/table';
import { Tag } from '@exhaustive-ui/core/tag';
import { Toolbar } from '@exhaustive-ui/core/toolbar';
import { download, exclamationTriangle, file, fileExcel, filterSlash, plus, print, search, truck } from '@exhaustive-ui/icons/round';
import { Channel, CUSTOMERS, euro, Order, ORDERS, OrderStatus } from '../data/dashboard-data';
import { STATUS_SEVERITY } from '../overview/overview.page';
import { NewOrderDialog } from './new-order-dialog.component';
import { OrderDetail } from './order-detail.component';
import { ageInDays, isLate, settle, ORDER_CHANNELS, ORDER_STATUSES } from './orders.data';

/** Flat row of the table and of the exports. */
interface OrderRow extends Order {
    items: string;
    itemCount: number;
    late: boolean;
    day: Date;
}

const toRow = (order: Order): OrderRow => ({
    ...order,
    items: order.lines.map((line) => (line.quantity > 1 ? `${line.quantity} × ${line.name}` : line.name)).join(', '),
    itemCount: order.lines.reduce((sum, line) => sum + line.quantity, 0),
    late: isLate(order),
    day: new Date(order.date)
});

@Component({
    selector: 'dashboard-orders-page',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [ConfirmationService],
    imports: [DatePipe, FormsModule, AnimatedNumber, Avatar, Button, ConfirmDialog, DatePicker, Drawer, SvgIcon, IconField, InputIcon, InputText, MultiSelect, Select, SplitButton, TableModule, Tag, Toolbar, NewOrderDialog, OrderDetail],
    styles: `
        .or-kpi {
            display: flex;
            align-items: center;
            gap: 14px;
        }
        .or-kpi-icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex: none;
            width: 42px;
            height: 42px;
            border-radius: 14px;
            background: var(--dash-soft);
            color: var(--dash-data);
        }
        .or-kpi-icon svg {
            width: 20px;
            height: 20px;
        }
        .or-kpi-icon.or-warn {
            color: var(--dash-warn);
        }
        .or-kpi .dash-big {
            display: block;
            font-size: 26px;
            line-height: 1.1;
        }
        .or-filters {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 10px;
            margin-top: 14px;
        }
        .or-filters > * {
            min-width: 0;
        }
        .or-search {
            flex: 1 1 14rem;
        }
        .or-toolbar {
            margin-top: 12px;
        }
        .or-toolbar-start {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
        }
        .or-selected {
            font-size: 13px;
            font-weight: 700;
            margin-right: 4px;
        }
        .or-id {
            padding: 0;
            border: 0;
            background: none;
            color: var(--dash-primary);
            font: 600 12.5px var(--font-mono, 'JetBrains Mono', monospace);
            cursor: pointer;
            text-decoration: underline;
            text-underline-offset: 3px;
            white-space: nowrap;
        }
        .or-id:focus-visible {
            outline: 2px solid var(--dash-primary);
            outline-offset: 2px;
            border-radius: 4px;
        }
        .or-customer {
            display: flex;
            align-items: center;
            gap: 8px;
            font-weight: 600;
            white-space: nowrap;
        }
        .or-items {
            max-width: 16rem;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .or-status {
            display: flex;
            flex-wrap: wrap;
            gap: 4px;
        }
        .or-total {
            text-align: right;
            font-weight: 700;
            white-space: nowrap;
        }
        .or-nowrap {
            white-space: nowrap;
        }
        .or-table {
            display: block;
            margin-top: 8px;
        }
        .or-empty {
            padding: 24px 0;
            text-align: center;
            color: var(--dash-muted);
        }
    `,
    template: `
        <div class="dash-page-head">
            <div>
                <h1>Orders</h1>
                <p>{{ orders().length }} orders over the last 32 days. Select an order for its details.</p>
            </div>
        </div>

        <section class="dash-grid" aria-label="Today">
            <article class="dash-card or-kpi">
                <span class="or-kpi-icon" aria-hidden="true"><svg pIcon [icon]="file"></svg></span>
                <div>
                    <h2 class="dash-card-title">To prepare</h2>
                    <p-animated-number class="dash-big" [value]="toPrepare()" locale="en-IE" [animateOnVisible]="true" />
                    <p class="dash-card-subtitle">Paid or packed, waiting for the carrier</p>
                </div>
            </article>
            <article class="dash-card or-kpi">
                <span class="or-kpi-icon" aria-hidden="true"><svg pIcon [icon]="truck"></svg></span>
                <div>
                    <h2 class="dash-card-title">Shipped today</h2>
                    <p-animated-number class="dash-big" [value]="shippedToday()" locale="en-IE" [animateOnVisible]="true" />
                    <p class="dash-card-subtitle">Handed to Colissimo, Chronopost and DHL</p>
                </div>
            </article>
            <article class="dash-card or-kpi">
                <span class="or-kpi-icon or-warn" aria-hidden="true"><svg pIcon [icon]="exclamationTriangle"></svg></span>
                <div>
                    <h2 class="dash-card-title">Late</h2>
                    <p-animated-number class="dash-big dash-warn-text" [value]="late()" locale="en-IE" [animateOnVisible]="true" />
                    <p class="dash-card-subtitle">Paid more than 2 days ago, not shipped</p>
                </div>
            </article>
        </section>

        <article class="dash-card" aria-labelledby="or-list-title">
            <div class="dash-card-head">
                <div>
                    <h2 class="dash-card-title" id="or-list-title">All orders</h2>
                    <p class="dash-card-subtitle">{{ filtered().length }} of {{ orders().length }} shown</p>
                </div>
            </div>

            <div class="or-filters">
                <p-icon-field iconPosition="left" class="or-search">
                    <p-input-icon><svg pIcon [icon]="search"></svg></p-input-icon>
                    <input pInputText type="search" [ngModel]="query()" (ngModelChange)="setFilter(query, $event)" placeholder="Order, customer, city or product" aria-label="Search orders" [fluid]="true" />
                </p-icon-field>
                <p-multi-select
                    [options]="statusOptions"
                    [ngModel]="statuses()"
                    (ngModelChange)="setFilter(statuses, $event)"
                    placeholder="Any status"
                    ariaLabel="Status"
                    [showToggleAll]="false"
                    [maxSelectedLabels]="2"
                    selectedItemsLabel="{0} statuses"
                    style="min-width:11rem"
                    appendTo="body"
                >
                    <ng-template #item let-option>
                        <p-tag [value]="option" [severity]="severity(option)" [rounded]="true" />
                    </ng-template>
                </p-multi-select>
                <p-select [options]="channelOptions" [ngModel]="channel()" (ngModelChange)="setFilter(channel, $event)" placeholder="Any channel" ariaLabel="Channel" [showClear]="true" style="min-width:10rem" appendTo="body" />
                <p-date-picker
                    [ngModel]="range()"
                    (ngModelChange)="setFilter(range, $event)"
                    selectionMode="range"
                    [readonlyInput]="true"
                    [showIcon]="true"
                    iconDisplay="input"
                    placeholder="Any date"
                    ariaLabel="Order dates"
                    dateFormat="M d"
                    [maxDate]="today"
                    [showButtonBar]="true"
                    appendTo="body"
                    style="min-width:13rem"
                />
                <p-button label="Clear" [icon]="filterSlash" [text]="true" severity="secondary" [disabled]="!hasFilters()" (onClick)="clearFilters()" />
            </div>

            <p-toolbar class="or-toolbar" ariaLabelledBy="or-selected">
                <ng-template #start>
                    <div class="or-toolbar-start">
                        <span class="or-selected" id="or-selected">{{ selection().length ? selection().length + ' selected' : 'Select orders for bulk actions' }}</span>
                        <p-button label="Mark as shipped" [icon]="truck" size="small" [rounded]="true" [disabled]="!shippable().length" (onClick)="markShipped()" />
                        <p-button label="Print labels" [icon]="print" size="small" [rounded]="true" severity="secondary" [outlined]="true" [disabled]="!selection().length" (onClick)="printLabels()" />
                    </div>
                </ng-template>
                <ng-template #end>
                    <p-split-button
                        [label]="selection().length ? 'Export selection' : 'Export'"
                        [icon]="download"
                        size="small"
                        [rounded]="true"
                        severity="secondary"
                        [outlined]="true"
                        [model]="exportItems"
                        expandAriaLabel="More export formats"
                        appendTo="body"
                        (onClick)="exportExcel()"
                    />
                </ng-template>
            </p-toolbar>

            <p-table
                #table
                class="or-table"
                [value]="filtered()"
                [columns]="exportColumns"
                dataKey="id"
                [(selection)]="selectionModel"
                [paginator]="true"
                [rows]="10"
                [(first)]="first"
                [rowsPerPageOptions]="[10, 25, 50]"
                [showCurrentPageReport]="true"
                currentPageReportTemplate="{first}–{last} of {totalRecords}"
                sortField="day"
                [sortOrder]="-1"
                exportFilename="maison-orders"
                [tableStyle]="{ 'min-width': '58rem' }"
                size="small"
            >
                <ng-template #header>
                    <tr>
                        <th scope="col" style="width:3rem"><p-table-header-checkbox ariaLabel="Select all orders on this page" /></th>
                        <th scope="col" pSortableColumn="id">Order <p-sort-icon field="id" /></th>
                        <th scope="col" pSortableColumn="day">Date <p-sort-icon field="day" /></th>
                        <th scope="col" pSortableColumn="customer">Customer <p-sort-icon field="customer" /></th>
                        <th scope="col" pSortableColumn="channel">Channel <p-sort-icon field="channel" /></th>
                        <th scope="col">Items</th>
                        <th scope="col" pSortableColumn="total" style="text-align:right">Total <p-sort-icon field="total" /></th>
                        <th scope="col" pSortableColumn="status">Status <p-sort-icon field="status" /></th>
                    </tr>
                </ng-template>
                <ng-template #body let-order>
                    <tr>
                        <td><p-table-checkbox [value]="order" [ariaLabel]="'Select ' + order.id" /></td>
                        <td>
                            <button type="button" class="or-id" (click)="open(order.id)" [attr.aria-label]="'Open order ' + order.id">{{ order.id }}</button>
                        </td>
                        <td class="or-nowrap">{{ order.date | date: 'MMM d, HH:mm' }}</td>
                        <td>
                            <span class="or-customer"><p-avatar [label]="initials(order.customer)" shape="circle" aria-hidden="true" />{{ order.customer }}</span>
                        </td>
                        <td class="or-nowrap">{{ order.channel }}</td>
                        <td>
                            <div class="or-items" [title]="order.items">{{ order.items }}</div>
                        </td>
                        <td class="or-total">{{ euro(order.total, 2) }}</td>
                        <td>
                            <span class="or-status">
                                <p-tag [value]="order.status" [severity]="severity(order.status)" [rounded]="true" />
                                @if (order.late) {
                                    <p-tag value="Late" severity="warn" [rounded]="true" />
                                }
                            </span>
                        </td>
                    </tr>
                </ng-template>
                <ng-template #emptymessage>
                    <tr>
                        <td colspan="8" class="or-empty">No order matches these filters.</td>
                    </tr>
                </ng-template>
            </p-table>
        </article>

        <p-drawer appendTo="body" [visible]="!!current()" (visibleChange)="!$event && close()" position="right" [style]="{ width: 'min(30rem, 100vw)' }" [header]="current() ? 'Order ' + current()!.id : 'Order'" closeAriaLabel="Close the order">
            @if (current(); as order) {
                <dashboard-order-detail [order]="order" [customer]="customerOf(order)" (refund)="confirmRefund(order)" (printOrder)="printOne(order)" />
            }
        </p-drawer>

        <p-confirm-dialog key="refund" appendTo="body" [style]="{ width: 'min(26rem, 95vw)' }" />

        <dashboard-new-order-dialog [visible]="newVisible()" (visibleChange)="!$event && closeNew()" (created)="add($event)" />
    `
})
export class OrdersPage {
    private readonly messages = inject(MessageService);
    private readonly confirmation = inject(ConfirmationService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);

    readonly table = viewChild<Table>('table');

    readonly euro = euro;
    readonly plus = plus;
    readonly search = search;
    readonly file = file;
    readonly truck = truck;
    readonly print = print;
    readonly download = download;
    readonly filterSlash = filterSlash;
    readonly exclamationTriangle = exclamationTriangle;
    readonly today = new Date(2026, 11, 8);

    readonly statusOptions = ORDER_STATUSES;
    readonly channelOptions = ORDER_CHANNELS;

    /** Columns of the Excel and CSV exports. */
    readonly exportColumns = [
        { field: 'id', header: 'Order' },
        { field: 'day', header: 'Date' },
        { field: 'customer', header: 'Customer' },
        { field: 'city', header: 'City' },
        { field: 'channel', header: 'Channel' },
        { field: 'items', header: 'Items' },
        { field: 'itemCount', header: 'Quantity' },
        { field: 'total', header: 'Total' },
        { field: 'status', header: 'Status' },
        { field: 'carrier', header: 'Carrier' }
    ];

    readonly exportItems: MenuItem[] = [
        { label: 'Excel (.xlsx)', icon: fileExcel, command: () => this.exportExcel() },
        { label: 'CSV', icon: file, command: () => this.exportCsv() }
    ];

    readonly orders = signal<OrderRow[]>(ORDERS.map((order) => toRow(settle(order))));
    readonly selection = signal<OrderRow[]>([]);
    readonly first = signal(0);

    readonly query = signal('');
    readonly statuses = signal<OrderStatus[]>([]);
    readonly channel = signal<Channel | null>(null);
    readonly range = signal<(Date | null)[] | null>(null);

    readonly currentId = signal<string | null>(null);
    readonly newVisible = signal(false);
    private readonly shippedInSession = signal(0);

    readonly current = computed(() => this.orders().find((order) => order.id === this.currentId()) ?? null);

    readonly filtered = computed(() => {
        const query = this.query().trim().toLowerCase();
        const statuses = this.statuses();
        const channel = this.channel();
        const [from, to] = this.range() ?? [];
        const end = to ?? from;
        const endTime = end ? new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1).getTime() : null;
        return this.orders().filter((order) => {
            if (query && !`${order.id} ${order.customer} ${order.city} ${order.items}`.toLowerCase().includes(query)) return false;
            if (statuses.length && !statuses.includes(order.status)) return false;
            if (channel && order.channel !== channel) return false;
            if (from && order.day.getTime() < from.getTime()) return false;
            if (endTime !== null && order.day.getTime() >= endTime) return false;
            return true;
        });
    });

    readonly hasFilters = computed(() => !!this.query() || this.statuses().length > 0 || !!this.channel() || !!this.range());
    readonly shippable = computed(() => this.selection().filter((order) => order.status === 'Paid' || order.status === 'Packed'));

    readonly toPrepare = computed(() => this.orders().filter((order) => order.status === 'Paid' || order.status === 'Packed').length);
    readonly late = computed(() => this.orders().filter((order) => order.late).length);
    readonly shippedToday = computed(() => this.orders().filter((order) => order.status === 'Shipped' && ageInDays(order) === 1).length + this.shippedInSession());

    /** Two-way binding target of the table selection. */
    get selectionModel() {
        return this.selection();
    }
    set selectionModel(value: OrderRow[]) {
        this.selection.set(value ?? []);
    }

    constructor() {
        this.route.queryParamMap.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((params) => {
            const id = params.get('order');
            this.currentId.set(id && this.orders().some((order) => order.id === id) ? id : null);
            this.newVisible.set(params.get('new') === '1');
        });
    }

    setFilter<T>(target: { set(value: T): void }, value: T) {
        target.set(value);
        this.first.set(0);
    }

    clearFilters() {
        this.query.set('');
        this.statuses.set([]);
        this.channel.set(null);
        this.range.set(null);
        this.first.set(0);
    }

    open(id: string) {
        this.router.navigate([], { relativeTo: this.route, queryParams: { order: id, new: null }, queryParamsHandling: 'merge' });
    }

    close() {
        this.router.navigate([], { relativeTo: this.route, queryParams: { order: null }, queryParamsHandling: 'merge', replaceUrl: true });
    }

    openNew() {
        this.router.navigate([], { relativeTo: this.route, queryParams: { new: 1, order: null }, queryParamsHandling: 'merge' });
    }

    closeNew() {
        this.newVisible.set(false);
        this.router.navigate([], { relativeTo: this.route, queryParams: { new: null }, queryParamsHandling: 'merge', replaceUrl: true });
    }

    add(order: Order) {
        // Keep the new order on top of the list sorted by date, even when the demo clock is behind the latest order.
        const latest = Math.max(...this.orders().map((entry) => entry.day.getTime()));
        const date = new Date(order.date).getTime() > latest ? order.date : new Date(latest + 5 * 60 * 1000).toISOString();
        this.orders.update((orders) => [toRow({ ...order, date }), ...orders]);
        this.clearFilters();
        this.messages.add({ severity: 'success', summary: `Order ${order.id} created`, detail: `${order.customer}, ${euro(order.total, 2)}. It is in the list, ready to prepare.`, life: 4000 });
    }

    markShipped() {
        const ids = new Set(this.shippable().map((order) => order.id));
        const skipped = this.selection().length - ids.size;
        this.orders.update((orders) => orders.map((order) => (ids.has(order.id) ? toRow({ ...order, status: 'Shipped' }) : order)));
        this.shippedInSession.update((count) => count + ids.size);
        this.selection.set([]);
        this.messages.add({
            severity: 'success',
            summary: `${ids.size} ${ids.size === 1 ? 'order' : 'orders'} marked as shipped`,
            detail: skipped ? `${skipped} skipped: not paid yet, or already shipped.` : 'The customers get their tracking link by email.',
            life: 4000
        });
    }

    printLabels() {
        const count = this.selection().length;
        this.messages.add({ severity: 'info', summary: 'Labels sent to the printer', detail: `${count} shipping ${count === 1 ? 'label' : 'labels'} on the Logistics printer.`, life: 3000 });
    }

    printOne(order: Order) {
        this.messages.add({ severity: 'info', summary: 'Packing slip sent to the printer', detail: `${order.id} on the Logistics printer.`, life: 3000 });
    }

    exportExcel() {
        const selectionOnly = this.selection().length > 0;
        this.table()?.exportExcel({ selectionOnly, sheetName: 'Orders', columns: { day: { type: 'datetime' }, total: { type: 'currency', currency: '€' } } });
    }

    exportCsv() {
        this.table()?.exportCSV({ selectionOnly: this.selection().length > 0 });
    }

    confirmRefund(order: Order) {
        this.confirmation.confirm({
            key: 'refund',
            header: `Refund ${order.id}?`,
            message: `${order.customer} gets ${euro(order.total, 2)} back on the card used to pay. This cannot be undone.`,
            icon: exclamationTriangle,
            rejectButtonProps: { label: 'Cancel', severity: 'secondary', text: true },
            acceptButtonProps: { label: `Refund ${euro(order.total, 2)}`, severity: 'danger' },
            accept: () => {
                this.orders.update((orders) => orders.map((entry) => (entry.id === order.id ? toRow({ ...entry, status: 'Refunded' }) : entry)));
                this.messages.add({ severity: 'success', summary: 'Refund sent', detail: `${euro(order.total, 2)} refunded to ${order.customer}.`, life: 4000 });
            }
        });
    }

    customerOf(order: Order) {
        return CUSTOMERS.find((customer) => customer.id === order.customerId);
    }

    initials(name: string) {
        return name
            .split(' ')
            .map((part) => part[0])
            .join('');
    }

    severity(status: OrderStatus) {
        return STATUS_SEVERITY[status];
    }
}
