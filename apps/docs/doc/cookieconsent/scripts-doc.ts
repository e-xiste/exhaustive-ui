import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'scripts-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Third-party tags written in <i>index.html</i> wait with the <i>text/plain</i> type, which the browser does not run, and the category in <i>data-consent-category</i>. Once every listed category is granted, the service replaces each tag
                with an executable copy: same attributes, the type of <i>data-type</i> if any, and a <i>data-consent-activated</i> marker. It runs on start for a stored choice and after every change; set <i>activateScripts</i> to false to call
                <i>activateScripts()</i> yourself.
            </p>
            <p>
                A script that has run cannot be stopped: when a category is withdrawn, <i>consentChange</i> lists it in <i>revoked</i>, the cookies named in the <i>cookies</i> of its services are deleted (<i>_ga*</i> matches every name that starts
                with <i>_ga</i>, set <i>clearCookies</i> to false to keep them), and you can reload the page to stop the script.
            </p>
        </app-docsectiontext>
        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class ScriptsDoc {
    code: Code = {
        html: `<!-- index.html: nothing runs before the visitor grants "analytics" -->
<script type="text/plain" data-consent-category="analytics" src="/assets/matomo.js"></script>
<script type="text/plain" data-consent-category="analytics">
    window._paq = window._paq || [];
    window._paq.push(['trackPageView']);
</script>

<!-- Several categories, and a module once activated -->
<script type="text/plain" data-consent-category="analytics marketing" data-type="module" src="/assets/campaigns.js"></script>`,
        typescript: `import { Component, inject } from '@angular/core';
import { CookieConsent, CookieConsentChangeEvent } from '@exhaustive-ui/core/cookieconsent';

@Component({
    selector: 'app-root',
    imports: [CookieConsent],
    template: \`<p-cookie-consent (consentChange)="onChange($event)" />\`
})
export class AppComponent {
    onChange(event: CookieConsentChangeEvent) {
        // A withdrawn script keeps running until the page is reloaded.
        if (event.revoked.length) location.reload();
    }
}`
    };
}
