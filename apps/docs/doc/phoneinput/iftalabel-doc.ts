import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { IftaLabelModule } from '@exhaustive-ui/core/iftalabel';
import { RouterModule } from '@angular/router';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'iftalabel-doc',
    standalone: true,
    imports: [FormsModule, PhoneInputModule, IftaLabelModule, RouterModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>IftaLabel is used to create infield top aligned labels. Visit <a routerLink="/iftalabel">IftaLabel</a> documentation for more information.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-ifta-label>
                <p-phone-input [(ngModel)]="value" defaultCountry="DE" inputId="phone_ifta" />
                <label for="phone_ifta">Mobile</label>
            </p-ifta-label>
        </div>
        <app-code></app-code>
    `
})
export class IftaLabelDoc {
    value: string | null = '+4915123456789';
}
