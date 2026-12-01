import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IftaLabelModule } from '@exhaustive-ui/core/iftalabel';
import { IconFieldModule } from '@exhaustive-ui/core/iconfield';
import { InputIconModule } from '@exhaustive-ui/core/inputicon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { user } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'iftalabel-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCodeModule, RouterModule, FormsModule, IftaLabelModule, IconFieldModule, InputIconModule, InputTextModule],
    template: `
        <app-docsectiontext>
            <p>IftaLabel is used to create infield top aligned labels. Visit <a routerLink="/iftalabel">IftaLabel</a> documentation for more information.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-ifta-label>
                <p-icon-field>
                    <p-input-icon [icon]="user" />
                    <input pInputText id="username" [(ngModel)]="value" autocomplete="off" />
                </p-icon-field>
                <label for="username">Username</label>
            </p-ifta-label>
        </div>
        <app-code></app-code>
    `
})
export class IftaLabelDoc {
    user = user;

    value: string | undefined;
}
