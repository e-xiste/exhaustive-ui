import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePicker, DateRangePreset } from '@exhaustive-ui/core/datepicker';
import { JsonViewer } from '@exhaustive-ui/core/jsonviewer';
import { Select } from '@exhaustive-ui/core/select';
import { TabsModule } from '@exhaustive-ui/core/tabs';
import { TODAY } from '../data/dashboard-data';
import { ReportsAutomation } from './reports-automation.component';
import { ReportsBoard } from './reports-board.component';
import { ReportsMonthly } from './reports-monthly.component';
import { ReportsPrices } from './reports-prices.component';
import { addDays, buildReport, Comparison, COMPARISONS } from './reports.data';

type Tab = 'board' | 'monthly' | 'prices' | 'data' | 'automations';

const DATE_FORMAT: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };

@Component({
    selector: 'dashboard-reports-page',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, DatePicker, JsonViewer, Select, TabsModule, ReportsAutomation, ReportsBoard, ReportsMonthly, ReportsPrices],
    styles: `
        .rp-filters {
            display: flex;
            flex-wrap: wrap;
            align-items: flex-end;
            gap: 12px;
        }
        .rp-field {
            display: flex;
            flex-direction: column;
            gap: 4px;
            font-size: 12px;
            font-weight: 600;
            color: var(--dash-muted);
        }
        .rp-field p-select {
            min-width: 13rem;
        }
        .rp-tabs {
            margin-top: 8px;
        }
        :host ::ng-deep .rp-tabs .p-tablist-tab-list,
        :host ::ng-deep .rp-tabs .p-tablist-content,
        :host ::ng-deep .rp-tabs .p-tabpanels {
            background: transparent;
        }
        :host ::ng-deep .rp-tabs .p-tabpanels {
            padding: 16px 0 0;
        }
        @media (max-width: 640px) {
            .rp-filters,
            .rp-field,
            .rp-field p-select,
            .rp-field p-date-picker {
                width: 100%;
            }
        }
    `,
    template: `
        <div class="dash-page-head">
            <div>
                <h1>Reports</h1>
                <p>{{ periodLabel() }}</p>
            </div>
            <div class="rp-filters">
                <label class="rp-field" for="rp-period">
                    Period
                    <p-date-picker
                        [ngModel]="range()"
                        (ngModelChange)="setRange($event)"
                        selectionMode="range"
                        [presets]="presets"
                        [minDate]="minDate"
                        [maxDate]="today"
                        [firstDayOfWeek]="1"
                        [showIcon]="true"
                        [readonlyInput]="true"
                        dateFormat="M d, yy"
                        inputId="rp-period"
                        appendTo="body"
                    />
                </label>
                <div class="rp-field">
                    <span id="rp-compare-label">Compare with</span>
                    <p-select [options]="comparisons" [ngModel]="comparison()" (ngModelChange)="comparison.set($event)" optionLabel="label" optionValue="value" ariaLabelledBy="rp-compare-label" appendTo="body" />
                </div>
            </div>
        </div>

        <p-tabs class="rp-tabs" [value]="tab()" (valueChange)="tab.set($any($event))">
            <p-tab-list>
                <p-tab value="board">Board</p-tab>
                <p-tab value="monthly">Monthly report</p-tab>
                <p-tab value="prices">Price changes</p-tab>
                <p-tab value="data">Data</p-tab>
                <p-tab value="automations">Automations</p-tab>
            </p-tab-list>
            <p-tab-panels>
                <p-tab-panel value="board">
                    <dashboard-reports-board [report]="report()" [highlightMonths]="months()" [compareLastYear]="comparison() !== 'none'" />
                </p-tab-panel>
                <p-tab-panel value="monthly">
                    @if (tab() === 'monthly') {
                        <dashboard-reports-monthly />
                    }
                </p-tab-panel>
                <p-tab-panel value="prices">
                    @if (tab() === 'prices') {
                        <dashboard-reports-prices />
                    }
                </p-tab-panel>
                <p-tab-panel value="data">
                    @if (tab() === 'data') {
                        <article class="dash-card" aria-labelledby="rp-data-title">
                            <h2 class="dash-card-title" id="rp-data-title">Report data</h2>
                            <p class="dash-card-subtitle">The figures of the board for {{ periodLabel() }}, as sent to the accounting export.</p>
                            <p-json-viewer [value]="report()" rootName="report" [expandDepth]="1" [toolbar]="true" [filter]="true" scrollHeight="30rem" ariaLabelledBy="rp-data-title" style="display:block;margin-top:12px" />
                        </article>
                    }
                </p-tab-panel>
                <p-tab-panel value="automations">
                    @if (tab() === 'automations') {
                        <dashboard-reports-automation />
                    }
                </p-tab-panel>
            </p-tab-panels>
        </p-tabs>
    `
})
export class ReportsPage {
    readonly today = TODAY;
    readonly minDate = new Date(2026, 0, 1);
    readonly comparisons = COMPARISONS;

    readonly presets: DateRangePreset[] = [
        { key: 'last7', label: 'Last 7 days', range: () => [addDays(TODAY, -6), TODAY] },
        { key: 'last30', label: 'Last 30 days', range: () => [addDays(TODAY, -29), TODAY] },
        { key: 'mtd', label: 'December to date', range: () => [new Date(2026, 11, 1), TODAY] },
        { key: 'november', label: 'November', range: () => [new Date(2026, 10, 1), new Date(2026, 10, 30)] },
        { key: 'q3', label: 'Third quarter', range: () => [new Date(2026, 6, 1), new Date(2026, 8, 30)] },
        { key: 'ytd', label: 'Year to date', range: () => [new Date(2026, 0, 1), TODAY] }
    ];

    readonly range = signal<Date[]>([addDays(TODAY, -29), TODAY]);
    readonly comparison = signal<Comparison>('previous');
    readonly tab = signal<Tab>('board');

    readonly report = computed(() => {
        const [from, to] = this.range();
        return buildReport({ from, to, comparison: this.comparison() });
    });

    readonly months = computed(() => {
        const [from, to] = this.range();
        const months: number[] = [];
        for (let m = from.getMonth(); m <= to.getMonth(); m++) months.push(m);
        return months;
    });

    readonly periodLabel = computed(() => {
        const [from, to] = this.range();
        const period = `${from.toLocaleDateString('en-IE', DATE_FORMAT)} to ${to.toLocaleDateString('en-IE', DATE_FORMAT)}`;
        const comparison = this.comparison();
        return comparison === 'none' ? period : `${period}, compared with the ${comparison === 'previous' ? 'previous period' : 'same period of 2025'}`;
    });

    setRange(value: Date[] | null) {
        // the picker emits the first day alone while the range is being picked
        if (value?.length === 2 && value[0] && value[1]) {
            this.range.set([value[0], value[1]]);
        }
    }
}
