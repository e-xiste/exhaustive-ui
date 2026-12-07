import { Injectable } from '@angular/core';
import { style } from '@exhaustive-ui/styles/treemap';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => ['p-treemap p-component', `p-treemap-color-${instance.colorMode()}`, { 'p-treemap-animated': instance.animate() }],
    breadcrumb: 'p-treemap-breadcrumb',
    breadcrumbList: 'p-treemap-breadcrumb-list',
    breadcrumbItem: 'p-treemap-breadcrumb-item',
    breadcrumbButton: 'p-treemap-breadcrumb-button',
    breadcrumbCurrent: 'p-treemap-breadcrumb-current',
    body: 'p-treemap-body',
    container: ({ instance }) => ['p-treemap-container', { 'p-treemap-transitioning': !!instance.transitionFrom() }],
    tile: ({ tile }) => [
        'p-treemap-tile',
        {
            'p-treemap-tile-group': tile.group,
            'p-treemap-tile-expanded': tile.expanded === true,
            'p-treemap-tile-collapsed': tile.expanded === false,
            'p-treemap-tile-selected': tile.selected,
            'p-treemap-tile-enter': tile.entering,
            'p-treemap-tile-neutral': tile.neutral,
            [`p-treemap-tile-palette-${tile.palette}`]: tile.palette != null,
            [`p-treemap-tile-scale-${tile.scale}`]: tile.scale != null,
            [`p-treemap-tile-${tile.tone}`]: !!tile.background && !!tile.tone
        }
    ],
    header: 'p-treemap-header',
    content: 'p-treemap-content',
    label: 'p-treemap-label',
    value: 'p-treemap-value',
    tooltip: 'p-treemap-tooltip',
    tooltipLabel: 'p-treemap-tooltip-label',
    empty: 'p-treemap-empty'
};

@Injectable()
export class TreemapStyle extends BaseStyle {
    name = 'treemap';

    style = style;

    classes = classes;
}

/**
 *
 * Treemap displays a hierarchy as nested rectangles whose areas are proportional to their values, with drill down, a breadcrumb, colors and a tooltip.
 *
 * [Live Demo](https://exhaustive-ui.com/treemap/)
 *
 * @module treemapstyle
 *
 */
export enum TreemapClasses {
    /**
     * Class name of the root element
     */
    root = 'p-treemap',
    /**
     * Class name of the breadcrumb navigation
     */
    breadcrumb = 'p-treemap-breadcrumb',
    /**
     * Class name of the list of the breadcrumb
     */
    breadcrumbList = 'p-treemap-breadcrumb-list',
    /**
     * Class name of an item of the breadcrumb
     */
    breadcrumbItem = 'p-treemap-breadcrumb-item',
    /**
     * Class name of the button of an ancestor in the breadcrumb
     */
    breadcrumbButton = 'p-treemap-breadcrumb-button',
    /**
     * Class name of the current level in the breadcrumb
     */
    breadcrumbCurrent = 'p-treemap-breadcrumb-current',
    /**
     * Class name of the element that holds the tiles and the tooltip
     */
    body = 'p-treemap-body',
    /**
     * Class name of the element with the tree role
     */
    container = 'p-treemap-container',
    /**
     * Class name of a tile
     */
    tile = 'p-treemap-tile',
    /**
     * Class name of the header of a group
     */
    header = 'p-treemap-header',
    /**
     * Class name of the content of a tile
     */
    content = 'p-treemap-content',
    /**
     * Class name of the label of a tile
     */
    label = 'p-treemap-label',
    /**
     * Class name of the value of a tile
     */
    value = 'p-treemap-value',
    /**
     * Class name of the tooltip
     */
    tooltip = 'p-treemap-tooltip',
    /**
     * Class name of the path in the default tooltip
     */
    tooltipLabel = 'p-treemap-tooltip-label',
    /**
     * Class name of the message displayed without data
     */
    empty = 'p-treemap-empty'
}

export interface TreemapStyle extends BaseStyle {}
