import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputChipsModule } from '@exhaustive-ui/core/inputchips';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { code, times, trash } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, FormsModule, InputChipsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>chip</i> template replaces the content of a chip; its context gives the value, its <i>index</i>, whether it is <i>focused</i> or <i>removable</i>, and a <i>remove</i> function. The <i>removeicon</i> template only replaces the
                remove icon.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <p-input-chips [(ngModel)]="languages" ariaLabel="Languages" class="w-full md:w-[30rem]">
                <ng-template #chip let-value let-remove="remove" let-removable="removable">
                    <span class="inline-flex items-center gap-2 rounded-border px-2 py-1 bg-primary text-primary-contrast">
                        <svg pIcon [icon]="code" class="text-xs" aria-hidden="true"></svg>
                        {{ value }}
                        @if (removable) {
                            <svg pIcon [icon]="times" class="text-xs cursor-pointer" aria-hidden="true" (click)="remove($event)"></svg>
                        }
                    </span>
                </ng-template>
            </p-input-chips>
            <p-input-chips [(ngModel)]="topics" ariaLabel="Topics" class="w-full md:w-[30rem]">
                <ng-template #removeicon let-class="class">
                    <svg pIcon [icon]="trash" [class]="class"></svg>
                </ng-template>
            </p-input-chips>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    trash = trash;
    code = code;
    times = times;

    languages: string[] = ['TypeScript', 'Rust'];

    topics: string[] = ['forms', 'accessibility'];
}
