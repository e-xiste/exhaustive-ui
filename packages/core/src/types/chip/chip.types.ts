import { TemplateRef } from '@angular/core';
import type { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { IconValue } from '@exhaustive-ui/core/types/icon';

/**
 * Custom pass-through(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Chip.pt}
 * @group Interface
 */
export interface ChipPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the image's DOM element.
     */
    image?: PassThroughOption<HTMLImageElement, I>;
    /**
     * Used to pass attributes to the icon's DOM element.
     */
    icon?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the label's DOM element.
     */
    label?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the remove icon's DOM element.
     */
    removeIcon?: PassThroughOption<HTMLElement, I>;
}

/**
 * Defines valid pass-through options in Chip component.
 * @see {@link ChipPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type ChipPassThrough<I = unknown> = PassThrough<I, ChipPassThroughOptions<I>>;

/**
 * Defines valid templates in Chip.
 * @group Templates
 */
export interface ChipTemplates {
    /**
     * Custom remove icon template.
     */
    removeicon(): TemplateRef<void>;
}

export interface ChipProps {
    label?: string;
    /**
     * Icon: a CSS class such as `pi pi-user`, or an icon of `@exhaustive-ui/icons` such as `user`, drawn inline as an svg.
     */
    icon?: IconValue | undefined;
    image?: string | undefined;
    alt?: string | undefined;
    style?: { [klass: string]: any } | null | undefined;
    class?: string | undefined;
    removable?: boolean | undefined;
    /**
     * Icon of the remove element: a CSS class such as `pi pi-times`, or an icon of `@exhaustive-ui/icons` such as `x`, drawn inline as an svg.
     */
    removeIcon?: IconValue | undefined;
}
