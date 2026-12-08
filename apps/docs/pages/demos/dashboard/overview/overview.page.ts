import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService } from '@exhaustive-ui/core/api';
import { AnimatedNumber } from '@exhaustive-ui/core/animatednumber';
import { Avatar } from '@exhaustive-ui/core/avatar';
import { Badge } from '@exhaustive-ui/core/badge';
import { Button } from '@exhaustive-ui/core/button';
import { CalendarHeatmap } from '@exhaustive-ui/core/calendarheatmap';
import { UIChart } from '@exhaustive-ui/core/chart';
import { Gauge } from '@exhaustive-ui/core/gauge';
import { Heatmap } from '@exhaustive-ui/core/heatmap';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { UIMap, MapMarker } from '@exhaustive-ui/core/map';
import { MeterGroup } from '@exhaustive-ui/core/metergroup';
import { ProgressBar } from '@exhaustive-ui/core/progressbar';
import { ProgressCircle } from '@exhaustive-ui/core/progresscircle';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { Sparkline } from '@exhaustive-ui/core/sparkline';
import { TableModule } from '@exhaustive-ui/core/table';
import { Tag } from '@exhaustive-ui/core/tag';
import { Timeline } from '@exhaustive-ui/core/timeline';
import { Treemap, TreemapNode } from '@exhaustive-ui/core/treemap';
import { arrowRight, sparkles } from '@exhaustive-ui/icons/round';
import { AppConfigService } from '@/service/appconfigservice';
import { DASHBOARD_BASE } from '../dashboard-shell.component';
import { ACTIVITY, Approval, APPROVALS, BUSY_HOURS, CITIES, DAILY_REVENUE, euro, KPIS, ORDERS, ORDERS_PER_DAY, OrderStatus, SALES_BY_CATEGORY, SALES_BY_CHANNEL } from '../data/dashboard-data';

type Metric = 'revenue' | 'orders' | 'basket';
type Interval = 'day' | 'week';

export const STATUS_SEVERITY: Record<OrderStatus, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast'> = {
    Paid: 'info',
    Packed: 'secondary',
    Shipped: 'contrast',
    Delivered: 'success',
    Pending: 'warn',
    Refunded: 'danger'
};

@Component({
    selector: 'dashboard-overview-page',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DatePipe, FormsModule, RouterLink, AnimatedNumber, Avatar, Badge, Button, CalendarHeatmap, UIChart, Gauge, Heatmap, SvgIcon, UIMap, MeterGroup, ProgressBar, ProgressCircle, SelectButton, Sparkline, TableModule, Tag, Timeline, Treemap],
    styles: `
        .ov-kpi {
            display: flex;
            flex-direction: column;
        }
        .ov-kpi-value {
            display: flex;
            align-items: flex-end;
            justify-content: space-between;
            gap: 12px;
            margin-top: 14px;
        }
        .ov-steps {
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin-top: 14px;
        }
        .ov-step {
            display: grid;
            grid-template-columns: 72px 1fr 52px;
            align-items: center;
            gap: 10px;
            font-size: 12.5px;
        }
        .ov-gauge {
            display: flex;
            align-items: center;
            gap: 16px;
            margin-top: 10px;
        }
        .ov-legend {
            display: inline-flex;
            flex-wrap: wrap;
            gap: 14px;
            margin-top: 12px;
            padding: 6px 12px;
            border: 1px solid var(--dash-line-strong);
            border-radius: 999px;
            font-size: 12px;
            font-weight: 600;
        }
        .ov-legend span {
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        .ov-swatch {
            width: 14px;
            height: 3px;
            border-radius: 2px;
        }
        .ov-revenue {
            display: flex;
            flex-direction: column;
        }
        .ov-chart {
            position: relative;
            flex: 1 1 auto;
            min-height: 260px;
            margin-top: 8px;
        }
        .ov-chart p-chart {
            position: absolute;
            inset: 0;
        }
        .ov-share {
            margin-left: 6px;
        }
        .ov-channel {
            display: flex;
            flex-direction: column;
            gap: 6px;
        }
        .ov-approval {
            margin-top: 12px;
            padding: 12px;
            border: 1px solid var(--dash-line-strong);
            border-radius: 14px;
        }
        .ov-approval p {
            margin: 8px 0 0;
            font-size: 12.5px;
            line-height: 1.5;
        }
        .ov-approval-head {
            display: flex;
            justify-content: space-between;
            gap: 8px;
        }
        .ov-approval-actions {
            display: flex;
            gap: 6px;
            margin-top: 10px;
        }
        .ov-goal {
            display: flex;
            align-items: center;
            gap: 18px;
            margin-top: 16px;
        }
        .ov-goal dl {
            flex: 1;
            display: grid;
            grid-template-columns: 1fr auto;
            gap: 8px 12px;
            margin: 0;
            font-size: 12.5px;
        }
        .ov-goal dd {
            margin: 0;
            font-weight: 700;
            text-align: right;
        }
        .ov-customer {
            display: flex;
            align-items: center;
            gap: 8px;
            font-weight: 600;
        }
        .ov-mono {
            font-family: var(--font-mono, 'JetBrains Mono', monospace);
            font-size: 12px;
        }
        .ov-empty {
            margin: 16px 0 4px;
            color: var(--dash-muted);
        }
        .ov-timeline-time {
            color: var(--dash-muted);
            font-size: 12px;
        }
        .ov-sales-head {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
        }
    `,
    template: `
        <div class="dash-page-head">
            <div>
                <h1>Overview</h1>
                <p>Last 30 days, compared with the 30 days before.</p>
            </div>
        </div>

        <section class="dash-grid" aria-label="Key figures">
            <article class="dash-card dash-card-blue ov-kpi">
                <div class="ov-sales-head">
                    <div>
                        <h2 class="dash-card-title">Sales</h2>
                        <p class="dash-card-subtitle">Web shop, marketplaces and the Paris showroom</p>
                    </div>
                </div>
                <div class="ov-kpi-value">
                    <p-animated-number class="dash-big" [value]="kpis.revenue" [format]="euroFormat" locale="en-IE" [animateOnVisible]="true" />
                    <p-sparkline [data]="revenueSeries" width="7rem" height="2.25rem" color="#ffffff" [strokeWidth]="2" ariaLabel="Revenue over the last 30 days" />
                </div>
                <div class="dash-stats">
                    <div>
                        <div class="dash-muted">Orders</div>
                        <p-animated-number class="dash-stat-value" [value]="kpis.orders" locale="en-IE" [animateOnVisible]="true" />
                    </div>
                    <div>
                        <div class="dash-muted">Basket</div>
                        <div class="dash-stat-value">{{ euro(kpis.basket) }}</div>
                    </div>
                    <div>
                        <div class="dash-muted">Growth</div>
                        <div class="dash-stat-value">+{{ kpis.growth }}%</div>
                    </div>
                </div>
                <a class="dash-link" [routerLink]="base + '/reports'">Open sales <svg pIcon [icon]="arrowRight" aria-hidden="true"></svg></a>
            </article>

            <article class="dash-card ov-kpi">
                <h2 class="dash-card-title">Fulfilment</h2>
                <p class="dash-card-subtitle">Parcels to pick, pack and hand to carriers today</p>
                <div class="ov-steps">
                    @for (step of steps; track step.label) {
                        <div class="ov-step">
                            <span class="dash-strong" [id]="'ov-step-' + $index">{{ step.label }}</span>
                            <p-progress-bar [value]="(step.value / kpis.toPrepare) * 100" [showValue]="false" [style]="{ height: '7px' }" [ariaLabelledBy]="'ov-step-' + $index" />
                            <span class="dash-muted">{{ step.value }}/{{ kpis.toPrepare }}</span>
                        </div>
                    }
                </div>
                <div class="dash-stats">
                    <div>
                        <div class="dash-muted">On time</div>
                        <div class="dash-stat-value">{{ kpis.onTime }}%</div>
                    </div>
                    <div>
                        <div class="dash-muted">Late</div>
                        <div class="dash-stat-value dash-warn-text">{{ kpis.late }}</div>
                    </div>
                    <div>
                        <div class="dash-muted">Lost</div>
                        <div class="dash-stat-value dash-danger-text">{{ kpis.lost }}</div>
                    </div>
                </div>
                <a class="dash-link" [routerLink]="base + '/orders'">Open orders <svg pIcon [icon]="arrowRight" aria-hidden="true"></svg></a>
            </article>

            <article class="dash-card ov-kpi">
                <h2 class="dash-card-title">Stock health</h2>
                <p class="dash-card-subtitle">The Dune vase runs out first. Reorder suggested.</p>
                <div class="ov-gauge">
                    <p-gauge type="arc" [value]="kpis.stockCoverage" [startAngle]="-110" [endAngle]="110" [thickness]="12" size="8.5rem" color="var(--dash-data)" label="Coverage" ariaLabel="Stock coverage" [valueFormatter]="percent" />
                    <div>
                        <div>
                            <span class="dash-strong">{{ kpis.coverDays }} days</span> <span class="dash-muted">of cover</span>
                        </div>
                        <div>
                            <span class="dash-strong">{{ kpis.lowStock }}</span> <span class="dash-muted">items below threshold</span>
                        </div>
                    </div>
                </div>
                <div class="dash-stats">
                    <div>
                        <div class="dash-muted">SKUs</div>
                        <div class="dash-stat-value">{{ kpis.skus }}</div>
                    </div>
                    <div>
                        <div class="dash-muted">Low</div>
                        <div class="dash-stat-value dash-warn-text">{{ kpis.lowStock }}</div>
                    </div>
                    <div>
                        <div class="dash-muted">Out</div>
                        <div class="dash-stat-value dash-danger-text">{{ kpis.outOfStock }}</div>
                    </div>
                </div>
                <a class="dash-link" [routerLink]="base + '/inventory'">Open inventory <svg pIcon [icon]="arrowRight" aria-hidden="true"></svg></a>
            </article>
        </section>

        <section class="dash-grid">
            <article class="dash-card dash-span-2 ov-revenue" aria-labelledby="ov-revenue-title">
                <div class="dash-card-head">
                    <div>
                        <h2 class="dash-card-title" id="ov-revenue-title">Revenue</h2>
                        <p class="dash-card-subtitle">Hover a day for the details.</p>
                        <div class="ov-kpi-value" style="justify-content:flex-start;margin-top:8px">
                            <span class="dash-big" style="font-size:28px">{{ headline() }}</span>
                            <p-tag [value]="'+' + kpis.growth + '%'" severity="info" [rounded]="true" />
                            <span class="dash-muted ov-share">vs {{ euro(kpis.previousRevenue) }}</span>
                        </div>
                    </div>
                    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
                        <p-select-button [options]="metrics" [(ngModel)]="metric" optionLabel="label" optionValue="value" [allowEmpty]="false" size="small" ariaLabelledBy="ov-revenue-title" />
                        <p-select-button [options]="intervals" [(ngModel)]="interval" optionLabel="label" optionValue="value" [allowEmpty]="false" size="small" ariaLabelledBy="ov-revenue-title" />
                    </div>
                </div>
                <div class="ov-legend" aria-hidden="true">
                    <span><span class="ov-swatch" style="background:var(--dash-data)"></span>This period</span>
                    <span><span class="ov-swatch" style="background:var(--dash-data-2)"></span>Previous</span>
                    @if (metric() === 'revenue') {
                        <span><span class="ov-swatch" style="background:var(--dash-primary)"></span>Target €3,000</span>
                    }
                </div>
                <div class="ov-chart">
                    <p-chart type="line" [data]="chartData()" [options]="chartOptions()" height="100%" [ariaLabel]="'Chart of the ' + metric() + ' per ' + interval()" />
                </div>
                <div class="dash-stats">
                    @for (channel of channels; track channel.channel) {
                        <div class="ov-channel">
                            <div class="dash-muted" [id]="'ov-channel-' + $index">{{ channel.channel }}</div>
                            <div>
                                <span class="dash-strong">{{ euro(channel.revenue) }}</span> <span class="dash-muted ov-share">{{ channel.share }}%</span>
                            </div>
                            <p-progress-bar [value]="channel.share" [showValue]="false" [style]="{ height: '5px' }" [ariaLabelledBy]="'ov-channel-' + $index" />
                        </div>
                    }
                </div>
            </article>

            <article class="dash-card" aria-labelledby="ov-approvals-title">
                <div class="dash-card-head">
                    <div>
                        <h2 class="dash-card-title" id="ov-approvals-title">Waiting for your approval</h2>
                        <p class="dash-card-subtitle">The AI assistant suggests, you decide</p>
                    </div>
                    @if (approvals().length) {
                        <p-badge [value]="approvals().length" class="dash-ai-badge" />
                    }
                </div>
                @for (item of approvals(); track item.id) {
                    <div class="ov-approval">
                        <div class="ov-approval-head">
                            <span class="dash-strong">{{ item.title }}</span>
                            <span class="dash-muted">{{ item.when }}</span>
                        </div>
                        <div class="dash-muted ov-mono">{{ item.reference }}</div>
                        <p>
                            <span class="dash-strong dash-ai-text"><svg pIcon [icon]="sparkles" aria-hidden="true" style="display:inline-block;width:.85rem;height:.85rem;vertical-align:-1px"></svg> Assistant:</span> {{ item.body }}
                        </p>
                        <div class="ov-approval-actions">
                            <p-button [label]="item.action" size="small" [rounded]="true" (onClick)="approve(item)" />
                            <p-button label="Dismiss" size="small" [rounded]="true" severity="secondary" [outlined]="true" (onClick)="dismiss(item)" />
                        </div>
                    </div>
                } @empty {
                    <p class="ov-empty">All caught up. New suggestions appear here.</p>
                }
                <a class="dash-link" [routerLink]="base + '/assistant'">Open the assistant <svg pIcon [icon]="arrowRight" aria-hidden="true"></svg></a>
            </article>
        </section>

        <section class="dash-grid">
            <article class="dash-card dash-span-2" aria-labelledby="ov-map-title">
                <div class="dash-card-head">
                    <div>
                        <h2 class="dash-card-title" id="ov-map-title">Orders by city</h2>
                        <p class="dash-card-subtitle">Where the parcels of the last 30 days went. Select a pin for its orders.</p>
                    </div>
                    <p-tag value="Carrier strike in Marseille" severity="warn" [rounded]="true" />
                </div>
                <div style="margin-top:12px;border-radius:16px;overflow:hidden">
                    <p-map [center]="{ lat: 46.6, lng: 2.4 }" [zoom]="5" [markers]="markers" height="18rem" ariaLabel="Map of the orders by city in France" [list]="true" />
                </div>
                <div class="dash-stats">
                    <div>
                        <div class="dash-muted">Cities</div>
                        <div class="dash-stat-value">{{ markers.length }}</div>
                    </div>
                    <div>
                        <div class="dash-muted">Top city</div>
                        <div class="dash-stat-value">Paris</div>
                    </div>
                    <div>
                        <div class="dash-muted">Delayed zones</div>
                        <div class="dash-stat-value dash-danger-text">1</div>
                    </div>
                </div>
            </article>

            <article class="dash-card" aria-labelledby="ov-goal-title">
                <div class="dash-card-head">
                    <div>
                        <h2 class="dash-card-title" id="ov-goal-title">December goal</h2>
                        <p class="dash-card-subtitle">Revenue target for the month</p>
                    </div>
                    <p-tag value="On course" severity="info" [rounded]="true" />
                </div>
                <div class="ov-goal">
                    <p-progress-circle [value]="goalShare" style="--p-progresscircle-size: 7rem" [strokeWidth]="10" unit="%" ariaLabel="Share of the December goal" />
                    <dl>
                        <dt>Booked</dt>
                        <dd>{{ euro(kpis.booked) }}</dd>
                        <dt>Target</dt>
                        <dd>{{ euro(kpis.goal) }}</dd>
                        <dt>Days left</dt>
                        <dd>{{ kpis.daysLeft }}</dd>
                        <dt>Needed per day</dt>
                        <dd class="dash-data-text">{{ euro(perDay) }}</dd>
                    </dl>
                </div>
                <h3 class="dash-card-title" style="margin-top:18px">By category</h3>
                <p-meter-group [value]="categoryMeters" ariaLabel="Revenue by category" style="margin-top:10px" />
            </article>
        </section>

        <section class="dash-grid">
            <article class="dash-card dash-span-2" aria-labelledby="ov-orders-title">
                <div class="dash-card-head">
                    <div>
                        <h2 class="dash-card-title" id="ov-orders-title">Recent orders</h2>
                        <p class="dash-card-subtitle">{{ kpis.toPrepare }} to prepare today</p>
                    </div>
                    <a class="dash-link" style="margin:0" [routerLink]="base + '/orders'">All orders <svg pIcon [icon]="arrowRight" aria-hidden="true"></svg></a>
                </div>
                <p-table [value]="recentOrders" [tableStyle]="{ 'min-width': '40rem' }" class="mt-2" size="small">
                    <ng-template #header>
                        <tr>
                            <th scope="col">Order</th>
                            <th scope="col">Customer</th>
                            <th scope="col">Items</th>
                            <th scope="col">Date</th>
                            <th scope="col" style="text-align:right">Total</th>
                            <th scope="col">Status</th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-order>
                        <tr>
                            <td>
                                <a class="ov-mono" [routerLink]="base + '/orders'" [queryParams]="{ order: order.id }">{{ order.id }}</a>
                            </td>
                            <td>
                                <span class="ov-customer"><p-avatar [label]="initials(order.customer)" shape="circle" size="normal" [ariaLabel]="order.customer" />{{ order.customer }}</span>
                            </td>
                            <td>{{ order.lines[0].name }}{{ order.lines.length > 1 ? ' +' + (order.lines.length - 1) : '' }}</td>
                            <td>{{ order.date | date: 'MMM d, HH:mm' }}</td>
                            <td style="text-align:right;font-weight:700">{{ euro(order.total, 2) }}</td>
                            <td><p-tag [value]="order.status" [severity]="severity(order.status)" [rounded]="true" /></td>
                        </tr>
                    </ng-template>
                </p-table>
            </article>

            <article class="dash-card" aria-labelledby="ov-activity-title">
                <h2 class="dash-card-title" id="ov-activity-title">Activity</h2>
                <p class="dash-card-subtitle">What happened in the shop</p>
                <p-timeline [value]="activity" align="left" class="dash-timeline" style="margin-top:12px">
                    <ng-template #content let-event>
                        <div>{{ event.title }}</div>
                        <div class="ov-timeline-time">{{ event.time }}</div>
                    </ng-template>
                </p-timeline>
            </article>
        </section>

        <section class="dash-grid">
            <article class="dash-card" aria-labelledby="ov-categories-title">
                <h2 class="dash-card-title" id="ov-categories-title">Sales by category</h2>
                <p class="dash-card-subtitle">Size is revenue. Select a category to see its products.</p>
                <p-treemap [value]="treemap" height="16rem" ariaLabel="Revenue by category and product" [valueFormatter]="euroShort" style="margin-top:12px;display:block" />
            </article>
            <article class="dash-card dash-span-2" aria-labelledby="ov-hours-title">
                <h2 class="dash-card-title" id="ov-hours-title">Busy hours</h2>
                <p class="dash-card-subtitle">Orders per hour and day of the week, to plan the team</p>
                <p-heatmap [data]="busy.values" [xLabels]="busy.hours" [yLabels]="busy.days" [cellHeight]="26" ariaLabel="Orders by day and hour" [valueFormatter]="ordersFormat" style="margin-top:12px;display:block" />
            </article>
            <article class="dash-card dash-span-3" aria-labelledby="ov-calendar-title">
                <h2 class="dash-card-title" id="ov-calendar-title">Orders per day in 2026</h2>
                <p class="dash-card-subtitle">Darker means busier. The season starts in November.</p>
                <p-calendar-heatmap [data]="ordersPerDay" [year]="2026" ariaLabel="Orders per day in 2026" [valueFormatter]="ordersFormat" style="margin-top:12px;display:block" />
            </article>
        </section>
    `
})
export class OverviewPage {
    private readonly messages = inject(MessageService);
    private readonly configService = inject(AppConfigService);

    readonly base = DASHBOARD_BASE;
    readonly kpis = KPIS;
    readonly euro = euro;
    readonly arrowRight = arrowRight;
    readonly sparkles = sparkles;
    readonly euroFormat = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const;
    readonly percent = (value: number) => `${value}%`;
    readonly euroShort = (value: number) => euro(value);
    readonly ordersFormat = (value: number) => (value === 1 ? '1 order' : `${value} orders`);

    readonly revenueSeries = DAILY_REVENUE.map((day) => day.revenue);
    readonly steps = [
        { label: 'Picking', value: KPIS.picked },
        { label: 'Packing', value: KPIS.packed },
        { label: 'Shipped', value: KPIS.shipped }
    ];
    readonly channels = SALES_BY_CHANNEL;
    readonly goalShare = Math.round((KPIS.booked / KPIS.goal) * 100);
    readonly perDay = Math.round((KPIS.goal - KPIS.booked) / KPIS.daysLeft);
    readonly activity = ACTIVITY;
    readonly recentOrders = ORDERS.slice(0, 6);
    readonly ordersPerDay = ORDERS_PER_DAY;
    readonly busy = BUSY_HOURS;

    readonly categoryMeters = SALES_BY_CATEGORY.map((item, i) => ({
        label: item.category,
        value: item.share,
        color: ['#3b6fd8', '#2b2bb0', '#7aa2f4', '#a9c2f0', '#d3e0f8'][i]
    }));

    readonly treemap: TreemapNode[] = SALES_BY_CATEGORY.map((item) => ({
        label: item.category,
        children: this.productsOf(item.category, item.revenue)
    }));

    readonly markers: MapMarker[] = CITIES.map((city) => {
        const count = ORDERS.filter((order) => order.city === city.name).length;
        return { id: city.name, lat: city.lat, lng: city.lng, title: city.name, description: `${count} orders in the last 30 days` };
    });

    readonly metrics = [
        { label: 'Revenue', value: 'revenue' },
        { label: 'Orders', value: 'orders' },
        { label: 'Basket', value: 'basket' }
    ];
    readonly intervals = [
        { label: 'Day', value: 'day' },
        { label: 'Week', value: 'week' }
    ];
    readonly metric = signal<Metric>('revenue');
    readonly interval = signal<Interval>('day');

    readonly approvals = signal<Approval[]>(APPROVALS);

    readonly headline = computed(() => {
        switch (this.metric()) {
            case 'orders':
                return KPIS.orders.toLocaleString('en-IE');
            case 'basket':
                return euro(KPIS.basket, 2);
            default:
                return euro(KPIS.revenue);
        }
    });

    private readonly series = computed(() => {
        const metric = this.metric();
        const value = (day: (typeof DAILY_REVENUE)[number], previous: boolean) => {
            const revenue = previous ? day.previous : day.revenue;
            if (metric === 'orders') return previous ? Math.round(day.orders * 0.88) : day.orders;
            if (metric === 'basket') return Math.round((revenue / Math.max(1, previous ? day.orders * 0.88 : day.orders)) * 100) / 100;
            return revenue;
        };
        const days = DAILY_REVENUE.map((day) => ({ label: new Date(day.date).toLocaleDateString('en-IE', { month: 'short', day: 'numeric' }), current: value(day, false), previous: value(day, true) }));
        if (this.interval() === 'day') return days;
        const weeks: typeof days = [];
        for (let i = 0; i < days.length; i += 7) {
            const chunk = days.slice(i, i + 7);
            const sum = (key: 'current' | 'previous') => chunk.reduce((total, day) => total + day[key], 0);
            const avg = metric === 'basket';
            weeks.push({ label: `Week of ${chunk[0].label}`, current: Math.round((avg ? sum('current') / chunk.length : sum('current')) * 100) / 100, previous: Math.round((avg ? sum('previous') / chunk.length : sum('previous')) * 100) / 100 });
        }
        return weeks;
    });

    readonly chartData = computed(() => {
        const series = this.series();
        const dark = this.configService.appState().darkTheme;
        const blue = dark ? '#7aa2f4' : '#3b6fd8';
        const datasets: any[] = [
            {
                label: 'This period',
                data: series.map((point) => point.current),
                borderColor: blue,
                backgroundColor: dark ? 'rgba(122,162,244,0.12)' : 'rgba(59,111,216,0.08)',
                fill: true,
                tension: 0.35,
                borderWidth: 2.5,
                pointRadius: 0,
                pointHoverRadius: 5
            },
            {
                label: 'Previous period',
                data: series.map((point) => point.previous),
                borderColor: dark ? '#4a6bb8' : '#a9c2f0',
                borderDash: [6, 4],
                tension: 0.35,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 4
            }
        ];
        if (this.metric() === 'revenue' && this.interval() === 'day') {
            datasets.push({ label: 'Daily target', data: series.map(() => 3000), borderColor: dark ? '#9ca5f7' : '#2b2bb0', borderDash: [3, 4], borderWidth: 1.5, pointRadius: 0, pointHoverRadius: 0 });
        }
        return { labels: series.map((point) => point.label), datasets };
    });

    readonly chartOptions = computed(() => {
        const dark = this.configService.appState().darkTheme;
        const text = dark ? '#a9aec4' : '#636880';
        const grid = dark ? 'rgba(255,255,255,0.06)' : 'rgba(43,45,66,0.07)';
        const metric = this.metric();
        const format = (value: number) => (metric === 'orders' ? String(value) : metric === 'basket' ? euro(value, 2) : euro(value));
        return {
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: (context: any) => `${context.dataset.label}: ${format(context.parsed.y)}` } }
            },
            scales: {
                x: { ticks: { color: text, maxTicksLimit: 8 }, grid: { display: false }, border: { display: false } },
                y: { ticks: { color: text, callback: (value: number) => (metric === 'revenue' ? `€${value / 1000}k` : metric === 'basket' ? `€${value}` : value) }, grid: { color: grid }, border: { display: false } }
            }
        };
    });

    initials(name: string) {
        return name
            .split(' ')
            .map((part) => part[0])
            .join('');
    }

    severity(status: OrderStatus) {
        return STATUS_SEVERITY[status];
    }

    approve(item: Approval) {
        this.approvals.update((list) => list.filter((entry) => entry.id !== item.id));
        this.messages.add({ severity: 'success', summary: 'Done', detail: `${item.title}: approved.`, life: 3000 });
    }

    dismiss(item: Approval) {
        this.approvals.update((list) => list.filter((entry) => entry.id !== item.id));
        this.messages.add({ severity: 'secondary', summary: 'Dismissed', detail: `${item.title}: the assistant will not suggest it again.`, life: 3000 });
    }

    private productsOf(category: string, revenue: number): TreemapNode[] {
        const shares: Record<string, [string, number][]> = {
            Lighting: [
                ['Halo pendant', 0.55],
                ['Globe table lamp', 0.45]
            ],
            Ceramics: [
                ['Dune vase', 0.5],
                ['Candle holder', 0.3],
                ['Pebble bowl', 0.2]
            ],
            Textiles: [
                ['Wool rug', 0.5],
                ['Cushion covers', 0.3],
                ['Linen throw', 0.2]
            ],
            Furniture: [
                ['Bouclé armchair', 0.7],
                ['Oak side table', 0.3]
            ],
            Mirrors: [
                ['Arch mirror', 0.6],
                ['Round mirror', 0.4]
            ]
        };
        return (shares[category] ?? []).map(([label, share]) => ({ label, value: Math.round(revenue * share) }));
    }
}
