import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/emojipicker';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-emojipicker p-component',
        {
            'p-emojipicker-loading': instance.status() === 'loading',
            'p-emojipicker-searching': instance.searching()
        }
    ],
    header: 'p-emojipicker-header',
    search: 'p-emojipicker-search',
    searchIcon: 'p-emojipicker-search-icon',
    searchInput: 'p-emojipicker-search-input',
    clearButton: 'p-emojipicker-clear-button',
    skinToneButton: 'p-emojipicker-skin-tone-button',
    skinTones: 'p-emojipicker-skin-tones',
    skinTone: ({ checked }) => ['p-emojipicker-skin-tone', { 'p-emojipicker-skin-tone-checked': checked }],
    tabList: 'p-emojipicker-tab-list',
    tab: ({ selected }) => ['p-emojipicker-tab', { 'p-emojipicker-tab-selected': selected }],
    tabIcon: 'p-emojipicker-tab-icon',
    viewport: 'p-emojipicker-viewport',
    grid: 'p-emojipicker-grid',
    section: 'p-emojipicker-section',
    heading: 'p-emojipicker-heading',
    row: 'p-emojipicker-row',
    cell: ({ active }) => ['p-emojipicker-cell', { 'p-emojipicker-cell-active': active }],
    emoji: 'p-emojipicker-emoji',
    loading: 'p-emojipicker-loading-state',
    loadingIcon: 'p-emojipicker-loading-icon',
    emptyMessage: 'p-emojipicker-empty-message',
    preview: 'p-emojipicker-preview',
    previewEmoji: 'p-emojipicker-preview-emoji',
    previewText: 'p-emojipicker-preview-text',
    previewLabel: 'p-emojipicker-preview-label',
    previewShortcode: 'p-emojipicker-preview-shortcode',
    probe: 'p-emojipicker-probe'
};

@Injectable()
export class EmojiPickerStyle extends BaseStyle {
    name = 'emojipicker';

    style = style;

    classes = classes;
}

/**
 *
 * EmojiPicker shows the emojis by category with a search, skin tones, frequently used emojis and a preview, in a keyboard accessible grid.
 *
 * [Live Demo](https://exhaustive-ui.com/emojipicker/)
 *
 * @module emojipickerstyle
 *
 */
export enum EmojiPickerClasses {
    /**
     * Class name of the root element
     */
    root = 'p-emojipicker',
    /**
     * Class name of the root element while the emojis load
     */
    loading = 'p-emojipicker-loading',
    /**
     * Class name of the root element during a search
     */
    searching = 'p-emojipicker-searching',
    /**
     * Class name of the header element
     */
    header = 'p-emojipicker-header',
    /**
     * Class name of the search element
     */
    search = 'p-emojipicker-search',
    /**
     * Class name of the search icon element
     */
    searchIcon = 'p-emojipicker-search-icon',
    /**
     * Class name of the search input element
     */
    searchInput = 'p-emojipicker-search-input',
    /**
     * Class name of the clear button element
     */
    clearButton = 'p-emojipicker-clear-button',
    /**
     * Class name of the skin tone button element
     */
    skinToneButton = 'p-emojipicker-skin-tone-button',
    /**
     * Class name of the skin tones element
     */
    skinTones = 'p-emojipicker-skin-tones',
    /**
     * Class name of a skin tone element
     */
    skinTone = 'p-emojipicker-skin-tone',
    /**
     * Class name of the tab list element
     */
    tabList = 'p-emojipicker-tab-list',
    /**
     * Class name of a tab element
     */
    tab = 'p-emojipicker-tab',
    /**
     * Class name of the selected tab element
     */
    tabSelected = 'p-emojipicker-tab-selected',
    /**
     * Class name of a tab icon element
     */
    tabIcon = 'p-emojipicker-tab-icon',
    /**
     * Class name of the viewport element
     */
    viewport = 'p-emojipicker-viewport',
    /**
     * Class name of the grid element
     */
    grid = 'p-emojipicker-grid',
    /**
     * Class name of a section element
     */
    section = 'p-emojipicker-section',
    /**
     * Class name of a heading element
     */
    heading = 'p-emojipicker-heading',
    /**
     * Class name of a row element
     */
    row = 'p-emojipicker-row',
    /**
     * Class name of a cell element
     */
    cell = 'p-emojipicker-cell',
    /**
     * Class name of the cell that has the focus position
     */
    cellActive = 'p-emojipicker-cell-active',
    /**
     * Class name of an emoji element
     */
    emoji = 'p-emojipicker-emoji',
    /**
     * Class name of the loading state element
     */
    loadingState = 'p-emojipicker-loading-state',
    /**
     * Class name of the loading icon element
     */
    loadingIcon = 'p-emojipicker-loading-icon',
    /**
     * Class name of the empty message element
     */
    emptyMessage = 'p-emojipicker-empty-message',
    /**
     * Class name of the preview element
     */
    preview = 'p-emojipicker-preview',
    /**
     * Class name of the preview emoji element
     */
    previewEmoji = 'p-emojipicker-preview-emoji',
    /**
     * Class name of the preview label element
     */
    previewLabel = 'p-emojipicker-preview-label',
    /**
     * Class name of the preview shortcode element
     */
    previewShortcode = 'p-emojipicker-preview-shortcode'
}

export interface EmojiPickerStyle extends BaseStyle {}
