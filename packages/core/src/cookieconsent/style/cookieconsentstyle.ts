import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/cookieconsent';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-cookieconsent p-component',
        {
            'p-cookieconsent-inline': instance.inline()
        }
    ],
    mask: 'p-cookieconsent-mask',
    banner: ({ instance }) => ['p-cookieconsent-banner', `p-cookieconsent-${instance.layout()}`, `p-cookieconsent-${instance.resolvedPosition()}`],
    content: 'p-cookieconsent-content',
    title: 'p-cookieconsent-title',
    message: 'p-cookieconsent-message',
    policyLink: 'p-cookieconsent-policy-link',
    actions: 'p-cookieconsent-actions',
    button: 'p-cookieconsent-button',
    preferences: 'p-cookieconsent-preferences',
    preferencesHeader: 'p-cookieconsent-preferences-header',
    closeButton: 'p-cookieconsent-close-button',
    preferencesContent: 'p-cookieconsent-preferences-content',
    categories: 'p-cookieconsent-categories',
    category: 'p-cookieconsent-category',
    categoryHeader: 'p-cookieconsent-category-header',
    categoryToggle: 'p-cookieconsent-category-toggle',
    categoryToggleIcon: 'p-cookieconsent-category-toggle-icon',
    categoryRequired: 'p-cookieconsent-category-required',
    categoryContent: 'p-cookieconsent-category-content',
    categoryDescription: 'p-cookieconsent-category-description',
    servicesWrapper: 'p-cookieconsent-services-wrapper',
    servicesTable: 'p-cookieconsent-services-table',
    preferencesFooter: 'p-cookieconsent-preferences-footer',
    reopenButton: 'p-cookieconsent-reopen-button',
    reopenIcon: 'p-cookieconsent-reopen-icon'
};

@Injectable()
export class CookieConsentStyle extends BaseStyle {
    name = 'cookieconsent';

    style = style;

    classes = classes;
}

/**
 *
 * CookieConsent asks the visitor for consent per purpose with a banner, a preferences dialog and a stored, revisioned record of the choices.
 *
 * [Live Demo](https://exhaustive-ui.com/cookieconsent/)
 *
 * @module cookieconsentstyle
 *
 */
export enum CookieConsentClasses {
    /**
     * Class name of the root element
     */
    root = 'p-cookieconsent',
    /**
     * Class name of the backdrop
     */
    mask = 'p-cookieconsent-mask',
    /**
     * Class name of the banner
     */
    banner = 'p-cookieconsent-banner',
    /**
     * Class name of the content of the banner
     */
    content = 'p-cookieconsent-content',
    /**
     * Class name of the titles
     */
    title = 'p-cookieconsent-title',
    /**
     * Class name of the messages
     */
    message = 'p-cookieconsent-message',
    /**
     * Class name of the link to the privacy policy
     */
    policyLink = 'p-cookieconsent-policy-link',
    /**
     * Class name of the actions of the banner
     */
    actions = 'p-cookieconsent-actions',
    /**
     * Class name of the buttons
     */
    button = 'p-cookieconsent-button',
    /**
     * Class name of the preferences dialog
     */
    preferences = 'p-cookieconsent-preferences',
    /**
     * Class name of the header of the preferences
     */
    preferencesHeader = 'p-cookieconsent-preferences-header',
    /**
     * Class name of the close button of the preferences
     */
    closeButton = 'p-cookieconsent-close-button',
    /**
     * Class name of the body of the preferences
     */
    preferencesContent = 'p-cookieconsent-preferences-content',
    /**
     * Class name of the list of categories
     */
    categories = 'p-cookieconsent-categories',
    /**
     * Class name of a category
     */
    category = 'p-cookieconsent-category',
    /**
     * Class name of the header of a category
     */
    categoryHeader = 'p-cookieconsent-category-header',
    /**
     * Class name of the button that shows the details of a category
     */
    categoryToggle = 'p-cookieconsent-category-toggle',
    /**
     * Class name of the "always active" text of a required category
     */
    categoryRequired = 'p-cookieconsent-category-required',
    /**
     * Class name of the details of a category
     */
    categoryContent = 'p-cookieconsent-category-content',
    /**
     * Class name of the table of services
     */
    servicesTable = 'p-cookieconsent-services-table',
    /**
     * Class name of the footer of the preferences
     */
    preferencesFooter = 'p-cookieconsent-preferences-footer',
    /**
     * Class name of the reopen button
     */
    reopenButton = 'p-cookieconsent-reopen-button'
}

export interface CookieConsentStyle extends BaseStyle {}
