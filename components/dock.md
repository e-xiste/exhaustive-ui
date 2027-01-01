# Angular Dock Component

Dock is a navigation component consisting of menuitems.

## Basic

Dock requires a collection of menuitems as its model . Default location is bottom and other sides are also available when defined with the position property. Content of the dock component is defined by item template. Dock is a bar of icons that opens applications or pages; to let the user arrange the panels of a workspace, see DockLayout .

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MenuItem } from '@exhaustive-ui/core/api';
import { DockModule } from '@exhaustive-ui/core/dock';
import { RadioButtonModule } from '@exhaustive-ui/core/radiobutton';
import { TooltipModule } from '@exhaustive-ui/core/tooltip';

@Component({
    template: `
        <div class="card">
            <div class="flex flex-wrap gap-4 mb-8">
                <div *ngFor="let pos of positionOptions" class="flex items-center">
                    <p-radio-button name="dock" [value]="pos.value" [(ngModel)]="position" [inputId]="pos.label" />
                    <label [for]="pos.label" class="ml-2"> {{ pos.label }} </label>
                </div>
            </div>
            <div class="dock-window">
                <p-dock [model]="items" [position]="position">
                    <ng-template #item let-item>
                        <img [pTooltip]="item.label" tooltipPosition="top" [src]="item.icon" [alt]="item.label" width="100%" />
                    </ng-template>
                </p-dock>
            </div>
        </div>
    `,
    standalone: true,
    imports: [CommonModule, FormsModule, DockModule, RadioButtonModule, TooltipModule, RouterLink]
})
export class DockBasicDemo implements OnInit {
    items: MenuItem[] | undefined;

    position: 'left' | 'right' | 'top' | 'bottom' = 'bottom';

    positionOptions = [
        {
            label: 'Bottom',
            value: 'bottom'
        },
        {
            label: 'Top',
            value: 'top'
        },
        {
            label: 'Left',
            value: 'left'
        },
        {
            label: 'Right',
            value: 'right'
        }
    ];

    ngOnInit() {
        this.items = [
            {
                label: 'Finder',
                icon: 'https://exhaustive-ui.com/demo/dock/finder.svg'
            },
            {
                label: 'App Store',
                icon: 'https://exhaustive-ui.com/demo/dock/appstore.svg'
            },
            {
                label: 'Photos',
                icon: 'https://exhaustive-ui.com/demo/dock/photos.svg'
            },
            {
                label: 'Trash',
                icon: 'https://exhaustive-ui.com/demo/dock/trash.png'
            }
        ];
    }
}
```

## Advanced

A mock desktop UI implemented with various components in addition to Dock.

```typescript
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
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
import { alignCenter, alignJustify, alignLeft, alignRight, bars, bookmark, calendarMinus, calendarPlus, calendarTimes, desktop, externalLink, filter, pencil, plus, print, search, trash, userMinus, userPlus, users, video, volumeUp, wifi } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { NodeService } from '@/service/nodeservice';
import { PhotoService } from '@/service/photoservice';

@Component({
    template: `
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
    `,
    standalone: true,
    imports: [SvgIcon, Dock, DialogModule, GalleriaModule, MenubarModule, TerminalModule, ToastModule, TooltipModule, TreeModule],
    providers: [MessageService, TerminalService, PhotoService, NodeService]
})
export class DockAdvancedDemo implements OnInit, OnDestroy {
    private galleriaService = inject(PhotoService);
    private nodeService = inject(NodeService);
    private messageService = inject(MessageService);
    private terminalService = inject(TerminalService);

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
```

## Accessibility

Screen Reader Dock component uses the menu role with the aria-orientation and the value to describe the menu can either be provided with aria-labelledby or aria-label props. Each list item has a presentation role whereas anchor elements have a menuitem role with aria-label referring to the label of the item and aria-disabled defined if the item is disabled. Keyboard Support Key Function tab Add focus to the first item if focus moves in to the menu. If the focus is already within the menu, focus moves to the next focusable item in the page tab sequence. shift + tab Add focus to the last item if focus moves in to the menu. If the focus is already within the menu, focus moves to the previous focusable item in the page tab sequence. enter Activates the focused menuitem. space Activates the focused menuitem. down arrow Moves focus to the next menuitem in vertical layout. up arrow Moves focus to the previous menuitem in vertical layout. home Moves focus to the first menuitem in horizontal layout. end Moves focus to the last menuitem in horizontal layout.

## Dock

Dock is a navigation component consisting of menuitems.

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| dt | object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | DockPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |
| id | string | - | Current id state as a string. |
| model | MenuItem[] | - | MenuModel instance to define the action items. |
| position | "top" \| "bottom" \| "left" \| "right" | 'bottom' | Position of element. |
| ariaLabel | string | - | Defines a string that labels the input for accessibility. |
| breakpoint | string | '960px' | The breakpoint to define the maximum width boundary. |
| ariaLabelledBy | string | - | Defines a string that labels the dropdown button for accessibility. |

### Emits

| Name | Parameters | Description |
|------|------------|-------------|
| onFocus | event: FocusEvent | Callback to execute when button is focused. |
| onBlur | event: FocusEvent | Callback to invoke when the component loses focus. |

### Templates

| Name | Type | Description |
|------|------|-------------|
| item | TemplateRef<DockItemTemplateContext> | Custom item template. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element. |
| listContainer | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the list container's DOM element. |
| list | PassThroughOption<HTMLUListElement, I> | Used to pass attributes to the list's DOM element. |
| item | PassThroughOption<HTMLLIElement, I> | Used to pass attributes to the item's DOM element. |
| itemContent | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the item content's DOM element. |
| itemLink | PassThroughOption<HTMLAnchorElement, I> | Used to pass attributes to the item link's DOM element. |
| itemIcon | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the item icon's DOM element. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-dock | Class name of the root element |
| p-dock-list-container | Class name of the list container element |
| p-dock-list | Class name of the list element |
| p-dock-item | Class name of the item element |
| p-dock-item-content | Class name of the item content element |
| p-dock-item-link | Class name of the item link element |
| p-dock-item-icon | Class name of the item icon element |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| dock.background | --p-dock-background | Background of root |
| dock.border.color | --p-dock-border-color | Border color of root |
| dock.padding | --p-dock-padding | Padding of root |
| dock.border.radius | --p-dock-border-radius | Border radius of root |
| dock.item.border.radius | --p-dock-item-border-radius | Border radius of item |
| dock.item.padding | --p-dock-item-padding | Padding of item |
| dock.item.size | --p-dock-item-size | Size of item |
| dock.item.focus.ring.width | --p-dock-item-focus-ring-width | Focus ring width of item |
| dock.item.focus.ring.style | --p-dock-item-focus-ring-style | Focus ring style of item |
| dock.item.focus.ring.color | --p-dock-item-focus-ring-color | Focus ring color of item |
| dock.item.focus.ring.offset | --p-dock-item-focus-ring-offset | Focus ring offset of item |
| dock.item.focus.ring.shadow | --p-dock-item-focus-ring-shadow | Focus ring shadow of item |

