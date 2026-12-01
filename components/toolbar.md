# Angular Toolbar Component

Toolbar is a grouping component for buttons and other content.

## Basic

Toolbar is a grouping component for buttons and other content. Its content can be placed inside the start , center and end sections.

```typescript
import { Component, OnInit } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { ToolbarModule } from '@exhaustive-ui/core/toolbar';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { SplitButtonModule } from '@exhaustive-ui/core/splitbutton';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { IconFieldModule } from '@exhaustive-ui/core/iconfield';
import { InputIconModule } from '@exhaustive-ui/core/inputicon';
import { plus, print, refresh, search, times, upload } from '@exhaustive-ui/icons/round';

@Component({
    template: `
        <div class="card">
            <p-toolbar>
                <ng-template #start>
                    <p-button [icon]="plus" ariaLabel="New" class="mr-2" text severity="secondary" />
                    <p-button [icon]="print" ariaLabel="Print" class="mr-2" text severity="secondary" />
                    <p-button [icon]="upload" ariaLabel="Upload" text severity="secondary" />
                </ng-template>
                <ng-template #center>
                    <p-icon-field iconPosition="left">
                        <p-input-icon [icon]="search" />
                        <input type="text" pInputText placeholder="Search" />
                    </p-icon-field>
                </ng-template>
                <ng-template #end>
                    <p-split-button label="Save" [model]="items" />
                </ng-template>
            </p-toolbar>
        </div>
    `,
    standalone: true,
    imports: [ToolbarModule, ButtonModule, SplitButtonModule, InputTextModule, IconFieldModule, InputIconModule]
})
export class ToolbarBasicDemo implements OnInit {
    plus = plus;
    print = print;
    upload = upload;
    search = search;

    items: MenuItem[] | undefined;

    ngOnInit() {
        this.items = [
            {
                label: 'Update',
                icon: refresh
            },
            {
                label: 'Delete',
                icon: times
            }
        ];
    }
}
```

## Custom

Content can also be placed using the start , center and end templates.

```typescript
import { Component } from '@angular/core';
import { ToolbarModule } from '@exhaustive-ui/core/toolbar';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AvatarModule } from '@exhaustive-ui/core/avatar';

@Component({
    template: `
        <div class="card">
            <p-toolbar [style]="{ 'border-radius': '3rem', padding: '1rem 1rem 1rem 1.5rem' }">
                <ng-template #start>
                    <div class="flex items-center gap-2">
                        <svg width="33" height="33" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 2rem; margin-right: 1rem" aria-hidden="true">
                            <rect x="2" y="2" width="60" height="60" rx="14" fill="var(--p-primary-color)" />
                            <rect x="16" y="15" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                            <rect x="16" y="28.5" width="24" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                            <rect x="16" y="42" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                        </svg>
                        <p-button label="Files" text plain />
                        <p-button label="Edit" text plain />
                        <p-button label="View" text plain />
                    </div>
                </ng-template>
                <ng-template #end>
                    <div class="flex items-center gap-2">
                        <p-button label="Share" severity="contrast" size="small" />
                        <p-avatar image="https://exhaustive-ui.com/demo/avatar/amyelsner.png" ariaLabel="Amy Elsner" [style]="{ width: '32px', height: '32px' }" />
                    </div>
                </ng-template>
            </p-toolbar>
        </div>
    `,
    standalone: true,
    imports: [ToolbarModule, ButtonModule, AvatarModule]
})
export class ToolbarCustomDemo {
}
```

## Accessibility

Screen Reader Toolbar uses toolbar role for the root element, aria-orientation is not included as it defaults to horizontal . Any valid attribute is passed to the root element so you may add additional properties like aria-labelledby and aria-labelled to define the element if required. Keyboard Support Component does not include any interactive elements. Arbitrary content can be placed with templating and elements like buttons inside should follow the page tab sequence.

## Toolbar

Toolbar is a grouping component for buttons and other content.

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| dt | Object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | ToolbarPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |
| ariaLabelledBy | string | - | Defines a string value that labels an interactive element. |

### Templates

| Name | Type | Description |
|------|------|-------------|
| start | TemplateRef<void> | Custom start template. |
| end | TemplateRef<void> | Custom end template. |
| center | TemplateRef<void> | Custom center template. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element. |
| start | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the start's DOM element. |
| center | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the center's DOM element. |
| end | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the right's DOM element. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-toolbar | Class name of the root element |
| p-toolbar-start | Class name of the start element |
| p-toolbar-center | Class name of the center element |
| p-toolbar-end | Class name of the end element |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| toolbar.background | --p-toolbar-background | Background of root |
| toolbar.border.color | --p-toolbar-border-color | Border color of root |
| toolbar.border.radius | --p-toolbar-border-radius | Border radius of root |
| toolbar.color | --p-toolbar-color | Color of root |
| toolbar.gap | --p-toolbar-gap | Gap of root |
| toolbar.padding | --p-toolbar-padding | Padding of root |

