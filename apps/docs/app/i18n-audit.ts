import { EnvironmentProviders, inject, isDevMode, PLATFORM_ID, provideAppInitializer } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { Translation } from '@exhaustive-ui/core/api';

/** Global set by scripts/i18n-audit/runtime.mjs (Playwright addInitScript) before the app starts. */
const AUDIT_GLOBAL = '__EXHAUSTIVE_I18N_AUDIT__';

/**
 * DEV-ONLY hook of the i18n audit (scripts/i18n-audit/runtime.mjs).
 *
 * When the page is opened with `?i18n-audit=pseudo` on the dev server, it applies the
 * pseudo-locale that the audit script put on `window.__EXHAUSTIVE_I18N_AUDIT__` with
 * `setTranslation`, so that every text the library still shows in English stands out.
 * It does nothing otherwise: not in production builds (isDevMode() is false there), not on
 * the server, not without the query parameter, and not without the global.
 */
export function provideI18nAudit(): EnvironmentProviders {
    return provideAppInitializer(() => {
        if (!isDevMode() || !isPlatformBrowser(inject(PLATFORM_ID))) return;
        if (new URLSearchParams(window.location.search).get('i18n-audit') !== 'pseudo') return;
        const translation = (window as unknown as Record<string, Translation | undefined>)[AUDIT_GLOBAL];
        if (translation) inject(Exhaustive).setTranslation(translation);
    });
}
