import { Injectable } from '@angular/core';
import { style as filterbuilder_style } from '@exhaustive-ui/styles/filterbuilder';
import { BaseStyle } from '@exhaustive-ui/core/base';

const style = /*css*/ `
    ${filterbuilder_style}
`;

const classes = {
    root: ({ instance }) => [
        'p-filterbuilder p-component',
        {
            'p-invalid': instance.$invalid(),
            'p-disabled': instance.$disabled(),
            'p-focus': instance.focused(),
            'p-filterbuilder-sm': instance.size() === 'small',
            'p-filterbuilder-lg': instance.size() === 'large'
        }
    ],
    group: ({ depth, negated }) => ['p-filterbuilder-group', { 'p-filterbuilder-group-root': depth === 1, 'p-filterbuilder-group-negated': negated }],
    groupHeader: 'p-filterbuilder-group-header',
    notButton: 'p-filterbuilder-not-button',
    pcLogic: 'p-filterbuilder-logic',
    groupActions: 'p-filterbuilder-group-actions',
    groupContent: 'p-filterbuilder-group-content',
    item: 'p-filterbuilder-item',
    connector: 'p-filterbuilder-connector',
    rule: ({ invalid }) => ['p-filterbuilder-rule', { 'p-filterbuilder-rule-invalid': invalid }],
    pcField: 'p-filterbuilder-field',
    pcOperator: 'p-filterbuilder-operator',
    value: ({ range }) => ['p-filterbuilder-value', { 'p-filterbuilder-value-range': range }],
    editor: 'p-filterbuilder-editor',
    switch: 'p-filterbuilder-switch',
    rangeSeparator: 'p-filterbuilder-range-separator',
    ruleActions: 'p-filterbuilder-rule-actions',
    actionButton: 'p-filterbuilder-action-button',
    ruleMessage: 'p-filterbuilder-rule-message',
    emptyMessage: 'p-filterbuilder-empty-message'
};

@Injectable()
export class FilterBuilderStyle extends BaseStyle {
    name = 'filterbuilder';

    style = style;

    classes = classes;
}

/**
 *
 * FilterBuilder builds a filter as a tree of conditions: groups joined by AND or OR holding rules and sub-groups.
 *
 * [Live Demo](https://exhaustive-ui.com/filterbuilder/)
 *
 * @module filterbuilderstyle
 *
 */
export enum FilterBuilderClasses {
    /**
     * Class name of the root element
     */
    root = 'p-filterbuilder',
    /**
     * Class name of a group
     */
    group = 'p-filterbuilder-group',
    /**
     * Class name of the header of a group
     */
    groupHeader = 'p-filterbuilder-group-header',
    /**
     * Class name of the NOT toggle of a group
     */
    notButton = 'p-filterbuilder-not-button',
    /**
     * Class name of the logic SelectButton of a group
     */
    pcLogic = 'p-filterbuilder-logic',
    /**
     * Class name of the actions of a group
     */
    groupActions = 'p-filterbuilder-group-actions',
    /**
     * Class name of the list of the items of a group
     */
    groupContent = 'p-filterbuilder-group-content',
    /**
     * Class name of an item of a group
     */
    item = 'p-filterbuilder-item',
    /**
     * Class name of the AND / OR label between the items of a group
     */
    connector = 'p-filterbuilder-connector',
    /**
     * Class name of a rule
     */
    rule = 'p-filterbuilder-rule',
    /**
     * Class name of the field Select of a rule
     */
    pcField = 'p-filterbuilder-field',
    /**
     * Class name of the operator Select of a rule
     */
    pcOperator = 'p-filterbuilder-operator',
    /**
     * Class name of the value editors of a rule
     */
    value = 'p-filterbuilder-value',
    /**
     * Class name of a value editor
     */
    editor = 'p-filterbuilder-editor',
    /**
     * Class name of the ToggleSwitch of a boolean value and its text
     */
    switch = 'p-filterbuilder-switch',
    /**
     * Class name of the word between the two editors of a between operator
     */
    rangeSeparator = 'p-filterbuilder-range-separator',
    /**
     * Class name of the actions of a rule
     */
    ruleActions = 'p-filterbuilder-rule-actions',
    /**
     * Class name of an action button
     */
    actionButton = 'p-filterbuilder-action-button',
    /**
     * Class name of the message of an incomplete rule
     */
    ruleMessage = 'p-filterbuilder-rule-message',
    /**
     * Class name of the message of the empty root group
     */
    emptyMessage = 'p-filterbuilder-empty-message'
}

export interface FilterBuilderStyle extends BaseStyle {}
