import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/inlineaiassist';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => ['p-inlineaiassist p-component', { 'p-inlineaiassist-open': instance.visible() }],
    triggerButton: 'p-inlineaiassist-trigger-button',
    icon: 'p-inlineaiassist-icon',
    selectionButton: 'p-inlineaiassist-selection-button',
    panel: ({ instance }) => ['p-inlineaiassist-panel p-component', { 'p-inlineaiassist-panel-busy': instance.busy() }],
    promptBox: 'p-inlineaiassist-prompt-box',
    promptIcon: 'p-inlineaiassist-prompt-icon',
    prompt: 'p-inlineaiassist-prompt',
    list: 'p-inlineaiassist-list',
    option: ({ focused, custom }) => ['p-inlineaiassist-option', { 'p-focus': focused, 'p-inlineaiassist-option-custom': custom }],
    result: 'p-inlineaiassist-result',
    resultTitle: 'p-inlineaiassist-result-title',
    preview: ({ instance }) => ['p-inlineaiassist-preview', { 'p-inlineaiassist-preview-streaming': instance.status() === 'streaming' || instance.status() === 'loading' }],
    error: 'p-inlineaiassist-error',
    footer: 'p-inlineaiassist-footer'
};

@Injectable()
export class InlineAIAssistStyle extends BaseStyle {
    name = 'inlineaiassist';

    style = style;

    classes = classes;
}

/**
 *
 * InlineAIAssist rewrites the selected text of a field with the model of your choice.
 *
 * [Live Demo](https://exhaustive-ui.com/inlineaiassist/)
 *
 * @module inlineaiassiststyle
 *
 */
export enum InlineAIAssistClasses {
    /**
     * Class name of the root element
     */
    root = 'p-inlineaiassist',
    /**
     * Class name of the root element while the panel is open
     */
    open = 'p-inlineaiassist-open',
    /**
     * Class name of the button that opens the assistant
     */
    triggerButton = 'p-inlineaiassist-trigger-button',
    /**
     * Class name of the icons
     */
    icon = 'p-inlineaiassist-icon',
    /**
     * Class name of the small button shown next to a selection
     */
    selectionButton = 'p-inlineaiassist-selection-button',
    /**
     * Class name of the panel
     */
    panel = 'p-inlineaiassist-panel',
    /**
     * Class name of the panel while a text is generated
     */
    panelBusy = 'p-inlineaiassist-panel-busy',
    /**
     * Class name of the element around the prompt input
     */
    promptBox = 'p-inlineaiassist-prompt-box',
    /**
     * Class name of the icon of the prompt input
     */
    promptIcon = 'p-inlineaiassist-prompt-icon',
    /**
     * Class name of the prompt input
     */
    prompt = 'p-inlineaiassist-prompt',
    /**
     * Class name of the list of actions
     */
    list = 'p-inlineaiassist-list',
    /**
     * Class name of an action
     */
    option = 'p-inlineaiassist-option',
    /**
     * Class name of the option that sends the free prompt
     */
    optionCustom = 'p-inlineaiassist-option-custom',
    /**
     * Class name of the result area
     */
    result = 'p-inlineaiassist-result',
    /**
     * Class name of the title of the result
     */
    resultTitle = 'p-inlineaiassist-result-title',
    /**
     * Class name of the preview of the new text
     */
    preview = 'p-inlineaiassist-preview',
    /**
     * Class name of the preview while the text streams
     */
    previewStreaming = 'p-inlineaiassist-preview-streaming',
    /**
     * Class name of the error message
     */
    error = 'p-inlineaiassist-error',
    /**
     * Class name of the buttons under the result
     */
    footer = 'p-inlineaiassist-footer'
}

export interface InlineAIAssistStyle extends BaseStyle {}
