import { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import { detectTailwindVersion, findUntranslatedClasses, TailwindVersion, translateHtml, translateTypeScript, UntranslatedClass } from '../utils/primeflex';
import { findTailwindRange, hasPrimeflex, SKIP_DIRS } from '../utils/package-json';
import { Schema } from './schema';

// Files whose *class references* we still scan for after translating, so the leftover report can
// point the user at the PrimeFlex dependency / CSS import / config entries that need manual removal.
const REPORT_EXTENSIONS = ['.ts', '.mts', '.js', '.mjs', '.html', '.scss', '.css', '.sass', '.less', '.json', '.md'];
const LOCKFILE_NAMES = new Set(['package-lock.json', 'npm-shrinkwrap.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb', 'bun.lock']);

/**
 * Translates PrimeFlex utility classes to their Tailwind CSS equivalents across the workspace's
 * Angular templates. Ported from the PrimeCLT `pf2tw` command: it applies the same PrimeFlex ->
 * Tailwind class dictionary, but only in class-bearing locations (HTML `class`/`ngClass` attributes,
 * `[class]`/`[ngClass]` bindings, and inline component templates) rather than every quoted string,
 * so unrelated code and data are never rewritten.
 *
 * This schematic deliberately does NOT change dependencies or scaffold Tailwind: it leaves
 * `primeflex` in package.json and does not install/configure `tailwindcss`. Those steps are
 * environment-specific; the schematic instead ends with a summary of the manual follow-up needed.
 */
export function migrateFromPrimeflex(options: Schema): Rule {
    return (tree: Tree, context: SchematicContext) => {
        const scope = normalizeScope(options.path);
        let htmlChanged = 0;
        let tsChanged = 0;
        const untranslated = new Map<string, UntranslatedClass[]>();
        const collectUntranslated = (path: string, text: string): void => {
            const list = findUntranslatedClasses(path, text);
            if (list.length > 0) {
                untranslated.set(path, list);
            }
        };
        const tailwindVersion: TailwindVersion = options.tailwindVersion ?? detectTailwindVersion(findTailwindRange(tree));
        context.logger.info(`Translating PrimeFlex classes for Tailwind CSS v${tailwindVersion}.`);

        tree.visit((path) => {
            if (SKIP_DIRS.test(path) || !inScope(path, scope)) {
                return;
            }
            if (path.endsWith('.html')) {
                const original = tree.read(path)!.toString();
                const { text, changed } = translateHtml(original, tailwindVersion);
                if (changed) {
                    tree.overwrite(path, text);
                    htmlChanged++;
                    context.logger.info(`${path}: translated PrimeFlex classes in template`);
                }
                collectUntranslated(path, text);
            } else if (path.endsWith('.ts') || path.endsWith('.mts')) {
                const original = tree.read(path)!.toString();
                const { text, changed } = translateTypeScript(path, original, tailwindVersion);
                if (changed) {
                    tree.overwrite(path, text);
                    tsChanged++;
                    context.logger.info(`${path}: translated PrimeFlex classes in inline template`);
                }
                collectUntranslated(path, text);
            }
        });

        const total = htmlChanged + tsChanged;
        if (total === 0) {
            context.logger.info('No PrimeFlex classes were found to translate.');
        } else {
            context.logger.info(`Translated PrimeFlex classes to Tailwind in ${total} file(s) (${htmlChanged} template(s), ${tsChanged} inline template(s)).`);
        }

        reportUntranslated(context, untranslated);
        reportFollowUp(tree, context);
        return tree;
    };
}

function normalizeScope(path: string | undefined): string | null {
    if (!path) {
        return null;
    }
    const trimmed = path.replace(/^\/+/, '').replace(/\/+$/, '');
    return trimmed.length > 0 ? `/${trimmed}` : null;
}

function inScope(path: string, scope: string | null): boolean {
    if (scope === null) {
        return true;
    }
    return path === scope || path.startsWith(`${scope}/`);
}

function isLockfile(path: string): boolean {
    const basename = path.slice(path.lastIndexOf('/') + 1);
    return LOCKFILE_NAMES.has(basename);
}

const DOCS_URL = 'https://exhaustive-ui.com/guides/primeflex';

/**
 * Lists, per file and line, the PrimeFlex classes the dictionary cannot translate (grid columns and
 * form layout helpers). They are left in place, so the layout keeps rendering while PrimeFlex is
 * still installed, and each comes with a suggested hand conversion.
 */
function reportUntranslated(context: SchematicContext, untranslated: Map<string, UntranslatedClass[]>): void {
    if (untranslated.size === 0) {
        return;
    }
    const count = [...untranslated.values()].reduce((sum, list) => sum + list.length, 0);
    context.logger.warn(`${count} PrimeFlex class${count === 1 ? '' : 'es'} in ${untranslated.size} file${untranslated.size === 1 ? '' : 's'} ${count === 1 ? 'has' : 'have'} no Tailwind equivalent and ${count === 1 ? 'was' : 'were'} left as is:`);
    for (const [path, list] of untranslated) {
        context.logger.warn(`  ${path}`);
        for (const entry of list) {
            context.logger.warn(`    ${path}:${entry.line}  ${entry.source}`);
            context.logger.warn(`      -> \`${entry.token}\`: ${entry.reason}`);
        }
    }
    context.logger.warn(`Convert them by hand before removing PrimeFlex. Migration guide: ${DOCS_URL}`);
}

/**
 * PrimeFlex ships more than utility classes (a reset, its own CSS, theme tokens) that this
 * class-level translation cannot remove. Warn the user about the remaining manual steps and point at
 * every file that still references `primeflex` so the cleanup is easy to finish.
 */
function reportFollowUp(tree: Tree, context: SchematicContext): void {
    const references: string[] = [];
    tree.visit((path, entry) => {
        if (SKIP_DIRS.test(path) || !entry || isLockfile(path) || !REPORT_EXTENSIONS.some((ext) => path.endsWith(ext))) {
            return;
        }
        entry.content
            .toString()
            .split('\n')
            .forEach((line, index) => {
                if (/primeflex/i.test(line)) {
                    references.push(`${path}:${index + 1}  ${line.trim()}`);
                }
            });
    });

    if (references.length === 0) {
        return;
    }

    context.logger.warn(
        'PrimeFlex classes were translated, but PrimeFlex itself is still present. To finish the migration:\n' +
            '  1. Make sure Tailwind CSS is installed and configured in this workspace.\n' +
            '  2. Remove the `primeflex` dependency and any PrimeFlex CSS imports (e.g. "primeflex/primeflex.css").\n' +
            '  3. Review the class translations, especially dynamic `[ngClass]` expressions.\n' +
            'The following references to primeflex remain and need manual review:'
    );
    for (const reference of references) {
        context.logger.warn(`  ${reference}`);
    }
}

// Re-exported so callers/tests can reuse the same detection the migrate-from-primeng warning uses.
export { hasPrimeflex };
