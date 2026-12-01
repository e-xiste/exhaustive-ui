# Angular Chip Component

Chip represents entities using icons, labels and images.

## Basic

A basic chip with a text is created with the label property. In addition when removable is added, a delete icon is displayed to remove a chip, the optional onRemove event is available to get notified when a chip is hidden.

```typescript
import { Component } from '@angular/core';
import { ChipModule } from '@exhaustive-ui/core/chip';

@Component({
    template: `
        <div class="card flex items-center gap-2 flex-wrap">
            <p-chip label="Action" />
            <p-chip label="Comedy" />
            <p-chip label="Mystery" />
            <p-chip label="Thriller" [removable]="true" />
        </div>
    `,
    standalone: true,
    imports: [ChipModule]
})
export class ChipBasicDemo {
}
```

## Icon

An icon next to the label can be displayed with the icon property.

```typescript
import { Component } from '@angular/core';
import { ChipModule } from '@exhaustive-ui/core/chip';
import { calendar, cog, envelope, home } from '@exhaustive-ui/icons/round';

@Component({
    template: `
        <div class="card flex items-center gap-2 flex-wrap">
            <p-chip label="Home" [icon]="home" />
            <p-chip label="Settings" [icon]="cog" />
            <p-chip label="Messages" [icon]="envelope" />
            <p-chip label="Calendar" [icon]="calendar" [removable]="true" />
        </div>
    `,
    standalone: true,
    imports: [ChipModule]
})
export class ChipIconDemo {
    home = home;
    cog = cog;
    envelope = envelope;
    calendar = calendar;
}
```

## Image

The image property is used to display an image like an avatar.

```typescript
import { Component } from '@angular/core';
import { ChipModule } from '@exhaustive-ui/core/chip';

@Component({
    template: `
        <div class="card flex items-center gap-2 flex-wrap">
            <p-chip label="Amy Elsner" image="https://exhaustive-ui.com/demo/avatar/amyelsner.png" alt="Avatar image" />
            <p-chip label="Asiya Javayant" image="https://exhaustive-ui.com/demo/avatar/asiyajavayant.png" alt="Avatar image" />
            <p-chip label="Onyama Limba" image="https://exhaustive-ui.com/demo/avatar/onyamalimba.png" alt="Avatar image" />
            <p-chip label="Xuxue Feng" image="https://exhaustive-ui.com/demo/avatar/xuxuefeng.png" alt="Avatar image" [removable]="true" />
        </div>
    `,
    standalone: true,
    imports: [ChipModule]
})
export class ChipImageDemo {
}
```

## Template

Content can easily be customized with the dynamic content instead of using the built-in modes.

```typescript
import { Component } from '@angular/core';
import { ChipModule } from '@exhaustive-ui/core/chip';

@Component({
    template: `
        <div class="card">
            <p-chip class="py-0! pl-0! pr-4!">
                <span class="bg-primary text-primary-contrast rounded-full w-8 h-8 flex items-center justify-center">E</span>
                <span class="ml-2 font-medium">ExhaustiveUI</span>
            </p-chip>
        </div>
    `,
    standalone: true,
    imports: [ChipModule]
})
export class ChipTemplateDemo {
}
```

## Accessibility

Screen Reader Chip uses the label property as the default aria-label , since any attribute is passed to the root element aria-labelledby or aria-label can be used to override the default behavior. Removable chips have a tabindex and focusable with the tab key. Keyboard Support Key Function backspace Hides removable. enter Hides removable.

## Chip

Chip represents people using icons, labels and images.

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| dt | Object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | ChipPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |
| label | string | - | Defines the text to display. |
| icon | IconValue | - | Icon to display: a CSS class such as  `pi pi-user` , or an icon of  `@exhaustive-ui/icons`  such as  `user` , drawn inline as an svg. |
| image | string | - | Defines the image to display. |
| alt | string | - | Alt attribute of the image. |
| disabled | boolean | false | When present, it specifies that the element should be disabled. |
| removable | boolean | false | Whether to display a remove icon. |
| removeIconFocusable | boolean | true | Whether the remove icon is a focusable button. Set it to false when the parent removes the chip from the keyboard, such as a chip inside a listbox option: the icon stays clickable but is hidden from the tab order and from screen readers. |
| removeIcon | IconValue | - | Icon of the remove element: a CSS class such as  `pi pi-times` , or an icon of  `@exhaustive-ui/icons`  such as  `x` , drawn inline as an svg. |
| chipProps | ChipProps | - | Used to pass all properties of the chipProps to the Chip component. |

### Emits

| Name | Parameters | Description |
|------|------------|-------------|
| onRemove | event: MouseEvent | Callback to invoke when a chip is removed. |
| onImageError | event: Event | This event is triggered if an error occurs while loading an image file. |

### Templates

| Name | Type | Description |
|------|------|-------------|
| removeicon | TemplateRef<void> | Custom remove icon template. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host's DOM element. |
| root | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the root's DOM element. |
| image | PassThroughOption<HTMLImageElement, I> | Used to pass attributes to the image's DOM element. |
| icon | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the icon's DOM element. |
| label | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the label's DOM element. |
| removeIcon | PassThroughOption<HTMLElement, I> | Used to pass attributes to the remove icon's DOM element. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-chip | Class name of the root element |
| p-chip-image | Class name of the image element |
| p-chip-icon | Class name of the icon element |
| p-chip-label | Class name of the label element |
| p-chip-remove-icon | Class name of the remove icon element |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| chip.border.radius | --p-chip-border-radius | Border radius of root |
| chip.padding.x | --p-chip-padding-x | Padding x of root |
| chip.padding.y | --p-chip-padding-y | Padding y of root |
| chip.gap | --p-chip-gap | Gap of root |
| chip.transition.duration | --p-chip-transition-duration | Transition duration of root |
| chip.background | --p-chip-background | Background of root |
| chip.color | --p-chip-color | Color of root |
| chip.image.width | --p-chip-image-width | Width of image |
| chip.image.height | --p-chip-image-height | Height of image |
| chip.icon.size | --p-chip-icon-size | Size of icon |
| chip.icon.color | --p-chip-icon-color | Color of icon |
| chip.remove.icon.size | --p-chip-remove-icon-size | Size of remove icon |
| chip.remove.icon.focus.ring.width | --p-chip-remove-icon-focus-ring-width | Focus ring width of remove icon |
| chip.remove.icon.focus.ring.style | --p-chip-remove-icon-focus-ring-style | Focus ring style of remove icon |
| chip.remove.icon.focus.ring.color | --p-chip-remove-icon-focus-ring-color | Focus ring color of remove icon |
| chip.remove.icon.focus.ring.offset | --p-chip-remove-icon-focus-ring-offset | Focus ring offset of remove icon |
| chip.remove.icon.focus.ring.shadow | --p-chip-remove-icon-focus-ring-shadow | Focus ring shadow of remove icon |
| chip.remove.icon.color | --p-chip-remove-icon-color | Color of remove icon |

