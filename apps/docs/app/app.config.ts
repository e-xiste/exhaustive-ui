import { routes } from '@/router/app.routes';
import { DemoCodeService } from '@/service/democodeservice';
import AppTheme from '@/themes/app-theme';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ApplicationConfig, inject, provideAppInitializer, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { ConfirmationService, MessageService } from '@exhaustive-ui/core/api';
import { provideExhaustive } from '@exhaustive-ui/core/config';
import { provideI18nAudit } from './i18n-audit';
import { provideRtlPreview } from './rtl-preview';

export const appConfig: ApplicationConfig = {
    providers: [
        provideZonelessChangeDetection(),
        provideRouter(routes, withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' })), // withEnabledBlockingInitialNavigation()
        provideHttpClient(withFetch()),
        provideExhaustive({
            theme: AppTheme,
            ripple: false
        }),
        // Dev only: applies the pseudo-locale of the i18n audit when the URL has ?i18n-audit=pseudo
        provideI18nAudit(),
        // Dev only: renders the docs right-to-left when the URL has ?dir=rtl
        provideRtlPreview(),
        provideAppInitializer(() => {
            const demoCodeService = inject(DemoCodeService);
            demoCodeService.loadDemos();
        }),
        MessageService,
        ConfirmationService
    ]
};
