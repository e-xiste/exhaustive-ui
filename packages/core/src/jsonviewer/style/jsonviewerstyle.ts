import { Injectable } from '@angular/core';
import { style as jsonviewer_style } from '@exhaustive-ui/styles/jsonviewer';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => ['p-jsonviewer p-component', { 'p-jsonviewer-filtering': !!instance.query() }],
    toolbar: 'p-jsonviewer-toolbar',
    toolbarEnd: 'p-jsonviewer-toolbar-end',
    filter: 'p-jsonviewer-filter',
    filterIcon: 'p-jsonviewer-filter-icon',
    filterInput: 'p-jsonviewer-filter-input',
    matchCount: 'p-jsonviewer-match-count',
    toolbarButton: ({ iconOnly }) => ['p-jsonviewer-toolbar-button', { 'p-jsonviewer-toolbar-button-icon-only': iconOnly }],
    toolbarIcon: 'p-jsonviewer-toolbar-icon',
    tree: 'p-jsonviewer-tree',
    node: ({ row, match, current }) => [
        'p-jsonviewer-node',
        {
            'p-jsonviewer-node-expanded': row.expanded,
            'p-jsonviewer-node-leaf': !row.expandable,
            'p-jsonviewer-node-group': !!row.range,
            'p-jsonviewer-node-match': match,
            'p-jsonviewer-node-current-match': current
        }
    ],
    toggler: ({ row }) => ['p-jsonviewer-toggler', { 'p-jsonviewer-toggler-expanded': row.expanded }],
    togglerIcon: 'p-jsonviewer-toggler-icon',
    nodeContent: 'p-jsonviewer-node-content',
    key: 'p-jsonviewer-key',
    separator: 'p-jsonviewer-separator',
    value: ({ type }) => `p-jsonviewer-value p-jsonviewer-value-${type}`,
    summary: 'p-jsonviewer-summary',
    range: 'p-jsonviewer-range',
    moreButton: 'p-jsonviewer-more-button',
    actions: 'p-jsonviewer-actions',
    copyButton: ({ copied }) => ['p-jsonviewer-copy-button', { 'p-jsonviewer-copy-button-copied': copied }],
    copyIcon: 'p-jsonviewer-copy-icon',
    highlight: 'p-jsonviewer-highlight',
    error: 'p-jsonviewer-error',
    errorTitle: 'p-jsonviewer-error-title',
    errorMessage: 'p-jsonviewer-error-message',
    errorPosition: 'p-jsonviewer-error-position',
    errorExcerpt: 'p-jsonviewer-error-excerpt',
    errorMark: 'p-jsonviewer-error-mark',
    emptyMessage: 'p-jsonviewer-empty-message'
};

@Injectable()
export class JsonViewerStyle extends BaseStyle {
    name = 'jsonviewer';

    style = jsonviewer_style;

    classes = classes;
}

/**
 *
 * JsonViewer shows any JSON value as a read-only, collapsible tree with typed colours, search, copy of values and paths, and large values split into pages.
 *
 * [Live Demo](https://exhaustive-ui.com/jsonviewer/)
 *
 * @module jsonviewerstyle
 *
 */
export enum JsonViewerClasses {
    /**
     * Class name of the root element
     */
    root = 'p-jsonviewer',
    /**
     * Class name of the root element during a search
     */
    filtering = 'p-jsonviewer-filtering',
    /**
     * Class name of the toolbar
     */
    toolbar = 'p-jsonviewer-toolbar',
    /**
     * Class name of the search field
     */
    filter = 'p-jsonviewer-filter',
    /**
     * Class name of the search input
     */
    filterInput = 'p-jsonviewer-filter-input',
    /**
     * Class name of the number of matches
     */
    matchCount = 'p-jsonviewer-match-count',
    /**
     * Class name of the toolbar buttons
     */
    toolbarButton = 'p-jsonviewer-toolbar-button',
    /**
     * Class name of the tree
     */
    tree = 'p-jsonviewer-tree',
    /**
     * Class name of the tree items
     */
    node = 'p-jsonviewer-node',
    /**
     * Class name of an expanded tree item
     */
    nodeExpanded = 'p-jsonviewer-node-expanded',
    /**
     * Class name of a tree item that matches the search
     */
    nodeMatch = 'p-jsonviewer-node-match',
    /**
     * Class name of the current match
     */
    nodeCurrentMatch = 'p-jsonviewer-node-current-match',
    /**
     * Class name of the expand and collapse icon
     */
    toggler = 'p-jsonviewer-toggler',
    /**
     * Class name of the keys
     */
    key = 'p-jsonviewer-key',
    /**
     * Class name of the values, followed by p-jsonviewer-value-string, -number, -boolean, -null and the other types
     */
    value = 'p-jsonviewer-value',
    /**
     * Class name of the summaries of objects and arrays
     */
    summary = 'p-jsonviewer-summary',
    /**
     * Class name of the label of a group of children
     */
    range = 'p-jsonviewer-range',
    /**
     * Class name of the show more button of a long string
     */
    moreButton = 'p-jsonviewer-more-button',
    /**
     * Class name of the container of the copy buttons
     */
    actions = 'p-jsonviewer-actions',
    /**
     * Class name of the copy buttons
     */
    copyButton = 'p-jsonviewer-copy-button',
    /**
     * Class name of the highlighted parts of the matches
     */
    highlight = 'p-jsonviewer-highlight',
    /**
     * Class name of the parse error
     */
    error = 'p-jsonviewer-error',
    /**
     * Class name of the message shown without value
     */
    emptyMessage = 'p-jsonviewer-empty-message'
}
