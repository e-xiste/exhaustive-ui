import type { CookieConsentDesignTokens, CookieConsentTokenSections } from '@exhaustive-ui/themes/types/cookieconsent';

export const root: CookieConsentTokenSections.Root = {
    background: '{overlay.modal.background}',
    borderColor: '{overlay.modal.border.color}',
    color: '{overlay.modal.color}',
    borderRadius: '{overlay.modal.border.radius}',
    shadow: '{overlay.modal.shadow}',
    padding: '1.25rem',
    gap: '1rem',
    transitionDuration: '{transition.duration}'
};

export const mask: CookieConsentTokenSections.Mask = {
    background: '{mask.background}'
};

export const box: CookieConsentTokenSections.Box = {
    width: '24rem',
    margin: '1rem'
};

export const modal: CookieConsentTokenSections.Modal = {
    width: '32rem'
};

export const title: CookieConsentTokenSections.Title = {
    fontSize: '1.125rem',
    fontWeight: '600'
};

export const message: CookieConsentTokenSections.Message = {
    color: '{text.muted.color}',
    fontSize: '0.875rem'
};

export const link: CookieConsentTokenSections.Link = {
    color: '{primary.color}',
    hoverColor: '{primary.hover.color}'
};

export const button: CookieConsentTokenSections.Button = {
    background: '{primary.color}',
    hoverBackground: '{primary.hover.color}',
    activeBackground: '{primary.active.color}',
    borderColor: '{primary.color}',
    color: '{primary.contrast.color}',
    borderRadius: '{form.field.border.radius}',
    padding: '0.5rem 1rem',
    fontWeight: '500',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const preferences: CookieConsentTokenSections.Preferences = {
    width: '40rem',
    padding: '1.25rem',
    gap: '1rem'
};

export const category: CookieConsentTokenSections.Category = {
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    padding: '0.75rem',
    gap: '0.5rem',
    toggleColor: '{text.color}',
    toggleHoverBackground: '{content.hover.background}',
    requiredColor: '{text.muted.color}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const table: CookieConsentTokenSections.Table = {
    borderColor: '{content.border.color}',
    fontSize: '0.8125rem',
    cellPadding: '0.375rem 0.5rem'
};

export const closeButton: CookieConsentTokenSections.CloseButton = {
    size: '2rem',
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    hoverBackground: '{content.hover.background}',
    borderRadius: '50%',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const reopenButton: CookieConsentTokenSections.ReopenButton = {
    size: '2.75rem',
    background: '{primary.color}',
    hoverBackground: '{primary.hover.color}',
    color: '{primary.contrast.color}',
    shadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
    margin: '1rem',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

/* The header row of the services table follows the surface of each scheme; every text keeps a 4.5:1 contrast. */
export const colorScheme: CookieConsentTokenSections.ColorScheme = {
    light: {
        table: {
            headerBackground: '{surface.50}'
        }
    },
    dark: {
        table: {
            headerBackground: '{surface.800}'
        }
    }
};

export const css: CookieConsentTokenSections.CSS = /*css*/ ``;

export default {
    root,
    mask,
    box,
    modal,
    title,
    message,
    link,
    button,
    preferences,
    category,
    table,
    closeButton,
    reopenButton,
    colorScheme,
    css
} satisfies CookieConsentDesignTokens;
