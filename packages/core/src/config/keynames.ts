import { Signal } from '@angular/core';
import type { KeyNames } from '@exhaustive-ui/core/api';
import { DeepPartial, injectLabels } from './i18n';

/**
 * English names of the keyboard keys, the defaults of the `keyNames` group of the translation.
 * @group Constants
 */
export const DEFAULT_KEY_NAMES: KeyNames = {
    ctrl: 'Ctrl',
    alt: 'Alt',
    shift: 'Shift',
    meta: 'Meta',
    enter: 'Enter',
    escape: 'Esc',
    backspace: 'Backspace',
    delete: 'Del',
    tab: 'Tab',
    space: 'Space',
    home: 'Home',
    end: 'End',
    pageUp: 'Page Up',
    pageDown: 'Page Down',
    arrowUp: '↑',
    arrowDown: '↓',
    arrowLeft: '←',
    arrowRight: '→'
};

/**
 * The names of a key as written in shortcuts and as `KeyboardEvent.key` gives it, in lower case, by key of `KeyNames`.
 */
const KEY_ALIASES: Record<string, keyof KeyNames> = {
    ctrl: 'ctrl',
    control: 'ctrl',
    alt: 'alt',
    option: 'alt',
    shift: 'shift',
    meta: 'meta',
    cmd: 'meta',
    command: 'meta',
    enter: 'enter',
    return: 'enter',
    escape: 'escape',
    esc: 'escape',
    backspace: 'backspace',
    delete: 'delete',
    del: 'delete',
    tab: 'tab',
    space: 'space',
    spacebar: 'space',
    ' ': 'space',
    home: 'home',
    end: 'end',
    pageup: 'pageUp',
    pagedown: 'pageDown',
    up: 'arrowUp',
    arrowup: 'arrowUp',
    down: 'arrowDown',
    arrowdown: 'arrowDown',
    left: 'arrowLeft',
    arrowleft: 'arrowLeft',
    right: 'arrowRight',
    arrowright: 'arrowRight'
};

/**
 * The names of the keyboard keys as a signal: the `keyNames` group of the translation of the application, then English.
 * Must be called in an injection context.
 * @param own - The component's own key names.
 * @group Functions
 */
export function injectKeyNames(own?: () => DeepPartial<KeyNames> | null | undefined): Signal<KeyNames> {
    return injectLabels<KeyNames>('keyNames', DEFAULT_KEY_NAMES, own);
}

/**
 * The translated name of a key written as in a shortcut (`ctrl`, `esc`, `arrowup`...) or as `KeyboardEvent.key` gives it (`Escape`, `ArrowUp`, `' '`...), case ignored.
 * Returns undefined for a key without a name, such as a letter.
 * @param key - The key.
 * @param names - The names of the keys, from `injectKeyNames`.
 * @group Functions
 */
export function keyName(key: string, names: KeyNames): string | undefined {
    const name = KEY_ALIASES[key === ' ' ? key : key.trim().toLowerCase()];
    return name ? names[name] : undefined;
}
