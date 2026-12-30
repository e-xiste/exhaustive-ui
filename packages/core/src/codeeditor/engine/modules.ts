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

/** Rejects with the reason. A catch right after every import() is what lets bundlers build an application where the package is not installed. */
const missing = (error: unknown): never => {
    throw error;
};

/** Whether an import failed because its package is not installed, in the words of the browsers and the bundlers, and not because of the network. */
export const isUnresolved = (error: unknown): boolean => /specifier|resolve|cannot find (?:module|package)/i.test(String((error as Error)?.message ?? error));

class MissingPackageError extends Error {}

export const isMissingPackage = (error: unknown): boolean => error instanceof MissingPackageError;

/** Throws what stopped the loading, with what to install when a package is missing. */
export function rejectLoad(error: unknown): never {
    const reason = (error as Error)?.message ?? error;
    if (isUnresolved(error)) {
        throw new MissingPackageError(`CodeEditor could not load CodeMirror. Install its optional peer dependencies, all MIT licensed: npm install ${CODEMIRROR_PACKAGES.join(' ')} (${reason})`);
    }
    throw new Error(`CodeEditor could not load CodeMirror (${reason})`);
}

/** Loads CodeMirror. Rejects with the reason, and says what to install when a package is missing. */
export async function loadCodeMirror(): Promise<CodeMirrorModules> {
    try {
        const [state, view, language, commands, autocomplete, lint, search, highlight] = await Promise.all([
            import('@codemirror/state').catch(missing),
            import('@codemirror/view').catch(missing),
            import('@codemirror/language').catch(missing),
            import('@codemirror/commands').catch(missing),
            import('@codemirror/autocomplete').catch(missing),
            import('@codemirror/lint').catch(missing),
            import('@codemirror/search').catch(missing),
            import('@lezer/highlight').catch(missing)
        ]);
        return { state, view, language, commands, autocomplete, lint, search, highlight };
    } catch (error) {
        return rejectLoad(error);
    }
}
