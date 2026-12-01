import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { InputGroupModule } from '@exhaustive-ui/core/inputgroup';
import { InputGroupAddonModule } from '@exhaustive-ui/core/inputgroupaddon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { Popover, PopoverModule } from '@exhaustive-ui/core/popover';
import { angleDown, copy, shareAlt, users } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

interface Member {
    name: string;
    image: string;
    email: string;
    role: string;
}

@Component({
    selector: 'popover-pt-viewer',
    standalone: true,
    imports: [SvgIcon, CommonModule, AppDocPtViewer, PopoverModule, ButtonModule, InputTextModule, InputGroupModule, InputGroupAddonModule],
    template: `
        <app-docptviewer [docs]="docs">
            <p-button (click)="op.toggle($event)" [icon]="shareAlt" label="Share" />
            <p-popover #op>
                <div class="flex flex-col gap-4 w-100">
                    <div>
                        <span class="font-medium text-surface-900 dark:text-surface-0 block mb-2">Share this document</span>
                        <p-input-group>
                            <input pInputText value="https://exhaustive-ui.com/s/12323ff26t2g243g423g234gg52hy25XADXAG3" readonly class="w-100" />
                            <p-input-group-addon>
                                <svg pIcon [icon]="copy"></svg>
                            </p-input-group-addon>
                        </p-input-group>
                    </div>
                    <div>
                        <span class="font-medium text-surface-900 dark:text-surface-0 block mb-2">Invite Member</span>
                        <div class="flex">
                            <p-input-group>
                                <input pInputText disabled />
                                <button pButton>
                                    <svg pIcon [icon]="users" pButtonIcon></svg>
                                    <span pButtonLabel>Invite</span>
                                </button>
                            </p-input-group>
                        </div>
                    </div>
                    <div>
                        <span class="font-medium text-surface-900 dark:text-surface-0 block mb-2">Team Members</span>
                        <ul class="list-none p-0 m-0 flex flex-col gap-4">
                            @for (member of members; track member) {
                                <li class="flex items-center gap-2">
                                    <img [src]="'https://exhaustive-ui.com/demo/avatar/' + member.image" style="width: 32px" />
                                    <div>
                                        <span class="font-medium">{{ member.name }}</span>
                                        <div class="text-sm text-muted-color">{{ member.email }}</div>
                                    </div>
                                    <div class="flex items-center gap-2 text-muted-color ml-auto text-sm">
                                        <span>{{ member.role }}</span>
                                        <svg pIcon [icon]="angleDown"></svg>
                                    </div>
                                </li>
                            }
                        </ul>
                    </div>
                </div>
            </p-popover>
        </app-docptviewer>
    `
})
export class PTViewer {
    shareAlt = shareAlt;
    copy = copy;
    users = users;
    angleDown = angleDown;

    @ViewChild('op') op!: Popover;

    members: Member[] = [
        { name: 'Amy Elsner', image: 'amyelsner.png', email: 'amy@email.com', role: 'Owner' },
        { name: 'Bernardo Dominic', image: 'bernardodominic.png', email: 'bernardo@email.com', role: 'Editor' },
        { name: 'Ioni Bowcher', image: 'ionibowcher.png', email: 'ioni@email.com', role: 'Viewer' }
    ];

    docs = [
        {
            data: getPTOptions('Popover'),
            key: 'Popover'
        }
    ];

    toggle(event: Event) {
        this.op.show(event);
    }
}
