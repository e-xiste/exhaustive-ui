# Angular Avatar Component

Avatar represents people using icons, labels and images.

## Label

A letter Avatar is defined with the label property.

```typescript
import { Component } from '@angular/core';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { OverlayBadgeModule } from '@exhaustive-ui/core/overlaybadge';

@Component({
    template: `
        <div class="card">
            <div class="flex flex-wrap gap-8">
                <div class="flex-auto">
                    <div class="font-semibold mb-4">Label</div>
                    <p-avatar label="P" class="mr-2" size="xlarge" />
                    <p-avatar label="V" class="mr-2" size="large" [style]="{ 'background-color': '#ece9fc', color: '#2a1261' }" />
                    <p-avatar label="U" class="mr-2" [style]="{ 'background-color': '#dee9fc', color: '#1a2551' }" />
                </div>
                <div class="flex-auto">
                    <div class="font-semibold mb-4">Circle</div>
                    <p-avatar label="P" class="mr-2" size="xlarge" shape="circle" />
                    <p-avatar label="V" class="mr-2" size="large" [style]="{ 'background-color': '#ece9fc', color: '#2a1261' }" shape="circle" />
                    <p-avatar label="U" class="mr-2" [style]="{ 'background-color': '#dee9fc', color: '#1a2551' }" shape="circle" />
                </div>
                <div class="flex-auto">
                    <div class="font-semibold mb-4">Badge</div>
                    <p-overlay-badge value="4" severity="danger" class="inline-flex">
                        <p-avatar label="U" size="xlarge" />
                    </p-overlay-badge>
                </div>
            </div>
        </div>
    `,
    standalone: true,
    imports: [AvatarModule, OverlayBadgeModule]
})
export class AvatarLabelDemo {
}
```

## Icon

A font icon is displayed as an Avatar with the icon property.

```typescript
import { Component } from '@angular/core';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { OverlayBadgeModule } from '@exhaustive-ui/core/overlaybadge';
import { user } from '@exhaustive-ui/icons/round';

@Component({
    template: `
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
    `,
    standalone: true,
    imports: [AvatarModule, OverlayBadgeModule]
})
export class AvatarIconDemo {
    user = user;
}
```

## Image

Use the image property to display an image as an Avatar.

```typescript
import { Component } from '@angular/core';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { OverlayBadgeModule } from '@exhaustive-ui/core/overlaybadge';

@Component({
    template: `
        <div class="card">
            <div class="flex flex-wrap gap-8">
                <div class="flex-auto">
                    <div class="font-semibold mb-4">Image</div>
                    <p-avatar image="https://exhaustive-ui.com/demo/avatar/amyelsner.png" ariaLabel="Amy Elsner" class="mr-2" size="xlarge" shape="circle" />
                    <p-avatar image="https://exhaustive-ui.com/demo/avatar/asiyajavayant.png" ariaLabel="Asiya Javayant" class="mr-2" size="large" shape="circle" />
                    <p-avatar image="https://exhaustive-ui.com/demo/avatar/onyamalimba.png" ariaLabel="Onyama Limba" shape="circle" />
                </div>
                <div class="flex-auto">
                    <div class="font-semibold mb-4">Badge</div>
                    <p-overlay-badge value="4" severity="danger" class="inline-flex">
                        <p-avatar class="p-overlay-badge" image="https://exhaustive-ui.com/demo/avatar/walter.jpg" ariaLabel="Walter" size="xlarge" />
                    </p-overlay-badge>
                </div>
                <div class="flex-auto">
                    <div class="font-semibold mb-4">Gravatar</div>
                    <p-avatar image="https://www.gravatar.com/avatar/05dfd4b41340d09cae045235eb0893c3?d=mp" ariaLabel="User avatar" class="flex items-center justify-center mr-2" size="xlarge" />
                </div>
            </div>
        </div>
    `,
    standalone: true,
    imports: [AvatarModule, OverlayBadgeModule]
})
export class AvatarImageDemo {
}
```

## AvatarGroup

Grouping is available by wrapping multiple Avatar components inside an AvatarGroup .

```typescript
import { Component } from '@angular/core';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { AvatarGroupModule } from '@exhaustive-ui/core/avatargroup';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-avatar-group>
                <p-avatar image="https://exhaustive-ui.com/demo/avatar/amyelsner.png" ariaLabel="Amy Elsner" size="large" shape="circle" />
                <p-avatar image="https://exhaustive-ui.com/demo/avatar/asiyajavayant.png" ariaLabel="Asiya Javayant" size="large" shape="circle" />
                <p-avatar image="https://exhaustive-ui.com/demo/avatar/onyamalimba.png" ariaLabel="Onyama Limba" size="large" shape="circle" />
                <p-avatar image="https://exhaustive-ui.com/demo/avatar/ionibowcher.png" ariaLabel="Ioni Bowcher" size="large" shape="circle" />
                <p-avatar image="https://exhaustive-ui.com/demo/avatar/xuxuefeng.png" ariaLabel="Xuxue Feng" size="large" shape="circle" />
                <p-avatar label="+2" shape="circle" size="large" />
            </p-avatar-group>
        </div>
    `,
    standalone: true,
    imports: [AvatarModule, AvatarGroupModule]
})
export class AvatarAvatargroupDemo {
}
```

## Size

size property defines the size of the Avatar with large and xlarge as possible values.

```typescript
import { Component } from '@angular/core';
import { AvatarModule } from '@exhaustive-ui/core/avatar';

@Component({
    template: `
        <div class="card flex justify-center gap-2">
            <p-avatar label="P" size="large" />
            <p-avatar label="T" size="xlarge" />
        </div>
    `,
    standalone: true,
    imports: [AvatarModule]
})
export class AvatarSizeDemo {
}
```

## Shape

Avatar comes in two different styles specified with the shape property, square is the default and circle is the alternative.

```typescript
import { Component } from '@angular/core';
import { AvatarModule } from '@exhaustive-ui/core/avatar';

@Component({
    template: `
        <div class="card flex justify-center gap-2">
            <p-avatar label="P" shape="circle" />
            <p-avatar label="T" />
        </div>
    `,
    standalone: true,
    imports: [AvatarModule]
})
export class AvatarShapeDemo {
}
```

## Badge

A badge can be added to an Avatar with the Badge directive.

```typescript
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { BadgeModule } from '@exhaustive-ui/core/badge';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-avatar image="https://exhaustive-ui.com/demo/avatar/amyelsner.png" ariaLabel="Amy Elsner" pBadge value="4" severity="danger" />
        </div>
    `,
    standalone: true,
    imports: [AvatarModule, BadgeModule, RouterModule]
})
export class AvatarBadgeDemo {
}
```

## Template

Content can easily be customized with the dynamic content instead of using the built-in modes.

```typescript
import { Component } from '@angular/core';
import { AvatarModule } from '@exhaustive-ui/core/avatar';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-avatar size="xlarge">
                <svg width="33" height="33" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="block mx-auto" aria-hidden="true">
                    <rect x="2" y="2" width="60" height="60" rx="14" fill="var(--p-primary-color)" />
                    <rect x="16" y="15" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                    <rect x="16" y="28.5" width="24" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                    <rect x="16" y="42" width="32" height="7" rx="3.5" fill="var(--p-primary-contrast-color)" />
                </svg>
            </p-avatar>
        </div>
    `,
    standalone: true,
    imports: [AvatarModule]
})
export class AvatarTemplateDemo {
}
```

## Accessibility

Screen Reader Avatar does not include any roles and attributes by default. Any attribute is passed to the root element so you may add a role like img along with aria-labelledby or aria-label to describe the component. In case avatars need to be tabbable, tabIndex can be added as well to implement custom key handlers. Keyboard Support Component does not include any interactive elements.

## Avatar

Avatar represents people using icons, labels and images.

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| label | string | - | Defines the text to display. |
| icon | IconValue | - | Icon to display: a CSS class such as  `pi pi-user` , or an icon of  `@exhaustive-ui/icons`  such as  `user` , drawn inline as an svg. |
| image | string | - | Defines the image to display. |
| size | "large" \| "normal" \| "xlarge" | 'normal' | Size of the element. |
| shape | "circle" \| "square" | 'square' | Shape of the element. |
| ariaLabel | string | - | Establishes a string value that labels the component. |
| ariaLabelledBy | string | - | Establishes relationships between the component and label(s) where its value should be one or more element IDs. |
| dt | Object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | AvatarPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |

### Emits

| Name | Parameters | Description |
|------|------------|-------------|
| onImageError | event: Event | This event is triggered if an error occurs while loading an image file. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host's DOM element. |
| root | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the root's DOM element. |
| label | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the label's DOM element. |
| icon | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the icon's DOM element. |
| image | PassThroughOption<HTMLImageElement, I> | Used to pass attributes to the image's DOM element. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-avatar | Class name of the root element |
| p-avatar-label | Class name of the label element |
| p-avatar-icon | Class name of the icon element |
| p-avatar-image | Container element in image mode |
| p-avatar-circle | Container element with a circle shape |
| p-avatar-lg | Container element with a large size |
| p-avatar-xl | Container element with an xlarge size |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| avatar.width | --p-avatar-width | Width of root |
| avatar.height | --p-avatar-height | Height of root |
| avatar.font.size | --p-avatar-font-size | Font size of root |
| avatar.background | --p-avatar-background | Background of root |
| avatar.color | --p-avatar-color | Color of root |
| avatar.border.radius | --p-avatar-border-radius | Border radius of root |
| avatar.icon.size | --p-avatar-icon-size | Size of icon |
| avatar.group.border.color | --p-avatar-group-border-color | Border color of group |
| avatar.group.offset | --p-avatar-group-offset | Offset of group |
| avatar.lg.width | --p-avatar-lg-width | Width of lg |
| avatar.lg.height | --p-avatar-lg-height | Height of lg |
| avatar.lg.font.size | --p-avatar-lg-font-size | Font size of lg |
| avatar.lg.icon.size | --p-avatar-lg-icon-size | Icon size of lg |
| avatar.lg.group.offset | --p-avatar-lg-group-offset | Group offset of lg |
| avatar.xl.width | --p-avatar-xl-width | Width of xl |
| avatar.xl.height | --p-avatar-xl-height | Height of xl |
| avatar.xl.font.size | --p-avatar-xl-font-size | Font size of xl |
| avatar.xl.icon.size | --p-avatar-xl-icon-size | Icon size of xl |
| avatar.xl.group.offset | --p-avatar-xl-group-offset | Group offset of xl |

