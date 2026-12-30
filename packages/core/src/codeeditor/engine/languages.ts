import type { Extension } from '@codemirror/state';
import type { CodeEditorLanguage, CodeEditorSqlSchema } from '@exhaustive-ui/core/types/codeeditor';
import { importAgain, isUnresolved } from './modules';

const BUILT_IN = ['json', 'sql', 'typescript', 'javascript', 'html', 'css', 'markdown'];

/** The tables and columns as CodeMirror completes them: "orders, text" beside the column status. */
function sqlNamespace(schema: CodeEditorSqlSchema) {
    return Object.fromEntries(
        Object.entries(schema).map(([table, columns]) => [
            table,
            {
                self: { label: table, type: 'table' },
                children: columns.map((column) => {
                    const { name, type, description } = typeof column === 'string' ? { name: column, type: undefined, description: undefined } : column;
                    return { label: name, type: 'property', detail: type ? `${table}, ${type}` : table, info: description };
                })
            }
        ])
    );
}

/** Loads one of the built-in languages. Each import() has a catch, so that an application only installs those of the languages it uses. */
async function loadBuiltIn(name: string, sqlSchema: CodeEditorSqlSchema | null | undefined): Promise<Extension> {
    try {
        switch (name) {
            case 'json':
                return (await import('@codemirror/lang-json').catch(importAgain)).json();
            case 'sql':
                return (await import('@codemirror/lang-sql').catch(importAgain)).sql({ upperCaseKeywords: true, ...(sqlSchema ? { schema: sqlNamespace(sqlSchema) } : {}) });
            case 'typescript':
                return (await import('@codemirror/lang-javascript').catch(importAgain)).javascript({ typescript: true });
            case 'javascript':
                return (await import('@codemirror/lang-javascript').catch(importAgain)).javascript({ jsx: true });
            case 'html':
                return (await import('@codemirror/lang-html').catch(importAgain)).html();
            case 'css':
                return (await import('@codemirror/lang-css').catch(importAgain)).css();
            case 'markdown':
                return (await import('@codemirror/lang-markdown').catch(importAgain)).markdown();
        }
    } catch (error) {
        const file = name === 'typescript' ? 'javascript' : name;
        const hint = isUnresolved(error) ? ` Install its optional peer dependency: npm install @codemirror/lang-${file}` : '';
        throw new Error(`CodeEditor could not load the language "${name}".${hint} (${(error as Error)?.message ?? error})`);
    }
    return [];
}

/** The extension of a language: one given by the application, or a built-in one. Plain text when it is unknown or cannot be loaded, with an error in the console. */
export async function loadLanguage(name: string, languages: readonly CodeEditorLanguage[], sqlSchema: CodeEditorSqlSchema | null | undefined): Promise<Extension> {
    const custom = languages.find((language) => language.name === name);
    if (!custom && name !== 'text' && !BUILT_IN.includes(name)) {
        console.error(`CodeEditor does not know the language "${name}". Give its loader to the languages input: { name: '${name}', load: () => ... }.`);
        return [];
    }
    try {
        return await (custom ? custom.load() : loadBuiltIn(name, sqlSchema));
    } catch (error) {
        console.error(custom ? `CodeEditor could not load the language "${name}".` : (error as Error).message, ...(custom ? [error] : []));
        return [];
    }
}
