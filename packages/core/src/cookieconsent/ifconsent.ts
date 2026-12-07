import { computed, Directive, effect, inject, input, TemplateRef, untracked, ViewContainerRef } from '@angular/core';
import { CookieConsentService } from './cookieconsentservice';

/**
 * Renders its template only while every given category is granted, and removes it when the consent is withdrawn:
 * `<div *pIfConsent="'analytics'">`, or with a fallback `<div *pIfConsent="'video'; else placeholder">`. Nothing renders on the server.
 * @group Components
 */
@Directive({
    selector: '[pIfConsent]',
    standalone: true
})
export class IfConsent {
    /**
     * Id of the category, or ids of the categories, that must all be granted.
     * @group Props
     */
    readonly pIfConsent = input.required<string | string[]>();
    /**
     * Template rendered while the consent is missing, such as a placeholder with a button that opens the preferences.
     * @group Props
     */
    readonly pIfConsentElse = input<TemplateRef<unknown> | null | undefined>(undefined);

    private readonly service = inject(CookieConsentService);

    private readonly templateRef = inject<TemplateRef<unknown>>(TemplateRef);

    private readonly viewContainer = inject(ViewContainerRef);

    private rendered: TemplateRef<unknown> | null = null;

    /** Whether every category is granted. */
    readonly granted = computed(() => this.service.isGranted(this.pIfConsent()));

    constructor() {
        effect(() => {
            const template = this.granted() ? this.templateRef : (this.pIfConsentElse() ?? null);

            untracked(() => this.render(template));
        });
    }

    private render(template: TemplateRef<unknown> | null): void {
        if (template === this.rendered) return;

        this.viewContainer.clear();
        if (template) this.viewContainer.createEmbeddedView(template);
        this.rendered = template;
    }
}
