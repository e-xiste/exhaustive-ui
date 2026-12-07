import type { HeatmapTokenSections } from '@exhaustive-ui/themes/types/heatmap';

export * from '@exhaustive-ui/themes/types/heatmap';

declare const root: HeatmapTokenSections.Root;
declare const axis: HeatmapTokenSections.Axis;
declare const cell: HeatmapTokenSections.Cell;
declare const scale: HeatmapTokenSections.Scale;
declare const diverging: HeatmapTokenSections.Diverging;
declare const focusRing: HeatmapTokenSections.FocusRing;
declare const legend: HeatmapTokenSections.Legend;
declare const tooltip: HeatmapTokenSections.Tooltip;
declare const colorScheme: HeatmapTokenSections.ColorScheme;
declare const _default: {
    root: HeatmapTokenSections.Root;
    axis: HeatmapTokenSections.Axis;
    cell: HeatmapTokenSections.Cell;
    scale: HeatmapTokenSections.Scale;
    diverging: HeatmapTokenSections.Diverging;
    focusRing: HeatmapTokenSections.FocusRing;
    legend: HeatmapTokenSections.Legend;
    tooltip: HeatmapTokenSections.Tooltip;
    colorScheme: HeatmapTokenSections.ColorScheme;
};

export { axis, cell, colorScheme, diverging, focusRing, legend, root, scale, tooltip, _default as default };
