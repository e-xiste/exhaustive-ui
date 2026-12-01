import * as ts from 'typescript';
import iconData from './icon-names.json';
import { encodeLiteralBody } from './removed-inputs';

/**
 * Moving templates and code from the `@openng/icons` font (`<i class="pi pi-check">`) to the SVG
 * icons of `@exhaustive-ui/icons` (`<svg pIcon [icon]="check">`). Pure text functions: the
 * schematic in icons-migration/ walks the workspace and calls them.
 */

export type IconStyle = 'round' | 'sharp';

interface Edit {
    start: number;
    end: number;
    replacement: string;
}

const NAMES: ReadonlySet<string> = new Set(iconData.names);
const RENAMED: Readonly<Record<string, { icon: string; solid: boolean }>> = iconData.renamed;
const REMOVED: ReadonlySet<string> = new Set(iconData.removed);
/** Font classes that change how the glyph is drawn rather than naming one. */
const MODIFIERS: ReadonlySet<string> = new Set(['fw', 'spin']);

export const ICONS_PACKAGE = '@exhaustive-ui/icons';
export const SVG_ICON_MODULE = '@exhaustive-ui/core/icon';
export const SVG_ICON_CLASS = 'SvgIcon';
const CORE_API_MODULE = '@exhaustive-ui/core/api';
const ICON_CONSTANT_CLASSES = new Set(['OpenngIcons', 'PrimeIcons']);

/** Components whose `icon` input is a font class string today, and takes an icon constant from @exhaustive-ui/core 22.13. */
const ICON_INPUT_TAGS: ReadonlySet<string> = new Set(
    ['p-button', 'p-avatar', 'p-chip', 'p-confirmdialog', 'p-confirm-dialog', 'p-datepicker', 'p-date-picker', 'p-message', 'p-scrolltop', 'p-scroll-top', 'p-splitbutton', 'p-split-button', 'p-tag'].map((tag) => tag.toLowerCase())
);
/** InputIcon projects its content: the font class on the host becomes an svg child. */
const INPUT_ICON_TAGS: ReadonlySet<string> = new Set(['p-inputicon', 'p-input-icon']);
/** Class bindings whose value can add font classes at runtime. */
const DYNAMIC_CLASS_ATTRIBUTES: ReadonlySet<string> = new Set(['[class]', '[ngclass]', 'ngclass', '[classname]', '[attr.class]']);

export function iconsModule(style: IconStyle): string {
    return `${ICONS_PACKAGE}/${style}`;
}

/** `arrow-down-left` → `arrowDownLeft`, the way @exhaustive-ui/icons names its constants. */
export function camelCase(name: string): string {
    return name.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
}

function pascalCase(name: string): string {
    return name.charAt(0).toUpperCase() + name.slice(1);
}

export type FontIconLookup = { kind: 'icon'; constName: string } | { kind: 'brand' } | { kind: 'unknown' } | { kind: 'modifier' };

/** The constant of @exhaustive-ui/icons drawing the font icon `pi-<name>`. */
export function lookupFontIcon(name: string): FontIconLookup {
    if (MODIFIERS.has(name)) {
        return { kind: 'modifier' };
    }
    const alias = RENAMED[name];
    if (alias) {
        return { kind: 'icon', constName: camelCase(alias.icon) + (alias.solid ? 'Solid' : '') };
    }
    if (REMOVED.has(name)) {
        return { kind: 'brand' };
    }
    if (NAMES.has(name)) {
        return { kind: 'icon', constName: camelCase(name) };
    }
    return { kind: 'unknown' };
}

/** `OpenngIcons.ARROW_DOWN` → `arrow-down`. */
function constantToFontName(key: string): string {
    return key.toLowerCase().replace(/_/g, '-');
}

/** The constant for a class list that names exactly one font icon (`pi pi-check`), with no other class. */
function lookupIconClassList(value: string): string | null {
    const tokens = value.trim().split(/\s+/);
    if (tokens.length !== 2 || !tokens.includes('pi')) {
        return null;
    }
    const iconToken = tokens.find((token) => token !== 'pi')!;
    if (!iconToken.startsWith('pi-')) {
        return null;
    }
    const lookup = lookupFontIcon(iconToken.slice(3));
    return lookup.kind === 'icon' ? lookup.constName : null;
}

// ---------------------------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------------------------

interface Attribute {
    /** Offsets in the whole template, `start` including the whitespace before the name. */
    start: number;
    end: number;
    name: string;
    value: string | null;
    quote: string | null;
}

interface Tag {
    start: number;
    end: number;
    name: string;
    attributes: Attribute[];
    selfClosing: boolean;
}

function parseAttributes(html: string, from: number, to: number): { attributes: Attribute[]; selfClosing: boolean } | null {
    const attributes: Attribute[] = [];
    let selfClosing = false;
    let i = from;
    while (i < to) {
        let j = i;
        while (j < to && /\s/.test(html[j])) {
            j++;
        }
        if (j >= to) {
            break;
        }
        if (html[j] === '/') {
            selfClosing = true;
            i = j + 1;
            continue;
        }
        const name = /[^\s=/>"']+/y;
        name.lastIndex = j;
        const nameMatch = name.exec(html);
        if (!nameMatch || name.lastIndex > to) {
            return null;
        }
        let k = name.lastIndex;
        let value: string | null = null;
        let quote: string | null = null;
        const equals = /\s*=\s*/y;
        equals.lastIndex = k;
        if (equals.exec(html) && equals.lastIndex < to) {
            k = equals.lastIndex;
            const q = html[k];
            if (q === '"' || q === "'") {
                const close = html.indexOf(q, k + 1);
                if (close < 0 || close >= to) {
                    return null;
                }
                value = html.slice(k + 1, close);
                quote = q;
                k = close + 1;
            } else {
                const bare = /[^\s>"']+/y;
                bare.lastIndex = k;
                const bareMatch = bare.exec(html);
                value = bareMatch ? bareMatch[0] : '';
                k = bare.lastIndex || k;
            }
        }
        attributes.push({ start: i, end: k, name: nameMatch[0], value, quote });
        selfClosing = false;
        i = k;
    }
    return { attributes, selfClosing };
}

/** Every opening tag of the template, skipping comments. A `>` inside a quoted attribute value does not end a tag. */
function findTags(html: string): Tag[] {
    const tags: Tag[] = [];
    let i = 0;
    while ((i = html.indexOf('<', i)) >= 0) {
        if (html.startsWith('<!--', i)) {
            const end = html.indexOf('-->', i + 4);
            if (end < 0) {
                break;
            }
            i = end + 3;
            continue;
        }
        const nameMatch = /^<([a-zA-Z][\w.:-]*)(?=[\s/>])/.exec(html.slice(i, i + 200));
        if (!nameMatch) {
            i++;
            continue;
        }
        let j = i + nameMatch[0].length;
        let quote: string | null = null;
        while (j < html.length) {
            const ch = html[j];
            if (quote) {
                if (ch === quote) {
                    quote = null;
                }
            } else if (ch === '"' || ch === "'") {
                quote = ch;
            } else if (ch === '>') {
                break;
            }
            j++;
        }
        if (j >= html.length) {
            break;
        }
        const parsed = parseAttributes(html, i + nameMatch[0].length, j);
        if (parsed) {
            tags.push({ start: i, end: j + 1, name: nameMatch[1], attributes: parsed.attributes, selfClosing: parsed.selfClosing });
        }
        i = j + 1;
    }
    return tags;
}

/** Names a template declares, which would shadow a component member of the same name: `let-x`, `let x`, `#x`, `as x`, `@let x`, `@for (x of`. */
export function templateLocalNames(html: string): Set<string> {
    const names = new Set<string>();
    for (const match of html.matchAll(/(?:\blet-|\blet\s+|@let\s+|#|\bref-|\bas\s+|@for\s*\(\s*)([A-Za-z_$][\w$]*)/g)) {
        names.add(match[1]);
    }
    return names;
}

export interface TemplateRewriteOptions {
    /** Rewrite `icon="pi pi-x"` / `[icon]="'pi pi-x'"` on ExhaustiveUI components to `[icon]="x"`. */
    inputs: boolean;
    /** The component member exposing an icon constant, allocated on first use. */
    resolve: (constName: string) => string;
}

export interface TemplateRewriteResult {
    text: string;
    changed: boolean;
    /** Elements now drawn by `svg[pIcon]`: the component needs SvgIcon in its imports. */
    svgIcons: number;
    /** Icon inputs rewritten to an icon constant. */
    inputs: number;
}

function attributeText(html: string, attribute: Attribute): string {
    return html.slice(attribute.start, attribute.end);
}

function leadingWhitespace(html: string, attribute: Attribute): string {
    return /^\s*/.exec(attributeText(html, attribute))![0] || ' ';
}

/**
 * Rewrites the font icons of a template:
 *
 * - an empty `<i>` or `<span>` whose static class names one icon (`pi pi-check`) becomes
 *   `<svg pIcon [icon]="check">`, keeping its other classes and attributes: `pi-spin` becomes the
 *   `spin` input (`[class.pi-spin]="x"` becomes `[spin]="x"`), `pi-fw` is dropped (the svg is
 *   square), `aria-label` becomes the `label` input (SvgIcon owns the aria attributes);
 * - `<p-inputicon class="pi pi-search" />` keeps the element and draws the svg inside it;
 * - with `inputs`, `icon="pi pi-check"` and `[icon]="'pi pi-check'"` on the components that have
 *   an `icon` input become `[icon]="check"`.
 *
 * Interpolated or bound class lists, brand logos, unknown names and elements with content are left
 * untouched; the caller reports the `pi-` references that remain.
 */
export function rewriteTemplate(html: string, options: TemplateRewriteOptions): TemplateRewriteResult {
    const edits: Edit[] = [];
    let svgIcons = 0;
    let inputs = 0;

    for (const tag of findTags(html)) {
        const tagName = tag.name.toLowerCase();
        const editsBefore = edits.length;
        if (options.inputs && (ICON_INPUT_TAGS.has(tagName) || tag.attributes.some((a) => a.name === 'pButton'))) {
            for (const attribute of tag.attributes) {
                let constName: string | null = null;
                if (attribute.name === 'icon' && attribute.value !== null) {
                    constName = lookupIconClassList(attribute.value);
                } else if (attribute.name === '[icon]' && attribute.value !== null) {
                    const literal = /^\s*(['"])([^'"]*)\1\s*$/.exec(attribute.value);
                    constName = literal ? lookupIconClassList(literal[2]) : null;
                }
                if (constName !== null) {
                    edits.push({ start: attribute.start, end: attribute.end, replacement: `${leadingWhitespace(html, attribute)}[icon]="${options.resolve(constName)}"` });
                    inputs++;
                }
            }
        }

        const isGlyph = tagName === 'i' || tagName === 'span';
        const isInputIcon = INPUT_ICON_TAGS.has(tagName);
        if ((!isGlyph && !isInputIcon) || edits.length > editsBefore) {
            continue;
        }
        const classAttributes = tag.attributes.filter((a) => a.name === 'class');
        if (classAttributes.length !== 1 || classAttributes[0].value === null || classAttributes[0].value.includes('{{')) {
            continue;
        }
        const classAttribute = classAttributes[0];
        const tokens = classAttribute.value!.trim().split(/\s+/);
        if (!tokens.includes('pi')) {
            continue;
        }
        const iconTokens = tokens.filter((t) => t.startsWith('pi-') && !MODIFIERS.has(t.slice(3)));
        if (iconTokens.length !== 1) {
            continue;
        }
        const lookup = lookupFontIcon(iconTokens[0].slice(3));
        if (lookup.kind !== 'icon') {
            continue;
        }
        // A bound class list may add or remove font classes at runtime: leave the element as is.
        const dynamic = tag.attributes.some((a) => (DYNAMIC_CLASS_ATTRIBUTES.has(a.name.toLowerCase()) && /(?<![\w-])pi(?![\w])|pi-/.test(a.value ?? '')) || (/^\[class\.pi(-|\])/.test(a.name) && a.name !== '[class.pi-spin]'));
        if (dynamic) {
            continue;
        }

        // The content, which must be empty, and the end of the element.
        let elementEnd = tag.end;
        if (!tag.selfClosing) {
            const closing = new RegExp(`^\\s*</${tag.name}\\s*>`, 'i').exec(html.slice(tag.end));
            if (!closing) {
                continue;
            }
            elementEnd = tag.end + closing[0].length;
        }

        const member = options.resolve(lookup.constName);
        const remaining = tokens.filter((t) => t !== 'pi' && !t.startsWith('pi-'));
        const spin = tokens.includes('pi-spin');
        let attributes = '';
        for (const attribute of tag.attributes) {
            const ws = leadingWhitespace(html, attribute);
            if (attribute === classAttribute) {
                if (remaining.length > 0) {
                    const quote = attribute.quote ?? '"';
                    attributes += `${ws}class=${quote}${remaining.join(' ')}${quote}`;
                }
            } else if (attribute.name === '[class.pi-spin]') {
                attributes += isGlyph ? `${ws}[spin]=${attribute.quote ?? '"'}${attribute.value ?? ''}${attribute.quote ?? '"'}` : '';
            } else if (isGlyph && attribute.name === 'aria-label') {
                attributes += `${ws}label=${attributeText(html, attribute)
                    .slice(attributeText(html, attribute).indexOf('=') + 1)
                    .trimStart()}`;
            } else if (isGlyph && attribute.name === '[attr.aria-label]') {
                attributes += `${ws}[label]=${attributeText(html, attribute)
                    .slice(attributeText(html, attribute).indexOf('=') + 1)
                    .trimStart()}`;
            } else {
                attributes += attributeText(html, attribute);
            }
        }
        if (isGlyph) {
            edits.push({ start: tag.start, end: elementEnd, replacement: `<svg pIcon [icon]="${member}"${attributes}${spin ? ' spin' : ''}></svg>` });
        } else {
            const spinBinding = tag.attributes.find((a) => a.name === '[class.pi-spin]');
            const svgSpin = spin ? ' spin' : spinBinding ? ` [spin]="${spinBinding.value ?? ''}"` : '';
            edits.push({ start: tag.start, end: elementEnd, replacement: `<${tag.name}${attributes}><svg pIcon [icon]="${member}"${svgSpin}></svg></${tag.name}>` });
        }
        svgIcons++;
    }

    return { text: applyEdits(html, edits), changed: edits.length > 0, svgIcons, inputs };
}

function applyEdits(text: string, edits: Edit[]): string {
    const sorted = [...edits].sort((a, b) => b.start - a.start || b.end - a.end);
    let result = text;
    for (const edit of sorted) {
        result = result.slice(0, edit.start) + edit.replacement + result.slice(edit.end);
    }
    return result;
}

// ---------------------------------------------------------------------------------------------
// TypeScript
// ---------------------------------------------------------------------------------------------

export interface TypeScriptMigrationOptions {
    style: IconStyle;
    inputs: boolean;
    /** Reads the external template of a component, resolved to a workspace path; undefined when missing. */
    readTemplate: (path: string) => string | undefined;
    /** True when the external template is shared with another component: it is then left alone. */
    isSharedTemplate: (path: string) => boolean;
}

export interface TypeScriptMigrationResult {
    text: string;
    changed: boolean;
    /** External templates rewritten, by workspace path. */
    templates: Map<string, string>;
    svgIcons: number;
    inputs: number;
    /** Icon constants replacing string literals and OpenngIcons constants. */
    literals: number;
    /** Components declared in an NgModule (standalone: false) that need SvgIcon in the imports of that module. */
    moduleComponents: string[];
    warnings: string[];
}

interface ImportSpecifierInfo {
    imported: string;
    local: string;
}

function namedImportsOf(sourceFile: ts.SourceFile, moduleName: string): { declaration: ts.ImportDeclaration; elements: ImportSpecifierInfo[] } | null {
    for (const statement of sourceFile.statements) {
        if (
            ts.isImportDeclaration(statement) &&
            ts.isStringLiteral(statement.moduleSpecifier) &&
            statement.moduleSpecifier.text === moduleName &&
            !statement.importClause?.isTypeOnly &&
            statement.importClause?.namedBindings &&
            ts.isNamedImports(statement.importClause.namedBindings)
        ) {
            return {
                declaration: statement,
                elements: statement.importClause.namedBindings.elements.map((e) => ({ imported: (e.propertyName ?? e.name).text, local: e.name.text }))
            };
        }
    }
    return null;
}

function joinPath(dir: string, relative: string): string {
    const parts = dir.split('/').filter(Boolean);
    for (const segment of relative.split('/')) {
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

function propertyName(name: ts.PropertyName | undefined): string | null {
    if (!name) {
        return null;
    }
    return ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isPrivateIdentifier(name) ? name.text : null;
}

function getObjectProperty(object: ts.ObjectLiteralExpression, name: string): ts.PropertyAssignment | undefined {
    return object.properties.find((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && propertyName(p.name) === name);
}

function decoratorArgument(node: ts.ClassDeclaration, decoratorName: string): ts.ObjectLiteralExpression | null {
    for (const decorator of ts.getDecorators(node) ?? []) {
        const call = decorator.expression;
        if (ts.isCallExpression(call) && ts.isIdentifier(call.expression) && call.expression.text === decoratorName && call.arguments.length > 0 && ts.isObjectLiteralExpression(call.arguments[0])) {
            return call.arguments[0];
        }
    }
    return null;
}

function classMemberNames(node: ts.ClassDeclaration): Set<string> {
    const names = new Set<string>();
    for (const member of node.members) {
        const name = propertyName(member.name);
        if (name !== null) {
            names.add(name);
        }
        if (ts.isConstructorDeclaration(member)) {
            for (const parameter of member.parameters) {
                if (ts.isIdentifier(parameter.name) && ts.getModifiers(parameter)?.length) {
                    names.add(parameter.name.text);
                }
            }
        }
    }
    return names;
}

function lineIndent(text: string, position: number): string {
    const lineStart = text.lastIndexOf('\n', position - 1) + 1;
    return /^[ \t]*/.exec(text.slice(lineStart))![0];
}

/**
 * Tracks the imports a file needs: new specifiers merged into an existing `import { … } from`
 * declaration, or new declarations added after the last import.
 */
class ImportTracker {
    private readonly added = new Map<string, string[]>();
    private readonly newLocals = new Set<string>();

    constructor(
        private readonly sourceFile: ts.SourceFile,
        private readonly identifiers: ReadonlySet<string>
    ) {}

    /** The local name of `imported` from `moduleName`, importing it when needed; `preferredAlias` is used when the name is taken. */
    ensure(moduleName: string, imported: string, preferredAlias: string): string {
        const existing = namedImportsOf(this.sourceFile, moduleName)?.elements.find((e) => e.imported === imported);
        if (existing) {
            return existing.local;
        }
        const specifiers = this.added.get(moduleName) ?? [];
        const already = specifiers.find((s) => s === imported || s.startsWith(`${imported} as `));
        if (already) {
            return already.includes(' as ') ? already.split(' as ')[1] : imported;
        }
        let local = imported;
        if (this.identifiers.has(local) || this.newLocals.has(local)) {
            local = preferredAlias;
            for (let n = 2; this.identifiers.has(local) || this.newLocals.has(local); n++) {
                local = `${preferredAlias}${n}`;
            }
        }
        this.newLocals.add(local);
        specifiers.push(local === imported ? imported : `${imported} as ${local}`);
        this.added.set(moduleName, specifiers);
        return local;
    }

    edits(text: string): Edit[] {
        const edits: Edit[] = [];
        const newDeclarations: string[] = [];
        const quote = this.sourceFile.statements.find((s): s is ts.ImportDeclaration => ts.isImportDeclaration(s))?.moduleSpecifier.getText(this.sourceFile)[0] ?? "'";
        for (const [moduleName, specifiers] of this.added) {
            const existing = namedImportsOf(this.sourceFile, moduleName);
            if (existing) {
                const elements = (existing.declaration.importClause!.namedBindings as ts.NamedImports).elements;
                if (elements.length === 0) {
                    const bindings = existing.declaration.importClause!.namedBindings!;
                    edits.push({ start: bindings.getStart(this.sourceFile), end: bindings.getEnd(), replacement: `{ ${specifiers.join(', ')} }` });
                } else {
                    edits.push({ start: elements[elements.length - 1].getEnd(), end: elements[elements.length - 1].getEnd(), replacement: `, ${specifiers.join(', ')}` });
                }
            } else {
                newDeclarations.push(`import { ${specifiers.join(', ')} } from ${quote}${moduleName}${quote};`);
            }
        }
        if (newDeclarations.length > 0) {
            const imports = this.sourceFile.statements.filter((s) => ts.isImportDeclaration(s));
            if (imports.length > 0) {
                const at = imports[imports.length - 1].getEnd();
                edits.push({ start: at, end: at, replacement: newDeclarations.map((d) => `\n${d}`).join('') });
            } else {
                const at = this.sourceFile.statements.length > 0 ? this.sourceFile.statements[0].getStart(this.sourceFile) : text.length;
                edits.push({ start: at, end: at, replacement: newDeclarations.join('\n') + '\n\n' });
            }
        }
        return edits;
    }
}

/** Adds `name` to an `imports: [...]` array of a decorator argument, creating the property when missing. Null when the imports are not an array literal. */
function addToImportsArray(object: ts.ObjectLiteralExpression, name: string, sourceFile: ts.SourceFile, text: string): Edit | null | 'present' {
    const importsProperty = getObjectProperty(object, 'imports');
    if (importsProperty) {
        const array = importsProperty.initializer;
        if (!ts.isArrayLiteralExpression(array)) {
            return null;
        }
        if (array.elements.some((e) => ts.isIdentifier(e) && e.text === name)) {
            return 'present';
        }
        if (array.elements.length === 0) {
            return { start: array.getStart(sourceFile), end: array.getEnd(), replacement: `[${name}]` };
        }
        const last = array.elements[array.elements.length - 1];
        return { start: last.getEnd(), end: last.getEnd(), replacement: `, ${name}` };
    }
    const first = object.properties[0];
    if (!first) {
        return { start: object.getStart(sourceFile), end: object.getEnd(), replacement: `{ imports: [${name}] }` };
    }
    const start = first.getStart(sourceFile);
    const multiline = text.slice(object.getStart(sourceFile), start).includes('\n');
    return { start, end: start, replacement: multiline ? `imports: [${name}],\n${lineIndent(text, start)}` : `imports: [${name}], ` };
}

function isComponentStandalone(object: ts.ObjectLiteralExpression): boolean {
    const standalone = getObjectProperty(object, 'standalone');
    return standalone?.initializer.kind !== ts.SyntaxKind.FalseKeyword;
}

function iconProperty(node: ts.Node): boolean {
    const parent = node.parent;
    return !!parent && ts.isPropertyAssignment(parent) && parent.initializer === node && /icon$/i.test(propertyName(parent.name) ?? '');
}

/**
 * Migrates one TypeScript file: the inline and external templates of its components (see
 * rewriteTemplate), with the icon constants imported, exposed as members and SvgIcon added to the
 * standalone imports; with `inputs`, the `'pi pi-x'` string literals and `OpenngIcons.X` constants
 * set as the value of an `icon`-like property (menu items, confirmation options...) become the
 * icon constant.
 */
export function migrateTypeScript(path: string, text: string, options: TypeScriptMigrationOptions): TypeScriptMigrationResult {
    const sourceFile = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
    const moduleName = iconsModule(options.style);
    const identifiers = new Set<string>();
    const collectIdentifiers = (node: ts.Node): void => {
        if (ts.isIdentifier(node)) {
            identifiers.add(node.text);
        }
        ts.forEachChild(node, collectIdentifiers);
    };
    collectIdentifiers(sourceFile);
    const existingIconImports = namedImportsOf(sourceFile, moduleName)?.elements ?? [];
    const importedLocals = new Map(existingIconImports.map((e) => [e.local, e.imported]));
    const imports = new ImportTracker(sourceFile, identifiers);
    const edits: Edit[] = [];
    const result: TypeScriptMigrationResult = { text, changed: false, templates: new Map(), svgIcons: 0, inputs: 0, literals: 0, moduleComponents: [], warnings: [] };
    const dir = path.slice(0, path.lastIndexOf('/')) || '/';
    const lineOf = (node: ts.Node) => sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;

    const visitClasses = (node: ts.Node): void => {
        if (ts.isClassDeclaration(node)) {
            migrateComponent(node);
        }
        ts.forEachChild(node, visitClasses);
    };

    const migrateComponent = (node: ts.ClassDeclaration): void => {
        const metadata = decoratorArgument(node, 'Component');
        if (!metadata) {
            return;
        }
        const templateProperty = getObjectProperty(metadata, 'template');
        const templateUrlProperty = getObjectProperty(metadata, 'templateUrl');
        let template: string | undefined;
        let templatePath: string | null = null;
        if (templateProperty && ts.isStringLiteralLike(templateProperty.initializer)) {
            template = templateProperty.initializer.text;
        } else if (templateUrlProperty && ts.isStringLiteralLike(templateUrlProperty.initializer)) {
            const url = templateUrlProperty.initializer.text;
            templatePath = url.startsWith('/') ? url : joinPath(dir, url);
            if (options.isSharedTemplate(templatePath)) {
                if (/(?<![\w$-])pi-/.test(options.readTemplate(templatePath) ?? '')) {
                    result.warnings.push(`${path}:${lineOf(templateUrlProperty)}: ${templatePath} is the template of several components, its icons are left as is`);
                }
                return;
            }
            template = options.readTemplate(templatePath);
        }
        if (template === undefined || !/(?<![\w$-])pi-/.test(template)) {
            return;
        }

        const memberNames = classMemberNames(node);
        const locals = templateLocalNames(template);
        // members already exposing an icon constant of this style, by constant name
        const existingMembers = new Map<string, string>();
        for (const member of node.members) {
            if (ts.isPropertyDeclaration(member) && member.initializer && ts.isIdentifier(member.initializer) && importedLocals.has(member.initializer.text)) {
                const name = propertyName(member.name);
                if (name !== null) {
                    existingMembers.set(importedLocals.get(member.initializer.text)!, name);
                }
            }
        }
        const newMembers = new Map<string, { name: string; local: string }>();
        const resolve = (constName: string): string => {
            const existing = existingMembers.get(constName) ?? newMembers.get(constName)?.name;
            if (existing) {
                return existing;
            }
            const alias = `icon${pascalCase(constName)}`;
            const local = imports.ensure(moduleName, constName, alias);
            const taken = (name: string) => memberNames.has(name) || locals.has(name) || [...newMembers.values()].some((m) => m.name === name);
            let name = constName;
            if (taken(name)) {
                name = alias;
                for (let n = 2; taken(name); n++) {
                    name = `${alias}${n}`;
                }
            }
            newMembers.set(constName, { name, local });
            return name;
        };

        const rewritten = rewriteTemplate(template, { inputs: options.inputs, resolve });
        if (!rewritten.changed) {
            return;
        }
        if (templatePath !== null) {
            result.templates.set(templatePath, rewritten.text);
        } else {
            const literal = templateProperty!.initializer as ts.StringLiteralLike;
            edits.push({ start: literal.getStart(sourceFile), end: literal.getEnd(), replacement: encodeLiteralBody(literal, rewritten.text) });
        }
        result.svgIcons += rewritten.svgIcons;
        result.inputs += rewritten.inputs;

        if (newMembers.size > 0) {
            const firstMember = node.members[0];
            const indent = firstMember ? lineIndent(text, firstMember.getStart(sourceFile)) : lineIndent(text, node.getStart(sourceFile)) + '    ';
            const lines = [...newMembers.values()].map((m) => `${indent}protected readonly ${m.name} = ${m.local};`).join('\n');
            const at = node.members.pos;
            const emptyBody = node.members.length === 0 && text.slice(at, node.getEnd() - 1).trim() === '';
            if (emptyBody) {
                edits.push({ start: at, end: node.getEnd() - 1, replacement: `\n${lines}\n${lineIndent(text, node.getStart(sourceFile))}` });
            } else {
                edits.push({ start: at, end: at, replacement: `\n${lines}\n` });
            }
        }

        if (rewritten.svgIcons > 0) {
            if (!isComponentStandalone(metadata)) {
                result.moduleComponents.push(node.name?.text ?? '');
            } else {
                const svgIconLocal = imports.ensure(SVG_ICON_MODULE, SVG_ICON_CLASS, 'ExhaustiveSvgIcon');
                const edit = addToImportsArray(metadata, svgIconLocal, sourceFile, text);
                if (edit === null) {
                    result.warnings.push(`${path}:${lineOf(metadata)}: add ${svgIconLocal} to the imports of ${node.name?.text ?? 'the component'} (its imports are not an array literal)`);
                } else if (edit !== 'present') {
                    edits.push(edit);
                }
            }
        }
    };
    visitClasses(sourceFile);

    if (options.inputs) {
        migrateIconLiterals(sourceFile, imports, moduleName, edits, result);
    }

    edits.push(...imports.edits(text));
    if (edits.length === 0 && result.templates.size === 0) {
        return result;
    }
    result.text = applyEdits(text, edits);
    result.changed = result.text !== text;
    return result;
}

/** `icon: 'pi pi-check'` and `icon: OpenngIcons.CHECK` → `icon: check`; the OpenngIcons import goes when no longer used. */
function migrateIconLiterals(sourceFile: ts.SourceFile, imports: ImportTracker, moduleName: string, edits: Edit[], result: TypeScriptMigrationResult): void {
    const api = namedImportsOf(sourceFile, CORE_API_MODULE);
    const constantClasses = new Map((api?.elements ?? []).filter((e) => ICON_CONSTANT_CLASSES.has(e.imported)).map((e) => [e.local, e]));
    const replacedReferences = new Map<string, number>();

    const visit = (node: ts.Node): void => {
        if (ts.isStringLiteral(node) && iconProperty(node)) {
            const constName = lookupIconClassList(node.text);
            if (constName !== null) {
                edits.push({ start: node.getStart(sourceFile), end: node.getEnd(), replacement: imports.ensure(moduleName, constName, `icon${pascalCase(constName)}`) });
                result.literals++;
            }
        } else if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression) && constantClasses.has(node.expression.text) && iconProperty(node)) {
            const lookup = lookupFontIcon(constantToFontName(node.name.text));
            if (lookup.kind === 'icon') {
                edits.push({ start: node.getStart(sourceFile), end: node.getEnd(), replacement: imports.ensure(moduleName, lookup.constName, `icon${pascalCase(lookup.constName)}`) });
                replacedReferences.set(node.expression.text, (replacedReferences.get(node.expression.text) ?? 0) + 1);
                result.literals++;
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);

    if (!api || replacedReferences.size === 0) {
        return;
    }
    // Drop the OpenngIcons/PrimeIcons import when every reference was replaced.
    const references = new Map<string, number>();
    const count = (node: ts.Node): void => {
        if (ts.isIdentifier(node) && constantClasses.has(node.text) && !ts.isImportSpecifier(node.parent)) {
            references.set(node.text, (references.get(node.text) ?? 0) + 1);
        }
        ts.forEachChild(node, count);
    };
    count(sourceFile);
    const unused = new Set([...replacedReferences].filter(([local, replaced]) => references.get(local) === replaced).map(([local]) => local));
    if (unused.size === 0) {
        return;
    }
    const declaration = api.declaration;
    const elements = (declaration.importClause!.namedBindings as ts.NamedImports).elements;
    const kept = elements.filter((e) => !unused.has(e.name.text));
    if (kept.length === 0 && !declaration.importClause!.name) {
        const end = sourceFile.text[declaration.getEnd()] === '\n' ? declaration.getEnd() + 1 : declaration.getEnd();
        edits.push({ start: declaration.getStart(sourceFile), end, replacement: '' });
    } else {
        const bindings = declaration.importClause!.namedBindings!;
        edits.push({ start: bindings.getStart(sourceFile), end: bindings.getEnd(), replacement: kept.length > 0 ? `{ ${kept.map((e) => e.getText(sourceFile)).join(', ')} }` : '{}' });
    }
}

/**
 * Adds SvgIcon to the imports of the NgModules declaring one of `components`. Returns the
 * components found, so the caller can report the others.
 */
export function addSvgIconToModules(path: string, text: string, components: ReadonlySet<string>): { text: string; changed: boolean; found: string[]; warnings: string[] } {
    const sourceFile = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
    const found: string[] = [];
    const warnings: string[] = [];
    const edits: Edit[] = [];
    const identifiers = new Set<string>();
    const collect = (node: ts.Node): void => {
        if (ts.isIdentifier(node)) {
            identifiers.add(node.text);
        }
        ts.forEachChild(node, collect);
    };
    collect(sourceFile);
    const imports = new ImportTracker(sourceFile, identifiers);

    const visit = (node: ts.Node): void => {
        if (ts.isClassDeclaration(node)) {
            const metadata = decoratorArgument(node, 'NgModule');
            const declarations = metadata && getObjectProperty(metadata, 'declarations');
            if (metadata && declarations && ts.isArrayLiteralExpression(declarations.initializer)) {
                const declared = declarations.initializer.elements.filter((e): e is ts.Identifier => ts.isIdentifier(e) && components.has(e.text)).map((e) => e.text);
                if (declared.length > 0) {
                    found.push(...declared);
                    const local = imports.ensure(SVG_ICON_MODULE, SVG_ICON_CLASS, 'ExhaustiveSvgIcon');
                    const edit = addToImportsArray(metadata, local, sourceFile, text);
                    if (edit === null) {
                        warnings.push(`${path}:${sourceFile.getLineAndCharacterOfPosition(metadata.getStart(sourceFile)).line + 1}: add ${local} to the imports of ${node.name?.text ?? 'the NgModule'} (its imports are not an array literal)`);
                    } else if (edit !== 'present') {
                        edits.push(edit);
                    }
                }
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    if (found.length === 0) {
        return { text, changed: false, found, warnings };
    }
    edits.push(...imports.edits(text));
    const result = applyEdits(text, edits);
    return { text: result, changed: result !== text, found, warnings };
}

// ---------------------------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------------------------

export interface Leftover {
    line: number;
    source: string;
    reason: string;
}

const PI_TOKEN_RE = /(?<![\w$.\/-])pi-([a-z0-9]+(?:-[a-z0-9]+)*)?/g;
const CONSTANT_RE = /\b(?:OpenngIcons|PrimeIcons)\.([A-Z0-9_]+)/;
const INPUTS_HINT = 'rewritten by --inputs (needs @exhaustive-ui/core >= 22.13)';

/** Why a line that still references the font was not migrated. */
function leftoverReason(line: string, isTypeScript: boolean, inputs: boolean): string | null {
    const constant = CONSTANT_RE.exec(line);
    if (constant) {
        const lookup = lookupFontIcon(constantToFontName(constant[1]));
        if (lookup.kind === 'brand') {
            return `brand icon "${constantToFontName(constant[1])}" is not provided: use the brand's own logo`;
        }
        return inputs ? 'OpenngIcons constant outside an icon property: replace it with an icon constant by hand' : `OpenngIcons constant: ${INPUTS_HINT} in icon properties`;
    }
    const matches = [...line.matchAll(PI_TOKEN_RE)];
    const names = matches.map((m) => m[1]).filter((n): n is string => n !== undefined);
    if (matches.length === 0) {
        return null;
    }
    const name = names.find((n) => !MODIFIERS.has(n));
    if (name !== undefined) {
        const lookup = lookupFontIcon(name);
        if (lookup.kind === 'brand') {
            return `brand icon "pi-${name}" is not provided by @exhaustive-ui/icons: use the brand's own logo`;
        }
        if (lookup.kind === 'unknown') {
            return `unknown icon "pi-${name}"`;
        }
    }
    if (/\{\{|\[class|\[?ngClass|\[className/.test(line)) {
        return 'dynamic class binding: draw the icon with <svg pIcon [icon]="..."> by hand';
    }
    if (/\[?icon\]?\s*=/.test(line)) {
        return inputs ? 'icon input not rewritten (not a single static icon on a component with an icon input)' : `icon input: ${INPUTS_HINT}`;
    }
    if (/\[?\w+Icon\]?\s*=/.test(line)) {
        return 'icon input other than `icon`: not rewritten';
    }
    if (isTypeScript && !/</.test(line)) {
        if (/[iI]con['"]?\s*:/.test(line)) {
            return inputs ? 'icon string not rewritten (not a single static icon)' : `icon string: ${INPUTS_HINT}`;
        }
        return 'string literal: not rewritten, replace it by hand (only icon properties are rewritten by --inputs)';
    }
    if (name === undefined) {
        return 'font modifier class without an icon';
    }
    return 'not converted: only an empty <i>/<span> with a static class is rewritten';
}

/** The lines of a template or TypeScript file that still reference the icon font, with the reason. */
export function findLeftovers(text: string, isTypeScript: boolean, inputs: boolean): Leftover[] {
    if (!/pi-|OpenngIcons\.|PrimeIcons\./.test(text)) {
        return [];
    }
    const leftovers: Leftover[] = [];
    text.split('\n').forEach((line, index) => {
        const reason = leftoverReason(line, isTypeScript, inputs);
        if (reason !== null) {
            leftovers.push({ line: index + 1, source: line.trim(), reason });
        }
    });
    return leftovers;
}

// ---------------------------------------------------------------------------------------------
// Font removal
// ---------------------------------------------------------------------------------------------

const FONT_STYLESHEET_RE = /(?:^|\/|~)(?:@openng\/icons\/openng-icons|primeicons\/primeicons)\.css$/;
export const FONT_PACKAGES = ['@openng/icons', 'primeicons'];

/** Removes the font stylesheet from every `styles` array of an angular.json/project.json document. */
export function removeFontFromWorkspaceConfig(config: unknown): boolean {
    let changed = false;
    const visit = (value: unknown): void => {
        if (Array.isArray(value)) {
            value.forEach(visit);
            return;
        }
        if (typeof value !== 'object' || value === null) {
            return;
        }
        for (const [key, child] of Object.entries(value)) {
            if (key === 'styles' && Array.isArray(child)) {
                const kept = child.filter((entry) => {
                    const input = typeof entry === 'string' ? entry : typeof entry === 'object' && entry !== null ? (entry as { input?: unknown }).input : undefined;
                    return !(typeof input === 'string' && FONT_STYLESHEET_RE.test(input));
                });
                if (kept.length !== child.length) {
                    (value as Record<string, unknown>)[key] = kept;
                    changed = true;
                }
            } else {
                visit(child);
            }
        }
    };
    visit(config);
    return changed;
}

/** Removes the `@import`/`@use` lines of the font stylesheet from a global stylesheet. */
export function removeFontFromStylesheet(text: string): { text: string; changed: boolean } {
    const result = text.replace(/^[ \t]*@(?:import|use)\s+(?:url\(\s*)?(['"]?)[^'"\n;)]*(?:@openng\/icons|primeicons)\/[^'"\n;)]*\1\s*\)?[^;\n]*;[ \t]*\r?\n?/gm, '');
    return { text: result, changed: result !== text };
}
