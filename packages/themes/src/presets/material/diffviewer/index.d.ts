import type { DiffViewerTokenSections } from '@exhaustive-ui/themes/types/diffviewer';

export * from '@exhaustive-ui/themes/types/diffviewer';

declare const root: DiffViewerTokenSections.Root;
declare const header: DiffViewerTokenSections.Header;
declare const button: DiffViewerTokenSections.Button;
declare const code: DiffViewerTokenSections.Code;
declare const lineNumber: DiffViewerTokenSections.LineNumber;
declare const marker: DiffViewerTokenSections.Marker;
declare const columnHeader: DiffViewerTokenSections.ColumnHeader;
declare const gap: DiffViewerTokenSections.Gap;
declare const hunkHeader: DiffViewerTokenSections.HunkHeader;
declare const current: DiffViewerTokenSections.Current;
declare const highlight: DiffViewerTokenSections.Highlight;
declare const colorScheme: DiffViewerTokenSections.ColorScheme;
declare const _default: {
    root: DiffViewerTokenSections.Root;
    header: DiffViewerTokenSections.Header;
    button: DiffViewerTokenSections.Button;
    code: DiffViewerTokenSections.Code;
    lineNumber: DiffViewerTokenSections.LineNumber;
    marker: DiffViewerTokenSections.Marker;
    columnHeader: DiffViewerTokenSections.ColumnHeader;
    gap: DiffViewerTokenSections.Gap;
    hunkHeader: DiffViewerTokenSections.HunkHeader;
    current: DiffViewerTokenSections.Current;
    highlight: DiffViewerTokenSections.Highlight;
    colorScheme: DiffViewerTokenSections.ColorScheme;
};

export { _default as default, button, code, colorScheme, columnHeader, current, gap, header, highlight, hunkHeader, lineNumber, marker, root };
