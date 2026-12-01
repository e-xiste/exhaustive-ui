import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KnobModule } from '@exhaustive-ui/core/knob';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { minus, plus } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'reactive-doc',
    standalone: true,
    imports: [FormsModule, KnobModule, ButtonModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Knob can be controlled with custom controls as well.</p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-2">
            <p-knob [(ngModel)]="value" size="150" readonly="true" />
            <div class="flex gap-2">
                <p-button [icon]="plus" ariaLabel="Increase" (click)="value = value + 1" [disabled]="value >= 100" />
                <p-button [icon]="minus" ariaLabel="Decrease" (click)="value = value - 1" [disabled]="value <= 0" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class ReactiveDoc {
    plus = plus;
    minus = minus;

    value: number = 0;
}
