import { DatePipe } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AnimatedNumber } from '@exhaustive-ui/core/animatednumber';
import { Avatar } from '@exhaustive-ui/core/avatar';
import { AvatarGroup } from '@exhaustive-ui/core/avatargroup';
import { Badge } from '@exhaustive-ui/core/badge';
import { Button } from '@exhaustive-ui/core/button';
import { FilterBuilder, FilterBuilderExpression, FilterBuilderField, filterBuilderToPredicate, filterBuilderToText } from '@exhaustive-ui/core/filterbuilder';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { IconField } from '@exhaustive-ui/core/iconfield';
import { InputIcon } from '@exhaustive-ui/core/inputicon';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { ProgressCircle } from '@exhaustive-ui/core/progresscircle';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { Sparkline } from '@exhaustive-ui/core/sparkline';
import { TableModule } from '@exhaustive-ui/core/table';
import { Tag } from '@exhaustive-ui/core/tag';
import { Tooltip } from '@exhaustive-ui/core/tooltip';
import { infoCircle, search } from '@exhaustive-ui/icons/round';
import { CITIES, Customer, euro } from '../data/dashboard-data';
import { CustomerProfile, TIER_SEVERITY } from './customer-profile.component';
import { CUSTOMER_LIST, MONTHS, NEW_PER_MONTH } from './customers.data';

type TierFilter = 'All' | Customer['tier'];

const empty = (): FilterBuilderExpression => ({ logic: 'and', filters: [] });

@Component({
    selector: 'dashboard-customers-page',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DatePipe, FormsModule, AnimatedNumber, Avatar, AvatarGroup, Badge, Button, FilterBuilder, SvgIcon, IconField, InputIcon, InputText, ProgressCircle, SelectButton, Sparkline, TableModule, Tag, Tooltip, CustomerProfile],
    styles: `
        :host {
            display: flex;
            flex-direction: column;
            gap: 18px;
        }
        .cu-kpi {
            display: flex;
            flex-direction: column;
        }
        .cu-kpi-head {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 8px;
        }
        .cu-kpi-value {
            display: flex;
            align-items: flex-end;
            justify-content: space-between;
            gap: 12px;
            margin-top: 14px;
        }
        .cu-help {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 1.75rem;
            height: 1.75rem;
            padding: 0;
            border: 0;
            border-radius: 50%;
            background: transparent;
            color: var(--dash-muted);
            cursor: help;
        }
        .cu-help svg {
            width: 1rem;
            height: 1rem;
        }
        .cu-help:focus-visible {
            outline: 2px solid var(--dash-primary);
        }
        .cu-repeat {
            display: flex;
            align-items: center;
            gap: 18px;
            margin-top: 12px;
        }
        .cu-repeat dl {
            flex: 1;
            display: grid;
            grid-template-columns: 1fr auto;
            gap: 8px 12px;
            margin: 0;
            font-size: 12.5px;
        }
        .cu-repeat dd {
            margin: 0;
            font-weight: 700;
            text-align: right;
        }
        .cu-vips {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            margin-top: 16px;
            padding-top: 14px;
            border-top: 1px solid var(--dash-line-strong);
        }
        .cu-vip-avatar.p-avatar {
            background: var(--dash-ink);
            color: var(--p-content-background, #fff);
            font-size: 12px;
            font-weight: 700;
            border: 2px solid var(--p-content-background, #fff);
        }
        .cu-vip-avatar.p-avatar + .p-avatar.p-avatar {
            margin-inline-start: -6px;
        }
        .cu-vip-more.p-avatar {
            background: color-mix(in srgb, var(--dash-data) 18%, transparent);
            color: var(--dash-primary);
            font-size: 12px;
            font-weight: 700;
        }
        .cu-segment-body {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 15rem;
            gap: 18px;
            margin-top: 12px;
        }
        .cu-segment-side {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .cu-segment-side ul {
            list-style: none;
            margin: 0;
            padding: 0;
            display: flex;
            flex-direction: column;
            gap: 6px;
        }
        .cu-segment-text {
            margin: 10px 0 0;
            font-size: 12.5px;
            line-height: 1.5;
        }
        .cu-layout {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(0, 27rem);
            gap: 18px;
            align-items: start;
        }
        .cu-toolbar {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
            margin-top: 12px;
        }
        .cu-toolbar p-icon-field {
            flex: 1 1 14rem;
        }
        .cu-toolbar input {
            width: 100%;
        }
        .cu-name {
            display: flex;
            align-items: center;
            gap: 10px;
            min-width: 0;
        }
        .cu-name-button {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            min-width: 0;
            padding: 0;
            border: 0;
            background: transparent;
            color: var(--dash-ink);
            font: inherit;
            text-align: left;
            cursor: pointer;
        }
        .cu-name-button span:first-child {
            font-weight: 700;
            color: var(--dash-primary);
        }
        .cu-name-button:hover span:first-child {
            text-decoration: underline;
        }
        .cu-name-button:focus-visible {
            outline: 2px solid var(--dash-primary);
            outline-offset: 2px;
            border-radius: 4px;
        }
        .cu-email {
            color: var(--dash-muted);
            font-size: 12px;
        }
        .cu-row-avatar.p-avatar {
            flex: none;
            background: color-mix(in srgb, var(--dash-data) 16%, transparent);
            color: var(--dash-primary);
            font-size: 12px;
            font-weight: 700;
        }
        .cu-selected > td {
            background: color-mix(in srgb, var(--dash-data) 10%, transparent);
        }
        .cu-count {
            margin: 10px 0 0;
            color: var(--dash-muted);
            font-size: 12px;
        }
        .cu-profile {
            position: sticky;
            top: 84px;
            scroll-margin-top: 84px;
        }
        .cu-visually-hidden {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip: rect(0 0 0 0);
            white-space: nowrap;
        }
        @media (max-width: 1200px) {
            .cu-layout,
            .cu-segment-body {
                grid-template-columns: minmax(0, 1fr);
            }
            .cu-profile {
                position: static;
            }
        }
    `,
    template: `
        <div class="dash-page-head">
            <div>
                <h1>Customers</h1>
                <p>{{ customers.length }} customers who ordered from the web shop, the marketplaces or the Paris showroom.</p>
            </div>
        </div>

        <section class="dash-grid" aria-label="Key figures">
            <article class="dash-card dash-card-blue cu-kpi" aria-labelledby="cu-total-title">
                <h2 class="dash-card-title" id="cu-total-title">Customers</h2>
                <p class="dash-card-subtitle">Everyone with at least one order</p>
                <div class="cu-kpi-value">
                    <p-animated-number class="dash-big" [value]="customers.length" locale="en-IE" [animateOnVisible]="true" />
                    <p-sparkline [data]="newPerMonth" width="7rem" height="2.25rem" color="#ffffff" [strokeWidth]="2" ariaLabel="New customers per month in 2026" />
                </div>
                <div class="dash-stats">
                    <div>
                        <div class="dash-muted">New in Dec</div>
                        <div class="dash-stat-value">{{ newThisMonth }}</div>
                    </div>
                    <div>
                        <div class="dash-muted">Best month</div>
                        <div class="dash-stat-value">{{ bestMonth }}</div>
                    </div>
                    <div>
                        <div class="dash-muted">This year</div>
                        <div class="dash-stat-value">{{ newThisYear }}</div>
                    </div>
                </div>
            </article>

            <article class="dash-card cu-kpi" aria-labelledby="cu-repeat-title">
                <div class="cu-kpi-head">
                    <div>
                        <h2 class="dash-card-title" id="cu-repeat-title">Repeat rate</h2>
                        <p class="dash-card-subtitle">Customers who came back for a second order</p>
                    </div>
                    <button type="button" class="cu-help" aria-label="How the repeat rate is counted" pTooltip="Share of customers with two orders or more, all channels together." tooltipPosition="left">
                        <svg pIcon [icon]="infoCircle" aria-hidden="true"></svg>
                    </button>
                </div>
                <div class="cu-repeat">
                    <p-progress-circle [value]="repeatRate" style="--p-progresscircle-size: 7rem" [strokeWidth]="10" unit="%" ariaLabel="Repeat rate" />
                    <dl>
                        <dt>One order</dt>
                        <dd>{{ oneOrder }}</dd>
                        <dt>2 to 9 orders</dt>
                        <dd>{{ customers.length - oneOrder - vips.length }}</dd>
                        <dt>VIPs</dt>
                        <dd class="dash-data-text">{{ vips.length }}</dd>
                    </dl>
                </div>
            </article>

            <article class="dash-card cu-kpi" aria-labelledby="cu-ltv-title">
                <div class="cu-kpi-head">
                    <div>
                        <h2 class="dash-card-title" id="cu-ltv-title">Average lifetime value</h2>
                        <p class="dash-card-subtitle">What a customer spends with you over time</p>
                    </div>
                    <button type="button" class="cu-help" aria-label="How the lifetime value is counted" pTooltip="Total spent by all customers divided by the number of customers, refunds removed." tooltipPosition="left">
                        <svg pIcon [icon]="infoCircle" aria-hidden="true"></svg>
                    </button>
                </div>
                <div class="cu-kpi-value" style="justify-content:flex-start">
                    <p-animated-number class="dash-big" [value]="averageValue" [format]="euroFormat" locale="en-IE" [animateOnVisible]="true" />
                    <span class="dash-muted">VIPs: {{ euro(vipValue) }}</span>
                </div>
                <div class="cu-vips">
                    <div>
                        <div class="dash-strong" id="cu-vips-title">Your VIPs</div>
                        <div class="dash-muted">{{ vips.length }} customers, more than 9 orders</div>
                    </div>
                    <p-avatar-group aria-labelledby="cu-vips-title" role="group">
                        @for (vip of vips.slice(0, 4); track vip.id) {
                            <p-avatar [label]="vip.initials" shape="circle" class="cu-vip-avatar" [ariaLabel]="vip.name" />
                        }
                        <p-avatar [label]="'+' + (vips.length - 4)" shape="circle" class="cu-vip-more" [ariaLabel]="vips.length - 4 + ' more VIPs'" />
                    </p-avatar-group>
                </div>
            </article>
        </section>

        <section class="dash-card" aria-labelledby="cu-segment-title">
            <div class="dash-card-head">
                <div>
                    <h2 class="dash-card-title" id="cu-segment-title">Segment</h2>
                    <p class="dash-card-subtitle">Build a group of customers for a campaign. The list below follows it.</p>
                </div>
                @if (ruleCount() > 0) {
                    <p-button label="Clear" size="small" [rounded]="true" severity="secondary" [outlined]="true" (onClick)="segment.set(emptySegment())" />
                }
            </div>
            <div class="cu-segment-body">
                <div>
                    <p-filter-builder [ngModel]="segment()" (ngModelChange)="segment.set($event)" [fields]="fields" ariaLabelledBy="cu-segment-title" [maxDepth]="2" />
                    @if (segmentText()) {
                        <p class="cu-segment-text" aria-live="polite">
                            <span class="dash-strong">{{ list().length }} customers:</span> {{ segmentText() }}
                        </p>
                    }
                </div>
                <div class="cu-segment-side">
                    <span class="dash-strong" id="cu-saved-title" style="font-size:12px">Saved segments</span>
                    <ul aria-labelledby="cu-saved-title">
                        @for (saved of savedSegments; track saved.label) {
                            <li><p-button [label]="saved.label" size="small" [rounded]="true" severity="secondary" [text]="true" (onClick)="segment.set(saved.expression())" /></li>
                        }
                    </ul>
                </div>
            </div>
        </section>

        <div class="cu-layout">
            <section class="dash-card" aria-labelledby="cu-list-title">
                <div class="dash-card-head">
                    <div>
                        <h2 class="dash-card-title" id="cu-list-title">All customers</h2>
                        <p class="dash-card-subtitle">Select a name to open the profile</p>
                    </div>
                </div>
                <div class="cu-toolbar">
                    <p-icon-field>
                        <p-input-icon [icon]="search" />
                        <input type="search" pInputText placeholder="Name, email or city" aria-label="Search customers" [ngModel]="query()" (ngModelChange)="query.set($event)" />
                    </p-icon-field>
                    <p-select-button [options]="tiers" [ngModel]="tier()" (ngModelChange)="tier.set($event)" [allowEmpty]="false" size="small" ariaLabelledBy="cu-tier-label" /><span id="cu-tier-label" class="cu-visually-hidden">Tier</span>
                </div>
                <p-table [value]="list()" [tableStyle]="{ 'min-width': '40rem' }" size="small" sortField="spent" [sortOrder]="-1" [paginator]="list().length > 10" [rows]="10" dataKey="id" class="mt-3">
                    <ng-template #header>
                        <tr>
                            <th scope="col" pSortableColumn="name">Customer <p-sort-icon field="name" /></th>
                            <th scope="col" pSortableColumn="city">City <p-sort-icon field="city" /></th>
                            <th scope="col">Tier</th>
                            <th scope="col" pSortableColumn="orders">Orders <p-sort-icon field="orders" /></th>
                            <th scope="col" pSortableColumn="spent" style="text-align:right">Spent <p-sort-icon field="spent" /></th>
                            <th scope="col" pSortableColumn="lastOrder">Last order <p-sort-icon field="lastOrder" /></th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-customer>
                        <tr [class.cu-selected]="customer.id === selectedId()">
                            <td>
                                <span class="cu-name">
                                    <p-avatar [label]="customer.initials" shape="circle" class="cu-row-avatar" aria-hidden="true" />
                                    <button type="button" class="cu-name-button" [attr.aria-current]="customer.id === selectedId() ? 'true' : null" (click)="open(customer.id, true)">
                                        <span>{{ customer.name }}</span>
                                        <span class="cu-email">{{ customer.email }}</span>
                                    </button>
                                </span>
                            </td>
                            <td>{{ customer.city }}</td>
                            <td><p-tag [value]="customer.tier" [severity]="tierSeverity[customer.tier]" [rounded]="true" /></td>
                            <td><p-badge [value]="customer.orders" [severity]="customer.tier === 'VIP' ? 'info' : 'secondary'" /></td>
                            <td style="text-align:right;font-weight:700">{{ euro(customer.spent) }}</td>
                            <td>{{ customer.lastOrder ? (customer.lastOrder | date: 'MMM d') : '—' }}</td>
                        </tr>
                    </ng-template>
                    <ng-template #emptymessage>
                        <tr>
                            <td colspan="6">No customer matches. Change the search, the tier or the segment.</td>
                        </tr>
                    </ng-template>
                </p-table>
                <p class="cu-count" aria-live="polite">{{ list().length }} of {{ customers.length }} customers</p>
            </section>

            <section class="dash-card cu-profile" #profile aria-labelledby="cp-title">
                @if (selected(); as customer) {
                    <dashboard-customer-profile [customer]="customer" />
                }
            </section>
        </div>
    `
})
export class CustomersPage {
    private readonly route = inject(ActivatedRoute);
    private readonly injector = inject(Injector);
    private readonly profileRef = viewChild<ElementRef<HTMLElement>>('profile');

    readonly euro = euro;
    readonly search = search;
    readonly infoCircle = infoCircle;
    readonly tierSeverity = TIER_SEVERITY;
    readonly euroFormat = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const;
    readonly emptySegment = empty;

    readonly customers = CUSTOMER_LIST;
    readonly vips = CUSTOMER_LIST.filter((customer) => customer.tier === 'VIP').sort((a, b) => b.spent - a.spent);
    readonly newPerMonth = NEW_PER_MONTH;
    readonly newThisMonth = NEW_PER_MONTH[NEW_PER_MONTH.length - 1];
    readonly newThisYear = NEW_PER_MONTH.reduce((sum, value) => sum + value, 0);
    readonly bestMonth = MONTHS[NEW_PER_MONTH.indexOf(Math.max(...NEW_PER_MONTH))];
    readonly oneOrder = CUSTOMER_LIST.filter((customer) => customer.orders === 1).length;
    readonly repeatRate = Math.round((CUSTOMER_LIST.filter((customer) => customer.orders > 1).length / CUSTOMER_LIST.length) * 100);
    readonly averageValue = Math.round(CUSTOMER_LIST.reduce((sum, customer) => sum + customer.spent, 0) / CUSTOMER_LIST.length);
    readonly vipValue = Math.round(this.vips.reduce((sum, customer) => sum + customer.spent, 0) / this.vips.length);

    readonly tiers: TierFilter[] = ['All', 'New', 'Regular', 'VIP'];
    readonly tier = signal<TierFilter>('All');
    readonly query = signal('');

    readonly fields: FilterBuilderField[] = [
        { name: 'tier', label: 'Tier', type: 'select', options: ['New', 'Regular', 'VIP'] },
        { name: 'city', label: 'City', type: 'select', options: CITIES.map((city) => city.name) },
        { name: 'orders', label: 'Orders', type: 'number' },
        { name: 'spent', label: 'Spent (€)', type: 'number' },
        { name: 'since', label: 'Customer since', type: 'date' }
    ];

    readonly savedSegments = [
        {
            label: 'VIPs in Paris, 5+ orders',
            expression: (): FilterBuilderExpression => ({
                logic: 'and',
                filters: [
                    { field: 'tier', operator: 'equals', value: 'VIP' },
                    { field: 'city', operator: 'equals', value: 'Paris' },
                    { field: 'orders', operator: 'gte', value: 5 }
                ]
            })
        },
        {
            label: 'Big spenders in Lyon',
            expression: (): FilterBuilderExpression => ({
                logic: 'and',
                filters: [
                    { field: 'city', operator: 'equals', value: 'Lyon' },
                    { field: 'spent', operator: 'gt', value: 2000 }
                ]
            })
        },
        {
            label: 'Regulars to win back',
            expression: (): FilterBuilderExpression => ({
                logic: 'and',
                filters: [
                    { field: 'tier', operator: 'equals', value: 'Regular' },
                    { field: 'since', operator: 'before', value: '2023-01-01' }
                ]
            })
        },
        {
            label: 'South-west and Lyon VIPs',
            expression: (): FilterBuilderExpression => ({
                logic: 'and',
                filters: [
                    { field: 'tier', operator: 'equals', value: 'VIP' },
                    {
                        logic: 'or',
                        filters: [
                            { field: 'city', operator: 'in', value: ['Bordeaux', 'Toulouse'] },
                            { field: 'city', operator: 'equals', value: 'Lyon' }
                        ]
                    }
                ]
            })
        }
    ];

    readonly segment = signal<FilterBuilderExpression>(empty());
    readonly segmentText = computed(() => filterBuilderToText(this.segment(), this.fields));
    readonly ruleCount = computed(() => this.segment().filters.length);

    readonly list = computed(() => {
        const query = this.query().trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        const tier = this.tier();
        const matches = filterBuilderToPredicate(this.segment(), this.fields);
        return this.customers.filter((customer) => {
            if (tier !== 'All' && customer.tier !== tier) return false;
            if (query) {
                const text = `${customer.name} ${customer.email} ${customer.city}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
                if (!text.includes(query)) return false;
            }
            return matches(customer);
        });
    });

    readonly selectedId = signal('c5');
    readonly selected = computed(() => this.customers.find((customer) => customer.id === this.selectedId()) ?? this.customers[0]);

    constructor() {
        this.route.queryParamMap.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((params) => {
            const id = params.get('customer');
            if (id && this.customers.some((customer) => customer.id === id)) this.selectedId.set(id);
        });
    }

    open(id: string, scroll = false) {
        this.selectedId.set(id);
        if (scroll && typeof window !== 'undefined' && window.matchMedia('(max-width: 1200px)').matches) {
            afterNextRender(() => this.profileRef()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' }), { injector: this.injector });
        }
    }
}
