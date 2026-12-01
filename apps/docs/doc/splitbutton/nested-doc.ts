import { Component } from '@angular/core';
import { MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { SplitButtonModule } from '@exhaustive-ui/core/splitbutton';
import { ToastModule } from '@exhaustive-ui/core/toast';
import {
    alignCenter,
    alignJustify,
    alignLeft,
    alignRight,
    bars,
    bookmark,
    calendar,
    calendarMinus,
    calendarPlus,
    calendarTimes,
    externalLink,
    file,
    filter,
    pencil,
    plus,
    powerOff,
    print,
    trash,
    user,
    userMinus,
    userPlus,
    users,
    video
} from '@exhaustive-ui/icons/round';

@Component({
    selector: 'nested-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, SplitButtonModule, ToastModule],
    template: `
        <app-docsectiontext>
            <p>SplitButton has a default action button and a collection of additional options defined by the <i>model</i> property based on MenuModel API.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-toast />
            <p-split-button label="Save" (onClick)="save('info')" [model]="items" />
        </div>
        <app-code></app-code>
    `,
    providers: [MessageService]
})
export class NestedDoc {
    items: MenuItem[];

    constructor(private messageService: MessageService) {
        this.items = [
            {
                label: 'File',
                icon: file,
                items: [
                    {
                        label: 'New',
                        icon: plus,
                        items: [
                            {
                                label: 'Bookmark',
                                icon: bookmark
                            },
                            {
                                label: 'Video',
                                icon: video
                            }
                        ]
                    },
                    {
                        label: 'Delete',
                        icon: trash
                    },
                    {
                        separator: true
                    },
                    {
                        label: 'Export',
                        icon: externalLink
                    }
                ]
            },
            {
                label: 'Edit',
                icon: pencil,
                items: [
                    {
                        label: 'Left',
                        icon: alignLeft
                    },
                    {
                        label: 'Right',
                        icon: alignRight
                    },
                    {
                        label: 'Center',
                        icon: alignCenter
                    },
                    {
                        label: 'Justify',
                        icon: alignJustify
                    }
                ]
            },
            {
                label: 'Users',
                icon: user,
                items: [
                    {
                        label: 'New',
                        icon: userPlus
                    },
                    {
                        label: 'Delete',
                        icon: userMinus
                    },
                    {
                        label: 'Search',
                        icon: users,
                        items: [
                            {
                                label: 'Filter',
                                icon: filter,
                                items: [
                                    {
                                        label: 'Print',
                                        icon: print
                                    }
                                ]
                            },
                            {
                                icon: bars,
                                label: 'List'
                            }
                        ]
                    }
                ]
            },
            {
                label: 'Events',
                icon: calendar,
                items: [
                    {
                        label: 'Edit',
                        icon: pencil,
                        items: [
                            {
                                label: 'Save',
                                icon: calendarPlus
                            },
                            {
                                label: 'Delete',
                                icon: calendarMinus
                            }
                        ]
                    },
                    {
                        label: 'Archieve',
                        icon: calendarTimes,
                        items: [
                            {
                                label: 'Remove',
                                icon: calendarMinus
                            }
                        ]
                    }
                ]
            },
            {
                separator: true
            },
            {
                label: 'Quit',
                icon: powerOff
            }
        ];
    }

    save(severity: string) {
        this.messageService.add({ severity: severity, summary: 'Success', detail: 'Data Saved' });
    }
}
