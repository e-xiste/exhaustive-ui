import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { NodeService } from '@/service/nodeservice';
import { PhotoService } from '@/service/photoservice';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { DialogModule } from '@exhaustive-ui/core/dialog';
import { Dock } from '@exhaustive-ui/core/dock';
import { GalleriaModule } from '@exhaustive-ui/core/galleria';
import { MenubarModule } from '@exhaustive-ui/core/menubar';
import { TerminalModule, TerminalService } from '@exhaustive-ui/core/terminal';
import { ToastModule } from '@exhaustive-ui/core/toast';
import { TooltipModule } from '@exhaustive-ui/core/tooltip';
import { TreeModule } from '@exhaustive-ui/core/tree';
import { Subscription } from 'rxjs';
import {
    alignCenter,
    alignJustify,
    alignLeft,
    alignRight,
    bars,
    bookmark,
    calendarMinus,
    calendarPlus,
    calendarTimes,
    desktop,
    externalLink,
    filter,
    pencil,
    plus,
    print,
    search,
    trash,
    userMinus,
    userPlus,
    users,
    video,
    volumeUp,
    wifi
} from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'advanced-doc',
    standalone: true,
    imports: [SvgIcon, Dock, DialogModule, GalleriaModule, MenubarModule, TerminalModule, ToastModule, TooltipModule, TreeModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>A mock desktop UI implemented with various components in addition to Dock.</p>
        </app-docsectiontext>
        <div class="card dock-demo">
            <p-menubar [model]="menubarItems">
                <ng-template #start>
                    <svg pIcon [icon]="desktop" class="px-2"></svg>
                </ng-template>
                <ng-template #end>
                    <svg pIcon [icon]="video" class="px-2"></svg>
                    <svg pIcon [icon]="wifi" class="px-2"></svg>
                    <svg pIcon [icon]="volumeUp" class="px-2"></svg>
                    <span class="px-2">Fri 13:07</span>
                    <svg pIcon [icon]="search" class="px-2"></svg>
                    <svg pIcon [icon]="bars" class="px-2"></svg>
                </ng-template>
            </p-menubar>
            <div class="dock-window">
                <p-dock [model]="dockItems" position="bottom">
                    <ng-template #item let-item>
                        <a [pTooltip]="item.label" tooltipPosition="top" class="p-dock-item-link">
                            <img [alt]="item.label" [src]="item.icon" style="width: 100%" />
                        </a>
                    </ng-template>
                </p-dock>

                <p-toast position="top-center" key="tc" />

                <p-dialog [(visible)]="displayFinder" [breakpoints]="{ '960px': '50vw' }" [style]="{ width: '30vw', height: '18rem' }" [draggable]="false" [resizable]="false" header="Finder">
                    <p-tree [value]="nodes" />
                </p-dialog>

                <p-dialog [maximizable]="true" [(visible)]="displayTerminal" [breakpoints]="{ '960px': '50vw' }" [style]="{ width: '30vw' }" [draggable]="false" [resizable]="false" header="Terminal">
                    <p-terminal welcomeMessage="Welcome to ExhaustiveUI (cmd: 'date', 'greet {0}', 'random')" prompt="exhaustive $" />
                </p-dialog>

                <p-galleria
                    [value]="images"
                    [showThumbnails]="false"
                    [showThumbnailNavigators]="false"
                    [showItemNavigators]="true"
                    [(visible)]="displayGalleria"
                    [circular]="true"
                    [responsiveOptions]="responsiveOptions"
                    [circular]="true"
                    [fullScreen]="true"
                    [containerStyle]="{ width: '400px' }"
                >
                    <ng-template #item let-item>
                        <img [src]="item.itemImageSrc" style="width: 100%; display: block;" />
                    </ng-template>
                </p-galleria>
            </div>
        </div>
        <app-code></app-code>
    `,
    styles: [
        `
            :host ::ng-deep {
                .dock-demo > .dock-window {
                    width: 100%;
                    height: 450px;
                    position: relative;
                    background-image: url('https://exhaustive-ui.com/demo/dock/window.jpg');
                    background-repeat: no-repeat;
                    background-size: cover;
                }

                .dock-demo .p-menubar {
                    padding: 0;
                    border-radius: 0;
                }
            }
        `
    ],
    providers: [MessageService, TerminalService, PhotoService, NodeService]
})
export class AdvancedDoc implements OnInit, OnDestroy {
    desktop = desktop;
    video = video;
    wifi = wifi;
    volumeUp = volumeUp;
    search = search;
    bars = bars;

    displayTerminal: boolean | undefined;

    displayFinder: boolean | undefined;

    displayGalleria: boolean | undefined;

    dockItems: MenuItem[] | undefined;

    menubarItems: any[] | undefined;

    responsiveOptions: any[] | undefined;

    images: any[] | undefined;

    nodes: any[] | undefined;

    subscription: Subscription | undefined;

    constructor(
        private galleriaService: PhotoService,
        private nodeService: NodeService,
        private messageService: MessageService,
        private terminalService: TerminalService
    ) {}

    ngOnInit() {
        this.dockItems = [
            {
                label: 'Finder',
                tooltipOptions: {
                    tooltipLabel: 'Finder',
                    tooltipPosition: 'top',
                    positionTop: -15,
                    positionLeft: 15,
                    showDelay: 1000
                },
                icon: 'https://exhaustive-ui.com/demo/dock/finder.svg',
                command: () => {
                    this.displayFinder = true;
                }
            },
            {
                label: 'Terminal',
                tooltipOptions: {
                    tooltipLabel: 'Terminal',
                    tooltipPosition: 'top',
                    positionTop: -15,
                    positionLeft: 15,
                    showDelay: 1000
                },
                icon: 'https://exhaustive-ui.com/demo/dock/terminal.svg',
                command: () => {
                    this.displayTerminal = true;
                }
            },
            {
                label: 'App Store',
                tooltipOptions: {
                    tooltipLabel: 'App Store',
                    tooltipPosition: 'top',
                    positionTop: -15,
                    positionLeft: 15,
                    showDelay: 1000
                },
                icon: 'https://exhaustive-ui.com/demo/dock/appstore.svg',
                url: 'https://www.apple.com/app-store/'
            },
            {
                label: 'Safari',
                tooltipOptions: {
                    tooltipLabel: 'Safari',
                    tooltipPosition: 'top',
                    positionTop: -15,
                    positionLeft: 15,
                    showDelay: 1000
                },
                icon: 'https://exhaustive-ui.com/demo/dock/safari.svg'
            },
            {
                label: 'Photos',
                tooltipOptions: {
                    tooltipLabel: 'Photos',
                    tooltipPosition: 'top',
                    positionTop: -15,
                    positionLeft: 15,
                    showDelay: 1000
                },
                icon: 'https://exhaustive-ui.com/demo/dock/photos.svg',
                command: () => {
                    this.displayGalleria = true;
                }
            },
            {
                label: 'GitHub',
                tooltipOptions: {
                    tooltipLabel: 'GitHub',
                    tooltipPosition: 'top',
                    positionTop: -15,
                    positionLeft: 15,
                    showDelay: 1000
                },
                icon: 'https://exhaustive-ui.com/demo/dock/github.svg',
                url: 'https://github.com/e-xiste/exhaustive-ui'
            },
            {
                label: 'Trash',
                tooltipOptions: {
                    tooltipLabel: 'Trash',
                    tooltipPosition: 'top',
                    positionTop: -15,
                    positionLeft: 15,
                    showDelay: 1000
                },
                icon: 'https://exhaustive-ui.com/demo/dock/trash.png',
                command: () => {
                    this.messageService.add({ severity: 'info', summary: 'Trash is empty', key: 'tc' });
                }
            }
        ];

        this.menubarItems = [
            {
                label: 'Finder',
                styleClass: 'menubar-root'
            },
            {
                label: 'File',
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
                label: 'Quit'
            }
        ];

        this.responsiveOptions = [
            {
                breakpoint: '1024px',
                numVisible: 3
            },
            {
                breakpoint: '768px',
                numVisible: 2
            },
            {
                breakpoint: '560px',
                numVisible: 1
            }
        ];

        this.subscription = this.terminalService.commandHandler.subscribe((command) => this.commandHandler(command));

        this.galleriaService.getImages().then((data) => (this.images = data));
        this.nodeService.getFiles().then((data) => (this.nodes = data));
    }

    commandHandler(text: any) {
        let response;
        let argsIndex = text.indexOf(' ');
        let command = argsIndex !== -1 ? text.substring(0, argsIndex) : text;

        switch (command) {
            case 'date':
                response = 'Today is ' + new Date().toDateString();
                break;

            case 'greet':
                response = 'Hola ' + text.substring(argsIndex + 1) + '!';
                break;

            case 'random':
                response = Math.floor(Math.random() * 100);
                break;

            default:
                response = 'Unknown command: ' + command;
                break;
        }

        if (response) {
            this.terminalService.sendResponse(response as string);
        }
    }

    ngOnDestroy() {
        if (this.subscription) {
            this.subscription.unsubscribe();
        }
    }
}
