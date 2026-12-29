# Angular Drawer Component

Drawer is a container component displayed as an overlay.

## Basic

Drawer is used as a container and visibility is controlled with a binding to visible .

```typescript
import { Component } from '@angular/core';
import { DrawerModule } from '@exhaustive-ui/core/drawer';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { arrowRight } from '@exhaustive-ui/icons/round';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-drawer [(visible)]="visible" header="Drawer">
                <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
                    consequat.
                </p>
            </p-drawer>
            <p-button (click)="visible = true" [icon]="arrowRight" ariaLabel="Open drawer" />
        </div>
    `,
    standalone: true,
    imports: [DrawerModule, ButtonModule]
})
export class DrawerBasicDemo {
    arrowRight = arrowRight;

    visible: boolean = false;
}
```

## Position

Drawer location is configured with the position property that can take left , right , top and bottom as a value.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DrawerModule } from '@exhaustive-ui/core/drawer';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { arrowDown, arrowLeft, arrowRight, arrowUp } from '@exhaustive-ui/icons/round';

@Component({
    template: `
        <div class="card">
            <p-drawer header="Left Drawer" [(visible)]="visible1" position="left">
                <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
                    consequat.
                </p>
            </p-drawer>
            <p-drawer header="Right Drawer" [(visible)]="visible2" position="right">
                <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
                    consequat.
                </p>
            </p-drawer>
            <p-drawer header="Top Drawer" [(visible)]="visible3" position="top" [style]="{ height: 'auto' }">
                <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
                    consequat.
                </p>
            </p-drawer>
            <p-drawer header="Bottom Drawer" [(visible)]="visible4" position="bottom" [style]="{ height: 'auto' }">
                <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
                    consequat.
                </p>
            </p-drawer>
            <div class="flex gap-2 justify-center">
                <p-button type="button" (click)="visible1 = true" [icon]="arrowRight" ariaLabel="Open left drawer" />
                <p-button type="button" (click)="visible2 = true" [icon]="arrowLeft" ariaLabel="Open right drawer" />
                <p-button type="button" (click)="visible3 = true" [icon]="arrowDown" ariaLabel="Open top drawer" />
                <p-button type="button" (click)="visible4 = true" [icon]="arrowUp" ariaLabel="Open bottom drawer" />
            </div>
        </div>
    `,
    standalone: true,
    imports: [DrawerModule, ButtonModule, FormsModule]
})
export class DrawerPositionDemo {
    arrowRight = arrowRight;
    arrowLeft = arrowLeft;
    arrowDown = arrowDown;
    arrowUp = arrowUp;

    visible1: boolean = false;

    visible2: boolean = false;

    visible3: boolean = false;

    visible4: boolean = false;
}
```

## Size

Drawer dimension can be defined with style or class properties, this responsive example utilizes Tailwind.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DrawerModule } from '@exhaustive-ui/core/drawer';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { arrowRight } from '@exhaustive-ui/icons/round';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-drawer header="Drawer" [(visible)]="visible" styleClass="w-full! md:w-80! lg:w-120!">
                <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
                    consequat.
                </p>
            </p-drawer>
            <p-button (click)="visible = true" [icon]="arrowRight" ariaLabel="Open drawer" />
        </div>
    `,
    standalone: true,
    imports: [DrawerModule, ButtonModule, FormsModule]
})
export class DrawerSizeDemo {
    arrowRight = arrowRight;

    visible: boolean = false;
}
```

## Full Screen

Drawer can cover the whole page when fullScreen property is enabled.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { DrawerModule } from '@exhaustive-ui/core/drawer';
import { windowMaximize } from '@exhaustive-ui/icons/round';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-drawer header="Drawer" [(visible)]="visible" [fullScreen]="true">
                <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
                    consequat.
                </p>
            </p-drawer>
            <p-button (click)="visible = true" [icon]="windowMaximize" ariaLabel="Open full screen drawer" />
        </div>
    `,
    standalone: true,
    imports: [DrawerModule, ButtonModule, FormsModule]
})
export class DrawerFullscreenDemo {
    windowMaximize = windowMaximize;

    visible: boolean = false;
}
```

## Template

Drawer is customizable by header , content , footer templates.

```typescript
import { Component } from '@angular/core';
import { DrawerModule } from '@exhaustive-ui/core/drawer';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { plus, signOut, user } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-drawer [(visible)]="visible" [closable]="false">
                <ng-template #header>
                    <div class="flex items-center gap-2">
                        <p-avatar image="https://exhaustive-ui.com/demo/avatar/amyelsner.png" shape="circle" />
                        <span class="font-bold">Amy Elsner</span>
                    </div>
                </ng-template>
                <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
                    consequat.
                </p>
                <ng-template #footer>
                    <div class="flex items-center gap-2">
                        <button pButton class="w-full" outlined>
                            <svg pIcon [icon]="user" pButtonIcon></svg>
                            <span pButtonLabel>Account</span>
                        </button>
                        <button pButton class="w-full" severity="danger" text>
                            <svg pIcon [icon]="signOut" pButtonIcon></svg>
                            <span pButtonLabel>Logout</span>
                        </button>
                    </div>
                </ng-template>
            </p-drawer>
            <button pButton (click)="visible = true" aria-label="Open drawer">
                <svg pIcon [icon]="plus" pButtonIcon></svg>
            </button>
        </div>
    `,
    standalone: true,
    imports: [SvgIcon, DrawerModule, ButtonModule, AvatarModule]
})
export class DrawerTemplateDemo {
    user = user;
    signOut = signOut;
    plus = plus;

    visible: boolean = false;
}
```

## Top Layer

With the topLayer option of the configuration, the Drawer and its mask are shown in the browser top layer, in a native dialog element opened in place: with showModal() when it is modal, which makes the rest of the page inert, or as a popover otherwise. It is never clipped, and it shows above the page, a sticky header or a component of another library whatever its z-index, and above the dialogs opened before it. appendTo , autoZIndex and baseZIndex are not used then. Popover, ConfirmPopup, Tooltip, Toast, the Image preview, the Galleria full screen and Tour are not in the top layer yet: one opened from a modal Drawer is hidden behind it. The option is experimental and applies to the whole application, see the Configuration .

## Headless

Headless mode allows you to customize the entire user interface instead of the default elements.

```typescript
import { Component, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Drawer } from '@exhaustive-ui/core/drawer';
import { DrawerModule } from '@exhaustive-ui/core/drawer';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { RippleModule } from '@exhaustive-ui/core/ripple';
import { StyleClassModule } from '@exhaustive-ui/core/styleclass';
import { bars, bookmark, calendar, chartBar, chartLine, chevronDown, cog, comments, folder, home, search, table, times, users } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-drawer #drawerRef [(visible)]="visible">
                <ng-template #headless>
                    <div class="flex flex-col h-full">
                        <div class="flex items-center justify-between px-6 pt-4 shrink-0">
                            <span class="inline-flex items-center gap-2">
                                <svg width="33" height="33" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="block mx-auto" aria-hidden="true">
                                    <rect x="2" y="2" width="60" height="60" rx="14" fill="var(--p-primary-color)" />
                                    <rect x="16" y="15" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                                    <rect x="16" y="28.5" width="24" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                                    <rect x="16" y="42" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                                </svg>
                                <span class="font-semibold text-2xl text-primary">Your Logo</span>
                            </span>
                            <span>
                                <p-button type="button" (click)="closeCallback($event)" [icon]="times" ariaLabel="Close" rounded="true" outlined="true" styleClass="h-8 w-8"></p-button>
                            </span>
                        </div>
                        <div class="overflow-y-auto">
                            <ul class="list-none p-4 m-0">
                                <li>
                                    <div
                                        pRipple
                                        pStyleClass="@next"
                                        enterFromClass="hidden"
                                        enterActiveClass="animate-slidedown"
                                        leaveToClass="hidden"
                                        leaveActiveClass="animate-slideup"
                                        class="p-4 flex items-center justify-between text-surface-600 dark:text-surface-200 cursor-pointer p-ripple"
                                    >
                                        <span class="font-medium">FAVORITES</span>
                                        <svg pIcon [icon]="chevronDown"></svg>
                                    </div>
                                    <ul class="list-none p-0 m-0 overflow-hidden">
                                        <li>
                                            <a pRipple class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple">
                                                <svg pIcon [icon]="home" class="mr-2"></svg>
                                                <span class="font-medium">Dashboard</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a pRipple class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple">
                                                <svg pIcon [icon]="bookmark" class="mr-2"></svg>
                                                <span class="font-medium">Bookmarks</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                pRipple
                                                pStyleClass="@next"
                                                enterFromClass="hidden"
                                                enterActiveClass="animate-slidedown"
                                                leaveToClass="hidden"
                                                leaveActiveClass="animate-slideup"
                                                class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple"
                                            >
                                                <svg pIcon [icon]="chartLine" class="mr-2"></svg>
                                                <span class="font-medium">Reports</span>
                                                <svg pIcon [icon]="chevronDown" class="ml-auto"></svg>
                                            </a>
                                            <ul class="list-none py-0 pl-4 pr-0 m-0 hidden overflow-y-hidden transition-all duration-400 ease-in-out">
                                                <li>
                                                    <a
                                                        pRipple
                                                        pStyleClass="@next"
                                                        enterFromClass="hidden"
                                                        enterActiveClass="animate-slidedown"
                                                        leaveToClass="hidden"
                                                        leaveActiveClass="animate-slideup"
                                                        class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple"
                                                    >
                                                        <svg pIcon [icon]="chartLine" class="mr-2"></svg>
                                                        <span class="font-medium">Revenue</span>
                                                        <svg pIcon [icon]="chevronDown" class="ml-auto"></svg>
                                                    </a>
                                                    <ul class="list-none py-0 pl-4 pr-0 m-0 hidden overflow-y-hidden transition-all duration-400 ease-in-out">
                                                        <li>
                                                            <a
                                                                pRipple
                                                                class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple"
                                                            >
                                                                <svg pIcon [icon]="table" class="mr-2"></svg>
                                                                <span class="font-medium">View</span>
                                                            </a>
                                                        </li>
                                                        <li>
                                                            <a
                                                                pRipple
                                                                class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple"
                                                            >
                                                                <svg pIcon [icon]="search" class="mr-2"></svg>
                                                                <span class="font-medium">Search</span>
                                                            </a>
                                                        </li>
                                                    </ul>
                                                </li>
                                                <li>
                                                    <a pRipple class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple">
                                                        <svg pIcon [icon]="chartLine" class="mr-2"></svg>
                                                        <span class="font-medium">Expenses</span>
                                                    </a>
                                                </li>
                                            </ul>
                                        </li>
                                        <li>
                                            <a pRipple class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple">
                                                <svg pIcon [icon]="users" class="mr-2"></svg>
                                                <span class="font-medium">Team</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a pRipple class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple">
                                                <svg pIcon [icon]="comments" class="mr-2"></svg>
                                                <span class="font-medium">Messages</span>
                                                <span class="inline-flex items-center justify-center ml-auto bg-primary text-primary-contrast rounded-full" style="min-width: 1.5rem; height: 1.5rem">3</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a pRipple class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple">
                                                <svg pIcon [icon]="calendar" class="mr-2"></svg>
                                                <span class="font-medium">Calendar</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a pRipple class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple">
                                                <svg pIcon [icon]="cog" class="mr-2"></svg>
                                                <span class="font-medium">Settings</span>
                                            </a>
                                        </li>
                                    </ul>
                                </li>
                            </ul>
                            <ul class="list-none p-4 m-0">
                                <li>
                                    <div
                                        pRipple
                                        pStyleClass="@next"
                                        enterFromClass="hidden"
                                        enterActiveClass="animate-slidedown"
                                        leaveToClass="hidden"
                                        leaveActiveClass="animate-slideup"
                                        class="p-4 flex items-center justify-between text-surface-600 dark:text-surface-200 cursor-pointer p-ripple"
                                    >
                                        <span class="font-medium">APPLICATION</span>
                                        <svg pIcon [icon]="chevronDown"></svg>
                                    </div>
                                    <ul class="list-none p-0 m-0 overflow-hidden">
                                        <li>
                                            <a pRipple class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple">
                                                <svg pIcon [icon]="folder" class="mr-2"></svg>
                                                <span class="font-medium">Projects</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a pRipple class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple">
                                                <svg pIcon [icon]="chartBar" class="mr-2"></svg>
                                                <span class="font-medium">Performance</span>
                                            </a>
                                        </li>
                                        <li>
                                            <a pRipple class="flex items-center cursor-pointer p-4 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple">
                                                <svg pIcon [icon]="cog" class="mr-2"></svg>
                                                <span class="font-medium">Settings</span>
                                            </a>
                                        </li>
                                    </ul>
                                </li>
                            </ul>
                        </div>
                        <div class="mt-auto">
                            <hr class="mb-4 mx-4 border-t border-0 border-surface" />
                            <a pRipple class="m-4 flex items-center cursor-pointer p-4 gap-2 rounded-border text-surface-700 dark:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-700 duration-150 transition-colors p-ripple">
                                <p-avatar image="https://exhaustive-ui.com/demo/avatar/amyelsner.png" shape="circle" />
                                <span class="font-bold">Amy Elsner</span>
                            </a>
                        </div>
                    </div>
                </ng-template>
            </p-drawer>
            <p-button (click)="visible = true" [icon]="bars" ariaLabel="Open menu" />
        </div>
    `,
    standalone: true,
    imports: [SvgIcon, DrawerModule, ButtonModule, FormsModule, AvatarModule, RippleModule, StyleClassModule]
})
export class DrawerHeadlessDemo {
    times = times;
    chevronDown = chevronDown;
    home = home;
    bookmark = bookmark;
    chartLine = chartLine;
    table = table;
    search = search;
    users = users;
    comments = comments;
    calendar = calendar;
    cog = cog;
    folder = folder;
    chartBar = chartBar;
    bars = bars;

    @ViewChild('drawerRef') drawerRef!: Drawer;

    closeCallback(e): void {
        this.drawerRef.close(e);
    }

    visible: boolean = false;
}
```

## Accessibility

Screen Reader Drawer component uses complementary role by default, since any attribute is passed to the root element aria role can be changed depending on your use case and additional attributes like aria-labelledby can be added. In addition aria-modal is added since focus is kept within the drawer when opened. It is recommended to use a trigger component that can be accessed with keyboard such as a button, if not adding tabIndex would be necessary. Trigger element also requires aria-expanded and aria-controls to be handled explicitly. Overlay Keyboard Support Key Function tab Moves focus to the next the focusable element within the drawer. shift + tab Moves focus to the previous the focusable element within the drawer. escape Closes the dialog if closeOnEscape is true. Close Button Keyboard Support Key Function enter Closes the drawer. space Closes the drawer.

## Drawer

Sidebar is a panel component displayed as an overlay at the edges of the screen.

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| dt | object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | DrawerPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |
| appendTo | any | 'self' | Target element to attach the overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name). |
| motionOptions | MotionOptions | - | The motion options. |
| blockScroll | boolean | false | Whether to block scrolling of the document when drawer is active. |
| style | { [klass: string]: any } | - | Inline style of the component. |
| styleClass | string | - | Style class of the component. |
| closeAriaLabel | string | - | Aria label of the close icon. |
| autoZIndex | boolean | true | Whether to automatically manage layering. |
| baseZIndex | number | 0 | Base zIndex value to use in layering. |
| modal | boolean | true | Whether an overlay mask is displayed behind the drawer. |
| closeButtonProps | ButtonProps | { severity: 'secondary', text: true, rounded: true } | Used to pass all properties of the ButtonProps to the Button component. |
| dismissible | boolean | true | Whether to dismiss drawer on click of the mask. |
| closeOnEscape | boolean | true | Specifies if pressing escape key should hide the drawer. |
| visible | boolean | false | The visible property is an input that determines the visibility of the component. Emits  `visibleChange`  with the new value when the visibility of the component changes. |
| position | "top" \| "bottom" \| "left" \| "right" \| "full" | 'left' | Specifies the position of the drawer, valid values are "left", "right", "bottom" and "top". |
| fullScreen | boolean | false | Adds a close icon to the header to hide the dialog. |
| header | string | - | Title content of the dialog. |
| maskStyle | { [klass: string]: any } | - | Style of the mask. |
| closable | boolean | true | Whether to display close button. |

### Emits

| Name | Parameters | Description |
|------|------------|-------------|
| onShow | value: any | Callback to invoke when dialog is shown. |
| onHide | value: any | Callback to invoke when dialog is hidden. |

### Templates

| Name | Type | Description |
|------|------|-------------|
| header | TemplateRef<void> | Custom header template. |
| footer | TemplateRef<void> | Custom footer template. |
| content | TemplateRef<void> | Custom content template. |
| closeicon | TemplateRef<void> | Custom close icon template. |
| headless | TemplateRef<void> | Custom headless template to replace the entire drawer content. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host's DOM element. |
| root | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the root's DOM element. |
| header | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the header's DOM element. |
| title | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the title's DOM element. |
| pcCloseButton | ButtonPassThrough | Used to pass attributes to the close Button component. |
| content | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the content's DOM element. |
| footer | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the footer's DOM element. |
| motion | MotionOptions | Used to pass options to the motion component/directive. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-drawer-mask | Class name of the mask element |
| p-drawer | Class name of the root element |
| p-drawer-header | Class name of the header element |
| p-drawer-title | Class name of the title element |
| p-drawer-close-button | Class name of the close button element |
| p-drawer-content | Class name of the content element |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| drawer.background | --p-drawer-background | Background of root |
| drawer.border.color | --p-drawer-border-color | Border color of root |
| drawer.color | --p-drawer-color | Color of root |
| drawer.shadow | --p-drawer-shadow | Shadow of root |
| drawer.header.padding | --p-drawer-header-padding | Padding of header |
| drawer.title.font.size | --p-drawer-title-font-size | Font size of title |
| drawer.title.font.weight | --p-drawer-title-font-weight | Font weight of title |
| drawer.content.padding | --p-drawer-content-padding | Padding of content |
| drawer.footer.padding | --p-drawer-footer-padding | Padding of footer |

