import { Injectable } from '@angular/core';
import { style as commandpalette_style } from '@exhaustive-ui/styles/commandpalette';
import { BaseStyle } from '@exhaustive-ui/core/base';

const style = /*css*/ `
${commandpalette_style}
`;

const classes = {
    root: ({ instance }) => ['p-commandpalette p-component', { 'p-commandpalette-inline': instance.inline() }],
    dialog: 'p-commandpalette-dialog',
    mask: 'p-commandpalette-mask',
    panel: 'p-commandpalette-panel',
    breadcrumb: 'p-commandpalette-breadcrumb',
    breadcrumbList: 'p-commandpalette-breadcrumb-list',
    breadcrumbItem: 'p-commandpalette-breadcrumb-item',
    breadcrumbButton: 'p-commandpalette-breadcrumb-button',
    breadcrumbCurrent: 'p-commandpalette-breadcrumb-current',
    breadcrumbSeparator: 'p-commandpalette-breadcrumb-separator',
    search: 'p-commandpalette-search',
    searchIcon: 'p-commandpalette-search-icon',
    input: 'p-commandpalette-input',
    loaderIcon: 'p-commandpalette-loader-icon',
    listContainer: 'p-commandpalette-list-container',
    list: 'p-commandpalette-list',
    group: 'p-commandpalette-group',
    groupHeading: 'p-commandpalette-group-heading',
    groupItems: 'p-commandpalette-group-items',
    option: ({ instance, option }) => ({
        'p-commandpalette-option': true,
        'p-focus': instance.activeIndex() === option.index,
        'p-disabled': option.disabled
    }),
    optionIcon: 'p-commandpalette-option-icon',
    optionContent: 'p-commandpalette-option-content',
    optionLabel: 'p-commandpalette-option-label',
    optionDescription: 'p-commandpalette-option-description',
    optionShortcut: 'p-commandpalette-option-shortcut',
    optionChevron: 'p-commandpalette-option-chevron',
    highlight: 'p-commandpalette-highlight',
    kbd: 'p-commandpalette-kbd',
    emptyMessage: 'p-commandpalette-empty-message',
    loader: 'p-commandpalette-loader',
    footer: 'p-commandpalette-footer',
    hint: 'p-commandpalette-hint'
};

@Injectable()
export class CommandPaletteStyle extends BaseStyle {
    name = 'commandpalette';

    style = style;

    classes = classes;
}

/**
 *
 * CommandPalette is a command menu opened with a keyboard shortcut, with fuzzy search, groups and nested pages.
 *
 * [Live Demo](https://exhaustive-ui.com/commandpalette/)
 *
 * @module commandpalettestyle
 *
 */
export enum CommandPaletteClasses {
    /**
     * Class name of the root element
     */
    root = 'p-commandpalette',
    /**
     * Class name of the dialog of the modal mode
     */
    dialog = 'p-commandpalette-dialog',
    /**
     * Class name of the mask of the modal mode
     */
    mask = 'p-commandpalette-mask',
    /**
     * Class name of the panel element
     */
    panel = 'p-commandpalette-panel',
    /**
     * Class name of the breadcrumb of the nested pages
     */
    breadcrumb = 'p-commandpalette-breadcrumb',
    /**
     * Class name of the search row
     */
    search = 'p-commandpalette-search',
    /**
     * Class name of the search input
     */
    input = 'p-commandpalette-input',
    /**
     * Class name of the list container element
     */
    listContainer = 'p-commandpalette-list-container',
    /**
     * Class name of the listbox element
     */
    list = 'p-commandpalette-list',
    /**
     * Class name of a group element
     */
    group = 'p-commandpalette-group',
    /**
     * Class name of a group heading
     */
    groupHeading = 'p-commandpalette-group-heading',
    /**
     * Class name of an option element
     */
    option = 'p-commandpalette-option',
    /**
     * Class name of the matched characters of a label
     */
    highlight = 'p-commandpalette-highlight',
    /**
     * Class name of a key of a shortcut hint
     */
    kbd = 'p-commandpalette-kbd',
    /**
     * Class name of the empty message element
     */
    emptyMessage = 'p-commandpalette-empty-message',
    /**
     * Class name of the footer element
     */
    footer = 'p-commandpalette-footer'
}

export interface CommandPaletteStyle extends BaseStyle {}
