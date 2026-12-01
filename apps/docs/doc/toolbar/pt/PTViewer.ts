import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { IconFieldModule } from '@exhaustive-ui/core/iconfield';
import { InputIconModule } from '@exhaustive-ui/core/inputicon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { ToolbarModule } from '@exhaustive-ui/core/toolbar';
import { plus, print, search, upload } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'toolbar-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, ToolbarModule, ButtonModule, InputTextModule, IconFieldModule, InputIconModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-toolbar class="w-full">
                <ng-template #start>
                    <p-button [icon]="plus" class="mr-2" text severity="secondary" />
                    <p-button [icon]="print" class="mr-2" text severity="secondary" />
                    <p-button [icon]="upload" text severity="secondary" />
                </ng-template>
                <ng-template #center>
                    <p-icon-field iconPosition="left">
                        <p-input-icon [icon]="search" />
                        <input type="text" pInputText placeholder="Search" />
                    </p-icon-field>
                </ng-template>
                <ng-template #end>
                    <p-button label="Save" />
                </ng-template>
            </p-toolbar>
        </app-docptviewer>
    `
})
export class PTViewer {
    plus = plus;
    print = print;
    upload = upload;
    search = search;

    docs = [
        {
            data: getPTOptions('Toolbar'),
            key: 'Toolbar'
        }
    ];
}
