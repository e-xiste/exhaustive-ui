import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/smartpastebutton';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => ['p-smartpastebutton p-component', { 'p-smartpastebutton-busy': instance.busy(), 'p-smartpastebutton-error': instance.status() === 'error' }],
    button: 'p-smartpastebutton-button',
    icon: 'p-smartpastebutton-icon',
    error: 'p-smartpastebutton-error-message',
    dialog: 'p-smartpastebutton-dialog p-component',
    dialogTitle: 'p-smartpastebutton-dialog-title',
    dialogDescription: 'p-smartpastebutton-dialog-description',
    pasteInput: 'p-smartpastebutton-paste-input',
    previewList: 'p-smartpastebutton-preview-list',
    previewItem: 'p-smartpastebutton-preview-item',
    previewLabel: 'p-smartpastebutton-preview-label',
    previewValue: 'p-smartpastebutton-preview-value',
    dialogFooter: 'p-smartpastebutton-dialog-footer'
};

@Injectable()
export class SmartPasteButtonStyle extends BaseStyle {
    name = 'smartpastebutton';

    style = style;

    classes = classes;
}

/**
 *
 * SmartPasteButton fills a form from the text of the clipboard with the model of your choice.
 *
 * [Live Demo](https://exhaustive-ui.com/smartpastebutton/)
 *
 * @module smartpastebuttonstyle
 *
 */
export enum SmartPasteButtonClasses {
    /**
     * Class name of the root element
     */
    root = 'p-smartpastebutton',
    /**
     * Class name of the root element while the form is filled
     */
    busy = 'p-smartpastebutton-busy',
    /**
     * Class name of the root element after an error
     */
    error = 'p-smartpastebutton-error',
    /**
     * Class name of the button element
     */
    button = 'p-smartpastebutton-button',
    /**
     * Class name of the icon element
     */
    icon = 'p-smartpastebutton-icon',
    /**
     * Class name of the error message
     */
    errorMessage = 'p-smartpastebutton-error-message',
    /**
     * Class name of the dialog
     */
    dialog = 'p-smartpastebutton-dialog',
    /**
     * Class name of the title of the dialog
     */
    dialogTitle = 'p-smartpastebutton-dialog-title',
    /**
     * Class name of the text under the title of the dialog
     */
    dialogDescription = 'p-smartpastebutton-dialog-description',
    /**
     * Class name of the textarea where the text is pasted
     */
    pasteInput = 'p-smartpastebutton-paste-input',
    /**
     * Class name of the list of values to check
     */
    previewList = 'p-smartpastebutton-preview-list',
    /**
     * Class name of a value to check
     */
    previewItem = 'p-smartpastebutton-preview-item',
    /**
     * Class name of the label of a value to check
     */
    previewLabel = 'p-smartpastebutton-preview-label',
    /**
     * Class name of a value to check
     */
    previewValue = 'p-smartpastebutton-preview-value',
    /**
     * Class name of the buttons of the dialog
     */
    dialogFooter = 'p-smartpastebutton-dialog-footer'
}

export interface SmartPasteButtonStyle extends BaseStyle {}
