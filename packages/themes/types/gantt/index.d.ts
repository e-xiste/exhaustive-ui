/**
 *
 * Gantt Design Tokens
 *
 * @module gantt
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace GanttTokenSections {
    interface Root {
        /**
         * Background of the component
         *
         * @designToken gantt.background
         */
        background?: string;
        /**
         * Text color of the component
         *
         * @designToken gantt.color
         */
        color?: string;
        /**
         * Border color of the component
         *
         * @designToken gantt.border.color
         */
        borderColor?: string;
        /**
         * Border radius of the component
         *
         * @designToken gantt.border.radius
         */
        borderRadius?: string;
        /**
         * Font size of the component
         *
         * @designToken gantt.font.size
         */
        fontSize?: string;
        /**
         * Transition duration of the component
         *
         * @designToken gantt.transition.duration
         */
        transitionDuration?: string;
        /**
         * Opacity of the disabled component
         *
         * @designToken gantt.disabled.opacity
         */
        disabledOpacity?: string;
        /**
         * Focus ring of the component
         */
        focusRing?: {
            /**
             * Width of the focus ring of the component
             *
             * @designToken gantt.focus.ring.width
             */
            width?: string;
            /**
             * Style of the focus ring of the component
             *
             * @designToken gantt.focus.ring.style
             */
            style?: string;
            /**
             * Color of the focus ring of the component
             *
             * @designToken gantt.focus.ring.color
             */
            color?: string;
            /**
             * Offset of the focus ring of the component
             *
             * @designToken gantt.focus.ring.offset
             */
            offset?: string;
            /**
             * Shadow of the focus ring of the component
             *
             * @designToken gantt.focus.ring.shadow
             */
            shadow?: string;
        };
        /**
         * Small size of the component
         */
        sm?: {
            /**
             * Font size of the small size of the component
             *
             * @designToken gantt.sm.font.size
             */
            fontSize?: string;
        };
        /**
         * Large size of the component
         */
        lg?: {
            /**
             * Font size of the large size of the component
             *
             * @designToken gantt.lg.font.size
             */
            fontSize?: string;
        };
    }
    interface Toolbar {
        /**
         * Padding of the toolbar
         *
         * @designToken gantt.toolbar.padding
         */
        padding?: string;
        /**
         * Gap between the items of the toolbar
         *
         * @designToken gantt.toolbar.gap
         */
        gap?: string;
        /**
         * Background of the toolbar
         *
         * @designToken gantt.toolbar.background
         */
        background?: string;
        /**
         * Border color of the toolbar
         *
         * @designToken gantt.toolbar.border.color
         */
        borderColor?: string;
        /**
         * Button of the toolbar
         */
        button?: {
            /**
             * Size of the buttons of the toolbar
             *
             * @designToken gantt.toolbar.button.size
             */
            size?: string;
            /**
             * Padding of the buttons of the toolbar
             *
             * @designToken gantt.toolbar.button.padding
             */
            padding?: string;
            /**
             * Border radius of the buttons of the toolbar
             *
             * @designToken gantt.toolbar.button.border.radius
             */
            borderRadius?: string;
            /**
             * Text color of the buttons of the toolbar
             *
             * @designToken gantt.toolbar.button.color
             */
            color?: string;
            /**
             * Background of the hovered buttons of the toolbar
             *
             * @designToken gantt.toolbar.button.hover.background
             */
            hoverBackground?: string;
            /**
             * Background of the pressed buttons of the toolbar
             *
             * @designToken gantt.toolbar.button.pressed.background
             */
            pressedBackground?: string;
            /**
             * Text color of the pressed buttons of the toolbar
             *
             * @designToken gantt.toolbar.button.pressed.color
             */
            pressedColor?: string;
        };
    }
    interface Header {
        /**
         * Font size of the header
         *
         * @designToken gantt.header.font.size
         */
        fontSize?: string;
        /**
         * Background of the header
         *
         * @designToken gantt.header.background
         */
        background?: string;
        /**
         * Text color of the header
         *
         * @designToken gantt.header.color
         */
        color?: string;
        /**
         * Text color of the top row of the timeline header
         *
         * @designToken gantt.header.top.color
         */
        topColor?: string;
        /**
         * Border color of the header
         *
         * @designToken gantt.header.border.color
         */
        borderColor?: string;
    }
    interface List {
        /**
         * Padding of the cells of the task list
         *
         * @designToken gantt.list.cell.padding
         */
        cellPadding?: string;
        /**
         * Font weight of the summary tasks
         *
         * @designToken gantt.list.summary.font.weight
         */
        summaryFontWeight?: string;
        /**
         * Background of the task list
         *
         * @designToken gantt.list.background
         */
        background?: string;
        /**
         * Border color between the task list and the timeline
         *
         * @designToken gantt.list.border.color
         */
        borderColor?: string;
        /**
         * Text color of the dates and durations
         *
         * @designToken gantt.list.muted.color
         */
        mutedColor?: string;
    }
    interface Row {
        /**
         * Width of the focus ring of the active row
         *
         * @designToken gantt.row.focus.width
         */
        focusWidth?: string;
        /**
         * Color of the focus ring of the active row
         *
         * @designToken gantt.row.focus.color
         */
        focusColor?: string;
        /**
         * Border color between the rows
         *
         * @designToken gantt.row.border.color
         */
        borderColor?: string;
        /**
         * Background of the hovered rows
         *
         * @designToken gantt.row.hover.background
         */
        hoverBackground?: string;
        /**
         * Background of the selected row
         *
         * @designToken gantt.row.selected.background
         */
        selectedBackground?: string;
        /**
         * Text color of the selected row
         *
         * @designToken gantt.row.selected.color
         */
        selectedColor?: string;
    }
    interface Splitter {
        /**
         * Width of the splitter
         *
         * @designToken gantt.splitter.size
         */
        size?: string;
        /**
         * Background of the hovered splitter
         *
         * @designToken gantt.splitter.hover.background
         */
        hoverBackground?: string;
    }
    interface Timeline {
        /**
         * Background of the days that are not worked
         *
         * @designToken gantt.timeline.non.working.background
         */
        nonWorkingBackground?: string;
    }
    interface Bar {
        /**
         * Height of the task bars
         *
         * @designToken gantt.bar.height
         */
        height?: string;
        /**
         * Border radius of the task bars
         *
         * @designToken gantt.bar.border.radius
         */
        borderRadius?: string;
        /**
         * Background of the task bars
         *
         * @designToken gantt.bar.background
         */
        background?: string;
        /**
         * Border color of the task bars
         *
         * @designToken gantt.bar.border.color
         */
        borderColor?: string;
        /**
         * Background of the progress of the task bars
         *
         * @designToken gantt.bar.progress.background
         */
        progressBackground?: string;
        /**
         * Text color of the labels beside the bars
         *
         * @designToken gantt.bar.label.color
         */
        labelColor?: string;
        /**
         * Color of the ring of the selected bar
         *
         * @designToken gantt.bar.selected.color
         */
        selectedColor?: string;
        /**
         * Color of the progress handle
         *
         * @designToken gantt.bar.handle.color
         */
        handleColor?: string;
    }
    interface Critical {
        /**
         * Background of the critical task bars
         *
         * @designToken gantt.critical.background
         */
        background?: string;
        /**
         * Border color of the critical task bars
         *
         * @designToken gantt.critical.border.color
         */
        borderColor?: string;
        /**
         * Background of the progress of the critical task bars
         *
         * @designToken gantt.critical.progress.background
         */
        progressBackground?: string;
        /**
         * Color of the critical dependencies and texts
         *
         * @designToken gantt.critical.color
         */
        color?: string;
    }
    interface Summary {
        /**
         * Height of the bars of the summary tasks
         *
         * @designToken gantt.summary.height
         */
        height?: string;
        /**
         * Background of the bars of the summary tasks
         *
         * @designToken gantt.summary.background
         */
        background?: string;
    }
    interface Milestone {
        /**
         * Size of the milestones
         *
         * @designToken gantt.milestone.size
         */
        size?: string;
        /**
         * Background of the milestones
         *
         * @designToken gantt.milestone.background
         */
        background?: string;
    }
    interface Link {
        /**
         * Width of the dependency arrows
         *
         * @designToken gantt.link.width
         */
        width?: string;
        /**
         * Color of the dependency arrows
         *
         * @designToken gantt.link.color
         */
        color?: string;
        /**
         * Color of the hovered dependency arrows
         *
         * @designToken gantt.link.hover.color
         */
        hoverColor?: string;
        /**
         * Color of the selected dependency arrow
         *
         * @designToken gantt.link.selected.color
         */
        selectedColor?: string;
    }
    interface Today {
        /**
         * Width of the today line
         *
         * @designToken gantt.today.width
         */
        width?: string;
        /**
         * Color of the today line
         *
         * @designToken gantt.today.color
         */
        color?: string;
    }
    interface Tooltip {
        /**
         * Padding of the tooltip
         *
         * @designToken gantt.tooltip.padding
         */
        padding?: string;
        /**
         * Border radius of the tooltip
         *
         * @designToken gantt.tooltip.border.radius
         */
        borderRadius?: string;
        /**
         * Font size of the tooltip
         *
         * @designToken gantt.tooltip.font.size
         */
        fontSize?: string;
        /**
         * Background of the tooltip
         *
         * @designToken gantt.tooltip.background
         */
        background?: string;
        /**
         * Text color of the tooltip
         *
         * @designToken gantt.tooltip.color
         */
        color?: string;
    }
    interface StatusBar {
        /**
         * Padding of the status bar
         *
         * @designToken gantt.status.bar.padding
         */
        padding?: string;
        /**
         * Height of the status bar
         *
         * @designToken gantt.status.bar.height
         */
        height?: string;
        /**
         * Gap between the items of the status bar
         *
         * @designToken gantt.status.bar.gap
         */
        gap?: string;
        /**
         * Font size of the status bar
         *
         * @designToken gantt.status.bar.font.size
         */
        fontSize?: string;
        /**
         * Background of the status bar
         *
         * @designToken gantt.status.bar.background
         */
        background?: string;
        /**
         * Border color of the status bar
         *
         * @designToken gantt.status.bar.border.color
         */
        borderColor?: string;
        /**
         * Text color of the status bar
         *
         * @designToken gantt.status.bar.color
         */
        color?: string;
        /**
         * Text color of the task name in the status bar
         *
         * @designToken gantt.status.bar.value.color
         */
        valueColor?: string;
    }
    type ColorScheme = CS<GanttDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _Gantt Design Tokens_
 *
 * @group components
 * @module gantt
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface GanttDesignTokens extends DesignTokens<GanttDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: GanttTokenSections.Root;
    /**
     * Used to pass tokens of the toolbar section
     */
    toolbar?: GanttTokenSections.Toolbar;
    /**
     * Used to pass tokens of the header section
     */
    header?: GanttTokenSections.Header;
    /**
     * Used to pass tokens of the list section
     */
    list?: GanttTokenSections.List;
    /**
     * Used to pass tokens of the row section
     */
    row?: GanttTokenSections.Row;
    /**
     * Used to pass tokens of the splitter section
     */
    splitter?: GanttTokenSections.Splitter;
    /**
     * Used to pass tokens of the timeline section
     */
    timeline?: GanttTokenSections.Timeline;
    /**
     * Used to pass tokens of the bar section
     */
    bar?: GanttTokenSections.Bar;
    /**
     * Used to pass tokens of the critical section
     */
    critical?: GanttTokenSections.Critical;
    /**
     * Used to pass tokens of the summary section
     */
    summary?: GanttTokenSections.Summary;
    /**
     * Used to pass tokens of the milestone section
     */
    milestone?: GanttTokenSections.Milestone;
    /**
     * Used to pass tokens of the link section
     */
    link?: GanttTokenSections.Link;
    /**
     * Used to pass tokens of the today section
     */
    today?: GanttTokenSections.Today;
    /**
     * Used to pass tokens of the tooltip section
     */
    tooltip?: GanttTokenSections.Tooltip;
    /**
     * Used to pass tokens of the status bar section
     */
    statusBar?: GanttTokenSections.StatusBar;
}
