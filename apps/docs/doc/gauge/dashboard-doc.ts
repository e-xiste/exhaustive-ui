import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { GaugeModule, GaugeRange } from '@exhaustive-ui/core/gauge';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Disk {
    id: string;
    label: string;
    value: number;
    max: number;
    ranges: GaugeRange[];
}

function diskRanges(max: number): GaugeRange[] {
    return [
        { from: 0, to: max * 0.8, label: 'Normal' },
        { from: max * 0.8, to: max * 0.9, label: 'Almost full' },
        { from: max * 0.9, to: max, label: 'Full' }
    ];
}

@Component({
    selector: 'dashboard-doc',
    standalone: true,
    imports: [GaugeModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>A server dashboard: gauges of every type share the same ranges and fill their tile with <i>size</i> set to 100%, the drawing scaling with its viewBox. Each gauge is named by its caption and reads its value with its range.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-6">
            <div class="flex justify-end">
                <p-button label="Refresh the metrics" severity="secondary" [outlined]="true" (onClick)="refresh()" />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div class="flex justify-center p-4 border border-surface rounded-border">
                    <p-gauge [value]="cpu()" [ranges]="ranges" size="100%" label="CPU" [valueFormatter]="percent" />
                </div>
                <div class="flex justify-center p-4 border border-surface rounded-border">
                    <p-gauge [value]="memory()" [ranges]="ranges" [startAngle]="-135" [endAngle]="135" size="100%" label="Memory" [valueFormatter]="percent" />
                </div>
                <div class="flex justify-center p-4 border border-surface rounded-border">
                    <p-gauge type="radial" [value]="temperature()" [min]="20" [max]="100" [ranges]="temperatureRanges" size="100%" label="Temperature" [valueFormatter]="celsius" />
                </div>
                <div class="flex flex-col justify-center gap-6 p-4 border border-surface rounded-border">
                    @for (disk of disks(); track disk.id) {
                        <p-gauge type="linear" [value]="disk.value" [max]="disk.max" [ranges]="disk.ranges" [label]="disk.label" [valueFormatter]="gigabytes" />
                    }
                </div>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class DashboardDoc {
    cpu = signal(46);

    memory = signal(71);

    temperature = signal(58);

    disks = signal<Disk[]>([
        { id: 'system', label: 'System disk', value: 182, max: 256, ranges: diskRanges(256) },
        { id: 'data', label: 'Data disk', value: 930, max: 1000, ranges: diskRanges(1000) }
    ]);

    ranges: GaugeRange[] = [
        { from: 0, to: 70, label: 'Normal' },
        { from: 70, to: 90, label: 'High' },
        { from: 90, to: 100, label: 'Critical' }
    ];

    temperatureRanges: GaugeRange[] = [
        { from: 20, to: 70, label: 'Normal' },
        { from: 70, to: 85, label: 'Hot' },
        { from: 85, to: 100, label: 'Overheating' }
    ];

    percent = (value: number) => `${value} %`;

    celsius = (value: number) => `${value} °C`;

    gigabytes = (value: number) => `${value} GB`;

    refresh() {
        const random = (min: number, max: number) => Math.round(min + Math.random() * (max - min));

        this.cpu.set(random(5, 100));
        this.memory.set(random(30, 98));
        this.temperature.set(random(35, 95));
        this.disks.update((disks) => disks.map((disk) => ({ ...disk, value: random(disk.max * 0.4, disk.max) })));
    }
}
