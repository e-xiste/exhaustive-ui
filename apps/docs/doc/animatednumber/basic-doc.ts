import { Component, signal } from '@angular/core';
import { AnimatedNumberModule } from '@exhaustive-ui/core/animatednumber';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [AnimatedNumberModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                AnimatedNumber displays <i>value</i> formatted for the locale of the application, and animates every change: each digit column rolls to its new digit, digits that appear or disappear slide in and out, and the width of the number
                follows smoothly. The server renders the final value, and the animation uses CSS transforms only, with no dependency.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-6">
            <p-animated-number [value]="value()" class="text-5xl font-semibold" />
            <div class="flex flex-wrap justify-center gap-2">
                <p-button label="Add 7" severity="secondary" [outlined]="true" (onClick)="value.set(value() + 7)" />
                <p-button label="Add 1,250" severity="secondary" [outlined]="true" (onClick)="value.set(value() + 1250)" />
                <p-button label="Subtract 90" severity="secondary" [outlined]="true" (onClick)="value.set(value() - 90)" />
                <p-button label="Random" (onClick)="random()" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    value = signal(1024);

    random() {
        this.value.set(Math.round(Math.random() * 100000));
    }
}
