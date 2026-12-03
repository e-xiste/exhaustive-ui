import type { FormRendererTokenSections } from '@exhaustive-ui/themes/types/formrenderer';

export * from '@exhaustive-ui/themes/types/formrenderer';

declare const root: FormRendererTokenSections.Root;
declare const title: FormRendererTokenSections.Title;
declare const description: FormRendererTokenSections.Description;
declare const section: FormRendererTokenSections.Section;
declare const legend: FormRendererTokenSections.Legend;
declare const grid: FormRendererTokenSections.Grid;
declare const arrayItem: FormRendererTokenSections.ArrayItem;
declare const option: FormRendererTokenSections.Option;
declare const error: FormRendererTokenSections.Error;
declare const errorSummary: FormRendererTokenSections.ErrorSummary;
declare const actions: FormRendererTokenSections.Actions;
declare const colorScheme: FormRendererTokenSections.ColorScheme;
declare const _default: {
    root: FormRendererTokenSections.Root;
    title: FormRendererTokenSections.Title;
    description: FormRendererTokenSections.Description;
    section: FormRendererTokenSections.Section;
    legend: FormRendererTokenSections.Legend;
    grid: FormRendererTokenSections.Grid;
    arrayItem: FormRendererTokenSections.ArrayItem;
    option: FormRendererTokenSections.Option;
    error: FormRendererTokenSections.Error;
    errorSummary: FormRendererTokenSections.ErrorSummary;
    actions: FormRendererTokenSections.Actions;
    colorScheme: FormRendererTokenSections.ColorScheme;
};

export { actions, arrayItem, colorScheme, description, error, errorSummary, grid, legend, option, root, section, title, _default as default };
