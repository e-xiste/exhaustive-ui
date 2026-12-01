import { Component } from '@angular/core';
import { DialogModule } from '@exhaustive-ui/core/dialog';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { user as userIcon } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'headless-doc',
    standalone: true,
    imports: [DialogModule, ButtonModule, InputTextModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p><i>Headless</i> mode allows you to customize the entire user interface instead of the default elements.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-button (click)="showDialog()" [icon]="userIcon" label="Login" />
            <p-dialog maskStyleClass="backdrop-blur-xs" [(visible)]="visible" styleClass="border-0! bg-transparent!">
                <ng-template #headless>
                    <div class="flex flex-col px-8 py-8 gap-6 rounded-2xl" style="border-radius: 12px; background-image: radial-gradient(circle at left top, var(--p-primary-400), var(--p-primary-700))">
                        <svg width="33" height="33" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="block mx-auto" aria-hidden="true">
                            <rect x="2" y="2" width="60" height="60" rx="14" fill="var(--p-primary-contrast-color)" />
                            <rect x="16" y="15" width="32" height="7" rx="3.5" fill="var(--p-primary-color)" />
                            <rect x="16" y="28.5" width="24" height="7" rx="3.5" fill="var(--p-primary-color)" />
                            <rect x="16" y="42" width="32" height="7" rx="3.5" fill="var(--p-primary-color)" />
                        </svg>
                        <div class="inline-flex flex-col gap-2">
                            <label for="username" class="text-primary-50 font-semibold">Username</label>
                            <input pInputText id="username" class="bg-white/20! border-0! p-4! text-primary-50! w-80" />
                        </div>
                        <div class="inline-flex flex-col gap-2">
                            <label for="password" class="text-primary-50 font-semibold">Password</label>
                            <input pInputText id="password" class="bg-white/20! border-0! p-4! text-primary-50! w-80" type="password" />
                        </div>
                        <div class="flex items-center gap-4">
                            <p-button label="Cancel" (click)="closeDialog()" [text]="true" styleClass="p-4! w-full text-primary-50! border! border-white/30! hover:bg-white/10!" class="w-full" />
                            <p-button label="Sign-In" (click)="closeDialog()" [text]="true" styleClass="p-4! w-full text-primary-50! border! border-white/30! hover:bg-white/10!" class="w-full" />
                        </div>
                    </div>
                </ng-template>
            </p-dialog>
        </div>
        <app-code></app-code>
    `
})
export class HeadlessDoc {
    userIcon = userIcon;

    visible: boolean = false;

    showDialog() {
        this.visible = true;
    }

    closeDialog() {
        this.visible = false;
    }
}
