import type { Extension } from '@codemirror/state';
import { dt } from '@exhaustive-ui/styled';
import type { CodeMirrorModules } from './modules';

/** One theme and one highlighter for all the editors: CodeMirror adds the rules of each one to the page and never removes them. */
const themes = new WeakMap<object, Extension>();

const highlighters = new WeakMap<object, ReturnType<typeof createHighlighter>>();

/** Theme of the parts drawn by CodeMirror. */
export function editorTheme({ view }: CodeMirrorModules): Extension {
    let theme = themes.get(view.EditorView);
    if (!theme) {
        themes.set(view.EditorView, (theme = createTheme(view)));
    }
    return theme;
}

/** Colours of the code. */
export function editorHighlighter(cm: CodeMirrorModules) {
    let highlighter = highlighters.get(cm.language.HighlightStyle);
    if (!highlighter) {
        highlighters.set(cm.language.HighlightStyle, (highlighter = createHighlighter(cm)));
    }
    return highlighter;
}

/**
 * Look of the parts drawn by CodeMirror, from the design tokens. It is a CodeMirror theme rather than a rule of the style sheet of the
 * component because CodeMirror adds its own rules to the page out of any cascade layer: they would win over a style sheet in a layer.
 */
function createTheme(view: CodeMirrorModules['view']): Extension {
    const squiggle = (color: string) => ({ backgroundImage: 'none', paddingBottom: '0', textDecoration: `underline wavy ${color}`, textDecorationSkipInk: 'none', textUnderlineOffset: '3px' });
    const mask = (path: string, color: string) => {
        const url = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><path d='${path}'/></svg>`)}")`;
        return { content: '""', display: 'block', width: '0.875rem', height: '0.875rem', backgroundColor: color, mask: `${url} center / contain no-repeat` };
    };
    const error = dt('codeeditor.problem.error.color');
    const warning = dt('codeeditor.problem.warning.color');
    const info = dt('codeeditor.problem.info.color');

    return view.EditorView.theme({
        '&': { color: 'inherit', backgroundColor: 'transparent', flex: '1 1 auto', minHeight: '0', height: '100%' },
        '&.cm-focused': { outline: 'none' },
        '.cm-scroller': { fontFamily: dt('codeeditor.code.font.family'), fontSize: 'inherit', lineHeight: dt('codeeditor.code.line.height'), minHeight: 'inherit', fontVariantLigatures: 'none', overflow: 'auto' },
        '.cm-content': { padding: `${dt('codeeditor.code.padding.y')} 0`, caretColor: dt('codeeditor.code.cursor.color'), minHeight: 'inherit' },
        '.cm-line': { padding: `0 ${dt('codeeditor.code.padding.x')} 0 0` },
        '.cm-cursor, .cm-dropCursor': { borderLeftColor: dt('codeeditor.code.cursor.color'), borderLeftWidth: '2px' },
        '.cm-placeholder': { color: dt('codeeditor.code.placeholder.color') },
        '.cm-announced': { display: 'none' },
        '.cm-panels': { backgroundColor: 'transparent', color: 'inherit' },
        '.cm-panels-top': { borderBottom: '0' },

        '.cm-gutters': { backgroundColor: 'transparent', color: dt('codeeditor.gutter.color'), border: '0', fontSize: '0.923em' },
        '.cm-gutterElement': { lineHeight: `calc(${dt('codeeditor.code.line.height')} / 0.923)` },
        '.cm-lineNumbers .cm-gutterElement': { padding: '0', minWidth: '3ch' },
        '.cm-activeLineGutter': { backgroundColor: dt('codeeditor.active.line.background'), color: dt('codeeditor.gutter.active.color') },
        '.cm-gutter-lint': { width: '1.5rem' },
        '.cm-gutter-lint .cm-gutterElement': { padding: '0 0 0 0.375rem', display: 'flex', alignItems: 'center' },
        '.cm-lint-marker': { width: '0.875rem', height: '0.875rem' },
        '.cm-lint-marker-error': mask('M12 5v8M12 18v.5', error),
        '.cm-lint-marker-warning': mask('M12 4L3 20h18zM12 10v4', warning),
        '.cm-lint-marker-info': mask('M12 11v8M12 5v.5', info),
        '.cm-foldGutter': { width: '1.25rem' },
        '.cm-foldGutter .cm-gutterElement': { padding: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
        '.p-codeeditor-fold-marker': { width: '0.75rem', height: '0.75rem', opacity: '0', transition: 'opacity 0.15s' },
        '.p-codeeditor-fold-marker[data-folded], .cm-gutters:hover .p-codeeditor-fold-marker, .cm-activeLineGutter .p-codeeditor-fold-marker': { opacity: '1' },
        '.cm-foldPlaceholder': { backgroundColor: dt('codeeditor.button.hover.background'), border: `1px solid ${dt('codeeditor.border.color')}`, borderRadius: '4px', color: dt('codeeditor.gutter.color'), margin: '0 2px', padding: '0 6px' },

        '.cm-activeLine': { backgroundColor: dt('codeeditor.active.line.background') },
        '.cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': { background: dt('codeeditor.selection.background') },
        '.cm-content ::selection': { backgroundColor: dt('codeeditor.selection.background') },
        '.cm-selectionMatch': { backgroundColor: dt('codeeditor.selection.match.background') },
        '&.cm-focused .cm-matchingBracket': { backgroundColor: dt('codeeditor.bracket.background'), outline: `1px solid ${dt('codeeditor.bracket.border.color')}` },
        '&.cm-focused .cm-nonmatchingBracket': { backgroundColor: 'transparent', outline: `1px solid ${error}` },
        '.cm-searchMatch': { backgroundColor: dt('codeeditor.search.match.background'), color: dt('codeeditor.search.match.color'), borderRadius: '2px' },
        '.cm-searchMatch *': { color: 'inherit' },
        '.cm-searchMatch-selected': { backgroundColor: dt('codeeditor.search.match.background'), outline: `2px solid ${dt('codeeditor.search.match.color')}`, outlineOffset: '-1px' },

        '.cm-lintRange-error': squiggle(error),
        '.cm-lintRange-warning': squiggle(warning),
        '.cm-lintRange-info': squiggle(info),
        '.cm-lintRange-active': { backgroundColor: 'transparent' },
        '.cm-lintPoint:after': { borderBottomColor: error },
        '.cm-lintPoint-warning:after': { borderBottomColor: warning },
        '.cm-lintPoint-info:after': { borderBottomColor: info },

        '.p-codeeditor-removed, .cm-gutterElement.p-codeeditor-removed': { backgroundColor: dt('codeeditor.removed.background') },
        '.p-codeeditor-removed del': { textDecoration: 'none' },
        '.p-codeeditor-added, .cm-gutterElement.p-codeeditor-added': { backgroundColor: dt('codeeditor.added.background') },
        '.cm-gutterElement.p-codeeditor-removed': { color: dt('codeeditor.removed.color') },
        '.cm-gutterElement.p-codeeditor-added': { color: dt('codeeditor.added.color') },
        'ins.p-codeeditor-added': { display: 'block', textDecoration: 'none', padding: `0 ${dt('codeeditor.code.padding.x')} 0 0`, whiteSpace: 'inherit' },

        '.cm-tooltip': {
            backgroundColor: dt('codeeditor.overlay.background'),
            color: dt('codeeditor.overlay.color'),
            border: `1px solid ${dt('codeeditor.overlay.border.color')}`,
            borderRadius: dt('codeeditor.overlay.border.radius'),
            boxShadow: dt('codeeditor.overlay.shadow'),
            zIndex: '1102'
        },
        '.cm-tooltip.cm-tooltip-autocomplete > ul': { fontFamily: dt('codeeditor.code.font.family'), padding: '4px', maxHeight: '16rem', minWidth: '18rem', maxWidth: 'min(32rem, 95vw)' },
        '.cm-tooltip.cm-tooltip-autocomplete > ul > li': { display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.25rem 0.5rem', lineHeight: '1.4', borderRadius: dt('codeeditor.button.border.radius') },
        '.cm-tooltip-autocomplete ul li[aria-selected]': { background: dt('codeeditor.overlay.selected.background'), color: dt('codeeditor.overlay.selected.color') },
        '.cm-completionLabel': { flex: '1 1 auto', overflow: 'hidden', textOverflow: 'ellipsis' },
        '.cm-completionMatchedText': { textDecoration: 'none', fontWeight: '700' },
        '.cm-completionDetail': { color: dt('codeeditor.overlay.detail.color'), fontFamily: 'inherit', fontSize: '0.923em', fontStyle: 'normal', marginLeft: '0' },
        'li[aria-selected] .cm-completionDetail': { color: 'inherit' },
        '.cm-tooltip.cm-completionInfo': { padding: '0.5rem 0.75rem', maxWidth: '20rem', whiteSpace: 'pre-line' },
        '.cm-tooltip-lint': { padding: '0.25rem 0', fontFamily: 'inherit' },
        '.cm-diagnostic': { padding: '0.25rem 0.75rem', margin: '0', borderLeft: '0', whiteSpace: 'pre-wrap', maxWidth: '30rem' },
        '.cm-diagnosticSource': { color: dt('codeeditor.overlay.detail.color'), opacity: '1' },

        '@media (forced-colors: active)': {
            '.cm-lint-marker': { backgroundColor: 'CanvasText', forcedColorAdjust: 'none' },
            '.cm-searchMatch-selected, .cm-tooltip-autocomplete ul li[aria-selected]': { outline: '2px solid Highlight' },
            '.cm-selectionBackground': { background: 'Highlight !important', opacity: '0.4', forcedColorAdjust: 'none' }
        },
        '@media (prefers-reduced-motion: reduce)': {
            '.cm-cursorLayer': { animation: 'none !important' },
            '.p-codeeditor-fold-marker': { transition: 'none' }
        }
    });
}

/** Colours of the code, from the design tokens. */
function createHighlighter({ language, highlight }: CodeMirrorModules) {
    const { tags: t } = highlight;
    const color = (name: string) => dt(`codeeditor.syntax.${name}.color`);
    return language.HighlightStyle.define([
        { tag: [t.keyword, t.operatorKeyword, t.modifier, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.bool, t.null, t.atom, t.self, t.tagName, t.processingInstruction], color: color('keyword') },
        { tag: [t.string, t.special(t.string), t.regexp, t.character, t.attributeValue, t.monospace], color: color('string') },
        { tag: [t.number, t.unit, t.color, t.escape], color: color('number') },
        // one entry per tag: a second one would replace the first
        { tag: t.comment, color: color('comment'), fontStyle: 'italic' },
        { tag: [t.meta, t.documentMeta], color: color('comment') },
        { tag: [t.propertyName, t.attributeName, t.labelName, t.definition(t.propertyName)], color: color('property') },
        { tag: [t.function(t.variableName), t.function(t.propertyName), t.definition(t.function(t.variableName)), t.standard(t.function(t.variableName)), t.macroName, t.url], color: color('function') },
        { tag: [t.typeName, t.className, t.namespace, t.standard(t.name)], color: color('type') },
        { tag: t.heading, color: color('keyword'), fontWeight: '700' },
        { tag: t.strong, fontWeight: '700' },
        { tag: t.emphasis, fontStyle: 'italic' },
        { tag: t.strikethrough, textDecoration: 'line-through' },
        { tag: t.link, color: color('function'), textDecoration: 'underline' },
        { tag: t.invalid, color: dt('codeeditor.problem.error.color') }
    ]);
}
