import { AppConfigService } from '@/service/appconfigservice';
import { isPlatformBrowser } from '@angular/common';
import { Component, effect, inject, PLATFORM_ID, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ChartModule } from '@exhaustive-ui/core/chart';
import { DashboardGrid, DashboardGridItem, DashboardGridModule } from '@exhaustive-ui/core/dashboardgrid';
import { KnobModule } from '@exhaustive-ui/core/knob';
import { MeterGroupModule } from '@exhaustive-ui/core/metergroup';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { bullseye, chartBar, chartLine, database, times } from '@exhaustive-ui/icons/round';

type Widget = { type: 'line' | 'bar' | 'goal' | 'storage' };

@Component({
    selector: 'addremove-doc',
    standalone: true,
    imports: [DashboardGridModule, ButtonModule, ChartModule, KnobModule, MeterGroupModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>addItem</i> adds a tile: without <i>x</i> and <i>y</i>, or when its place is taken, it goes to the first free space, found with <i>findFreeSpace</i>, and it is also placed in every layout of <i>layouts</i>.
                <i>removeItem</i> removes a tile by its id, and the others move up. Both update <i>layout</i>, emit <i>onLayoutChange</i> with the <i>add</i> or <i>remove</i> action and are announced to screen readers.
            </p>
            <p>A tile holds any component. Give the content of a tile <i>flex-1 min-h-0</i> to fill its height, as the charts below do.</p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex flex-wrap gap-2 mb-4">
                <p-button label="Add a line chart" [icon]="chartLine" severity="secondary" size="small" (onClick)="add('line')" />
                <p-button label="Add a bar chart" [icon]="chartBar" severity="secondary" size="small" (onClick)="add('bar')" />
                <p-button label="Add a goal" [icon]="bullseye" severity="secondary" size="small" (onClick)="add('goal')" />
                <p-button label="Add storage" [icon]="database" severity="secondary" size="small" (onClick)="add('storage')" />
            </div>
            <p-dashboard-grid #grid [(layout)]="layout" editable dragHandle=".widget-title" [rowHeight]="72" ariaLabel="Analytics dashboard">
                <ng-template [pDashboardGridItem]="layout" let-tile>
                    <div class="flex items-center justify-between gap-2 mb-2">
                        <span class="widget-title font-semibold grow truncate">{{ tile.label }}</span>
                        <p-button [icon]="times" text rounded size="small" severity="secondary" [ariaLabel]="'Remove ' + tile.label" (onClick)="grid.removeItem(tile.id)" />
                    </div>
                    @switch (tile.data?.type) {
                        @case ('line') {
                            <div class="flex-1 min-h-0">
                                <p-chart type="line" [data]="lineData" [options]="chartOptions" height="100%" [ariaLabel]="tile.label + ', weekly visits, line chart'" />
                            </div>
                        }
                        @case ('bar') {
                            <div class="flex-1 min-h-0">
                                <p-chart type="bar" [data]="barData" [options]="chartOptions" height="100%" [ariaLabel]="tile.label + ', orders by channel, bar chart'" />
                            </div>
                        }
                        @case ('goal') {
                            <div class="flex-1 min-h-0 flex items-center justify-center">
                                <p-knob [(ngModel)]="goal" [size]="110" valueTemplate="{value}%" [ariaLabel]="tile.label + ' completion'" />
                            </div>
                        }
                        @case ('storage') {
                            <div class="flex-1 min-h-0 flex flex-col justify-center">
                                <p-meter-group [value]="storage" [ariaLabel]="tile.label + ' usage'" />
                            </div>
                        }
                    }
                </ng-template>
            </p-dashboard-grid>
        </div>
        <app-code></app-code>
    `
})
export class AddRemoveDoc {
    chartLine = chartLine;
    chartBar = chartBar;
    bullseye = bullseye;
    database = database;
    times = times;

    dashboard = viewChild.required<DashboardGrid>('grid');

    platformId = inject(PLATFORM_ID);

    configService = inject(AppConfigService);

    goal = 72;

    storage = [
        { label: 'Apps', color: '#34d399', value: 16 },
        { label: 'Messages', color: '#fbbf24', value: 8 },
        { label: 'Media', color: '#60a5fa', value: 24 },
        { label: 'System', color: '#c084fc', value: 10 }
    ];

    lineData: any;

    barData: any;

    chartOptions: any;

    private count = 0;

    layout: DashboardGridItem<Widget>[] = [
        { id: 'visits', label: 'Visits', x: 0, y: 0, w: 8, h: 3, minW: 4, minH: 2, data: { type: 'line' } },
        { id: 'goal', label: 'Quarter goal', x: 8, y: 0, w: 4, h: 3, minW: 3, minH: 2, data: { type: 'goal' } },
        { id: 'orders', label: 'Orders', x: 0, y: 3, w: 6, h: 3, minW: 4, minH: 2, data: { type: 'bar' } },
        { id: 'storage', label: 'Storage', x: 6, y: 3, w: 6, h: 2, minW: 4, data: { type: 'storage' } }
    ];

    themeEffect = effect(() => {
        if (this.configService.transitionComplete()) {
            this.initCharts();
        }
    });

    constructor() {
        this.initCharts();
    }

    add(type: Widget['type']) {
        const names = { line: 'Visits', bar: 'Orders', goal: 'Goal', storage: 'Storage' };
        const size = type === 'storage' ? { w: 6, h: 2 } : type === 'goal' ? { w: 4, h: 3 } : { w: 6, h: 3 };
        this.count++;
        this.dashboard().addItem({ id: `${type}-${this.count}`, label: `${names[type]} ${this.count + 1}`, ...size, minW: 3, minH: 2, data: { type } });
    }

    initCharts() {
        if (!isPlatformBrowser(this.platformId)) {
            return;
        }
        const style = getComputedStyle(document.documentElement);
        const text = style.getPropertyValue('--p-text-muted-color');
        const border = style.getPropertyValue('--p-content-border-color');
        this.lineData = {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{ label: 'Visits', data: [420, 510, 480, 620, 700, 380, 350], fill: false, borderColor: style.getPropertyValue('--p-primary-color'), tension: 0.4 }]
        };
        this.barData = {
            labels: ['Web', 'Mobile', 'Store', 'Partners'],
            datasets: [{ label: 'Orders', data: [320, 280, 140, 90], backgroundColor: style.getPropertyValue('--p-primary-color') }]
        };
        this.chartOptions = {
            maintainAspectRatio: false,
            animation: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: text }, grid: { color: border } },
                y: { ticks: { color: text }, grid: { color: border } }
            }
        };
    }
}
