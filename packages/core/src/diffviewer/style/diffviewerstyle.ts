import { Injectable } from '@angular/core';
import { style as diffviewer_style } from '@exhaustive-ui/styles/diffviewer';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-diffviewer p-component',
        `p-diffviewer-${instance.view()}`,
        { 'p-diffviewer-wrap': instance.wrapLines(), 'p-diffviewer-review': instance.review(), 'p-diffviewer-virtual': instance.virtual(), 'p-diffviewer-no-line-numbers': !instance.lineNumbers() }
    ],
    header: 'p-diffviewer-header',
    titles: 'p-diffviewer-titles',
    title: 'p-diffviewer-title',
    stats: 'p-diffviewer-stats',
    statsAdded: 'p-diffviewer-stats-added',
    statsRemoved: 'p-diffviewer-stats-removed',
    changeCount: 'p-diffviewer-change-count',
    actions: 'p-diffviewer-actions',
    headerButton: ({ icon }) => ['p-diffviewer-header-button', { 'p-diffviewer-icon-button': icon }],
    viewport: 'p-diffviewer-viewport',
    empty: 'p-diffviewer-empty',
    table: 'p-diffviewer-table',
    numberColumn: 'p-diffviewer-number-column',
    markerColumn: 'p-diffviewer-marker-column',
    codeColumn: 'p-diffviewer-code-column',
    columnHeader: 'p-diffviewer-column-header',
    spacer: 'p-diffviewer-spacer',
    row: ({ row }) => ['p-diffviewer-row', `p-diffviewer-row-${row.type}`],
    lineNumber: ({ type }) => ['p-diffviewer-line-number', `p-diffviewer-line-number-${type}`],
    marker: ({ type }) => ['p-diffviewer-marker', `p-diffviewer-marker-${type}`],
    code: ({ type }) => ['p-diffviewer-code', `p-diffviewer-code-${type}`],
    emptyCell: 'p-diffviewer-empty-cell',
    gap: 'p-diffviewer-gap',
    gapContent: 'p-diffviewer-gap-content',
    gapButton: ({ icon }) => ['p-diffviewer-gap-button', { 'p-diffviewer-icon-button': icon }],
    hunkHeader: ({ instance, decision, index }) => ['p-diffviewer-hunk-header', { [`p-diffviewer-hunk-${decision}`]: !!decision, 'p-diffviewer-hunk-current': instance.currentHunk() === index }],
    hunkContent: 'p-diffviewer-hunk-content',
    hunkTitle: 'p-diffviewer-hunk-title',
    hunkRange: 'p-diffviewer-hunk-range',
    hunkStatus: ({ decision }) => ['p-diffviewer-hunk-status', `p-diffviewer-hunk-status-${decision ?? 'pending'}`],
    hunkButton: ({ action, active }) => ['p-diffviewer-hunk-button', `p-diffviewer-hunk-button-${action}`, { 'p-diffviewer-hunk-button-active': active }],
    inlineChange: ({ type }) => ['p-diffviewer-inline', `p-diffviewer-inline-${type}`]
};

@Injectable()
export class DiffViewerStyle extends BaseStyle {
    name = 'diffviewer';

    style = diffviewer_style;

    classes = classes;
}

/**
 *
 * DiffViewer compares two texts line by line, side by side or unified, with word level highlights, collapsed unchanged regions and a review mode.
 *
 * [Live Demo](https://exhaustive-ui.com/diffviewer/)
 *
 * @module diffviewerstyle
 *
 */
export enum DiffViewerClasses {
    /**
     * Class name of the root element
     */
    root = 'p-diffviewer',
    /**
     * Class name of the header
     */
    header = 'p-diffviewer-header',
    /**
     * Class name of the statistics
     */
    stats = 'p-diffviewer-stats',
    /**
     * Class name of the buttons of the header
     */
    headerButton = 'p-diffviewer-header-button',
    /**
     * Class name of the scrollable region
     */
    viewport = 'p-diffviewer-viewport',
    /**
     * Class name of the message shown when the texts are identical
     */
    empty = 'p-diffviewer-empty',
    /**
     * Class name of the table
     */
    table = 'p-diffviewer-table',
    /**
     * Class name of the column headers of the split view
     */
    columnHeader = 'p-diffviewer-column-header',
    /**
     * Class name of the rows of lines
     */
    row = 'p-diffviewer-row',
    /**
     * Class name of the line number cells
     */
    lineNumber = 'p-diffviewer-line-number',
    /**
     * Class name of the marker cells
     */
    marker = 'p-diffviewer-marker',
    /**
     * Class name of the code cells
     */
    code = 'p-diffviewer-code',
    /**
     * Class name of the empty side of a split row
     */
    emptyCell = 'p-diffviewer-empty-cell',
    /**
     * Class name of the rows of collapsed lines
     */
    gap = 'p-diffviewer-gap',
    /**
     * Class name of the buttons that show collapsed lines
     */
    gapButton = 'p-diffviewer-gap-button',
    /**
     * Class name of the header row of a change in review mode
     */
    hunkHeader = 'p-diffviewer-hunk-header',
    /**
     * Class name of the accept and reject buttons
     */
    hunkButton = 'p-diffviewer-hunk-button',
    /**
     * Class name of a changed part of a line
     */
    inlineChange = 'p-diffviewer-inline'
}
