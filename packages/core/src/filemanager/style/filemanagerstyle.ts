import { Injectable } from '@angular/core';
import { style as filemanager_style } from '@exhaustive-ui/styles/filemanager';
import { BaseStyle } from '@exhaustive-ui/core/base';

const style = /*css*/ `
    ${filemanager_style}
`;

const classes = {
    root: ({ instance }) => [
        'p-filemanager p-component',
        {
            'p-filemanager-compact': instance.compact(),
            'p-filemanager-searching': instance.searching()
        }
    ],
    toolbar: 'p-filemanager-toolbar',
    toolbarGroup: 'p-filemanager-toolbar-group',
    toolbarButton: 'p-filemanager-toolbar-button',
    toolbarSpacer: 'p-filemanager-toolbar-spacer',
    icon: ({ kind }) => ['p-filemanager-icon', { [`p-filemanager-icon-${kind}`]: !!kind }],
    search: 'p-filemanager-search',
    searchIcon: 'p-filemanager-search-icon',
    searchInput: 'p-filemanager-search-input',
    searchClear: 'p-filemanager-search-clear',
    sortSelect: 'p-filemanager-sort-select',
    breadcrumb: 'p-filemanager-breadcrumb',
    body: 'p-filemanager-body',
    splitter: 'p-filemanager-splitter',
    tree: 'p-filemanager-tree',
    treeLabel: ({ dropTarget }) => ['p-filemanager-tree-label', { 'p-filemanager-drop-target': dropTarget }],
    main: 'p-filemanager-main',
    content: ({ dropTarget }) => ['p-filemanager-content', { 'p-filemanager-drop-target': dropTarget }],
    loading: 'p-filemanager-loading',
    emptyMessage: 'p-filemanager-empty-message',
    emptyIcon: 'p-filemanager-empty-icon',
    table: 'p-filemanager-table',
    headerCell: ({ field }) => ['p-filemanager-header-cell', `p-filemanager-column-${field}`],
    sortButton: 'p-filemanager-sort-button',
    row: ({ selected, focused, cut, dropTarget }) => ['p-filemanager-row', { 'p-filemanager-item-selected': selected, 'p-filemanager-item-focused': focused, 'p-filemanager-item-cut': cut, 'p-filemanager-drop-target': dropTarget }],
    nameCell: 'p-filemanager-name-cell',
    cell: 'p-filemanager-cell',
    list: ({ view }) => ['p-filemanager-list', `p-filemanager-list-${view}`],
    item: ({ selected, focused, cut, dropTarget }) => ['p-filemanager-item', { 'p-filemanager-item-selected': selected, 'p-filemanager-item-focused': focused, 'p-filemanager-item-cut': cut, 'p-filemanager-drop-target': dropTarget }],
    itemIcon: ({ kind }) => ['p-filemanager-item-icon', `p-filemanager-item-icon-${kind}`],
    thumbnail: 'p-filemanager-thumbnail',
    itemName: 'p-filemanager-item-name',
    itemLocation: 'p-filemanager-item-location',
    itemMeta: 'p-filemanager-item-meta',
    rename: 'p-filemanager-rename',
    renameInput: 'p-filemanager-rename-input',
    renameError: 'p-filemanager-rename-error',
    preview: 'p-filemanager-preview',
    previewMedia: 'p-filemanager-preview-media',
    previewImage: 'p-filemanager-preview-image',
    previewTitle: 'p-filemanager-preview-title',
    previewDetails: 'p-filemanager-preview-details',
    previewEmpty: 'p-filemanager-preview-empty',
    statusBar: 'p-filemanager-status-bar',
    status: 'p-filemanager-status',
    uploads: 'p-filemanager-uploads',
    upload: ({ status }) => ['p-filemanager-upload', `p-filemanager-upload-${status}`],
    uploadName: 'p-filemanager-upload-name',
    uploadBar: 'p-filemanager-upload-bar',
    uploadValue: 'p-filemanager-upload-value',
    uploadCancel: 'p-filemanager-upload-cancel'
};

@Injectable()
export class FileManagerStyle extends BaseStyle {
    name = 'filemanager';

    style = style;

    classes = classes;
}

/**
 *
 * FileManager is a file explorer bound to your own backend through a provider.
 *
 * [Live Demo](https://exhaustive-ui.com/filemanager/)
 *
 * @module filemanagerstyle
 *
 */
export enum FileManagerClasses {
    /**
     * Class name of the root element
     */
    root = 'p-filemanager',
    /**
     * Class name of the toolbar
     */
    toolbar = 'p-filemanager-toolbar',
    /**
     * Class name of a group of buttons of the toolbar
     */
    toolbarGroup = 'p-filemanager-toolbar-group',
    /**
     * Class name of a button of the toolbar
     */
    toolbarButton = 'p-filemanager-toolbar-button',
    /**
     * Class name of the search field
     */
    search = 'p-filemanager-search',
    /**
     * Class name of the search input
     */
    searchInput = 'p-filemanager-search-input',
    /**
     * Class name of the sort select
     */
    sortSelect = 'p-filemanager-sort-select',
    /**
     * Class name of the breadcrumb
     */
    breadcrumb = 'p-filemanager-breadcrumb',
    /**
     * Class name of the body
     */
    body = 'p-filemanager-body',
    /**
     * Class name of the tree of the folders
     */
    tree = 'p-filemanager-tree',
    /**
     * Class name of the content area
     */
    content = 'p-filemanager-content',
    /**
     * Class name of the table of the details view
     */
    table = 'p-filemanager-table',
    /**
     * Class name of a row of the details view
     */
    row = 'p-filemanager-row',
    /**
     * Class name of the listbox of the list and grid views
     */
    list = 'p-filemanager-list',
    /**
     * Class name of an item of the list and grid views
     */
    item = 'p-filemanager-item',
    /**
     * Class name of the icon of an item
     */
    itemIcon = 'p-filemanager-item-icon',
    /**
     * Class name of the name of an item
     */
    itemName = 'p-filemanager-item-name',
    /**
     * Class name of the input of the inline rename
     */
    renameInput = 'p-filemanager-rename-input',
    /**
     * Class name of the message of an empty folder
     */
    emptyMessage = 'p-filemanager-empty-message',
    /**
     * Class name of the details pane
     */
    preview = 'p-filemanager-preview',
    /**
     * Class name of the status bar
     */
    statusBar = 'p-filemanager-status-bar',
    /**
     * Class name of the list of the uploads
     */
    uploads = 'p-filemanager-uploads'
}
