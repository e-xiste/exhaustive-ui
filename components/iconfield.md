# Angular IconField Component

IconField wraps an input and an icon.

## Basic

A group is created by wrapping the input and icon with the IconField component. Each icon is defined as a child of InputIcon component. In addition, position of the icon can be changed using iconPosition property that the default value is right and also left option is available.

```typescript
import { Component } from '@angular/core';
import { IconFieldModule } from '@exhaustive-ui/core/iconfield';
import { InputIconModule } from '@exhaustive-ui/core/inputicon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { search, spinner } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    template: `
        <div class="card flex flex-wrap justify-center gap-4">
            <p-icon-field>
                <p-input-icon [icon]="search" />
                <input type="text" pInputText placeholder="Search" />
            </p-icon-field>
            <p-icon-field>
                <input type="text" pInputText aria-label="Username" />
                <p-input-icon><svg pIcon [icon]="spinner" spin></svg></p-input-icon>
            </p-icon-field>
        </div>
    `,
    standalone: true,
    imports: [SvgIcon, IconFieldModule, InputIconModule, InputTextModule]
})
export class IconfieldBasicDemo {
    search = search;
    spinner = spinner;
}
```

## Template

An eye icon is displayed by default when the image is hovered in preview mode. Use the indicator template for custom content.

```typescript
import { Component } from '@angular/core';
import { IconFieldModule } from '@exhaustive-ui/core/iconfield';
import { InputIconModule } from '@exhaustive-ui/core/inputicon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-icon-field iconPosition="left">
                <p-input-icon>
                    <svg width="16" height="16" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <rect x="2" y="2" width="60" height="60" rx="14" fill="var(--p-primary-color)" />
                        <rect x="16" y="15" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                        <rect x="16" y="28.5" width="24" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                        <rect x="16" y="42" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                    </svg>
                </p-input-icon>
                <input type="text" pInputText placeholder="Search" />
            </p-icon-field>
        </div>
    `,
    standalone: true,
    imports: [IconFieldModule, InputIconModule, InputTextModule]
})
export class IconfieldTemplateDemo {
}
```

## Float Label

FloatLabel visually integrates a label with its form element. Visit FloatLabel documentation for more information.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { FloatLabelModule } from '@exhaustive-ui/core/floatlabel';
import { IconFieldModule } from '@exhaustive-ui/core/iconfield';
import { InputIconModule } from '@exhaustive-ui/core/inputicon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { search } from '@exhaustive-ui/icons/round';

@Component({
    template: `
        <div class="card flex flex-wrap justify-center items-end gap-4">
            <p-float-label>
                <p-icon-field>
                    <p-input-icon [icon]="search" />
                    <input pInputText id="over_label" [(ngModel)]="value1" autocomplete="off" />
                </p-icon-field>
                <label for="over_label">Over Label</label>
            </p-float-label>
            <p-float-label variant="in">
                <p-icon-field>
                    <p-input-icon [icon]="search" />
                    <input pInputText id="in_label" [(ngModel)]="value2" autocomplete="off" />
                </p-icon-field>
                <label for="in_label">In Label</label>
            </p-float-label>
            <p-float-label variant="on">
                <p-icon-field>
                    <p-input-icon [icon]="search" />
                    <input pInputText id="on_label" [(ngModel)]="value3" autocomplete="off" />
                </p-icon-field>
                <label for="on_label">On Label</label>
            </p-float-label>
        </div>
    `,
    standalone: true,
    imports: [RouterModule, FormsModule, FloatLabelModule, IconFieldModule, InputIconModule, InputTextModule]
})
export class IconfieldFloatlabelDemo {
    search = search;

    value1: string | undefined;

    value2: string | undefined;

    value3: string | undefined;
}
```

## Ifta Label

IftaLabel is used to create infield top aligned labels. Visit IftaLabel documentation for more information.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IftaLabelModule } from '@exhaustive-ui/core/iftalabel';
import { IconFieldModule } from '@exhaustive-ui/core/iconfield';
import { InputIconModule } from '@exhaustive-ui/core/inputicon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { user } from '@exhaustive-ui/icons/round';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-ifta-label>
                <p-icon-field>
                    <p-input-icon [icon]="user" />
                    <input pInputText id="username" [(ngModel)]="value" autocomplete="off" />
                </p-icon-field>
                <label for="username">Username</label>
            </p-ifta-label>
        </div>
    `,
    standalone: true,
    imports: [RouterModule, FormsModule, IftaLabelModule, IconFieldModule, InputIconModule, InputTextModule]
})
export class IconfieldIftalabelDemo {
    user = user;

    value: string | undefined;
}
```

## Sizes

IconField is compatible with the pSize setting of the input field.

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconFieldModule } from '@exhaustive-ui/core/iconfield';
import { InputIconModule } from '@exhaustive-ui/core/inputicon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { lock, search, spinner, user } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    template: `
        <div class="card flex flex-col items-center gap-4">
            <p-icon-field>
                <p-input-icon [icon]="search" />
                <input pInputText [(ngModel)]="value1" placeholder="Small" pSize="small" />
            </p-icon-field>
            <p-icon-field>
                <input pInputText [(ngModel)]="value2" placeholder="Normal" />
                <p-input-icon [icon]="user" />
            </p-icon-field>
            <p-icon-field>
                <p-input-icon [icon]="lock" />
                <input pInputText [(ngModel)]="value3" placeholder="Large" pSize="large" />
                <p-input-icon><svg pIcon [icon]="spinner" spin></svg></p-input-icon>
            </p-icon-field>
        </div>
    `,
    standalone: true,
    imports: [SvgIcon, FormsModule, IconFieldModule, InputIconModule, InputTextModule]
})
export class IconfieldSizesDemo {
    search = search;
    user = user;
    lock = lock;
    spinner = spinner;

    value1 = null;

    value2 = null;

    value3 = null;
}
```

## Accessibility

Screen Reader IconField and InputIcon does not require any roles and attributes. Keyboard Support Components does not include any interactive elements.

## Icon Field

IconField wraps an input and an icon.

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| dt | Object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | IconFieldPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |
| iconPosition | "left" \| "right" | 'left' | Position of the icon. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host's DOM element. |
| root | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the root's DOM element. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-iconfield | Class name of the root element |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| iconfield.icon.color | --p-iconfield-icon-color | Color of icon |

