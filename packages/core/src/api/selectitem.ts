import type { IconValue } from '@exhaustive-ui/core/types/icon';

/**
 * Represents an option item.
 * @group Interface
 */
export interface SelectItem<T = any> {
    label?: string;
    value: T;
    styleClass?: string;
    /**
     * Icon of the option: a CSS class such as `pi pi-check`, or an icon of `@exhaustive-ui/icons` such as `check`, drawn inline as an svg.
     */
    icon?: IconValue;
    title?: string;
    disabled?: boolean;
}
