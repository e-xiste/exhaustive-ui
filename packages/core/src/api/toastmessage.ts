import type { IconValue } from '@exhaustive-ui/core/types/icon';

/**
 * Deines valid options for the toast message.
 * @group Interface
 */
export interface ToastMessageOptions {
    text?: any;
    severity?: string;
    summary?: string;
    detail?: string;
    id?: any;
    key?: string;
    life?: number;
    sticky?: boolean;
    closable?: boolean;
    data?: any;
    /**
     * Icon of the message: a CSS class such as `pi pi-check`, or an icon of `@exhaustive-ui/icons` such as `check`, drawn inline as an svg.
     */
    icon?: IconValue;
    contentStyleClass?: string;
    styleClass?: string;
    /**
     * Icon of the close button: a CSS class such as `pi pi-times`, or an icon of `@exhaustive-ui/icons` such as `times`, drawn inline as an svg.
     */
    closeIcon?: IconValue;
}
