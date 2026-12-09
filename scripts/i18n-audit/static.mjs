// Static i18n audit of packages/core/src: for every component folder, its default texts,
// how it resolves them (labels input, global translation, injectLabels sections), the hardcoded
// user-visible strings of its templates, code and CSS `content`, and its use of Date, Intl,
// string comparison and RTL.
//
//   node scripts/i18n-audit/static.mjs [--out-dir dir] [--report-only]   -> <dir>/static.json
//
// Exits with 1 when a hardcoded user-visible string is found that the allow-list
// (scripts/i18n-audit/allowlist.json: { file, text?, reason }, no text = the whole file) does not
// justify, unless --report-only is given.
import fs from 'node:fs';
import path from 'node:path';
import {
    CORE,
    englishTranslation,
    INFRA_FOLDERS,
    STYLES,
    TEXT_CONSTANT_NAME,
    flattenStrings,
    lineOf,
    outDir,
    parse,
    parseArgs,
    rel,
    sourceFiles,
    textConstants,
    translationKeyConstants,
    translationShape,
    ts,
    unwrap,
    walk,
    writeJson
} from './lib.mjs';

const args = parseArgs();
const OUT = outDir(args);
const REPORT_ONLY = !!args['report-only'];
const ALLOWLIST_FILE = path.join(path.dirname(new URL(import.meta.url).pathname), 'allowlist.json');

const KEY_CONSTANTS = translationKeyConstants();
const SHAPE = translationShape();
const TRANSLATION_KEYS = new Set(Object.keys(SHAPE.Translation));
const CONSTANTS = textConstants();

// Attributes whose literal value is read to the user. The camelCase ones are inputs of library components.
const TEXT_ATTRIBUTES = ['aria-label', 'title', 'placeholder', 'alt', 'aria-roledescription', 'aria-valuetext', 'aria-description', 'aria-placeholder', 'ariaLabel', 'label', 'pTooltip', 'emptyMessage', 'emptyFilterMessage'];
const TEXT_ATTRIBUTE = new RegExp(`(?<![\\w.\\-\\[(])(\\[(?:attr\\.)?)?(${TEXT_ATTRIBUTES.join('|')})(\\])?\\s*=\\s*"([^"]*)"`, 'g');
// Properties and attributes set from code that are read to the user.
const TEXT_PROPERTIES = new Set(['ariaLabel', 'title', 'placeholder', 'alt', 'textContent', 'innerText', 'ariaRoleDescription', 'ariaValueText', 'ariaDescription']);
// Signals and methods that carry live-region announcements or messages.
const MESSAGE_SINK = /announce|announcement|live|status|message|caption|hint/i;
// Inputs with a string default that is not a text (keys, rel values).
const NOT_TEXT_INPUTS = new Set(['shortcut', 'acceptKey', 'linkRel', 'styleClass', 'dateFormat', 'hourFormat']);
// Keys of the translation that injectDateNames reads.
const DATE_NAME_KEYS = ['dayNames', 'dayNamesShort', 'dayNamesMin', 'monthNames', 'monthNamesShort', 'firstDayOfWeek'];
// Calls that read the translation as a signal, so that the texts follow setTranslation.
const REACTIVE_TRANSLATION = /translationObserver|\binject(Translation|Labels|KeyNames|DateNames)\b/;
// A CSS `content` that writes a text: content: 'Visit URL:'.
const CSS_CONTENT = /content\s*:\s*'([^'\\]*)'/g;
const DATE_METHODS = /^(get|set)(UTC)?(Day|Date|Month|FullYear|Hours|Minutes|Seconds|Milliseconds)$|^(toISOString|toDateString|toTimeString|toLocaleDateString|toLocaleTimeString|getTimezoneOffset)$/;
// A number placeholder followed by a plural noun (at most one word between): "{0} items", "Show {0} unchanged lines".
const PLURAL_MESSAGE =
    /\{[\w.]+\}\s+(?:[a-z-]+\s+)?(items|files|results|rows|records|options|characters|days|hours|minutes|seconds|events|errors|matches|pages|folders|cards|messages|stars|columns|steps|entries|values|nodes|levels|weeks|months|years|points|changes|lines|words|tasks|members|selected|more|others|comments|attachments|people|users|tags|elements|fields)\b/i;

// Literals that hold selectors, markup, class lists, font stacks, media queries or CSS, not text.
const NOT_PROSE_LITERAL = /[[<>]|:not\(|\(prefers-|^[a-z0-9 ,_:.#*-]+$|(serif|monospace|cursive|emoji)\b.*,|,.*(serif|monospace|cursive)\b|cubic-bezier|translate\(|scale\(|^\s*(deg|px|rem|%)\b|^[A-Z0-9 $%*+\-./:]+$/;

/** Whether a string reads as text for people rather than a key, a class or a CSS value. */
function isProse(text) {
    const value = text.trim();
    if (!/\p{L}/u.test(value) || value.length < 2) return false;
    if (/^[a-z0-9_.:#/\-[\]]+$/.test(value)) return false; // keys, classes, selectors, paths
    if (/^(https?:|data:|var\(|calc\(|M\d|#[0-9a-f]{3})/i.test(value)) return false;
    if (/[;{}]|=>|\$\{/.test(value) && !/\s\p{L}+\s/u.test(value)) return false;
    if (/^[A-Z_0-9]+$/.test(value)) return false; // constants
    if (/^[a-z]+[A-Z][A-Za-z]*$/.test(value)) return false; // camelCase identifiers
    return /\s/.test(value) || /^\p{Lu}/u.test(value);
}

/** Inline template and templateUrl files of the components of a source file, with their first line. */
function templatesOf(sf, file) {
    const templates = [];
    walk(sf, (node) => {
        if (!ts.isDecorator(node) || !ts.isCallExpression(node.expression) || !['Component', 'Directive'].includes(node.expression.expression.getText())) return;
        const meta = node.expression.arguments[0];
        if (!meta || !ts.isObjectLiteralExpression(meta)) return;
        for (const prop of meta.properties) {
            if (!ts.isPropertyAssignment(prop)) continue;
            const init = unwrap(prop.initializer);
            if (prop.name.getText() === 'template' && (ts.isNoSubstitutionTemplateLiteral(init) || ts.isStringLiteral(init) || ts.isTemplateExpression(init))) {
                templates.push({ file: rel(file), line: lineOf(sf, init.getStart()), text: init.getText().slice(1, -1) });
            }
            if (prop.name.getText() === 'templateUrl' && ts.isStringLiteral(init)) {
                const url = path.resolve(path.dirname(file), init.text);
                if (fs.existsSync(url)) templates.push({ file: rel(url), line: 1, text: fs.readFileSync(url, 'utf8') });
            }
        }
    });
    return templates;
}

/** Literal attributes and text nodes of a template that people read. */
function scanTemplate({ file, line, text }) {
    const found = [];
    const at = (offset) => `${file}:${line + (text.slice(0, offset).match(/\n/g)?.length ?? 0)}`;
    // Blank the comments so that their text is not reported.
    const source = text.replace(/<!--[\s\S]*?-->/g, (m) => ' '.repeat(m.length));
    for (const match of source.matchAll(TEXT_ATTRIBUTE)) {
        const [, open, name, close, value] = match;
        if (open || close) {
            // [attr.aria-label]="'Close'" or [ariaLabel]="'Close'": a bound string literal.
            const literal = value.match(/^\s*'([^']*)'\s*$/);
            if (literal && isProse(literal[1])) found.push({ kind: 'template-attribute', attribute: name, text: literal[1], at: at(match.index) });
        } else if (!value.includes('{{') && isProse(value)) found.push({ kind: 'template-attribute', attribute: name, text: value, at: at(match.index) });
    }
    // Text nodes: what lies between tags, without interpolations and control flow blocks.
    const blank = (m) => m.replace(/[^\n]/g, ' ');
    const masked = source
        .replace(/@let\b[^;]*;/g, blank)
        .replace(/@(if|else if|for|switch|case|defer|placeholder|loading)\b[^{]*\{/g, blank)
        .replace(/@(else|default|empty)\b\s*\{/g, blank)
        .replace(/<(?:[^>"']|"[^"]*"|'[^']*')*>/g, blank)
        .replace(/\{\{[\s\S]*?\}\}/g, blank)
        .replace(/[{}]/g, ' ');
    // A text node is a run of characters on one line, ended by two spaces or more.
    for (const match of masked.matchAll(/\S(?:[^\n]*?\S)?(?=\s{2,}|\n|$)/g)) {
        const chunk = match[0].replace(/&[#\w]+;/g, ' ').trim();
        if (!/\p{L}{2,}/u.test(chunk) || /[=&|]{2}|\?\.|=>|\(\)/.test(chunk)) continue;
        found.push({ kind: 'template-text', text: chunk, at: at(match.index) });
    }
    // String literals inside text bindings and interpolations: [attr.aria-label]="label() ?? 'Close'", {{ x || 'None' }}.
    const expressions = /\[(?:attr\.)?(?:aria-(?:label|description|roledescription|valuetext|placeholder)|title|placeholder|alt|\w*(?:[lL]abel|Message|Text)|pTooltip)\]\s*=\s*"([^"]*)"|\{\{([\s\S]*?)\}\}/g;
    for (const match of source.matchAll(expressions)) {
        const expression = match[1] ?? match[2];
        if (/^\s*'[^']*'\s*$/.test(expression)) continue; // already reported as an attribute
        for (const literal of expression.matchAll(/'([^']*)'/g)) {
            // Skip the keys passed to the pass-through, class and translation helpers.
            const callee = expression.slice(0, literal.index).match(/(\w+)\(\s*$/)?.[1];
            if (isProse(literal[1]) && !['ptm', 'ptms', 'cx', 'sx', 'getTranslation', 'ariaText'].includes(callee)) {
                found.push({ kind: 'template-expression', text: literal[1], expression: expression.trim().slice(0, 80), at: at(match.index) });
            }
        }
    }
    return found;
}

/** Name of the expression that receives a call or an assignment: foo.bar.set(...) -> 'bar'. */
function sinkName(expression) {
    const text = expression.getText();
    return text.split(/[.?]/).filter(Boolean).at(-1) ?? text;
}

/** Locale argument of an Intl constructor or a toLocale*String call. */
function localeSource(arg, fileText) {
    if (!arg) return 'none (runtime default)';
    const text = arg.getText();
    if (ts.isStringLiteral(arg)) return `hardcoded '${arg.text}'`;
    if (text === 'undefined') return 'none (runtime default)';
    if (/navigator/.test(text)) return 'navigator';
    if (/LOCALE_ID|localeId/.test(text)) return 'LOCALE_ID';
    if (/locale/i.test(text)) return /LOCALE_ID/.test(fileText) ? 'locale input or LOCALE_ID' : 'locale input';
    return `expression: ${text.slice(0, 60)}`;
}

/** Global translation keys read by a file: 'aria.close', 'emptyMessage', 'cookieConsent'... */
function globalReads(text) {
    const keys = new Set();
    const resolve = (name) => KEY_CONSTANTS[name] ?? name;
    for (const m of text.matchAll(/getTranslation\(\s*(?:'(\w+)'|"(\w+)"|TranslationKeys\.(\w+))/g)) keys.add(m[1] ?? m[2] ?? resolve(m[3]));
    // injectLabels('<section>', DEFAULTS, ...): the section of the translation, read live.
    for (const m of text.matchAll(/injectLabels(?:<[^(]*>)?\(\s*['"](\w+)['"]/g)) keys.add(m[1]);
    // The shared helpers of the config and date packages, and the sections they read.
    if (/\binjectKeyNames\(/.test(text)) keys.add('keyNames');
    if (/\binjectDateNames\(/.test(text)) for (const key of DATE_NAME_KEYS) keys.add(key);
    // translation.x, translation().x, translation()?.x, translation()[TranslationKeys.X], (translation() as any)?.x, then an optional second level.
    const member = String.raw`(?:\??\.(\w+)|\??\.?\[\s*(?:TranslationKeys\.(\w+)|'(\w+)')\s*\])`;
    const regex = new RegExp(String.raw`translation(?:\(\))?(?:\s+as\s+[^)]*\))?` + member + `(?:${member})?`, 'g');
    for (const m of text.matchAll(regex)) {
        const first = m[1] ?? resolve(m[2]) ?? m[3];
        if (!TRANSLATION_KEYS.has(first)) continue;
        const second = m[4] ?? (m[5] && resolve(m[5])) ?? m[6];
        keys.add(first === 'aria' && second && second !== 'replace' ? `aria.${second}` : first);
    }
    return [...keys].sort();
}

/** Physical and logical CSS properties of a style source. */
function cssDirection(text) {
    const count = (regex) => text.match(regex)?.length ?? 0;
    return {
        physical: count(/\b(margin|padding|border)-(left|right)\b|(?<![\w-])(left|right)\s*:|text-align\s*:\s*(left|right)|float\s*:\s*(left|right)|border-(top|bottom)-(left|right)-radius/g),
        logical: count(/\b(margin|padding|border)-inline(-start|-end)?\b|inset-inline(-start|-end)?\s*:|text-align\s*:\s*(start|end)|border-(start|end)-(start|end)-radius/g),
        translateX: count(/translateX\(|translate\(\s*-?[\d.]/g),
        rtlSelectors: count(/:dir\(rtl\)|\[dir=['"]?rtl/g)
    };
}

/** Everything the audit wants to know about one source file. */
/** Name of the function, method or property that contains a node. */
function enclosingName(node) {
    for (let parent = node.parent; parent; parent = parent.parent) {
        if ((ts.isMethodDeclaration(parent) || ts.isFunctionDeclaration(parent) || ts.isPropertyDeclaration(parent) || ts.isVariableDeclaration(parent) || ts.isGetAccessor(parent)) && parent.name) return parent.name.getText();
    }
    return '';
}

/** Literals that are not user-visible text: text constants, errors, logs, decorators, imports, type positions. */
function insideIgnored(node) {
    for (let parent = node.parent; parent; parent = parent.parent) {
        if (ts.isVariableDeclaration(parent) && TEXT_CONSTANT_NAME.test(parent.name.getText())) return true;
        if (ts.isDecorator(parent) || ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isTypeNode(parent)) return true;
        if (ts.isThrowStatement(parent)) return true;
        if (ts.isNewExpression(parent) && /Error$/.test(parent.expression.getText())) return true;
        if (
            ts.isCallExpression(parent) &&
            /^console\.|^(ptm|ptms|cx|sx|setAttribute|announce|querySelector|querySelectorAll|matches|closest)$|\.(set|announce|next|querySelector|querySelectorAll|matches|closest|warn|error)$/.test(parent.expression.getText())
        )
            return true;
        if (ts.isBinaryExpression(parent) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.EqualsToken].includes(parent.operatorToken.kind)) return true;
        if (ts.isPropertyDeclaration(parent) && (/^input\b/.test(parent.initializer?.getText() ?? '') || parent.name.getText() === 'translation')) return true;
        if (ts.isFunctionLike(parent) || ts.isClassDeclaration(parent)) return false;
    }
    return false;
}

function scanCode(file) {
    const sf = parse(file);
    const text = sf.getFullText();
    const at = (node) => `${rel(file)}:${lineOf(sf, node.getStart())}`;
    const result = {
        hardcoded: [],
        inputDefaults: [],
        textInputs: [],
        date: [],
        intl: [],
        collation: [],
        rtl: [],
        labelsInput: false,
        reactiveTranslation: REACTIVE_TRANSLATION.test(text),
        // injectTextMatcher compares text with the collation of the locale.
        textMatcher: /\binjectTextMatcher\(/.test(text),
        // injectLabels('<section>', CONSTANT, ...): the section of the translation and the constant of its English defaults.
        // A component that passes {} merges its *_DEFAULT_LABELS constant itself: constant is then null.
        labelSections: [...text.matchAll(/injectLabels(?:<[^(]*>)?\(\s*['"](\w+)['"]\s*,\s*(\w+)?/g)].map((m) => ({ section: m[1], constant: m[2] ?? null })),
        globalReads: globalReads(text),
        constantsUsed: Object.keys(CONSTANTS).filter((name) => new RegExp(`\\b${name}\\b`).test(text))
    };

    for (const template of templatesOf(sf, file)) result.hardcoded.push(...scanTemplate(template));

    walk(sf, (node) => {
        // readonly labels = input<...>(...)
        if (ts.isPropertyDeclaration(node) && node.initializer && /^input\b/.test(unwrap(node.initializer).getText())) {
            const name = node.name.getText();
            if (name === 'labels') result.labelsInput = true;
            const call = unwrap(node.initializer);
            const first = ts.isCallExpression(call) ? call.arguments[0] : undefined;
            // Inputs that carry a text (not a field name or a flag): candidates for keys of the component.
            if ((/(Label|Message|Text|Placeholder|Title)$/i.test(name) && !/^(option|optionGroup|item|node|data|includeValueIn|displaySelected|showEmpty)[A-Z]/.test(name)) || name === 'currentPageReportTemplate') {
                result.textInputs.push({ input: name, default: first ? first.getText().slice(0, 40) : null });
            }
            if (NOT_TEXT_INPUTS.has(name)) return;
            if (first && (ts.isStringLiteral(first) || ts.isNoSubstitutionTemplateLiteral(first)) && isProse(first.text)) result.inputDefaults.push({ input: name, text: first.text, at: at(node) });
        }
        if (ts.isNewExpression(node) && node.expression.getText() === 'Date') result.date.push({ kind: 'new Date', at: at(node) });
        if (ts.isPropertyAccessExpression(node)) {
            const name = node.name.text;
            if (node.getText() === 'Date.UTC') result.date.push({ kind: 'Date.UTC', at: at(node) });
            else if (DATE_METHODS.test(name) && ts.isCallExpression(node.parent)) result.date.push({ kind: name, at: at(node) });
            if (/^(toLocaleString|toLocaleDateString|toLocaleTimeString)$/.test(name) && ts.isCallExpression(node.parent)) {
                result.intl.push({ api: name, locale: localeSource(node.parent.arguments[0], text), at: at(node) });
            }
            if (/^(toLowerCase|toLocaleLowerCase|toUpperCase|toLocaleUpperCase|localeCompare|normalize)$/.test(name) && ts.isCallExpression(node.parent) && node.expression.kind !== ts.SyntaxKind.ThisKeyword) {
                const call = node.parent;
                const usedIn = ts.isPropertyAccessExpression(call.parent) ? call.parent.name.text : undefined;
                // A candidate for Intl.Collator: text compared to filter, search, match or sort.
                const context = enclosingName(node);
                const candidate = !result.textMatcher && (name === 'localeCompare' || /filter|search|match|sort|compare|query|find|typeahead|highlight/i.test(context) || ['includes', 'startsWith', 'indexOf', 'endsWith'].includes(usedIn));
                result.collation.push({ kind: name, usedIn, localeArg: call.arguments.length ? call.arguments[0].getText().slice(0, 40) : null, context, candidate, at: at(node) });
            }
        }
        // new Intl.X(locale) or Intl.X(locale)
        if ((ts.isNewExpression(node) || ts.isCallExpression(node)) && /^Intl\.\w+$/.test(node.expression.getText())) {
            result.intl.push({ api: node.expression.getText(), locale: localeSource(node.arguments?.[0], text), at: at(node) });
        }
        // setAttribute('aria-label', 'Close')
        if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'setAttribute' && node.arguments.length === 2) {
            const [name, value] = node.arguments;
            if (ts.isStringLiteral(name) && /^(aria-label|title|placeholder|alt|aria-roledescription|aria-valuetext|aria-description)$/.test(name.text) && ts.isStringLiteral(value) && isProse(value.text)) {
                result.hardcoded.push({ kind: 'code-attribute', attribute: name.text, text: value.text, at: at(node) });
            }
        }
        // el.ariaLabel = 'Close' / el.textContent = 'Loading'
        if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isPropertyAccessExpression(node.left) && TEXT_PROPERTIES.has(node.left.name.text)) {
            const value = unwrap(node.right);
            if ((ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value)) && isProse(value.text)) result.hardcoded.push({ kind: 'code-property', attribute: node.left.name.text, text: value.text, at: at(node) });
        }
        // announcement.set('Copied') / liveAnnouncer.announce('Saved')
        if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && ['set', 'announce', 'next'].includes(node.expression.name.text)) {
            const target = sinkName(node.expression.expression);
            const value = node.arguments[0] && unwrap(node.arguments[0]);
            if (MESSAGE_SINK.test(target) || node.expression.name.text === 'announce') {
                if (value && (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value)) && isProse(value.text)) result.hardcoded.push({ kind: 'announcement', attribute: target, text: value.text, at: at(node) });
                if (value && ts.isTemplateExpression(value) && isProse([value.head.text, ...value.templateSpans.map((span) => span.literal.text)].join(' ')))
                    result.hardcoded.push({ kind: 'announcement-template', attribute: target, text: value.getText().slice(1, -1), at: at(node) });
            }
        }
        // labels.x ?? 'English fallback'
        if (ts.isBinaryExpression(node) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(node.operatorToken.kind)) {
            const value = unwrap(node.right);
            if ((ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value)) && isProse(value.text) && /label|aria|translation|message|title|text|name|placeholder/i.test(node.left.getText())) {
                result.hardcoded.push({ kind: 'fallback', attribute: node.left.getText().slice(0, 60), text: value.text, at: at(node) });
            }
        }
        // Any other prose literal outside the text constants, errors, logs and decorators: to review.
        if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && isProse(node.text) && /\s/.test(node.text.trim()) && !NOT_PROSE_LITERAL.test(node.text) && !insideIgnored(node)) {
            result.hardcoded.push({ kind: 'code-literal', text: node.text, at: at(node) });
        }
        // RTL handling
        // RTL handling: 'rtl' literals, isRtl-like names, and reads of el.dir / style.direction.
        const rtlToken =
            ts.isStringLiteral(node) && node.text === 'rtl'
                ? "'rtl'"
                : ts.isIdentifier(node) && /^(is)?rtl$/i.test(node.text)
                  ? node.text
                  : ts.isPropertyAccessExpression(node) && /^(dir|direction)$/.test(node.name.text) && /document|element|el|host|style|computed/i.test(node.expression.getText())
                    ? node.getText().slice(0, 50)
                    : null;
        if (rtlToken) result.rtl.push({ token: rtlToken, at: at(node) });
    });
    return result;
}

// --- Per component folder -------------------------------------------------------------

const folders = fs
    .readdirSync(CORE, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

const components = [];
const infrastructure = [];

for (const folder of folders) {
    const files = sourceFiles(path.join(CORE, folder)).filter((file) => !file.includes(`${path.sep}style${path.sep}`) && !/\.doc\.ts$/.test(file));
    if (!files.length) continue;
    const hasComponent = files.some((file) => /@(Component|Directive)\(/.test(fs.readFileSync(file, 'utf8')));
    const scans = files.map(scanCode);
    const merge = (key) => scans.flatMap((scan) => scan[key]);
    const entry = {
        name: folder,
        files: files.map(rel),
        constants: Object.entries(CONSTANTS)
            .filter(([, constant]) => constant.file.startsWith(`packages/core/src/${folder}/`))
            .map(([name, constant]) => ({ name, at: `${constant.file}:${constant.line}`, exported: constant.exported, strings: Object.fromEntries(flattenStrings(constant.value)) })),
        constantsUsed: [...new Set(merge('constantsUsed'))],
        labelsInput: scans.some((scan) => scan.labelsInput),
        globalReads: [...new Set(merge('globalReads'))].sort(),
        reactiveTranslation: scans.some((scan) => scan.reactiveTranslation),
        textMatcher: scans.some((scan) => scan.textMatcher),
        labelSections: merge('labelSections'),
        hardcoded: merge('hardcoded'),
        inputDefaults: merge('inputDefaults'),
        textInputs: merge('textInputs'),
        date: merge('date'),
        intl: merge('intl'),
        collation: merge('collation'),
        rtl: merge('rtl')
    };
    // Plural-sensitive default texts: a number placeholder next to a noun that changes with the count.
    entry.plurals = entry.constants.flatMap((constant) =>
        Object.entries(constant.strings)
            .filter(([, text]) => PLURAL_MESSAGE.test(text))
            .map(([key, text]) => ({ constant: constant.name, key, text }))
    );
    // Styles: packages/styles/src/<folder>/index.ts and the component's own style folder.
    const styleFiles = [path.join(STYLES, folder, 'index.ts'), ...(fs.existsSync(path.join(CORE, folder, 'style')) ? sourceFiles(path.join(CORE, folder, 'style')) : [])].filter((file) => fs.existsSync(file));
    const css = styleFiles.map((file) => fs.readFileSync(file, 'utf8')).join('\n');
    entry.css = { files: styleFiles.map(rel), ...cssDirection(css) };
    // Texts that the styles write with CSS `content`, which no translation reaches: content: var(--p-x-text, 'Edit') is translatable and not reported.
    // Only the stylesheets of packages/styles: the style folders of the components also hold class maps, whose `content` key is not CSS.
    for (const file of styleFiles.filter((file) => file.startsWith(STYLES))) {
        const source = fs.readFileSync(file, 'utf8');
        for (const match of source.matchAll(CSS_CONTENT)) {
            if (isProse(match[1]) && !/var\([^)]*$/.test(source.slice(Math.max(0, match.index - 80), match.index + match[0].indexOf("'")))) {
                entry.hardcoded.push({ kind: 'css-content', text: match[1], at: `${rel(file)}:${source.slice(0, match.index).split('\n').length}` });
            }
        }
    }

    // Where the component stands for phase 1 (one global key per component).
    const hasText = entry.constants.length || entry.globalReads.length || entry.hardcoded.length || entry.inputDefaults.length;
    entry.phase1 = !hasText ? 'no-text' : entry.labelsInput && entry.globalReads.length ? 'labels+global' : entry.labelsInput ? 'labels-only' : entry.globalReads.length ? 'global-only' : 'hardcoded-only';

    if (INFRA_FOLDERS.has(folder) || !hasComponent) infrastructure.push(entry);
    else components.push(entry);
}

const summary = {
    components: components.length,
    globalPlurals: flattenStrings(englishTranslation())
        .filter(([, text]) => PLURAL_MESSAGE.test(text))
        .map(([key, text]) => ({ key, text })),
    phase1: Object.groupBy(components, (c) => c.phase1),
    hardcoded: components.reduce((sum, c) => sum + c.hardcoded.length, 0),
    inputDefaults: components.reduce((sum, c) => sum + c.inputDefaults.length, 0),
    date: components.concat(infrastructure).reduce((sum, c) => sum + c.date.length, 0),
    intl: components.concat(infrastructure).reduce((sum, c) => sum + c.intl.length, 0),
    collation: components.concat(infrastructure).reduce((sum, c) => sum + c.collation.length, 0),
    plurals: components.reduce((sum, c) => sum + c.plurals.length, 0)
};
for (const key of Object.keys(summary.phase1)) summary.phase1[key] = summary.phase1[key].map((c) => c.name);

const file = path.join(OUT, 'static.json');
writeJson(file, { generatedAt: new Date().toISOString(), summary, components, infrastructure });

console.log(`i18n static audit: ${components.length} components, ${infrastructure.length} infrastructure folders -> ${file}`);
for (const [kind, names] of Object.entries(summary.phase1)) console.log(`  ${kind.padEnd(15)} ${String(names.length).padStart(3)}  ${names.join(', ')}`);
console.log(`  hardcoded strings ${summary.hardcoded}, English input defaults ${summary.inputDefaults}, plural messages ${summary.plurals}`);
console.log(`  Date calls ${summary.date}, Intl uses ${summary.intl}, case/collation calls ${summary.collation}`);

// --- Gate: hardcoded user-visible strings must be translatable or justified in the allow-list ---

const allowlist = fs.existsSync(ALLOWLIST_FILE) ? JSON.parse(fs.readFileSync(ALLOWLIST_FILE, 'utf8')) : [];
const used = new Set();
const allowed = (item) => {
    const file = item.at.replace(/:\d+$/, '');
    const index = allowlist.findIndex((entry) => entry.file === file && (entry.text === undefined || entry.text === item.text));
    if (index >= 0) used.add(index);
    return index >= 0;
};
const unjustified = components.concat(infrastructure).flatMap((c) => c.hardcoded.filter((item) => !allowed(item)));
const stale = allowlist.filter((_, index) => !used.has(index));
for (const entry of stale) console.log(`  allow-list entry matches nothing, remove it: ${entry.file}${entry.text === undefined ? '' : ` "${entry.text}"`}`);
if (unjustified.length) {
    console.log(
        `\n${unjustified.length} hardcoded user-visible string(s) in the library. Move them to the labels of the component (injectLabels) or, when they are not read by people, justify them in ${path.relative(process.cwd(), ALLOWLIST_FILE)}:`
    );
    for (const item of unjustified) console.log(`  ${item.at}  [${item.kind}${item.attribute ? ` ${item.attribute}` : ''}] ${JSON.stringify(item.text).slice(0, 120)}`);
    if (!REPORT_ONLY) process.exitCode = 1;
} else {
    console.log('  no unjustified hardcoded string');
}
