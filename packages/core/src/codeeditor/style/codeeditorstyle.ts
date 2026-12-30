import { Injectable } from '@angular/core';
import { BaseStyle } from '@exhaustive-ui/core/base';
import { style as codeeditor_style } from '@exhaustive-ui/styles/codeeditor';

const classes = {
    root: ({ instance }) => [
        'p-codeeditor p-component',
        {
            'p-codeeditor-filled': instance.$variant() === 'filled',
            'p-codeeditor-sm': instance.size() === 'small',
            'p-codeeditor-lg': instance.size() === 'large',
            'p-codeeditor-focus': instance.focused(),
            'p-codeeditor-readonly': instance.readonly(),
            'p-invalid': instance.$invalid(),
            'p-disabled': instance.$disabled()
        }
    ],
    toolbar: 'p-codeeditor-toolbar',
    languageSelect: 'p-codeeditor-select',
    separator: 'p-codeeditor-separator',
    spacer: 'p-codeeditor-spacer',
    button: ({ active, iconOnly, outlined, primary, small }) => [
        'p-codeeditor-button',
        {
            'p-codeeditor-button-active': active,
            'p-codeeditor-button-icon-only': iconOnly,
            'p-codeeditor-button-outlined': outlined,
            'p-codeeditor-button-primary': primary,
            'p-codeeditor-button-small': small
        }
    ],
    buttonIcon: 'p-codeeditor-button-icon',
    searchBar: 'p-codeeditor-bar p-codeeditor-search',
    aiBar: 'p-codeeditor-bar p-codeeditor-ai',
    barRow: ({ fixed }) => ['p-codeeditor-bar-row', { 'p-codeeditor-bar-row-fixed': fixed }],
    barGroup: 'p-codeeditor-bar-group',
    input: ({ grow }) => ['p-codeeditor-input', { 'p-codeeditor-input-grow': grow }],
    matchCount: 'p-codeeditor-match-count',
    aiTitle: 'p-codeeditor-ai-title',
    aiPrompt: 'p-codeeditor-ai-prompt',
    aiError: 'p-codeeditor-ai-error',
    aiPreview: 'p-codeeditor-ai-preview',
    editor: 'p-codeeditor-editor',
    plainText: 'p-codeeditor-plain',
    plainGutter: ({ instance }) => ['p-codeeditor-plain-gutter', { 'p-codeeditor-plain-gutter-numbers': instance.lineNumbers(), 'p-codeeditor-plain-gutter-fold': instance.foldable() }],
    plainCode: ({ instance }) => ['p-codeeditor-plain-code', { 'p-codeeditor-plain-wrap': instance.wrap(), 'p-codeeditor-plain-placeholder': !instance.value() }],
    textarea: 'p-codeeditor-textarea',
    loadError: 'p-codeeditor-load-error',
    problems: 'p-codeeditor-problems',
    problem: 'p-codeeditor-problem',
    problemIcon: ({ severity }) => ['p-codeeditor-problem-icon', `p-codeeditor-problem-${severity}`],
    problemMessage: 'p-codeeditor-problem-message',
    problemLine: 'p-codeeditor-problem-line',
    statusBar: 'p-codeeditor-status-bar',
    position: 'p-codeeditor-position',
    problemCount: 'p-codeeditor-problem-count',
    status: 'p-codeeditor-status',
    help: 'p-codeeditor-help'
};

@Injectable()
export class CodeEditorStyle extends BaseStyle {
    name = 'codeeditor';

    style = codeeditor_style;

    classes = classes;
}

/**
 *
 * CodeEditor is a code editor for forms and back offices, built on CodeMirror, with completion, problems, search and an AI assistant.
 *
 * [Live Demo](https://exhaustive-ui.com/codeeditor/)
 *
 * @module codeeditorstyle
 *
 */
export enum CodeEditorClasses {
    /**
     * Class name of the root element
     */
    root = 'p-codeeditor',
    /**
     * Class name of the toolbar element
     */
    toolbar = 'p-codeeditor-toolbar',
    /**
     * Class name of the language select
     */
    languageSelect = 'p-codeeditor-select',
    /**
     * Class name of the separator element
     */
    separator = 'p-codeeditor-separator',
    /**
     * Class name of a button
     */
    button = 'p-codeeditor-button',
    /**
     * Class name of the icon of a button
     */
    buttonIcon = 'p-codeeditor-button-icon',
    /**
     * Class name of the search bar
     */
    searchBar = 'p-codeeditor-search',
    /**
     * Class name of the AI bar
     */
    aiBar = 'p-codeeditor-ai',
    /**
     * Class name of a text field
     */
    input = 'p-codeeditor-input',
    /**
     * Class name of the number of matches
     */
    matchCount = 'p-codeeditor-match-count',
    /**
     * Class name of the code received while a proposal is being written
     */
    aiPreview = 'p-codeeditor-ai-preview',
    /**
     * Class name of the area that holds the code
     */
    editor = 'p-codeeditor-editor',
    /**
     * Class name of the plain text shown until the editor is loaded
     */
    plainText = 'p-codeeditor-plain',
    /**
     * Class name of the textarea that replaces the editor when it cannot be loaded
     */
    textarea = 'p-codeeditor-textarea',
    /**
     * Class name of the message shown when the editor cannot be loaded
     */
    loadError = 'p-codeeditor-load-error',
    /**
     * Class name of the problems panel
     */
    problems = 'p-codeeditor-problems',
    /**
     * Class name of a problem
     */
    problem = 'p-codeeditor-problem',
    /**
     * Class name of the icon of a problem
     */
    problemIcon = 'p-codeeditor-problem-icon',
    /**
     * Class name of the status bar
     */
    statusBar = 'p-codeeditor-status-bar',
    /**
     * Class name of the line and column of the caret
     */
    position = 'p-codeeditor-position',
    /**
     * Class name of the last action of the status bar
     */
    status = 'p-codeeditor-status',
    /**
     * Class name of the help about the Tab key
     */
    help = 'p-codeeditor-help'
}

export interface CodeEditorStyle extends BaseStyle {}
