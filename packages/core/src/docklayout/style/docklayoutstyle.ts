import { Injectable } from '@angular/core';
import { BaseStyle } from '@exhaustive-ui/core/base';
import { style as docklayout_style } from '@exhaustive-ui/styles/docklayout';

const classes = {
    root: ({ instance }) => [
        'p-docklayout p-component',
        {
            'p-docklayout-locked': instance.locked(),
            'p-docklayout-stacked': instance.stacked(),
            'p-docklayout-dragging': instance.dragging()
        }
    ],
    area: 'p-docklayout-area',
    group: ({ region, active }) => ['p-docklayout-group', `p-docklayout-group-${region.kind}`, { 'p-docklayout-group-active': active }],
    header: ({ draggable }) => ['p-docklayout-header', { 'p-docklayout-header-draggable': draggable }],
    tabList: 'p-docklayout-tab-list',
    tab: ({ selected, draggable, dragged }) => ['p-docklayout-tab', { 'p-docklayout-tab-active': selected, 'p-docklayout-tab-draggable': draggable, 'p-docklayout-tab-dragged': dragged }],
    tabIcon: 'p-docklayout-tab-icon',
    tabLabel: 'p-docklayout-tab-label',
    tabBadge: 'p-docklayout-tab-badge',
    unsavedMark: 'p-docklayout-unsaved-mark',
    button: 'p-docklayout-button',
    buttonIcon: 'p-docklayout-button-icon',
    panel: ({ kind }) => ['p-docklayout-panel', { [`p-docklayout-panel-${kind}`]: kind }],
    separator: ({ separator }) => ['p-docklayout-separator', `p-docklayout-separator-${separator.direction === 'row' ? 'vertical' : 'horizontal'}`],
    resizeHandle: 'p-docklayout-resize-handle',
    dropIndicator: 'p-docklayout-drop-indicator',
    dragPreview: 'p-docklayout-drag-preview',
    rail: ({ side }) => ['p-docklayout-rail', `p-docklayout-rail-${side}`],
    railButton: 'p-docklayout-rail-button',
    empty: 'p-docklayout-empty',
    emptyButton: 'p-docklayout-empty-button'
};

@Injectable()
export class DockLayoutStyle extends BaseStyle {
    name = 'docklayout';

    style = docklayout_style;

    classes = classes;
}

/**
 *
 * DockLayout arranges the panels of a workspace in tabs, splits, floating windows and edges, and lets the user rearrange them.
 *
 * [Live Demo](https://exhaustive-ui.com/docklayout/)
 *
 * @module docklayoutstyle
 *
 */
export enum DockLayoutClasses {
    /**
     * Class name of the root element
     */
    root = 'p-docklayout',
    /**
     * Class name of the area that holds the groups and the panels
     */
    area = 'p-docklayout-area',
    /**
     * Class name of a group of panels, docked or floating
     */
    group = 'p-docklayout-group',
    /**
     * Class name of the header of a group
     */
    header = 'p-docklayout-header',
    /**
     * Class name of the list of tabs of a group
     */
    tabList = 'p-docklayout-tab-list',
    /**
     * Class name of the tab of a panel
     */
    tab = 'p-docklayout-tab',
    /**
     * Class name of the icon of a tab
     */
    tabIcon = 'p-docklayout-tab-icon',
    /**
     * Class name of the label of a tab
     */
    tabLabel = 'p-docklayout-tab-label',
    /**
     * Class name of the badge of a tab
     */
    tabBadge = 'p-docklayout-tab-badge',
    /**
     * Class name of the mark of the unsaved changes
     */
    unsavedMark = 'p-docklayout-unsaved-mark',
    /**
     * Class name of the buttons of the header of a group
     */
    button = 'p-docklayout-button',
    /**
     * Class name of the icons of the buttons
     */
    buttonIcon = 'p-docklayout-button-icon',
    /**
     * Class name of a panel, the element that holds its content
     */
    panel = 'p-docklayout-panel',
    /**
     * Class name of a separator between two sides of the layout
     */
    separator = 'p-docklayout-separator',
    /**
     * Class name of the handle that resizes a floating window
     */
    resizeHandle = 'p-docklayout-resize-handle',
    /**
     * Class name of the mark that shows where a dragged panel lands
     */
    dropIndicator = 'p-docklayout-drop-indicator',
    /**
     * Class name of the name that follows the pointer during a drag
     */
    dragPreview = 'p-docklayout-drag-preview',
    /**
     * Class name of an edge that holds minimized panels
     */
    rail = 'p-docklayout-rail',
    /**
     * Class name of the button of a minimized panel
     */
    railButton = 'p-docklayout-rail-button',
    /**
     * Class name of the message shown when every panel is closed
     */
    empty = 'p-docklayout-empty',
    /**
     * Class name of the button that restores the layout when every panel is closed
     */
    emptyButton = 'p-docklayout-empty-button'
}

export interface DockLayoutStyle extends BaseStyle {}
