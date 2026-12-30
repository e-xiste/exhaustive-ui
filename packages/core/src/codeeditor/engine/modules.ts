/**
 * The CodeMirror packages that every CodeEditor needs. They are optional peer dependencies, imported in the browser only when an
 * editor is rendered, and handed to the engine: no other file imports them, except as types.
 */
export interface CodeMirrorModules {
    state: typeof import('@codemirror/state');
    view: typeof import('@codemirror/view');
    language: typeof import('@codemirror/language');
    commands: typeof import('@codemirror/commands');
    autocomplete: typeof import('@codemirror/autocomplete');
    lint: typeof import('@codemirror/lint');
    search: typeof import('@codemirror/search');
    highlight: typeof import('@lezer/highlight');
}

export const CODEMIRROR_PACKAGES = ['@codemirror/state', '@codemirror/view', '@codemirror/language', '@codemirror/commands', '@codemirror/autocomplete', '@codemirror/lint', '@codemirror/search', '@lezer/highlight'];

/** Loads CodeMirror. Rejects when a package is not installed: the imports are in a try block so that bundlers let the application build without them. */
export async function loadCodeMirror(): Promise<CodeMirrorModules> {
    try {
        const [state, view, language, commands, autocomplete, lint, search, highlight] = await Promise.all([
            import('@codemirror/state'),
            import('@codemirror/view'),
            import('@codemirror/language'),
            import('@codemirror/commands'),
            import('@codemirror/autocomplete'),
            import('@codemirror/lint'),
            import('@codemirror/search'),
            import('@lezer/highlight')
        ]);
        return { state, view, language, commands, autocomplete, lint, search, highlight };
    } catch (error) {
        throw new Error(`CodeEditor could not load CodeMirror. Install its optional peer dependencies, all MIT licensed: npm install ${CODEMIRROR_PACKAGES.join(' ')} (${(error as Error)?.message ?? error})`);
    }
}
