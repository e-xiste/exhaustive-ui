import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'googleconsent-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>googleConsentMode</i> maps the consent types of the Google consent mode v2, <i>ad_storage</i>, <i>analytics_storage</i>, <i>ad_user_data</i>, <i>ad_personalization</i> and the optional <i>functionality_storage</i>,
                <i>personalization_storage</i> and <i>security_storage</i>, to your categories. When the page defines <i>window.gtag</i>, the service calls <i>gtag('consent', 'default', ...)</i> with every mapped type denied on start, then
                <i>gtag('consent', 'update', ...)</i> with the stored choice and after every change. Without <i>gtag</i> it does nothing: the component never loads a Google script and makes no request.
            </p>
            <p>
                The default should be set before any Google tag sends data. When the gtag snippet is in <i>index.html</i>, set the same denied default right after it, before <i>gtag('config', ...)</i>, and load the tag itself as a gated script so
                that it only runs once the visitor allows it.
            </p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class GoogleConsentDoc {
    code: Code = {
        typescript: `provideCookieConsent({
    categories: [
        { id: 'necessary', label: 'Strictly necessary', required: true },
        { id: 'analytics', label: 'Audience measurement', services: [{ name: 'Google Analytics', provider: 'Google', duration: '13 months', cookies: ['_ga*'] }] },
        { id: 'marketing', label: 'Advertising' }
    ],
    googleConsentMode: {
        analytics_storage: 'analytics',
        ad_storage: 'marketing',
        ad_user_data: 'marketing',
        ad_personalization: 'marketing'
    }
});`,
        html: `<!-- index.html -->
<script>
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
</script>
<script type="text/plain" data-consent-category="analytics" async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX"></script>`
    };
}
