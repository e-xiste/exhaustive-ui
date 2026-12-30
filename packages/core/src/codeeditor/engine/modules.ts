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

const failures = new Map<string, number>();

/**
 * What to do when an import() fails: reject with the reason, and when the same file failed before, ask for it under another address.
 * Chromium remembers a failure for as long as the page is open, even once the network is back.
 * A catch right after every import() is also what lets bundlers build an application where the package is not installed.
 */
export const importAgain = async (error: unknown): Promise<never> => {
    const address = /dynamically imported module: (https?:\/\/\S+)$/.exec(String((error as Error)?.message))?.[1];
    if (address) {
        const count = failures.get(address) ?? 0;
        failures.set(address, count + 1);
        if (count) {
            return import(/* @vite-ignore */ /* webpackIgnore: true */ `${address}${address.includes('?') ? '&' : '?'}retry=${count}`) as Promise<never>;
        }
    }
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
            import('@codemirror/state').catch(importAgain),
            import('@codemirror/view').catch(importAgain),
            import('@codemirror/language').catch(importAgain),
            import('@codemirror/commands').catch(importAgain),
            import('@codemirror/autocomplete').catch(importAgain),
            import('@codemirror/lint').catch(importAgain),
            import('@codemirror/search').catch(importAgain),
            import('@lezer/highlight').catch(importAgain)
        ]);
        return { state, view, language, commands, autocomplete, lint, search, highlight };
    } catch (error) {
        return rejectLoad(error);
    }
}
