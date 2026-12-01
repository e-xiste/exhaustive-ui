import { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import { NodePackageInstallTask } from '@angular-devkit/schematics/tasks';
import { createIgnoreMatcher } from '../utils/gitignore';
import { addSvgIconToModules, findLeftovers, FONT_PACKAGES, ICONS_PACKAGE, IconStyle, Leftover, migrateTypeScript, removeFontFromStylesheet, removeFontFromWorkspaceConfig } from '../utils/icons-migration';
import { VERSIONS } from '../utils/mappings';
import { SKIP_DIRS } from '../utils/package-json';
import { visitWorkspaceFiles } from '../utils/workspace-files';
import { Schema } from './schema';

const DEPENDENCY_SECTIONS = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];
const STYLESHEET_EXTENSIONS = ['.css', '.scss', '.sass', '.less'];
const WORKSPACE_CONFIG_NAMES = new Set(['angular.json', 'project.json']);
const DOCS_URL = 'https://exhaustive-ui.com/exhaustive-icons#migration';

interface WorkspaceFiles {
    typeScript: string[];
    templates: string[];
    stylesheets: string[];
    workspaceConfigs: string[];
    packageJsons: string[];
}

function isTypeScript(path: string): boolean {
    return (path.endsWith('.ts') || path.endsWith('.mts')) && !path.endsWith('.d.ts');
}

function collectFiles(tree: Tree): WorkspaceFiles {
    const isIgnored = createIgnoreMatcher(tree);
    const files: WorkspaceFiles = { typeScript: [], templates: [], stylesheets: [], workspaceConfigs: [], packageJsons: [] };
    visitWorkspaceFiles(
        tree,
        (path) => {
            const basename = path.slice(path.lastIndexOf('/') + 1);
            if (isTypeScript(path)) {
                files.typeScript.push(path);
            } else if (path.endsWith('.html')) {
                files.templates.push(path);
            } else if (STYLESHEET_EXTENSIONS.some((ext) => path.endsWith(ext))) {
                files.stylesheets.push(path);
            } else if (WORKSPACE_CONFIG_NAMES.has(basename)) {
                files.workspaceConfigs.push(path);
            } else if (basename === 'package.json') {
                files.packageJsons.push(path);
            }
        },
        {
            shouldDescend: (path) => !SKIP_DIRS.test(path) && !isIgnored(path),
            shouldVisitFile: (path) => !SKIP_DIRS.test(path) && !isIgnored(path)
        }
    );
    return files;
}

function normalizeScope(path: string | undefined): string | null {
    const trimmed = (path ?? '').replace(/^\/+/, '').replace(/\/+$/, '');
    return trimmed.length > 0 ? `/${trimmed}` : null;
}

function inScope(path: string, scope: string | null): boolean {
    return scope === null || path === scope || path.startsWith(`${scope}/`);
}

/** The templateUrl of every component, resolved, with the number of components using it. */
function countTemplateUses(tree: Tree, typeScript: string[]): Map<string, number> {
    const uses = new Map<string, number>();
    for (const path of typeScript) {
        const text = tree.read(path)!.toString();
        if (!text.includes('templateUrl')) {
            continue;
        }
        const dir = path.slice(0, path.lastIndexOf('/'));
        for (const match of text.matchAll(/\btemplateUrl\s*:\s*(['"`])([^'"`]+)\1/g)) {
            const url = match[2];
            const resolved = url.startsWith('/') ? url : normalize(`${dir}/${url}`);
            uses.set(resolved, (uses.get(resolved) ?? 0) + 1);
        }
    }
    return uses;
}

function normalize(path: string): string {
    const parts: string[] = [];
    for (const segment of path.split('/')) {
        if (segment === '' || segment === '.') {
            continue;
        }
        if (segment === '..') {
            parts.pop();
        } else {
            parts.push(segment);
        }
    }
    return '/' + parts.join('/');
}

function writeJson(tree: Tree, path: string, raw: string, value: unknown): void {
    const indent = raw.match(/^\{\r?\n(\s+)/)?.[1] ?? '  ';
    tree.overwrite(path, JSON.stringify(value, null, indent) + '\n');
}

function readJson(tree: Tree, path: string): { raw: string; value: Record<string, any> } | null {
    const raw = tree.read(path)?.toString();
    if (raw === undefined) {
        return null;
    }
    try {
        return { raw, value: JSON.parse(raw) };
    } catch {
        return null;
    }
}

/** Adds @exhaustive-ui/icons next to @exhaustive-ui/core (same version range), or to the root package.json. Returns true when a package.json changed. */
function addIconsDependency(tree: Tree, context: SchematicContext, packageJsons: string[]): boolean {
    const manifests = packageJsons.map((path) => ({ path, json: readJson(tree, path) })).filter((m) => m.json !== null);
    const hasCore = (pkg: Record<string, any>) => DEPENDENCY_SECTIONS.some((section) => typeof pkg[section]?.['@exhaustive-ui/core'] === 'string');
    let targets = manifests.filter((m) => hasCore(m.json!.value));
    if (targets.length === 0) {
        targets = manifests.filter((m) => m.path === '/package.json');
    }
    let changed = false;
    for (const { path, json } of targets) {
        const pkg = json!.value;
        if (DEPENDENCY_SECTIONS.some((section) => pkg[section]?.[ICONS_PACKAGE] !== undefined)) {
            continue;
        }
        const coreSection = DEPENDENCY_SECTIONS.find((section) => typeof pkg[section]?.['@exhaustive-ui/core'] === 'string');
        const range = coreSection ? pkg[coreSection]['@exhaustive-ui/core'] : VERSIONS[ICONS_PACKAGE];
        pkg.dependencies = { ...(pkg.dependencies ?? {}), [ICONS_PACKAGE]: range };
        pkg.dependencies = Object.fromEntries(Object.entries(pkg.dependencies).sort(([a], [b]) => a.localeCompare(b)));
        writeJson(tree, path, json!.raw, pkg);
        context.logger.info(`${path}: added ${ICONS_PACKAGE}@${range}`);
        changed = true;
    }
    return changed;
}

function reportLeftovers(context: SchematicContext, leftovers: Map<string, Leftover[]>, warnings: string[]): void {
    if (warnings.length > 0) {
        context.logger.warn('To finish by hand:');
        for (const warning of warnings) {
            context.logger.warn(`  ${warning}`);
        }
    }
    if (leftovers.size === 0) {
        return;
    }
    const count = [...leftovers.values()].reduce((sum, list) => sum + list.length, 0);
    context.logger.warn(`${count} icon font reference${count === 1 ? '' : 's'} in ${leftovers.size} file${leftovers.size === 1 ? '' : 's'} left as is:`);
    for (const [path, list] of leftovers) {
        context.logger.warn(`  ${path}`);
        for (const leftover of list) {
            context.logger.warn(`    ${path}:${leftover.line}  ${leftover.source}`);
            context.logger.warn(`      -> ${leftover.reason}`);
        }
    }
    context.logger.warn(`Migration guide: ${DOCS_URL}`);
}

/** References to the font stylesheet and package left anywhere, for --remove-font. */
function removeFont(tree: Tree, context: SchematicContext, files: WorkspaceFiles): boolean {
    let changed = false;
    for (const path of files.workspaceConfigs) {
        const json = readJson(tree, path);
        if (json === null) {
            if (/openng-icons\.css|primeicons\.css/.test(tree.read(path)?.toString() ?? '')) {
                context.logger.warn(`${path}: could not be parsed, remove the icon font stylesheet from its styles by hand`);
            }
            continue;
        }
        if (removeFontFromWorkspaceConfig(json.value)) {
            writeJson(tree, path, json.raw, json.value);
            context.logger.info(`${path}: removed the icon font stylesheet`);
            changed = true;
        }
    }
    for (const path of files.stylesheets) {
        const result = removeFontFromStylesheet(tree.read(path)!.toString());
        if (result.changed) {
            tree.overwrite(path, result.text);
            context.logger.info(`${path}: removed the icon font import`);
            changed = true;
        }
    }
    // The package goes once nothing imports from it any more.
    const stillReferenced = [...files.typeScript, ...files.stylesheets, ...files.workspaceConfigs, ...files.templates].filter((path) => /@openng\/icons|primeicons\//.test(tree.read(path)?.toString() ?? ''));
    if (stillReferenced.length > 0) {
        context.logger.warn(`@openng/icons is still referenced by ${stillReferenced.join(', ')}: the dependency is kept.`);
        return changed;
    }
    for (const path of files.packageJsons) {
        const json = readJson(tree, path);
        if (json === null) {
            continue;
        }
        const removed: string[] = [];
        for (const section of DEPENDENCY_SECTIONS) {
            for (const name of FONT_PACKAGES) {
                if (json.value[section]?.[name] !== undefined) {
                    delete json.value[section][name];
                    removed.push(name);
                }
            }
        }
        if (removed.length > 0) {
            writeJson(tree, path, json.raw, json.value);
            context.logger.info(`${path}: removed ${removed.join(', ')}`);
            changed = true;
        }
    }
    return changed;
}

function fontIsInstalled(tree: Tree, files: WorkspaceFiles): boolean {
    return [...files.packageJsons, ...files.workspaceConfigs, ...files.stylesheets].some((path) => /@openng\/icons|primeicons/.test(tree.read(path)?.toString() ?? ''));
}

/**
 * Replaces the @openng/icons font (`<i class="pi pi-check">`) with the SVG icons of
 * @exhaustive-ui/icons (`<svg pIcon [icon]="check">`): templates (inline and external), the
 * constants imported and exposed on the components, SvgIcon added to their imports (or to the
 * NgModule declaring them), and @exhaustive-ui/icons added to package.json. With `inputs`, the
 * icon inputs of the components and the icon strings of TypeScript objects follow. Whatever cannot
 * be migrated safely is listed with its file and line. Running it again changes nothing.
 */
export function iconsMigration(options: Schema = {}): Rule {
    return (tree: Tree, context: SchematicContext) => {
        const style: IconStyle = options.style === 'sharp' ? 'sharp' : 'round';
        const inputs = options.inputs === true;
        const scope = normalizeScope(options.path);
        const files = collectFiles(tree);
        const templateUses = countTemplateUses(tree, files.typeScript);
        const warnings: string[] = [];
        const moduleComponents = new Set<string>();
        let svgIcons = 0;
        let iconInputs = 0;
        let literals = 0;
        let filesChanged = 0;
        let needsInstall = false;

        for (const path of files.typeScript.filter((p) => inScope(p, scope))) {
            const text = tree.read(path)!.toString();
            if (!/pi-|OpenngIcons|PrimeIcons|templateUrl/.test(text)) {
                continue;
            }
            const result = migrateTypeScript(path, text, {
                style,
                inputs,
                readTemplate: (templatePath) => (tree.exists(templatePath) ? tree.read(templatePath)!.toString() : undefined),
                isSharedTemplate: (templatePath) => (templateUses.get(templatePath) ?? 0) > 1
            });
            warnings.push(...result.warnings);
            result.moduleComponents.forEach((name) => moduleComponents.add(name));
            for (const [templatePath, html] of result.templates) {
                tree.overwrite(templatePath, html);
                filesChanged++;
                context.logger.info(`${templatePath}: icons drawn by svg[pIcon]`);
            }
            if (result.changed) {
                tree.overwrite(path, result.text);
                filesChanged++;
                context.logger.info(`${path}: icon constants imported`);
            }
            svgIcons += result.svgIcons;
            iconInputs += result.inputs;
            literals += result.literals;
        }

        if (moduleComponents.size > 0) {
            const found = new Set<string>();
            for (const path of files.typeScript) {
                const text = tree.read(path)!.toString();
                if (!text.includes('NgModule')) {
                    continue;
                }
                const result = addSvgIconToModules(path, text, moduleComponents);
                result.found.forEach((name) => found.add(name));
                warnings.push(...result.warnings);
                if (result.changed) {
                    tree.overwrite(path, result.text);
                    filesChanged++;
                    context.logger.info(`${path}: SvgIcon added to the NgModule imports`);
                }
            }
            for (const name of moduleComponents) {
                if (!found.has(name)) {
                    warnings.push(`${name} is not standalone and no NgModule declaring it was found: add SvgIcon (from @exhaustive-ui/core/icon) to the imports of its NgModule`);
                }
            }
        }

        const converted = svgIcons + iconInputs + literals;
        if (converted > 0) {
            context.logger.info(`Migrated ${svgIcons} icon element(s), ${iconInputs} icon input(s) and ${literals} icon string(s) across ${filesChanged} file(s), from ${ICONS_PACKAGE}/${style}.`);
            needsInstall = addIconsDependency(tree, context, files.packageJsons);
        } else {
            context.logger.info('No icon font class was found to migrate.');
        }

        // What is left: the whole workspace decides whether the font can go, the scope what is listed.
        const leftovers = new Map<string, Leftover[]>();
        let leftoverTotal = 0;
        for (const path of [...files.templates, ...files.typeScript]) {
            const list = findLeftovers(tree.read(path)!.toString(), isTypeScript(path), inputs);
            leftoverTotal += list.length;
            if (list.length > 0 && inScope(path, scope)) {
                leftovers.set(path, list);
            }
        }
        reportLeftovers(context, leftovers, warnings);

        if (fontIsInstalled(tree, files)) {
            if (leftoverTotal > 0) {
                if (options.removeFont) {
                    context.logger.warn(`The icon font is kept: ${leftoverTotal} reference(s) to it remain.`);
                }
            } else if (options.removeFont) {
                needsInstall = removeFont(tree, context, files) || needsInstall;
            } else {
                context.logger.info('No pi- icon class is left: run `ng generate @exhaustive-ui/core:icons-migration --remove-font` to remove the @openng/icons stylesheet and dependency.');
            }
        }
        if (needsInstall && !options.skipInstall) {
            context.addTask(new NodePackageInstallTask());
        }
        return tree;
    };
}
