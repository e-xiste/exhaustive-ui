import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';
import { alignCenter, alignJustify, alignLeft, alignRight } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, FormsModule, SelectButton, AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>For custom content support define a template named <i>item</i> where the default local template variable refers to an option.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-select-button [options]="justifyOptions" [(ngModel)]="value" optionLabel="justify">
                <ng-template #item let-item>
                    <svg pIcon [icon]="item.icon"></svg>
                </ng-template>
            </p-select-button>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    value: any;

    justifyOptions: any[] = [
        { icon: alignLeft, justify: 'Left' },
        { icon: alignRight, justify: 'Right' },
        { icon: alignCenter, justify: 'Center' },
        { icon: alignJustify, justify: 'Justify' }
    ];
}
