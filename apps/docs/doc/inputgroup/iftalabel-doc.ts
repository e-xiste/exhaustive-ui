import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { InputGroupModule } from '@exhaustive-ui/core/inputgroup';
import { InputGroupAddonModule } from '@exhaustive-ui/core/inputgroupaddon';
import { InputNumberModule } from '@exhaustive-ui/core/inputnumber';
import { IftaLabelModule } from '@exhaustive-ui/core/iftalabel';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { shoppingCart } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'iftalabel-doc',
    standalone: true,
    imports: [SvgIcon, AppDocSectionText, AppCodeModule, FormsModule, RouterModule, InputGroupModule, InputGroupAddonModule, InputNumberModule, IftaLabelModule],
    template: `
        <app-docsectiontext>
            <p>IftaLabel is used to create infield top aligned labels. Visit <a routerLink="/iftalabel">IftaLabel</a> documentation for more information.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-input-group class="md:w-80!">
                <p-input-group-addon>
                    <svg pIcon [icon]="shoppingCart"></svg>
                </p-input-group-addon>
                <p-ifta-label>
                    <p-input-number [(ngModel)]="value" inputId="price" mode="currency" currency="USD" locale="en-US" />
                    <label for="price">Price</label>
                </p-ifta-label>
            </p-input-group>
        </div>
        <app-code></app-code>
    `
})
export class IftaLabelDoc {
    shoppingCart = shoppingCart;

    value: number = 10;
}
