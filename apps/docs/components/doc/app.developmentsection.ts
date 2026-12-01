import { Component } from '@angular/core';
import { infoCircle } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'app-developmentsection',
    imports: [SvgIcon],
    standalone: true,
    template: ` <div class="flex items-center leading-normal bg-primary-600 text-white p-4 text-lg rounded-border mb-4">
            <svg pIcon [icon]="infoCircle" class="text-lg text-white mr-2"></svg>
            Accessibility guide documents the specification of this component based on WCAG guidelines, the implementation is in progress.
        </div>
        <ng-content></ng-content>`
})
export class AppDevelopmentSection {
    infoCircle = infoCircle;
}
