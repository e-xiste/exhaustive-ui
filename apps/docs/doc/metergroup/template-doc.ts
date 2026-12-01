import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MeterGroupModule } from '@exhaustive-ui/core/metergroup';
import { CardModule } from '@exhaustive-ui/core/card';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { cog, image, inbox, table } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, CommonModule, MeterGroupModule, CardModule, ButtonModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                MeterGroup provides templating support for labels, meter items, and content around the meters. The meter role hides the controls it contains from assistive technologies, so buttons go after the component rather than in its
                <i>end</i> template.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-meter-group [value]="value" aria-label="Storage usage" labelPosition="start">
                <ng-template #label>
                    <div class="flex flex-wrap gap-4">
                        <ng-container *ngFor="let meterItem of value; let index = index">
                            <p-card class="flex-1 border border-surface shadow-none">
                                <div class="flex justify-between gap-8">
                                    <div class="flex flex-col gap-1">
                                        <span class="text-surface-500 dark:text-surface-400 text-sm">{{ meterItem.label }}</span>
                                        <span class="font-bold text-lg">{{ meterItem.value }}%</span>
                                    </div>
                                    <span class="w-8 h-8 rounded-full inline-flex justify-center items-center text-center" [style]="{ 'background-color': meterItem.color1, color: '#ffffff' }">
                                        <svg pIcon [icon]="meterItem.icon"></svg>
                                    </span>
                                </div>
                            </p-card>
                        </ng-container>
                    </div>
                </ng-template>
                <ng-template #meter let-value let-class="class" let-width="size">
                    <span [class]="class" [style]="{ background: 'linear-gradient(to right, ' + value.color1 + ', ' + value.color2 + ')', width: width }"></span>
                </ng-template>
                <ng-template #start let-totalPercent="totalPercent">
                    <div class="flex justify-between mt-4 mb-2 relative">
                        <span>Storage</span>
                        <span [style]="{ width: totalPercent + '%' }" class="absolute text-right">{{ totalPercent }}%</span>
                        <span class="font-medium">1TB</span>
                    </div>
                </ng-template>
            </p-meter-group>
            <div class="flex justify-between mt-4">
                <p-button label="Manage Storage" [outlined]="true" size="small" />
                <p-button label="Update Plan" size="small" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    value = [
        { label: 'Apps', color1: '#34d399', color2: '#fbbf24', value: 25, icon: table },
        { label: 'Messages', color1: '#fbbf24', color2: '#60a5fa', value: 15, icon: inbox },
        { label: 'Media', color1: '#60a5fa', color2: '#c084fc', value: 20, icon: image },
        { label: 'System', color1: '#c084fc', color2: '#c084fc', value: 10, icon: cog }
    ];
}
