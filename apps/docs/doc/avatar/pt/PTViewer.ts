import { AppDocPtViewer, getPTOptions } from '@/components/doc/app.docptviewer';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { AvatarGroupModule } from '@exhaustive-ui/core/avatargroup';
import { user } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'avatar-pt-viewer',
    standalone: true,
    imports: [CommonModule, AppDocPtViewer, AvatarModule, AvatarGroupModule],
    template: `
        <app-docptviewer [docs]="docs">
            <div class="flex flex-wrap gap-8">
                <p-avatar-group>
                    <p-avatar label="P" size="xlarge" shape="circle"></p-avatar>
                    <p-avatar [icon]="user" size="xlarge" shape="circle"></p-avatar>
                    <p-avatar image="https://www.gravatar.com/avatar/05dfd4b41340d09cae045235eb0893c3?d=mp" ariaLabel="User avatar" class="flex items-center justify-center" size="xlarge" shape="circle"></p-avatar>
                </p-avatar-group>
            </div>
        </app-docptviewer>
    `
})
export class PTViewer {
    user = user;

    docs = [
        {
            data: getPTOptions('Avatar'),
            key: 'Avatar'
        },
        {
            data: getPTOptions('AvatarGroup'),
            key: 'AvatarGroup'
        }
    ];
}
