import { Component, signal } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { check } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'loading-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, ButtonModule],
    template: `
        <app-docsectiontext>
            <p>Busy state is controlled with the <i>loading</i> property.</p>
        </app-docsectiontext>
        <div class="card flex justify-center gap-4">
            <p-button label="Search" [icon]="check" [loading]="loading()" (onClick)="load()" />
        </div>
        <app-code></app-code>
    `
})
export class LoadingDoc {
    check = check;

    loading = signal(false);

    load() {
        this.loading.set(true);

        setTimeout(() => {
            this.loading.set(false);
        }, 2000);
    }
}
