import type { GaugeTokenSections } from '@exhaustive-ui/themes/types/gauge';

export * from '@exhaustive-ui/themes/types/gauge';

declare const root: GaugeTokenSections.Root;
declare const label: GaugeTokenSections.Label;
declare const track: GaugeTokenSections.Track;
declare const value: GaugeTokenSections.Value;
declare const valueText: GaugeTokenSections.ValueText;
declare const rangeLabel: GaugeTokenSections.RangeLabel;
declare const tickLabel: GaugeTokenSections.TickLabel;
declare const needle: GaugeTokenSections.Needle;
declare const pointer: GaugeTokenSections.Pointer;
declare const colorScheme: GaugeTokenSections.ColorScheme;
declare const _default: {
    root: GaugeTokenSections.Root;
    label: GaugeTokenSections.Label;
    track: GaugeTokenSections.Track;
    value: GaugeTokenSections.Value;
    valueText: GaugeTokenSections.ValueText;
    rangeLabel: GaugeTokenSections.RangeLabel;
    tickLabel: GaugeTokenSections.TickLabel;
    needle: GaugeTokenSections.Needle;
    pointer: GaugeTokenSections.Pointer;
    colorScheme: GaugeTokenSections.ColorScheme;
};

export { colorScheme, label, needle, pointer, rangeLabel, root, tickLabel, track, value, valueText, _default as default };
