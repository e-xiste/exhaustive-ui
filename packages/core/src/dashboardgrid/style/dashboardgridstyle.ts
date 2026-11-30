import { Injectable } from '@angular/core';
import { style as dashboardgrid_style } from '@exhaustive-ui/styles/dashboardgrid';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-dashboardgrid p-component',
        {
            'p-dashboardgrid-editable': instance.editing(),
            'p-dashboardgrid-dragging': instance.mode() === 'drag',
            'p-dashboardgrid-resizing': instance.mode() === 'resize',
            'p-dashboardgrid-stacked': instance.stacked(),
            'p-dashboardgrid-with-handle': !!instance.dragHandle()
        }
    ],
    grid: 'p-dashboardgrid-grid',
    item: ({ instance, item }) => [
        'p-dashboardgrid-item',
        {
            'p-dashboardgrid-item-static': !!item.static,
            'p-dashboardgrid-item-draggable': instance.canDrag(item),
            'p-dashboardgrid-item-resizable': instance.canResize(item),
            'p-dashboardgrid-item-grabbed': instance.isGrabbed(item),
            'p-dashboardgrid-item-dragging': instance.isDragged(item),
            'p-dashboardgrid-item-resizing': instance.isResized(item)
        }
    ],
    itemContent: 'p-dashboardgrid-item-content',
    resizeHandle: ({ handle }) => ['p-dashboardgrid-resize-handle', `p-dashboardgrid-resize-handle-${handle}`],
    placeholder: 'p-dashboardgrid-placeholder'
};

@Injectable()
export class DashboardGridStyle extends BaseStyle {
    name = 'dashboardgrid';

    style = dashboardgrid_style;

    classes = classes;
}

/**
 *
 * DashboardGrid lays out tiles on a grid that the user can move and resize with the pointer or the keyboard.
 *
 * [Live Demo](https://exhaustive-ui.com/dashboardgrid/)
 *
 * @module dashboardgridstyle
 *
 */
export enum DashboardGridClasses {
    /**
     * Class name of the root element
     */
    root = 'p-dashboardgrid',
    /**
     * Class name of the CSS grid
     */
    grid = 'p-dashboardgrid-grid',
    /**
     * Class name of a tile
     */
    item = 'p-dashboardgrid-item',
    /**
     * Class name of the content of a tile
     */
    itemContent = 'p-dashboardgrid-item-content',
    /**
     * Class name of a resize handle
     */
    resizeHandle = 'p-dashboardgrid-resize-handle',
    /**
     * Class name of the placeholder of a dragged tile
     */
    placeholder = 'p-dashboardgrid-placeholder'
}

export interface DashboardGridStyle extends BaseStyle {}
