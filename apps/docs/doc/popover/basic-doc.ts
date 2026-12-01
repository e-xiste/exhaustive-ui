import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PopoverModule } from '@exhaustive-ui/core/popover';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { InputGroupModule } from '@exhaustive-ui/core/inputgroup';
import { InputGroupAddonModule } from '@exhaustive-ui/core/inputgroupaddon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { angleDown, copy, shareAlt, users } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [SvgIcon, CommonModule, PopoverModule, ButtonModule, InputGroupModule, InputGroupAddonModule, InputTextModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Popover is accessed via its reference and visibility is controlled using <i>toggle</i>, <i>show</i> and <i>hide</i> methods with an event of the target.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-button (click)="op.toggle($event)" [icon]="shareAlt" label="Share" />
            <p-popover #op>
                <div class="flex flex-col gap-4 w-100">
                    <div>
                        <span class="font-medium text-surface-900 dark:text-surface-0 block mb-2">Share this document</span>
                        <p-input-group>
                            <input pInputText aria-label="Share link" value="https://exhaustive-ui.com/s/12323ff26t2g243g423g234gg52hy25XADXAG3" readonly class="w-100" />
                            <p-input-group-addon>
                                <svg pIcon [icon]="copy"></svg>
                            </p-input-group-addon>
                        </p-input-group>
                    </div>
                    <div>
                        <span class="font-medium text-surface-900 dark:text-surface-0 block mb-2">Invite Member</span>
                        <div class="flex">
                            <p-input-group>
                                <input pInputText aria-label="Member email" disabled />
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
                                    <img [src]="'https://exhaustive-ui.com/demo/avatar/' + member.image" [alt]="member.name" style="width: 32px" />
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
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    shareAlt = shareAlt;
    copy = copy;
    users = users;
    angleDown = angleDown;

    members = [
        { name: 'Amy Elsner', image: 'amyelsner.png', email: 'amy@email.com', role: 'Owner' },
        { name: 'Bernardo Dominic', image: 'bernardodominic.png', email: 'bernardo@email.com', role: 'Editor' },
        { name: 'Ioni Bowcher', image: 'ionibowcher.png', email: 'ioni@email.com', role: 'Viewer' }
    ];
}
