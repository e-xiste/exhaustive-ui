import { Component } from '@angular/core';
import { ProgressCircleModule } from '@exhaustive-ui/core/progresscircle';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { check } from '@exhaustive-ui/icons/round';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'value-doc',
    standalone: true,
    imports: [ProgressCircleModule, SvgIcon, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The center shows the rounded percentage of the range. With a <i>unit</i> other than <i>%</i>, it shows the value itself followed by the unit, and <i>showValue</i> set to false leaves the center empty. The <i>content</i> template
                replaces it with anything, such as an icon or a count: it receives the value as implicit variable, along with <i>percent</i>, <i>min</i>, <i>max</i> and <i>completedSegments</i>.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center items-center gap-8">
            <p-progress-circle [value]="420" [max]="500" unit=" MB" ariaLabel="Storage used" />
            <p-progress-circle [value]="70" [showValue]="false" ariaLabel="Profile completion" />
            <p-progress-circle [value]="3" [max]="5" ariaLabel="Lessons" ariaValueText="3 of 5 lessons">
                <ng-template #content let-value let-max="max">
                    <span>{{ value }}/{{ max }}</span>
                </ng-template>
            </p-progress-circle>
            <p-progress-circle [value]="100" severity="success" ariaLabel="Upload" ariaValueText="Complete">
                <ng-template #content let-value>
                    @if (value === 100) {
                        <svg pIcon [icon]="check" class="text-green-700 dark:text-green-400" style="width: 1.75rem; height: 1.75rem"></svg>
                    } @else {
                        <span>{{ value }}%</span>
                    }
                </ng-template>
            </p-progress-circle>
        </div>
        <app-code></app-code>
    `
})
export class ValueDoc {
    check = check;
}
