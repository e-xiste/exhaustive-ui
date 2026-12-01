import { Component } from '@angular/core';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { CommandPaletteItem, CommandPaletteModule } from '@exhaustive-ui/core/commandpalette';
import { TagModule } from '@exhaustive-ui/core/tag';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { userPlus } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, CommandPaletteModule, AvatarModule, TagModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>item</i> template renders an option, with the item, whether it is <i>active</i>, the query and the <i>segments</i> of the label to highlight; <i>group</i> renders a heading with its label and its <i>count</i>. The
                <i>header</i> template goes above the search input, <i>empty</i> replaces the empty message and <i>footer</i> replaces the key hints, all with the query, the page and the number of results.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-command-palette inline [items]="items" [shortcut]="false" scrollHeight="16rem" placeholder="Find a person">
                <ng-template #header let-count="count">
                    <div class="px-4 pt-3 text-sm font-semibold">
                        People <span class="text-muted-color font-normal">· {{ count }}</span>
                    </div>
                </ng-template>
                <ng-template #group let-label="label" let-count="count">
                    <span class="flex-1">{{ label }}</span>
                    <span class="text-xs">{{ count }}</span>
                </ng-template>
                <ng-template #item let-person let-segments="segments">
                    <p-avatar [label]="person.data.initials" shape="circle" size="normal" aria-hidden="true" />
                    <span class="flex flex-col flex-1 min-w-0">
                        <span>
                            @for (segment of segments; track $index) {
                                @if (segment.match) {
                                    <strong>{{ segment.text }}</strong>
                                } @else {
                                    <span>{{ segment.text }}</span>
                                }
                            }
                        </span>
                        <span class="text-sm text-muted-color">{{ person.data.role }}</span>
                    </span>
                    @if (person.data.online) {
                        <p-tag value="Online" severity="success" />
                    }
                </ng-template>
                <ng-template #empty let-query="query">
                    <span class="flex flex-col items-center gap-2"><svg pIcon [icon]="userPlus" class="text-xl" aria-hidden="true"></svg>Nobody named “{{ query }}” yet.</span>
                </ng-template>
                <ng-template #footer let-count="count">
                    <span class="flex-1">{{ count }} people</span>
                    <span>Press <kbd class="p-commandpalette-kbd">↵</kbd> to open a profile</span>
                </ng-template>
            </p-command-palette>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    userPlus = userPlus;

    items: CommandPaletteItem[] = [
        {
            label: 'Design',
            items: [
                { label: 'Amy Elsner', data: { initials: 'AE', role: 'Product designer', online: true } },
                { label: 'Anna Fali', data: { initials: 'AF', role: 'UX researcher', online: false } }
            ]
        },
        {
            label: 'Engineering',
            items: [
                { label: 'Bernardo Dominic', data: { initials: 'BD', role: 'Frontend engineer', online: true } },
                { label: 'Ioni Bowcher', data: { initials: 'IB', role: 'Backend engineer', online: false } },
                { label: 'Xuxue Feng', data: { initials: 'XF', role: 'Engineering manager', online: true } }
            ]
        }
    ];
}
