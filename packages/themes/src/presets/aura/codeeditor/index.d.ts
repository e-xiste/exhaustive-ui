import type { CodeEditorTokenSections } from '@exhaustive-ui/themes/types/codeeditor';

export * from '@exhaustive-ui/themes/types/codeeditor';

declare const root: CodeEditorTokenSections.Root;
declare const toolbar: CodeEditorTokenSections.Toolbar;
declare const button: CodeEditorTokenSections.Button;
declare const input: CodeEditorTokenSections.Input;
declare const code: CodeEditorTokenSections.Code;
declare const gutter: CodeEditorTokenSections.Gutter;
declare const bracket: CodeEditorTokenSections.Bracket;
declare const overlay: CodeEditorTokenSections.Overlay;
declare const problem: CodeEditorTokenSections.Problem;
declare const statusBar: CodeEditorTokenSections.StatusBar;
declare const colorScheme: CodeEditorTokenSections.ColorScheme;
declare const _default: {
    root: CodeEditorTokenSections.Root;
    toolbar: CodeEditorTokenSections.Toolbar;
    button: CodeEditorTokenSections.Button;
    input: CodeEditorTokenSections.Input;
    code: CodeEditorTokenSections.Code;
    gutter: CodeEditorTokenSections.Gutter;
    bracket: CodeEditorTokenSections.Bracket;
    overlay: CodeEditorTokenSections.Overlay;
    problem: CodeEditorTokenSections.Problem;
    statusBar: CodeEditorTokenSections.StatusBar;
    colorScheme: CodeEditorTokenSections.ColorScheme;
};

export { _default as default, bracket, button, code, colorScheme, gutter, input, overlay, problem, root, statusBar, toolbar };
