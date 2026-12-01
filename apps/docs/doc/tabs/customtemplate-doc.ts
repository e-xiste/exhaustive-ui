import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';
import { TabsModule } from '@exhaustive-ui/core/tabs';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { BadgeModule } from '@exhaustive-ui/core/badge';
import { minus as minusIcon, plus } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'customtemplate-doc',
    standalone: true,
    imports: [SvgIcon, AppDocSectionText, AppCode, TabsModule, AvatarModule, BadgeModule],
    template: `
        <app-docsectiontext>
            <p>Custom content for a tab is defined with the default ng-content.</p>
        </app-docsectiontext>
        <div class="card">
            <p-tabs value="0" scrollable>
                <p-tab-list>
                    <ng-template #previcon>
                        <svg pIcon [icon]="minusIcon"></svg>
                    </ng-template>
                    <p-tab value="0" class="flex items-center gap-2!">
                        <p-avatar image="https://exhaustive-ui.com/demo/avatar/amyelsner.png" ariaLabel="Amy Elsner" shape="circle" />
                        <span class="font-bold whitespace-nowrap">Amy Elsner</span>
                    </p-tab>
                    <p-tab value="1" class="flex items-center gap-2!">
                        <p-avatar image="https://exhaustive-ui.com/demo/avatar/onyamalimba.png" ariaLabel="Onyama Limba" shape="circle" />
                        <span class="font-bold whitespace-nowrap">Onyama Limba</span>
                    </p-tab>
                    <p-tab value="2" class="flex items-center gap-2!">
                        <p-avatar image="https://exhaustive-ui.com/demo/avatar/ionibowcher.png" ariaLabel="Ioni Bowcher" shape="circle" />
                        <span class="font-bold whitespace-nowrap">Ioni Bowcher</span>
                        <p-badge value="2" />
                    </p-tab>
                    <ng-template #nexticon>
                        <svg pIcon [icon]="plus"></svg>
                    </ng-template>
                </p-tab-list>
                <p-tab-panels>
                    <p-tab-panel value="0">
                        <p class="m-0">
                            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
                            consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est
                            laborum.
                        </p>
                    </p-tab-panel>
                    <p-tab-panel value="1">
                        <p class="m-0">
                            Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo. Nemo
                            enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Consectetur, adipisci velit, sed quia non numquam eius modi.
                        </p>
                    </p-tab-panel>
                    <p-tab-panel value="2">
                        <p class="m-0">
                            At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident, similique sunt in
                            culpa qui officia deserunt mollitia animi, id est laborum et dolorum fuga. Et harum quidem rerum facilis est et expedita distinctio. Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus.
                        </p>
                    </p-tab-panel>
                </p-tab-panels>
            </p-tabs>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    minusIcon = minusIcon;
    plus = plus;
}
