import { Injectable } from '@angular/core';
import { style as signaturepad_style } from '@exhaustive-ui/styles/signaturepad';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-signaturepad p-component',
        {
            'p-signaturepad-empty': instance.isEmpty(),
            'p-signaturepad-typing': instance.mode() === 'type',
            'p-signaturepad-fluid': instance.hasFluid,
            'p-signaturepad-filled': instance.$variant() === 'filled',
            'p-signaturepad-sm': instance.size() === 'small',
            'p-signaturepad-lg': instance.size() === 'large',
            'p-signaturepad-invalid': instance.$invalid(),
            'p-signaturepad-readonly': instance.readonly(),
            'p-signaturepad-disabled': instance.$disabled()
        }
    ],
    tabList: 'p-signaturepad-tablist',
    tab: ({ instance, tab }) => ['p-signaturepad-tab', { 'p-signaturepad-tab-active': instance.mode() === tab }],
    panel: 'p-signaturepad-panel',
    pad: ({ instance }) => ['p-signaturepad-pad', { 'p-signaturepad-pad-drawing': instance.drawing(), 'p-signaturepad-pad-pointer-focus': instance.pointerFocus() }],
    canvas: 'p-signaturepad-canvas',
    placeholder: 'p-signaturepad-placeholder',
    baseline: 'p-signaturepad-baseline',
    typedField: 'p-signaturepad-typed-field',
    typedLabel: 'p-signaturepad-typed-label',
    typedInput: 'p-signaturepad-typed-input',
    toolbar: 'p-signaturepad-toolbar',
    button: ({ action }) => ['p-signaturepad-button', `p-signaturepad-${action}`],
    buttonIcon: ({ action }) => ['p-signaturepad-button-icon', { 'p-signaturepad-button-icon-flip': action === 'undo' || action === 'redo' }],
    buttonLabel: 'p-signaturepad-button-label'
};

@Injectable()
export class SignaturePadStyle extends BaseStyle {
    name = 'signaturepad';

    style = signaturepad_style;

    classes = classes;
}

/**
 *
 * SignaturePad captures a handwritten signature, drawn with a pointer or typed.
 *
 * [Live Demo](https://exhaustive-ui.com/signaturepad/)
 *
 * @module signaturepadstyle
 *
 */
export enum SignaturePadClasses {
    /**
     * Class name of the root element
     */
    root = 'p-signaturepad',
    /**
     * Class name of the list of the drawing modes
     */
    tabList = 'p-signaturepad-tablist',
    /**
     * Class name of a drawing mode tab
     */
    tab = 'p-signaturepad-tab',
    /**
     * Class name of the panel
     */
    panel = 'p-signaturepad-panel',
    /**
     * Class name of the drawing surface
     */
    pad = 'p-signaturepad-pad',
    /**
     * Class name of the canvas
     */
    canvas = 'p-signaturepad-canvas',
    /**
     * Class name of the text of the empty pad
     */
    placeholder = 'p-signaturepad-placeholder',
    /**
     * Class name of the line under the signature
     */
    baseline = 'p-signaturepad-baseline',
    /**
     * Class name of the field of the typed signature
     */
    typedField = 'p-signaturepad-typed-field',
    /**
     * Class name of the label of the typed signature input
     */
    typedLabel = 'p-signaturepad-typed-label',
    /**
     * Class name of the typed signature input
     */
    typedInput = 'p-signaturepad-typed-input',
    /**
     * Class name of the toolbar
     */
    toolbar = 'p-signaturepad-toolbar',
    /**
     * Class name of a toolbar button
     */
    button = 'p-signaturepad-button',
    /**
     * Class name of the icon of a toolbar button
     */
    buttonIcon = 'p-signaturepad-button-icon',
    /**
     * Class name of the label of a toolbar button
     */
    buttonLabel = 'p-signaturepad-button-label'
}

export interface SignaturePadStyle extends BaseStyle {}
