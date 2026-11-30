import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { FloatLabelModule } from '@exhaustive-ui/core/floatlabel';
import { RouterModule } from '@angular/router';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'floatlabel-doc',
    standalone: true,
    imports: [FormsModule, PhoneInputModule, FloatLabelModule, RouterModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A floating label appears on top of the field. Since the country and its dial code are always shown, the label stays floated. Point the label at <i>inputId</i>. Visit <a routerLink="/floatlabel">FloatLabel</a> documentation for more
                information.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-wrap justify-center items-end gap-4">
            <p-float-label>
                <p-phone-input [(ngModel)]="value1" defaultCountry="US" inputId="phone_over_label" />
                <label for="phone_over_label">Over Label</label>
            </p-float-label>

            <p-float-label variant="in">
                <p-phone-input [(ngModel)]="value2" defaultCountry="US" inputId="phone_in_label" />
                <label for="phone_in_label">In Label</label>
            </p-float-label>

            <p-float-label variant="on">
                <p-phone-input [(ngModel)]="value3" defaultCountry="US" inputId="phone_on_label" />
                <label for="phone_on_label">On Label</label>
            </p-float-label>
        </div>
        <app-code></app-code>
    `
})
export class FloatLabelDoc {
    value1: string | null = null;

    value2: string | null = null;

    value3: string | null = null;
}
