import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, PLATFORM_ID, signal, viewChild, viewChildren } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { AnimatedNumber } from '@exhaustive-ui/core/animatednumber';
import { Button } from '@exhaustive-ui/core/button';
import { UIChart } from '@exhaustive-ui/core/chart';
import { DashboardGrid, DashboardGridModule } from '@exhaustive-ui/core/dashboardgrid';
import { Gauge } from '@exhaustive-ui/core/gauge';
import { Knob } from '@exhaustive-ui/core/knob';
import { Menu } from '@exhaustive-ui/core/menu';
import { MeterGroup } from '@exhaustive-ui/core/metergroup';
import { Rating } from '@exhaustive-ui/core/rating';
import { Sparkline } from '@exhaustive-ui/core/sparkline';
import { TableModule } from '@exhaustive-ui/core/table';
import { Tag } from '@exhaustive-ui/core/tag';
import { ToggleButton } from '@exhaustive-ui/core/togglebutton';
import { DashboardGridBreakpoint, DashboardGridItem, DashboardGridItemPosition, DashboardGridLayoutChangeEvent } from '@exhaustive-ui/core/types/dashboardgrid';
import { pencil, plus, refresh, times } from '@exhaustive-ui/icons/round';
import { AppConfigService } from '@/service/appconfigservice';
import { euro } from '../data/dashboard-data';
import { MONTHS, MONTHLY, Report } from './reports.data';

type TileType = 'revenue' | 'basket' | 'goal' | 'channels' | 'categories' | 'funnel' | 'products' | 'returns' | 'devices' | 'weekday' | 'daily';

interface TileInfo {
    label: string;
    subtitle: string;
    w: number;
    h: number;
    minW: number;
    minH: number;
}

const TILES: Record<TileType, TileInfo> = {
    revenue: { label: 'Revenue by month', subtitle: '2026, the months of the selected period are darker', w: 8, h: 5, minW: 4, minH: 4 },
    basket: { label: 'Average basket', subtitle: 'Revenue divided by orders', w: 4, h: 2, minW: 3, minH: 2 },
    goal: { label: 'Revenue goal', subtitle: '€3,700 a day', w: 4, h: 3, minW: 3, minH: 3 },
    channels: { label: 'Sales by channel', subtitle: 'Share of the revenue', w: 4, h: 5, minW: 3, minH: 4 },
    categories: { label: 'Category mix', subtitle: 'Revenue by category', w: 4, h: 5, minW: 3, minH: 4 },
    funnel: { label: 'Visitors to orders', subtitle: 'Where the visitors leave', w: 4, h: 5, minW: 3, minH: 4 },
    products: { label: 'Top products', subtitle: 'Best sellers of the period, units sold per month in 2026', w: 8, h: 5, minW: 6, minH: 4 },
    returns: { label: 'Returns rate', subtitle: 'Returned orders. Alert above 5%', w: 4, h: 3, minW: 3, minH: 3 },
    devices: { label: 'Conversion by device', subtitle: 'Share of the orders, with the conversion rate', w: 4, h: 2, minW: 3, minH: 2 },
    weekday: { label: 'Orders by weekday', subtitle: 'Weekends sell more', w: 4, h: 5, minW: 3, minH: 4 },
    daily: { label: 'Monthly revenue trend', subtitle: '2026, month by month', w: 4, h: 2, minW: 3, minH: 2 }
};

const DEFAULT_LAYOUT: DashboardGridItemPosition[] = [
    { id: 'revenue', x: 0, y: 0, w: 8, h: 5 },
    { id: 'basket', x: 8, y: 0, w: 4, h: 2 },
    { id: 'goal', x: 8, y: 2, w: 4, h: 3 },
    { id: 'channels', x: 0, y: 5, w: 4, h: 5 },
    { id: 'categories', x: 4, y: 5, w: 4, h: 5 },
    { id: 'funnel', x: 8, y: 5, w: 4, h: 5 },
    { id: 'products', x: 0, y: 10, w: 8, h: 5 },
    { id: 'returns', x: 8, y: 10, w: 4, h: 3 },
    { id: 'devices', x: 8, y: 13, w: 4, h: 2 }
];

const STORAGE_KEY = 'exhaustive-ui-dashboard-demo-report-board';

const tile = (position: DashboardGridItemPosition): DashboardGridItem<{ type: TileType }> => {
    const info = TILES[position.id as TileType];
    return { ...position, label: info.label, minW: info.minW, minH: info.minH, data: { type: position.id as TileType } };
};

@Component({
    selector: 'dashboard-reports-board',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DecimalPipe, FormsModule, AnimatedNumber, Button, UIChart, DashboardGridModule, Gauge, Knob, Menu, MeterGroup, Rating, Sparkline, TableModule, Tag, ToggleButton],
    styles: `
        :host {
            display: block;
        }
        .rp-toolbar {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
            margin-bottom: 14px;
        }
        .rp-status {
            margin-left: auto;
            font-size: 12.5px;
        }
        :host ::ng-deep .rp-board .p-dashboardgrid-item {
            background: var(--dash-card);
            backdrop-filter: blur(24px) saturate(160%);
            -webkit-backdrop-filter: blur(24px) saturate(160%);
            border: 1px solid var(--dash-card-border);
            border-radius: var(--dash-radius);
            box-shadow: var(--dash-card-shadow);
            padding: 16px 18px;
            color: var(--dash-ink);
        }
        :host ::ng-deep .rp-board.p-dashboardgrid-editable .p-dashboardgrid-item {
            border: 1px dashed var(--dash-line-strong);
        }
        .rp-tile-head {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 8px;
        }
        .rp-tile-head .dash-card-subtitle {
            margin-bottom: 0;
        }
        .rp-chart {
            position: relative;
            flex: 1 1 auto;
            min-height: 0;
            margin-top: 10px;
        }
        .rp-chart p-chart {
            position: absolute;
            inset: 0;
        }
        .rp-center {
            flex: 1 1 auto;
            display: flex;
            align-items: center;
            gap: 18px;
            min-height: 0;
        }
        .rp-basket {
            display: flex;
            align-items: center;
            gap: 10px;
            flex-wrap: wrap;
            margin-top: 10px;
        }
        .rp-figures {
            display: grid;
            grid-template-columns: 1fr auto;
            gap: 6px 12px;
            margin: 0;
            font-size: 12.5px;
        }
        .rp-figures dd {
            margin: 0;
            font-weight: 700;
            text-align: right;
        }
        .rp-table {
            flex: 1 1 auto;
            min-height: 0;
            overflow: auto;
            margin-top: 8px;
        }
        .rp-num {
            text-align: right;
            white-space: nowrap;
        }
        .rp-mono {
            font-family: var(--font-mono, 'JetBrains Mono', monospace);
            font-size: 11.5px;
        }
        .rp-meters {
            flex: 1 1 auto;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }
    `,
    template: `
        <div class="rp-toolbar">
            <p-toggle-button [(ngModel)]="editing" onLabel="Done" offLabel="Edit layout" [onIcon]="pencil" [offIcon]="pencil" size="small" />
            <p-menu #addMenu [model]="addItems()" [popup]="true" appendTo="body" />
            <p-button label="Add a tile" [icon]="plus" size="small" severity="secondary" [outlined]="true" (click)="addMenu.toggle($event)" [disabled]="!addItems()[0].items?.length" />
            <p-button label="Reset" [icon]="refresh" size="small" severity="secondary" [text]="true" (onClick)="reset()" />
            <span class="rp-status dash-muted" aria-live="polite">{{ status() }}</span>
        </div>

        <p-dashboard-grid
            #grid
            class="rp-board"
            [(layout)]="layout"
            [(layouts)]="layouts"
            [editable]="editing()"
            [rowHeight]="64"
            [gap]="18"
            [breakpoints]="breakpoints"
            [stackBelow]="640"
            (onLayoutChange)="save($event)"
            (onBreakpointChange)="resizeCharts()"
            ariaLabel="Report board"
        >
            <ng-template [pDashboardGridItem]="layout()" let-tile>
                <div class="rp-tile-head">
                    <div>
                        <h2 class="dash-card-title" [id]="'rp-tile-' + tile.id">{{ tile.label }}</h2>
                        <p class="dash-card-subtitle">{{ subtitle(tile.data.type) }}</p>
                    </div>
                    @if (editing()) {
                        <p-button [icon]="times" size="small" severity="secondary" [text]="true" [rounded]="true" [ariaLabel]="'Remove ' + tile.label" (onClick)="remove(tile)" />
                    }
                </div>
                @switch (tile.data.type) {
                    @case ('revenue') {
                        <div class="rp-chart">
                            <p-chart type="bar" [data]="revenueData()" [options]="barOptions()" height="100%" ariaLabel="Bar chart of the revenue of each month of 2026" />
                        </div>
                    }
                    @case ('basket') {
                        <div class="rp-basket">
                            <p-animated-number class="dash-big" [value]="report().basket" [format]="basketFormat" locale="en-IE" trend="auto" [animateOnVisible]="true" />
                            @if (report().growth; as growth) {
                                <p-tag [value]="(growth.basket >= 0 ? '+' : '') + growth.basket + '%'" [severity]="growth.basket >= 0 ? 'info' : 'warn'" [rounded]="true" />
                                <span class="dash-muted">vs {{ euro(report().comparison!.basket, 2) }}</span>
                            }
                        </div>
                    }
                    @case ('goal') {
                        <div class="rp-center">
                            <p-gauge
                                type="arc"
                                [value]="report().goal.share"
                                [max]="Math.max(100, report().goal.share)"
                                [startAngle]="-110"
                                [endAngle]="110"
                                [thickness]="12"
                                size="7.5rem"
                                color="var(--dash-data)"
                                label="Of goal"
                                ariaLabel="Share of the revenue goal"
                                [valueFormatter]="percent"
                            />
                            <dl class="rp-figures">
                                <dt class="dash-muted">Booked</dt>
                                <dd>{{ euro(report().goal.booked) }}</dd>
                                <dt class="dash-muted">Goal</dt>
                                <dd>{{ euro(report().goal.target) }}</dd>
                                <dt class="dash-muted">Days</dt>
                                <dd>{{ report().period.days }}</dd>
                            </dl>
                        </div>
                    }
                    @case ('channels') {
                        <div class="rp-chart">
                            <p-chart type="doughnut" [data]="channelData()" [options]="pieOptions()" height="100%" ariaLabel="Doughnut chart of the revenue by channel" />
                        </div>
                    }
                    @case ('categories') {
                        <div class="rp-chart">
                            <p-chart type="polarArea" [data]="categoryData()" [options]="polarOptions()" height="100%" ariaLabel="Polar area chart of the revenue by category" />
                        </div>
                    }
                    @case ('funnel') {
                        <div class="rp-chart">
                            <p-chart type="bar" [data]="funnelData()" [options]="funnelOptions()" height="100%" ariaLabel="Horizontal bar chart from visitors to orders" />
                        </div>
                        <p class="dash-muted" style="margin:8px 0 0;font-size:12.5px">
                            Conversion <span class="dash-strong">{{ report().conversionRate }}%</span>, {{ report().funnel[2].count - report().funnel[3].count | number }} carts dropped before checkout.
                        </p>
                    }
                    @case ('products') {
                        <div class="rp-table">
                            <p-table [value]="report().topProducts" size="small" [tableStyle]="{ 'min-width': '36rem' }" [attr.aria-labelledby]="'rp-tile-' + tile.id">
                                <ng-template #header>
                                    <tr>
                                        <th scope="col">Product</th>
                                        <th scope="col" class="rp-num">Units</th>
                                        <th scope="col" class="rp-num">Revenue</th>
                                        <th scope="col">2026</th>
                                        <th scope="col">Rating</th>
                                    </tr>
                                </ng-template>
                                <ng-template #body let-product>
                                    <tr>
                                        <td>
                                            <div class="dash-strong">{{ product.name }}</div>
                                            <div class="dash-muted rp-mono">{{ product.sku }}</div>
                                        </td>
                                        <td class="rp-num">{{ product.units | number }}</td>
                                        <td class="rp-num dash-strong">{{ euro(product.revenue) }}</td>
                                        <td>
                                            <p-sparkline
                                                [data]="product.monthlyUnits"
                                                width="7rem"
                                                height="1.75rem"
                                                color="var(--dash-data)"
                                                [strokeWidth]="1.75"
                                                showMarkers="last"
                                                [ariaLabel]="'Units of ' + product.name + ' sold per month in 2026'"
                                            />
                                        </td>
                                        <td>
                                            <span style="display:inline-flex;align-items:center;gap:6px">
                                                <p-rating [ngModel]="Math.round(product.rating)" [readonly]="true" />
                                                <span class="dash-muted">{{ product.rating }}</span>
                                            </span>
                                        </td>
                                    </tr>
                                </ng-template>
                            </p-table>
                        </div>
                    }
                    @case ('returns') {
                        <div class="rp-center">
                            <p-knob
                                [ngModel]="report().returnsRate"
                                [readonly]="true"
                                [min]="0"
                                [max]="10"
                                [size]="104"
                                [strokeWidth]="10"
                                valueTemplate="{value}%"
                                [valueColor]="report().returnsRate > 5 ? 'var(--dash-warn)' : 'var(--dash-data)'"
                                rangeColor="var(--dash-track)"
                                textColor="var(--dash-ink)"
                                ariaLabel="Returns rate"
                            />
                            <dl class="rp-figures">
                                <dt class="dash-muted">Returns</dt>
                                <dd>{{ report().returns | number }}</dd>
                                <dt class="dash-muted">Orders</dt>
                                <dd>{{ report().orders | number }}</dd>
                                <dt class="dash-muted">Status</dt>
                                <dd [class.dash-warn-text]="report().returnsRate > 5">{{ report().returnsRate > 5 ? 'Above alert' : 'Normal' }}</dd>
                            </dl>
                        </div>
                    }
                    @case ('devices') {
                        <div class="rp-meters">
                            <p-meter-group [value]="deviceMeters()" ariaLabel="Share of the orders by device" />
                        </div>
                    }
                    @case ('weekday') {
                        <div class="rp-chart">
                            <p-chart type="radar" [data]="weekdayData()" [options]="radarOptions()" height="100%" ariaLabel="Radar chart of the orders by day of the week" />
                        </div>
                    }
                    @case ('daily') {
                        <div class="rp-meters">
                            <p-sparkline [data]="monthlyRevenue" width="100%" height="3rem" color="var(--dash-data)" [strokeWidth]="2" showMarkers="minmax" [tooltip]="true" [valueFormatter]="euroValue" ariaLabel="Revenue of each month of 2026" />
                        </div>
                    }
                }
            </ng-template>
        </p-dashboard-grid>
    `
})
export class ReportsBoard {
    private readonly messages = inject(MessageService);
    private readonly configService = inject(AppConfigService);
    private readonly platformId = inject(PLATFORM_ID);

    readonly report = input.required<Report>();
    readonly highlightMonths = input<number[]>([]);
    readonly compareLastYear = input(false);

    readonly grid = viewChild.required<DashboardGrid>('grid');
    readonly charts = viewChildren(UIChart);

    readonly euro = euro;
    readonly Math = Math;
    readonly pencil = pencil;
    readonly plus = plus;
    readonly refresh = refresh;
    readonly times = times;
    readonly basketFormat = { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 } as const;
    readonly percent = (value: number) => `${value}%`;
    readonly euroValue = (value: number) => euro(value);
    readonly monthlyRevenue = MONTHLY.map((month) => month.revenue);

    readonly breakpoints: DashboardGridBreakpoint[] = [{ name: 'md', maxWidth: 1000, columns: 6 }];

    readonly editing = signal(false);
    readonly status = signal('');
    readonly layout = signal<DashboardGridItem<{ type: TileType }>[]>(DEFAULT_LAYOUT.map(tile));
    readonly layouts = signal<Record<string, DashboardGridItemPosition[]>>({});

    readonly addItems = computed<MenuItem[]>(() => {
        const present = new Set(this.layout().map((item) => item.id));
        return [
            {
                label: 'Tiles',
                items: (Object.keys(TILES) as TileType[]).filter((type) => !present.has(type)).map((type) => ({ label: TILES[type].label, command: () => this.add(type) }))
            }
        ];
    });

    constructor() {
        this.load();
    }

    /** The charts measure their tile before the grid knows its width: draw them again once the grid has its columns. */
    resizeCharts() {
        if (!isPlatformBrowser(this.platformId)) return;
        setTimeout(() => this.charts().forEach((chart) => chart.reinit()), 50);
    }

    subtitle(type: TileType) {
        return TILES[type].subtitle;
    }

    add(type: TileType) {
        const info = TILES[type];
        this.grid().addItem({ id: type, label: info.label, w: info.w, h: info.h, minW: info.minW, minH: info.minH, data: { type } });
        this.messages.add({ severity: 'info', summary: 'Tile added', detail: `${info.label} is on the board.`, life: 2500 });
    }

    remove(item: DashboardGridItem<{ type: TileType }>) {
        this.grid().removeItem(item.id);
    }

    save(event: DashboardGridLayoutChangeEvent) {
        const positions = this.layout().map(({ id, x, y, w, h }) => ({ id, x, y, w, h }));
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ layout: positions, layouts: this.layouts() }));
            this.status.set(`Layout saved after the ${event.action} of ${event.item.label}`);
        } catch {
            this.status.set('The browser does not allow saving the layout');
        }
    }

    reset() {
        this.layout.set(DEFAULT_LAYOUT.map(tile));
        this.layouts.set({});
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch {
            // nothing saved
        }
        this.status.set('');
        this.messages.add({ severity: 'secondary', summary: 'Layout reset', detail: 'The board is back to the default tiles.', life: 2500 });
    }

    private load() {
        if (!isPlatformBrowser(this.platformId)) return;
        try {
            const saved: { layout?: DashboardGridItemPosition[]; layouts?: Record<string, DashboardGridItemPosition[]> } = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
            const known = saved?.layout?.filter((position) => position.id in TILES);
            if (known?.length) {
                this.layout.set(known.map(tile));
                this.layouts.set(saved?.layouts ?? {});
            }
        } catch {
            // keep the default layout
        }
    }

    /******************** Charts ********************/

    private readonly theme = computed(() => {
        const dark = this.configService.appState().darkTheme;
        return {
            dark,
            text: dark ? '#a9aec4' : '#636880',
            grid: dark ? 'rgba(255,255,255,0.06)' : 'rgba(43,45,66,0.07)',
            card: dark ? '#1e213a' : '#ffffff',
            data: dark ? '#7aa2f4' : '#3b6fd8',
            light: dark ? '#4a6bb8' : '#a9c2f0',
            faint: dark ? '#2c3f73' : '#d3e0f8',
            palette: dark ? ['#7aa2f4', '#9ca5f7', '#4a6bb8', '#c9d6f5', '#2c3f73'] : ['#3b6fd8', '#2b2bb0', '#7aa2f4', '#a9c2f0', '#d3e0f8']
        };
    });

    readonly revenueData = computed(() => {
        const t = this.theme();
        const highlight = new Set(this.highlightMonths());
        const datasets: any[] = [
            {
                label: '2026',
                data: MONTHLY.map((month) => month.revenue),
                backgroundColor: MONTHS.map((_, i) => (highlight.has(i) ? t.data : t.light)),
                borderRadius: 6,
                maxBarThickness: 28
            }
        ];
        if (this.compareLastYear()) {
            datasets.push({ label: '2025', data: MONTHLY.map((month) => month.lastYear), backgroundColor: t.faint, borderRadius: 6, maxBarThickness: 28 });
        }
        return { labels: MONTHS.map((month, i) => (i === 11 ? 'Dec*' : month)), datasets };
    });

    readonly barOptions = computed(() => {
        const t = this.theme();
        return {
            maintainAspectRatio: false,
            plugins: {
                legend: { display: this.compareLastYear(), labels: { color: t.text, boxWidth: 12 } },
                tooltip: { callbacks: { label: (context: any) => `${context.dataset.label}: ${euro(context.parsed.y)}`, footer: (items: any[]) => (items[0]?.dataIndex === 11 ? 'December until today' : '') } }
            },
            scales: {
                x: { ticks: { color: t.text }, grid: { display: false }, border: { display: false } },
                y: { ticks: { color: t.text, callback: (value: number) => `€${value / 1000}k` }, grid: { color: t.grid }, border: { display: false } }
            }
        };
    });

    readonly channelData = computed(() => {
        const t = this.theme();
        const report = this.report();
        return {
            labels: report.channels.map((channel) => channel.channel),
            datasets: [{ data: report.channels.map((channel) => channel.revenue), backgroundColor: t.palette.slice(0, 3), borderColor: t.card, borderWidth: 2 }]
        };
    });

    readonly pieOptions = computed(() => {
        const t = this.theme();
        return {
            maintainAspectRatio: false,
            cutout: '62%',
            plugins: {
                legend: { position: 'bottom', labels: { color: t.text, boxWidth: 12, padding: 12 } },
                tooltip: { callbacks: { label: (context: any) => `${context.label}: ${euro(context.parsed)}` } }
            }
        };
    });

    readonly categoryData = computed(() => {
        const t = this.theme();
        const report = this.report();
        return {
            labels: report.categories.map((category) => category.category),
            datasets: [{ data: report.categories.map((category) => category.revenue), backgroundColor: t.palette.map((color) => color + 'cc'), borderColor: t.card, borderWidth: 1 }]
        };
    });

    readonly polarOptions = computed(() => {
        const t = this.theme();
        return {
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: t.text, boxWidth: 12, padding: 10 } },
                tooltip: { callbacks: { label: (context: any) => `${context.label}: ${euro(context.parsed.r)}` } }
            },
            scales: { r: { ticks: { display: false }, grid: { color: t.grid }, angleLines: { color: t.grid } } }
        };
    });

    readonly funnelData = computed(() => {
        const t = this.theme();
        const report = this.report();
        return {
            labels: report.funnel.map((step) => step.step),
            datasets: [{ label: 'People', data: report.funnel.map((step) => step.count), backgroundColor: [t.faint, t.light, t.light, t.data, t.palette[1]], borderRadius: 6, maxBarThickness: 26 }]
        };
    });

    readonly funnelOptions = computed(() => {
        const t = this.theme();
        const visitors = this.report().funnel[0].count;
        return {
            indexAxis: 'y',
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: (context: any) => `${context.parsed.x.toLocaleString('en-IE')} (${Math.round((context.parsed.x / visitors) * 1000) / 10}% of visitors)` } }
            },
            scales: {
                x: { type: 'logarithmic', ticks: { color: t.text, maxTicksLimit: 4, callback: (value: number) => (value >= 1000 ? `${Math.round(value / 1000)}k` : value) }, grid: { color: t.grid }, border: { display: false } },
                y: { ticks: { color: t.text }, grid: { display: false }, border: { display: false } }
            }
        };
    });

    readonly weekdayData = computed(() => {
        const t = this.theme();
        const report = this.report();
        return {
            labels: report.ordersByWeekday.map((day) => day.day),
            datasets: [{ label: 'Orders', data: report.ordersByWeekday.map((day) => day.orders), borderColor: t.data, backgroundColor: t.data + '33', pointBackgroundColor: t.data, borderWidth: 2 }]
        };
    });

    readonly radarOptions = computed(() => {
        const t = this.theme();
        return {
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { r: { ticks: { display: false }, grid: { color: t.grid }, angleLines: { color: t.grid }, pointLabels: { color: t.text } } }
        };
    });

    readonly deviceMeters = computed(() => {
        const palette = this.theme().palette;
        return this.report().devices.map((device, i) => ({ label: `${device.device} ${device.conversion}%`, value: device.share, color: palette[i] }));
    });
}
