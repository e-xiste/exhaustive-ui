import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { OverlayBadgeModule } from '@exhaustive-ui/core/overlaybadge';
import { user } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'icon-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode, AvatarModule, OverlayBadgeModule],
    template: `
        <app-docsectiontext>
            <p>A font icon is displayed as an Avatar with the <i>icon</i> property.</p>
        </app-docsectiontext>
        <div class="card">
            <div class="flex flex-wrap gap-8">
                <div class="flex-auto">
                    <div class="font-semibold mb-4">Icon</div>
                    <p-avatar [icon]="user" class="mr-2" size="xlarge" />
                    <p-avatar [icon]="user" class="mr-2" size="large" style="background-color: #ece9fc; color: #2a1261" />
                    <p-avatar [icon]="user" style="background-color: #dee9fc; color: #1a2551" />
                </div>

                <div class="flex-auto">
                    <div class="font-semibold mb-4">Circle</div>
                    <p-avatar [icon]="user" class="mr-2" size="xlarge" shape="circle" />
                    <p-avatar [icon]="user" class="mr-2" size="large" style="background-color: #ece9fc; color: #2a1261" shape="circle" />
                    <p-avatar [icon]="user" style="background-color: #dee9fc; color: #1a2551" shape="circle" />
                </div>

                <div class="flex-auto">
                    <div class="font-semibold mb-4">Badge</div>
                    <p-overlay-badge value="4" severity="danger" class="inline-flex">
                        <p-avatar [icon]="user" size="xlarge" />
                    </p-overlay-badge>
                </div>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class IconDoc {
    user = user;
}
