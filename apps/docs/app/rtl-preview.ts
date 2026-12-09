import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { EnvironmentProviders, inject, isDevMode, PLATFORM_ID, provideAppInitializer } from '@angular/core';

/**
 * DEV-ONLY right-to-left preview of the docs (scripts/rtl-screenshots.mjs uses it).
 *
 * When a page is opened with `?dir=rtl` on the dev server, it sets `dir="rtl"` on `<html>`, so that every
 * demo renders right-to-left as in an Arabic, Hebrew or Persian application. It does nothing otherwise:
 * not in production builds (isDevMode() is false there), not on the server, not without the query parameter.
 */
export function provideRtlPreview(): EnvironmentProviders {
    return provideAppInitializer(() => {
        if (!isDevMode() || !isPlatformBrowser(inject(PLATFORM_ID))) return;
        if (new URLSearchParams(window.location.search).get('dir') !== 'rtl') return;
        inject(DOCUMENT).documentElement.setAttribute('dir', 'rtl');
    });
}
