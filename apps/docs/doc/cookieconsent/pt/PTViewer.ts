import { AppDocPtViewer } from '@/components/doc/app.docptviewer';
import { getPTOptions } from '@/components/doc/app.docptviewer';
import { Component } from '@angular/core';
import { CookieConsentModule, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';

@Component({
    selector: 'cookieconsent-pt-viewer',
    standalone: true,
    imports: [AppDocPtViewer, CookieConsentModule],
    providers: [
        provideCookieConsent({
            storage: 'memory',
            categories: [
                { id: 'necessary', label: 'Strictly necessary', required: true },
                { id: 'analytics', label: 'Audience measurement' }
            ]
        })
    ],
    template: `
        <app-docptviewer [docs]="docs">
            <div class="relative w-full" style="height: 18rem">
                <p-cookie-consent [inline]="true" layout="box" position="bottom-start" />
            </div>
        </app-docptviewer>
    `
})
export class PTViewer {
    docs = [{ data: getPTOptions('CookieConsent'), key: 'CookieConsent' }];
}
