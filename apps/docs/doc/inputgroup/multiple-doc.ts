import { Component } from '@angular/core';
import { InputGroupModule } from '@exhaustive-ui/core/inputgroup';
import { InputGroupAddonModule } from '@exhaustive-ui/core/inputgroupaddon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { clock, starSolid } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'multiple-doc',
    standalone: true,
    imports: [SvgIcon, AppDocSectionText, AppCodeModule, InputGroupModule, InputGroupAddonModule, InputTextModule],
    template: `
        <app-docsectiontext>
            <p>Multiple add-ons can be placed inside the same group.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-input-group class="w-full md:w-120!">
                <p-input-group-addon>
                    <svg pIcon [icon]="clock"></svg>
                </p-input-group-addon>
                <p-input-group-addon>
                    <svg pIcon [icon]="starSolid"></svg>
                </p-input-group-addon>
                <input type="text" pInputText placeholder="Price" />
                <p-input-group-addon>$</p-input-group-addon>
                <p-input-group-addon>.00</p-input-group-addon>
            </p-input-group>
        </div>
        <app-code></app-code>
    `
})
export class MultipleDoc {
    clock = clock;
    starSolid = starSolid;
}
