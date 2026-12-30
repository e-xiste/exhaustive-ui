import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    effect,
    ElementRef,
    forwardRef,
    inject,
    input,
    isDevMode,
    model,
    NgModule,
    numberAttribute,
    output,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import type { Extension } from '@codemirror/state';
import { AI_ASSIST_ADAPTER, runAIAssist, toAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { SharedModule } from '@exhaustive-ui/core/api';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { BaseEditableHolder } from '@exhaustive-ui/core/baseeditableholder';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { formatMessage, injectKeyNames, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { writeToClipboard } from '@exhaustive-ui/core/copybutton';
import { FORM_FIELD_CONTROL, FormFieldControlRef } from '@exhaustive-ui/core/formfield';
import type { AIAssistAdapter, AIAssistCompleteFn } from '@exhaustive-ui/core/types/aiassist';
import type {
    CodeEditorAIEvent,
    CodeEditorBuiltInLanguage,
    CodeEditorChangeEvent,
    CodeEditorCompletions,
    CodeEditorDiagnostic,
    CodeEditorFormatter,
    CodeEditorJsonSchema,
    CodeEditorLabels,
    CodeEditorLanguage,
    CodeEditorPassThrough,
    CodeEditorProblem,
    CodeEditorReadyEvent,
    CodeEditorSelection,
    CodeEditorSqlSchema,
    CodeEditorTabBehavior,
    CodeEditorToolbarItem,
    CodeEditorToolbarTemplateContext,
    CodeEditorValidator
} from '@exhaustive-ui/core/types/codeeditor';
import { uuid } from '@exhaustive-ui/utils';
import type { Subscription } from 'rxjs';
import { CODEEDITOR_DEFAULT_LABELS } from './codeeditor.labels';
import type { CodeEditorEngine, EngineConfig, EngineHost, SearchOptions, SearchState } from './engine/engine';
import { CODEMIRROR_PACKAGES, importAgain, isMissingPackage, loadCodeMirror } from './engine/modules';
import { CodeEditorStyle } from './style/codeeditorstyle';

export { CODEEDITOR_DEFAULT_LABELS } from './codeeditor.labels';

export const CODEEDITOR_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => CodeEditor),
    multi: true
};

/**
 * Controls of the toolbar of CodeEditor when the toolbar input is not set.
 * @group Constants
 */
export const CODEEDITOR_DEFAULT_TOOLBAR: CodeEditorToolbarItem[] = ['language', 'format', 'find', 'wrap', 'ai', 'copy'];

const ICONS = {
    format: 'M4 6h16M8 12h12M4 18h10',
    find: 'M5 11a6 6 0 1 0 12 0a6 6 0 1 0-12 0M20 20l-4.5-4.5',
    wrap: 'M4 6h16M4 12h13a3 3 0 0 1 0 6h-4M15 15.5L12.5 18l2.5 2.5M4 18h4',
    ai: 'M12 4l1.8 6.2L20 12l-6.2 1.8L12 20l-1.8-6.2L4 12l6.2-1.8z',
    copy: 'M10 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2',
    previous: 'M6 15l6-6 6 6',
    next: 'M6 9l6 6 6-6',
    caseSensitive: 'M3 17L7.5 6 12 17M4.5 13.5h6M21 17v-6.5M21 13.75a3 3.25 0 1 1-6 0a3 3.25 0 1 1 6 0',
    wholeWord: 'M3 15v3h18v-3M5 11.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M10 9v5M14 5v9M14 11.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
    close: 'M6 6l12 12M18 6L6 18',
    regexp: 'M15 4v9M11.1 6.25l7.8 4.5M18.9 6.25l-7.8 4.5M5 17.5a1 1 0 1 0 2 0a1 1 0 1 0-2 0',
    error: 'M12 5v8M12 18v.5',
    warning: 'M12 4L3 20h18zM12 10v4',
    info: 'M12 11v8M12 5v.5'
};

const LANGUAGE_LABELS: Record<Exclude<CodeEditorBuiltInLanguage, 'text'>, string> = { json: 'JSON', sql: 'SQL', typescript: 'TypeScript', javascript: 'JavaScript', html: 'HTML', css: 'CSS', markdown: 'Markdown' };

/** Other names of the built-in languages. */
const LANGUAGE_ALIASES: Record<string, string> = { ts: 'typescript', js: 'javascript', md: 'markdown', plaintext: 'text' };

/** Characters around the selection sent to the model. */
const AI_CONTEXT_LENGTH = 400;

/** Problems listed in the panel; the count and the marks in the code cover all of them. */
const MAX_LISTED_PROBLEMS = 200;

type AIStatus = 'closed' | 'ask' | 'loading' | 'streaming' | 'error' | 'review';

type SearchOption = 'caseSensitive' | 'wholeWord' | 'regexp';

const normalizeCode = (value: unknown): string => (value === null || value === undefined ? '' : String(value).replace(/\r\n?/g, '\n'));

const FENCE = /^ {0,3}(`{3,}|~{3,})([^`]*)$/;

/** The code inside the Markdown fence of an answer, or the answer as it is when it has none, or several: they may be part of the code. */
function withoutFence(answer: string): string {
    const lines = answer.split('\n');
    const fences = lines.flatMap((line, index) => (FENCE.test(line) ? [index] : []));
    if (!fences.length || fences.length > 2) {
        return answer;
    }
    const [open, close] = fences;
    if (close === undefined) {
        // an answer cut before its end
        return lines.slice(0, open).some((line) => line.trim()) ? answer : lines.slice(open + 1).join('\n');
    }
    const [, mark] = FENCE.exec(lines[open])!;
    const [, end, info] = FENCE.exec(lines[close])!;
    return end.startsWith(mark) && !info.trim() ? lines.slice(open + 1, close).join('\n') : answer;
}

/**
 * The code of an answer, with the same line break at the end as the original, and without the Markdown fence that models often add, nor
 * the sentences around it. The fences are kept in Markdown, and when the original has some.
 */
export function cleanCodeEditorProposal(answer: string, original: string, language = 'text'): string {
    let code = normalizeCode(answer);
    if (language !== 'markdown' && !original.split('\n').some((line) => FENCE.test(line))) {
        code = withoutFence(code);
    }
    if (!code.trim()) {
        return '';
    }
    if (original.endsWith('\n')) {
        return code.endsWith('\n') ? code : `${code}\n`;
    }
    let end = code.length;
    while (original && code[end - 1] === '\n') {
        end--;
    }
    return code.slice(0, end);
}

const sameProblems = (a: CodeEditorProblem[], b: CodeEditorProblem[]): boolean =>
    a.length === b.length &&
    a.every((problem, index) => {
        const other = b[index];
        return problem.from === other.from && problem.to === other.to && problem.line === other.line && problem.column === other.column && problem.severity === other.severity && problem.message === other.message && problem.source === other.source;
    });

function codeInstructions(language: string, prompt: string, whole: boolean): string {
    return [
        `Edit this ${language === 'text' ? 'text' : `${language} code`} as asked: ${prompt}`,
        ...(whole ? [] : ['It is a part of a longer code: the context gives what comes before and after it.']),
        'Answer with the new code only, in full, in place of the given one: no explanation, no Markdown code fence.',
        'Keep the indentation, and leave what does not have to change as it is.'
    ].join('\n');
}

/**
 * CodeEditor is a code editor for forms and back offices, built on CodeMirror: syntax colours, completion, problems, search and replace, formatting, and an AI assistant whose proposals are reviewed before they are applied. Its value is a string, and it works with template-driven forms, reactive forms and Signal Forms.
 * @group Components
 */
@Component({
    selector: 'p-code-editor, p-codeeditor',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule],
    template: `
        <ng-template #icon let-path>
            <svg [class]="cx('buttonIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" [pBind]="ptm('buttonIcon')">
                <path [attr.d]="path" />
            </svg>
        </ng-template>

        @if (showToolbar()) {
            <div #toolbarEl [class]="cx('toolbar')" role="toolbar" [attr.aria-label]="labelOf('tools')" [attr.aria-controls]="editorId()" (keydown)="onToolbarKeydown($event)" (focusin)="onToolbarFocus($event)" [pBind]="ptm('toolbar')">
                @if (toolbarStartTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template; context: toolbarContext()" />
                }
                @if (hasItem('language') && languageOptions().length > 1) {
                    <select
                        [class]="cx('languageSelect')"
                        data-item="language"
                        [attr.aria-label]="labelOf('language')"
                        [attr.tabindex]="tabindexOf('language')"
                        [disabled]="$disabled() || aiLocked()"
                        (change)="onLanguageChange($event)"
                        [pBind]="ptm('languageSelect')"
                    >
                        @for (option of languageOptions(); track option.name) {
                            <option [value]="option.name" [selected]="option.name === languageName()">{{ option.label }}</option>
                        }
                    </select>
                    <span [class]="cx('separator')" aria-hidden="true" [pBind]="ptm('separator')"></span>
                }
                @if (hasItem('format') && canFormat() && !readonly()) {
                    <button type="button" [class]="cx('button')" data-item="format" [attr.tabindex]="tabindexOf('format')" [disabled]="$disabled() || aiLocked()" (click)="format()" [pBind]="ptm('button')">
                        <ng-container *ngTemplateOutlet="icon; context: { $implicit: icons.format }" />{{ labelOf('format') }}
                    </button>
                }
                @if (hasItem('find')) {
                    <button
                        type="button"
                        [class]="cx('button', { active: searchOpen() })"
                        data-item="find"
                        [attr.tabindex]="tabindexOf('find')"
                        [attr.aria-expanded]="searchOpen()"
                        [attr.aria-controls]="searchOpen() ? uid + '_search' : null"
                        [disabled]="$disabled()"
                        (click)="toggleSearch()"
                        [pBind]="ptm('button')"
                    >
                        <ng-container *ngTemplateOutlet="icon; context: { $implicit: icons.find }" />{{ labelOf('find') }}
                    </button>
                }
                @if (hasItem('wrap')) {
                    <button type="button" [class]="cx('button', { active: wrap() })" data-item="wrap" [attr.tabindex]="tabindexOf('wrap')" [attr.aria-pressed]="wrap()" [disabled]="$disabled()" (click)="wrap.set(!wrap())" [pBind]="ptm('button')">
                        <ng-container *ngTemplateOutlet="icon; context: { $implicit: icons.wrap }" />{{ labelOf('wrap') }}
                    </button>
                }
                <span [class]="cx('spacer')"></span>
                @if (canAskAI()) {
                    <button
                        type="button"
                        [class]="cx('button', { active: aiStatus() !== 'closed' })"
                        data-item="ai"
                        [attr.tabindex]="tabindexOf('ai')"
                        [attr.aria-expanded]="aiStatus() !== 'closed'"
                        [attr.aria-controls]="aiStatus() !== 'closed' ? uid + '_ai' : null"
                        [disabled]="$disabled()"
                        (click)="toggleAI()"
                        [pBind]="ptm('button')"
                    >
                        <ng-container *ngTemplateOutlet="icon; context: { $implicit: icons.ai }" />{{ labelOf('askAI') }}
                    </button>
                }
                @if (hasItem('copy')) {
                    <button type="button" [class]="cx('button')" data-item="copy" [attr.tabindex]="tabindexOf('copy')" [disabled]="$disabled()" (click)="copy()" [pBind]="ptm('button')">
                        <ng-container *ngTemplateOutlet="icon; context: { $implicit: icons.copy }" />{{ labelOf('copy') }}
                    </button>
                }
                @if (toolbarEndTemplate(); as template) {
                    <ng-container *ngTemplateOutlet="template; context: toolbarContext()" />
                }
            </div>
        }

        @if (searchOpen()) {
            <div [class]="cx('searchBar')" role="group" [id]="uid + '_search'" [attr.aria-label]="labelOf('find')" (keydown)="onSearchKeydown($event)" [pBind]="ptm('searchBar')">
                <div [class]="cx('barRow', { fixed: true })">
                    <div [class]="cx('barGroup')">
                        <input
                            #searchInput
                            type="text"
                            [class]="cx('input')"
                            autocomplete="off"
                            autocapitalize="off"
                            spellcheck="false"
                            [attr.aria-label]="labelOf('find')"
                            [placeholder]="labelOf('find')"
                            [value]="search().search"
                            [attr.aria-invalid]="matches().valid ? null : 'true'"
                            [attr.aria-describedby]="uid + '_matches'"
                            (input)="updateSearch({ search: $any($event.target).value })"
                            [pBind]="ptm('input')"
                        />
                        @for (option of searchOptions; track option.name) {
                            <button
                                type="button"
                                [class]="cx('button', { active: search()[option.name], iconOnly: true })"
                                [attr.aria-label]="labelOf(option.label)"
                                [attr.title]="labelOf(option.label)"
                                [attr.aria-pressed]="search()[option.name]"
                                (click)="toggleSearchOption(option.name)"
                                [pBind]="ptm('button')"
                            >
                                <ng-container *ngTemplateOutlet="icon; context: { $implicit: icons[option.name] }" />
                            </button>
                        }
                        <button type="button" [class]="cx('button', { iconOnly: true })" [attr.aria-label]="labelOf('previousMatch')" [attr.title]="labelOf('previousMatch')" (click)="findMatch(-1)" [pBind]="ptm('button')">
                            <ng-container *ngTemplateOutlet="icon; context: { $implicit: icons.previous }" />
                        </button>
                        <button type="button" [class]="cx('button', { iconOnly: true })" [attr.aria-label]="labelOf('nextMatch')" [attr.title]="labelOf('nextMatch')" (click)="findMatch(1)" [pBind]="ptm('button')">
                            <ng-container *ngTemplateOutlet="icon; context: { $implicit: icons.next }" />
                        </button>
                        <span [class]="cx('matchCount')" [id]="uid + '_matches'" role="status" [pBind]="ptm('matchCount')">{{ matchText() }}</span>
                    </div>
                    <button type="button" [class]="cx('button', { iconOnly: true })" [attr.aria-label]="labelOf('close')" [attr.title]="labelOf('close')" (click)="closeSearch()" [pBind]="ptm('button')">
                        <ng-container *ngTemplateOutlet="icon; context: { $implicit: icons.close }" />
                    </button>
                </div>
                @if (!locked()) {
                    <div [class]="cx('barRow')">
                        <input
                            #replaceInput
                            type="text"
                            [class]="cx('input')"
                            autocomplete="off"
                            autocapitalize="off"
                            spellcheck="false"
                            [attr.aria-label]="labelOf('replaceWith')"
                            [placeholder]="labelOf('replaceWith')"
                            [value]="search().replace"
                            (input)="updateSearch({ replace: $any($event.target).value })"
                            [pBind]="ptm('input')"
                        />
                        <button type="button" [class]="cx('button', { outlined: true })" (click)="replaceMatch()" [pBind]="ptm('button')">{{ labelOf('replace') }}</button>
                        <button type="button" [class]="cx('button', { outlined: true })" (click)="replaceMatches()" [pBind]="ptm('button')">{{ labelOf('replaceAll') }}</button>
                    </div>
                }
            </div>
        }

        @if (aiStatus() !== 'closed') {
            <form [class]="cx('aiBar')" [id]="uid + '_ai'" novalidate (submit)="onAISubmit($event)" (keydown)="onAIKeydown($event)" [pBind]="ptm('aiBar')">
                <div [class]="cx('barRow')">
                    @switch (aiStatus()) {
                        @case ('ask') {
                            <input
                                #aiInput
                                type="text"
                                [class]="cx('input', { grow: true })"
                                autocomplete="off"
                                [attr.aria-label]="labelOf('askLabel')"
                                [placeholder]="labelOf('askLabel')"
                                [value]="aiPrompt()"
                                (input)="aiPrompt.set($any($event.target).value)"
                                [pBind]="ptm('input')"
                            />
                            <button type="submit" [class]="cx('button', { primary: true })" [pBind]="ptm('button')">{{ labelOf('suggest') }}</button>
                            <button type="button" [class]="cx('button')" (click)="closeAI()" [pBind]="ptm('button')">{{ labelOf('close') }}</button>
                        }
                        @case ('error') {
                            <span [class]="cx('aiError')">
                                <svg [class]="cx('problemIcon', { severity: 'error' })" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true" focusable="false">
                                    <path [attr.d]="icons.error" />
                                </svg>
                                {{ labelOf('aiError') }}
                            </span>
                            <span [class]="cx('aiPrompt')">{{ aiPrompt() }}</span>
                            <span [class]="cx('spacer')"></span>
                            <button #aiButton type="button" [class]="cx('button', { outlined: true })" (click)="askAI()" [pBind]="ptm('button')">{{ labelOf('retry') }}</button>
                            <button type="button" [class]="cx('button')" (click)="closeAI()" [pBind]="ptm('button')">{{ labelOf('close') }}</button>
                        }
                        @case ('review') {
                            <span [class]="cx('aiTitle')">{{ labelOf('proposal') }}</span>
                            <span [class]="cx('aiPrompt')">{{ aiPrompt() }}</span>
                            <span [class]="cx('spacer')"></span>
                            <button type="button" [class]="cx('button', { outlined: true })" (click)="discardAI()" [pBind]="ptm('button')">{{ labelOf('discard') }}</button>
                            <button #aiButton type="button" [class]="cx('button', { primary: true })" (click)="applyAI()" [pBind]="ptm('button')">{{ labelOf('apply') }}</button>
                        }
                        @default {
                            <span [class]="cx('aiTitle')">{{ labelOf('generating') }}</span>
                            <span [class]="cx('aiPrompt')">{{ aiPrompt() }}</span>
                            <span [class]="cx('spacer')"></span>
                            <button #aiButton type="button" [class]="cx('button', { outlined: true })" (click)="stopAI()" [pBind]="ptm('button')">{{ labelOf('stop') }}</button>
                        }
                    }
                </div>
                @if (aiStatus() === 'streaming') {
                    <pre #aiPreview [class]="cx('aiPreview')" dir="ltr" aria-hidden="true" [pBind]="ptm('aiPreview')">{{ aiText() }}</pre>
                }
            </form>
        }

        <div
            #editorEl
            [class]="cx('editor')"
            dir="ltr"
            [style.min-height]="minHeight()"
            [style.max-height]="maxHeight()"
            (keydown)="engine()?.afterKey($event)"
            (mousedown)="onEditorMouseDown($event)"
            (focusin)="onEditorFocus($event)"
            (focusout)="onEditorBlur($event)"
            [pBind]="ptm('editor')"
        >
            @if (failed()) {
                <textarea
                    #textarea
                    [class]="cx('textarea')"
                    [id]="editorId()"
                    [attr.aria-label]="defaultLabel()"
                    [attr.aria-labelledby]="ariaLabelledBy() || null"
                    [attr.aria-describedby]="ariaDescribedBy() || null"
                    [attr.aria-invalid]="$invalid() ? 'true' : null"
                    [attr.aria-required]="required() ? 'true' : null"
                    [placeholder]="placeholder() ?? ''"
                    [readOnly]="readonly()"
                    [disabled]="$disabled()"
                    [value]="code()"
                    spellcheck="false"
                    autocapitalize="off"
                    autocomplete="off"
                    (input)="onTextareaInput($event)"
                    [pBind]="ptm('textarea')"
                ></textarea>
            } @else if (!engine()) {
                <div
                    #plainText
                    [class]="cx('plainText')"
                    [id]="editorId()"
                    role="textbox"
                    aria-multiline="true"
                    aria-readonly="true"
                    [attr.tabindex]="$disabled() ? null : 0"
                    [attr.aria-label]="defaultLabel()"
                    [attr.aria-labelledby]="ariaLabelledBy() || null"
                    [attr.aria-describedby]="ariaDescribedBy() || null"
                    [attr.aria-disabled]="$disabled() ? 'true' : null"
                    [pBind]="ptm('plainText')"
                >
                    <span [class]="cx('plainGutter')" aria-hidden="true">{{ plainNumbers() }}</span
                    ><code [class]="cx('plainCode')">{{ plainCode() }}</code>
                </div>
            }
        </div>

        @if (failed()) {
            <div [class]="cx('loadError')" role="status" [pBind]="ptm('loadError')">
                <span>{{ labelOf('loadError') }}</span>
                @if (!packageMissing()) {
                    <button type="button" [class]="cx('button', { outlined: true })" [attr.aria-disabled]="loading() ? 'true' : null" (click)="createEngine()" [pBind]="ptm('button')">{{ labelOf('retry') }}</button>
                } @else if (installCommand) {
                    <code dir="ltr">{{ installCommand }}</code>
                }
            </div>
        }

        @if (panelOpen()) {
            <div [class]="cx('problems')" role="group" [id]="uid + '_problems'" [attr.aria-label]="labelOf('problems')" [pBind]="ptm('problems')">
                @for (problem of listedProblems(); track $index) {
                    <button type="button" [class]="cx('problem')" (click)="goToProblem(problem)" [pBind]="ptm('problem')">
                        <svg
                            [class]="cx('problemIcon', { severity: problem.severity })"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            aria-hidden="true"
                            focusable="false"
                            [pBind]="ptm('problemIcon')"
                        >
                            <path [attr.d]="icons[problem.severity]" />
                        </svg>
                        <span class="p-hidden-accessible">{{ labelOf(problem.severity) }}</span>
                        <span [class]="cx('problemMessage')">{{ problem.message }}</span>
                        <span [class]="cx('problemLine')">{{ message('line', { line: problem.line }) }}</span>
                    </button>
                }
            </div>
        }

        @if (failed()) {
            <!-- no caret, problem or Tab key to tell about -->
        } @else if (showStatusBar()) {
            <div [class]="cx('statusBar')" [pBind]="ptm('statusBar')">
                <span [class]="cx('position')" [pBind]="ptm('position')">{{ message('position', position()) }}</span>
                @if (problems().length) {
                    <button
                        type="button"
                        [class]="cx('button', { active: showProblems(), small: true })"
                        [attr.aria-expanded]="panelOpen()"
                        [attr.aria-controls]="panelOpen() ? uid + '_problems' : null"
                        (click)="showProblems.set(!showProblems())"
                        [pBind]="ptm('button')"
                    >
                        {{ problemText() }}
                    </button>
                } @else {
                    <span [class]="cx('problemCount')">{{ problemText() }}</span>
                }
                <span [class]="cx('status')" [pBind]="ptm('status')">{{ status() }}</span>
                <span [class]="cx('spacer')"></span>
                <span [class]="cx('help')" [id]="uid + '_help'" [pBind]="ptm('help')">{{ tabHelp() }}</span>
            </div>
        } @else {
            <span class="p-hidden-accessible" [id]="uid + '_help'">{{ tabHelp() }}</span>
        }

        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
    `,
    providers: [CODEEDITOR_VALUE_ACCESSOR, CodeEditorStyle, { provide: PARENT_INSTANCE, useExisting: CodeEditor }, { provide: FORM_FIELD_CONTROL, useExisting: CodeEditor }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[style.height]': 'height() || null',
        '[attr.data-p]': 'dataP()',
        '(focusin)': 'onHostFocusIn()',
        '(focusout)': 'onHostFocusOut($event)'
    },
    hostDirectives: [Bind]
})
export class CodeEditor extends BaseEditableHolder<CodeEditorPassThrough> implements FormFieldControlRef {
    componentName = 'CodeEditor';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(CodeEditorStyle);

    private readonly globalAdapter = inject(AI_ASSIST_ADAPTER);

    /******************** Inputs ********************/

    /**
     * The code. Line breaks are read and written as `\n`. Use it with `[(value)]`, or a form directive instead.
     * @defaultValue ''
     * @group Props
     */
    readonly value = model<string>('');
    /**
     * Language of the code: `json`, `sql`, `typescript`, `javascript`, `html`, `css`, `markdown`, `text`, or the name of an entry of `languages`.
     * @defaultValue 'json'
     * @group Props
     */
    readonly language = model<string>('json');
    /**
     * Languages offered in the toolbar: names of built-in languages, or languages of your own with their loader. The select is shown when there are several.
     * @group Props
     */
    readonly languages = input<readonly (CodeEditorBuiltInLanguage | (string & {}) | CodeEditorLanguage)[] | null | undefined>();
    /**
     * Entries added to the completion list: a list, or a function that returns them, maybe later, for the text before the caret.
     * @group Props
     */
    readonly completions = input<CodeEditorCompletions | null | undefined>();
    /**
     * Tables and columns completed in SQL.
     * @group Props
     */
    readonly sqlSchema = input<CodeEditorSqlSchema | null | undefined>();
    /**
     * Schema of the JSON, for the problems and the completion of its properties and values. See CodeEditorJsonSchema for the keywords that are read.
     * @group Props
     */
    readonly jsonSchema = input<CodeEditorJsonSchema | null | undefined>();
    /**
     * Problems of your own, such as the answer of a compiler, shown with the ones of the language and of the validator.
     * @group Props
     */
    readonly diagnostics = input<readonly CodeEditorDiagnostic[] | null | undefined>();
    /**
     * Function that checks the code after a pause in typing and returns its problems, maybe later. An answer that comes after a change is dropped.
     * @group Props
     */
    readonly validator = input<CodeEditorValidator | null | undefined>();
    /**
     * Pause in typing before the code is checked, in milliseconds.
     * @defaultValue 300
     * @group Props
     */
    readonly validationDelay = input<number, unknown>(300, { transform: numberAttribute });
    /**
     * Function that formats the code, maybe later. JSON has a formatter of its own; for the other languages the button is hidden without one.
     * @group Props
     */
    readonly formatter = input<CodeEditorFormatter | null | undefined>();
    /**
     * Connects the Ask AI button to a model. Defaults to the adapter of `provideAIAssist`; without any, the button is not shown. `null` hides it.
     * @group Props
     */
    readonly aiAssist = input<AIAssistAdapter | AIAssistCompleteFn | null | undefined>();
    /**
     * Whether the toolbar is shown.
     * @defaultValue true
     * @group Props
     */
    readonly showToolbar = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Controls of the toolbar. Their order does not change.
     * @defaultValue CODEEDITOR_DEFAULT_TOOLBAR
     * @group Props
     */
    readonly toolbar = input<readonly CodeEditorToolbarItem[] | null | undefined>();
    /**
     * Whether the status bar is shown, with the place of the caret, the number of problems and the help about the Tab key.
     * @defaultValue true
     * @group Props
     */
    readonly showStatusBar = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the problems are listed under the code when there are some. The status bar toggles it.
     * @defaultValue true
     * @group Props
     */
    readonly showProblems = model<boolean>(true);
    /**
     * Whether the lines are numbered.
     * @defaultValue true
     * @group Props
     */
    readonly lineNumbers = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether blocks can be folded from the gutter.
     * @defaultValue true
     * @group Props
     */
    readonly foldable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the line of the caret is highlighted.
     * @defaultValue true
     * @group Props
     */
    readonly highlightActiveLine = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the long lines are wrapped, instead of scrolling sideways. The toolbar toggles it.
     * @defaultValue false
     * @group Props
     */
    readonly wrap = model<boolean>(false);
    /**
     * Number of spaces of an indentation.
     * @defaultValue 2
     * @group Props
     */
    readonly tabSize = input<number, unknown>(2, { transform: (value: unknown) => Math.min(16, Math.max(1, Math.trunc(numberAttribute(value, 2)))) });
    /**
     * What the Tab key does: `indent` indents the code, and Escape then Tab leaves the editor; `focus` moves to the next control. Ctrl+M switches between them.
     * @defaultValue 'indent'
     * @group Props
     */
    readonly tabBehavior = input<CodeEditorTabBehavior>('indent');
    /**
     * Whether the code can be read, selected and searched but not changed.
     * @defaultValue false
     * @group Props
     */
    readonly readonly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Text shown while the code is empty.
     * @group Props
     */
    readonly placeholder = input<string | undefined>();
    /**
     * Height of the whole component, as a CSS length. By default it follows the code.
     * @group Props
     */
    readonly height = input<string | undefined>();
    /**
     * Minimum height of the code area, as a CSS length.
     * @group Props
     */
    readonly minHeight = input<string | undefined>();
    /**
     * Maximum height of the code area, as a CSS length. The code scrolls beyond it.
     * @group Props
     */
    readonly maxHeight = input<string | undefined>();
    /**
     * Size of the component.
     * @group Props
     */
    readonly size = input<'small' | 'large' | undefined>();
    /**
     * Specifies the input variant of the component.
     * @defaultValue 'outlined'
     * @group Props
     */
    readonly variant = input<'filled' | 'outlined' | undefined>();
    /**
     * CodeMirror extensions added to the editor, before its own.
     * @group Props
     */
    readonly extensions = input<Extension | null | undefined>();
    /**
     * Texts of the component, merged with the `codeEditor` section of the translation and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<CodeEditorLabels> | null | undefined>();
    /**
     * Locale of the plural rules, such as `fr`. Defaults to the locale of `provideExhaustive`, then to `LOCALE_ID`.
     * @group Props
     */
    readonly locale = input<string | undefined>();
    /**
     * Identifier of the editable element.
     * @group Props
     */
    readonly inputId = input<string | undefined>();
    /**
     * Accessible label of the editable element.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the editable element.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Identifier of the element that describes the editable element, such as a hint or an error message.
     * @group Props
     */
    readonly ariaDescribedBy = input<string | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the user or a method of the component changes the code.
     * @param {CodeEditorChangeEvent} event - Custom change event.
     * @group Emits
     */
    readonly onChange = output<CodeEditorChangeEvent>();
    /**
     * Callback to invoke when the code receives the focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    readonly onFocus = output<FocusEvent>();
    /**
     * Callback to invoke when the code loses the focus.
     * @param {FocusEvent} event - Browser event.
     * @group Emits
     */
    readonly onBlur = output<FocusEvent>();
    /**
     * Callback to invoke once CodeMirror is loaded and the editor can be used.
     * @param {CodeEditorReadyEvent} event - Custom ready event.
     * @group Emits
     */
    readonly onReady = output<CodeEditorReadyEvent>();
    /**
     * Callback to invoke when the problems change, from every source.
     * @param {CodeEditorProblem[]} problems - The problems, in the order of the code.
     * @group Emits
     */
    readonly onDiagnosticsChange = output<CodeEditorProblem[]>();
    /**
     * Callback to invoke when an AI proposal is applied.
     * @param {CodeEditorAIEvent} event - Custom AI event.
     * @group Emits
     */
    readonly onAIApply = output<CodeEditorAIEvent>();
    /**
     * Callback to invoke when an AI proposal is discarded: by the user, or because the code was changed from outside or became disabled or read-only during the review.
     * @param {CodeEditorAIEvent} event - Custom AI event.
     * @group Emits
     */
    readonly onAIDiscard = output<CodeEditorAIEvent>();

    /******************** Templates ********************/

    /**
     * Custom content at the start of the toolbar.
     * @param {CodeEditorToolbarTemplateContext} context - toolbar context.
     * @see {@link CodeEditorToolbarTemplateContext}
     * @group Templates
     */
    readonly toolbarStartTemplate = contentChild<TemplateRef<CodeEditorToolbarTemplateContext>>('toolbarStart', { descendants: false });
    /**
     * Custom content at the end of the toolbar.
     * @param {CodeEditorToolbarTemplateContext} context - toolbar context.
     * @see {@link CodeEditorToolbarTemplateContext}
     * @group Templates
     */
    readonly toolbarEndTemplate = contentChild<TemplateRef<CodeEditorToolbarTemplateContext>>('toolbarEnd', { descendants: false });

    private readonly editorEl = viewChild.required<ElementRef<HTMLDivElement>>('editorEl');

    private readonly toolbarEl = viewChild<ElementRef<HTMLDivElement>>('toolbarEl');

    private readonly plainTextEl = viewChild<ElementRef<HTMLElement>>('plainText');

    private readonly textareaEl = viewChild<ElementRef<HTMLTextAreaElement>>('textarea');

    private readonly searchInputEl = viewChild<ElementRef<HTMLInputElement>>('searchInput');

    private readonly aiInputEl = viewChild<ElementRef<HTMLInputElement>>('aiInput');

    private readonly aiButtonEl = viewChild<ElementRef<HTMLButtonElement>>('aiButton');

    private readonly aiPreviewEl = viewChild<ElementRef<HTMLElement>>('aiPreview');

    /******************** State ********************/

    readonly icons = ICONS;

    readonly searchOptions: { name: SearchOption; label: keyof CodeEditorLabels }[] = [
        { name: 'caseSensitive', label: 'matchCase' },
        { name: 'wholeWord', label: 'wholeWord' },
        { name: 'regexp', label: 'regexp' }
    ];

    /** What to install, shown to the developer only. */
    readonly installCommand = isDevMode() ? `npm install ${CODEMIRROR_PACKAGES.join(' ')}` : '';

    readonly uid = uuid('pn_id_');

    /** The CodeMirror wrapper, null on the server and until it is loaded. */
    readonly engine = signal<CodeEditorEngine | null>(null);

    readonly failed = signal(false);

    /** Whether the editor failed because a package is not installed: trying again is of no use. */
    readonly packageMissing = signal(false);

    readonly loading = signal(false);

    /** The value as the editor holds it, also when the application gives null. */
    readonly code = computed(() => normalizeCode(this.value()));

    readonly focused = signal(false);

    readonly position = signal({ line: 1, column: 1 });

    readonly problems = signal<CodeEditorProblem[]>([]);

    readonly status = signal('');

    readonly announcement = signal('');

    readonly focusItem = signal<string>('');

    readonly searchOpen = signal(false);

    readonly search = signal<SearchOptions>({ search: '', replace: '', caseSensitive: false, wholeWord: false, regexp: false, escaped: false });

    readonly matches = signal<SearchState>({ count: 0, index: 0, valid: true });

    readonly aiStatus = signal<AIStatus>('closed');

    readonly aiPrompt = signal('');

    readonly aiText = signal('');

    /** Whether Ctrl+M reversed tabBehavior. */
    private readonly tabReversed = signal(false);

    /** Whether Escape was pressed: the next Tab leaves the editor. */
    private readonly escaping = signal(false);

    /**
     * Texts of the component: the labels input, then the `codeEditor` section of the translation, then English.
     */
    readonly mergedLabels = injectLabels<CodeEditorLabels>('codeEditor', CODEEDITOR_DEFAULT_LABELS, this.labels);

    private readonly keyNames = injectKeyNames();

    private readonly $locale = injectLocale(this.locale);

    readonly editorId = computed(() => this.inputId() || `${this.uid}_editor`);

    readonly defaultLabel = computed(() => this.ariaLabel() || (this.ariaLabelledBy() ? null : this.labelOf('code')));

    readonly languageName = computed(() => {
        const name = this.language() || 'text';
        return this.customLanguages().some((language) => language.name === name) ? name : (LANGUAGE_ALIASES[name] ?? name);
    });

    private readonly customLanguages = computed(() => (this.languages() ?? []).filter((language): language is CodeEditorLanguage => typeof language !== 'string'));

    readonly languageOptions = computed(() => {
        const label = (name: string) => (name === 'text' ? this.labelOf('plainText') : ((LANGUAGE_LABELS as Record<string, string>)[name] ?? name));
        const options = (this.languages() ?? []).map((language) => {
            const { name, label: own } = typeof language === 'string' ? { name: LANGUAGE_ALIASES[language] ?? language, label: undefined } : language;
            return { name, label: own ?? label(name) };
        });
        const current = this.languageName();
        return options.length && !options.some((option) => option.name === current) ? [{ name: current, label: label(current) }, ...options] : options;
    });

    private readonly adapter = computed(() => {
        const own = this.aiAssist();
        return own === undefined ? this.globalAdapter : toAIAssistAdapter(own);
    });

    readonly canAskAI = computed(() => this.hasItem('ai') && !!this.adapter() && !this.readonly());

    readonly canFormat = computed(() => !!this.formatter() || this.languageName() === 'json');

    readonly aiLocked = computed(() => ['loading', 'streaming', 'review'].includes(this.aiStatus()));

    readonly locked = computed(() => this.$disabled() || this.readonly() || this.aiLocked());

    readonly toolbarContext = computed<CodeEditorToolbarTemplateContext>(() => ({ $implicit: this.code(), locked: this.locked() }));

    readonly listedProblems = computed(() => this.problems().slice(0, MAX_LISTED_PROBLEMS));

    readonly panelOpen = computed(() => this.showProblems() && this.problems().length > 0 && this.aiStatus() !== 'review');

    readonly problemText = computed(() => this.message('problemCount', { count: this.problems().length }));

    readonly matchText = computed(() => {
        const { count, index, valid } = this.matches();
        if (!valid) {
            return this.labelOf('invalidRegexp');
        }
        return !this.search().search ? '' : index ? this.message('matchIndex', { index, count }) : this.message('matches', { count });
    });

    readonly tabMoves = computed(() => this.readonly() || this.$disabled() || this.aiLocked() || (this.tabBehavior() === 'focus') !== this.tabReversed());

    readonly tabHelp = computed(() => {
        const names = this.keyNames();
        return this.message(this.tabMoves() || this.escaping() ? 'tabMoves' : 'tabIndents', { tab: names.tab, escape: names.escape });
    });

    readonly plainCode = computed(() => (this.engine() ? '' : this.code() || this.placeholder() || '\u200b') + (this.code().endsWith('\n') ? '\u200b' : ''));

    readonly plainNumbers = computed(() => (this.engine() || !this.lineNumbers() || this.wrap() ? '' : Array.from({ length: this.code().split('\n').length }, (_, index) => index + 1).join('\n')));

    readonly $variant = computed(() => this.variant() || this.config.inputVariant());

    readonly dataP = computed(() =>
        this.cn({
            invalid: this.$invalid(),
            disabled: this.$disabled(),
            readonly: this.readonly(),
            focus: this.focused(),
            filled: this.$variant() === 'filled',
            [this.size() as string]: !!this.size()
        })
    );

    private readonly engineConfig = computed<EngineConfig>(() => ({
        readonly: this.readonly() || this.aiLocked(),
        disabled: this.$disabled(),
        wrap: this.wrap(),
        lineNumbers: this.lineNumbers(),
        foldable: this.foldable(),
        highlightActiveLine: this.highlightActiveLine() && this.aiStatus() !== 'review',
        tabSize: this.tabSize(),
        placeholder: this.placeholder() ?? '',
        attributes: this.editorAttributes(),
        labels: this.mergedLabels(),
        extensions: this.extensions() ?? null
    }));

    private readonly editorAttributes = computed(() => {
        const attributes: Record<string, string> = { id: this.editorId() };
        const set = (name: string, value: string | false | null | undefined) => {
            if (value) {
                attributes[name] = value;
            }
        };
        set('aria-label', this.defaultLabel());
        set('aria-labelledby', this.ariaLabelledBy());
        set('aria-describedby', [this.ariaDescribedBy(), `${this.uid}_help`].filter(Boolean).join(' '));
        set('aria-invalid', this.$invalid() && 'true');
        set('aria-required', this.required() && 'true');
        set('aria-disabled', this.$disabled() && 'true');
        // editable content is focusable without it, but the tools that check pages do not all know
        set('tabindex', !this.$disabled() && '0');
        return attributes;
    });

    private destroyed = false;

    private focusWhenReady = false;

    /** Whether the focus is in the component, or was until the element that had it was removed. */
    private focusInside = false;

    /** What was typed in the search bar and not searched yet. */
    private searchPending = false;

    /** The language in use: its name, its SQL schema and its loader. */
    private loadedLanguage: unknown[] = [];

    private readonly languageRequest = computed(() => {
        const name = this.languageName();
        const languages = this.customLanguages();
        const sqlSchema = this.sqlSchema() ?? null;
        return { name, languages, sqlSchema, key: [name, name === 'sql' ? sqlSchema : null, languages.find((language) => language.name === name)?.load] };
    });

    private announceTimer: ReturnType<typeof setTimeout> | undefined;

    private countTimer: ReturnType<typeof setTimeout> | undefined;

    private problemTimer: ReturnType<typeof setTimeout> | undefined;

    private toldProblems = 0;

    private request: Subscription | null = null;

    private proposal: CodeEditorAIEvent | null = null;

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // a value given by the application
        effect(() => {
            const value = this.code();
            const engine = this.engine();
            untracked(() => {
                this.writeModelValue(value);
                engine?.setValue(value);
            });
        });

        effect(() => {
            const config = this.engineConfig();
            const engine = this.engine();
            untracked(() => engine?.configure(config));
        });

        effect(() => {
            const moves = this.tabMoves();
            const engine = this.engine();
            if (engine) {
                engine.tabMoves = moves;
                engine.setTabMovesFocus(moves);
                untracked(() => this.escaping.set(false));
            }
        });

        effect(() => {
            this.tabBehavior();
            untracked(() => this.tabReversed.set(false));
        });

        // the first language is loaded with the editor, which says which one it was
        effect(() => {
            const { name, languages, sqlSchema, key } = this.languageRequest();
            const engine = this.engine();
            if (engine && key.some((item, index) => item !== this.loadedLanguage[index])) {
                this.loadedLanguage = key;
                untracked(() => engine.setLanguage(name, languages, sqlSchema, () => this.loadedLanguage === key));
            }
        });

        effect(() => {
            if (this.readonly() || this.$disabled()) {
                untracked(() => this.cancelAI());
            }
        });

        effect(() => {
            const engine = this.engine();
            const diagnostics = this.diagnostics();
            untracked(() => engine?.setProblems(diagnostics ?? []));
        });

        effect(() => {
            this.languageName();
            this.jsonSchema();
            this.validator();
            this.mergedLabels();
            const engine = this.engine();
            const delay = this.validationDelay();
            untracked(() => {
                if (engine) {
                    engine.validationDelay = delay;
                    engine.scheduleValidation(0);
                }
            });
        });

        // the last lines received stay in sight
        effect(() => {
            this.aiText();
            const preview = this.aiPreviewEl()?.nativeElement;
            if (preview) {
                afterNextRender({ write: () => (preview.scrollTop = preview.scrollHeight) }, { injector: this.injector });
            }
        });

        afterNextRender(() => this.createEngine());
    }

    /******************** Public methods ********************/

    /**
     * Moves the focus to the code.
     * @group Method
     */
    focus() {
        const engine = this.engine();
        if (engine) {
            engine.focus();
        } else if (this.failed()) {
            this.textareaEl()?.nativeElement.focus();
        } else {
            this.focusWhenReady = true;
        }
    }

    /**
     * Formats the code, as one step of the undo history. Resolves to whether it was formatted: a code with errors is left as it is, and the status bar says why.
     * @group Method
     */
    async format(): Promise<boolean> {
        const engine = this.engine();
        if (!engine || this.locked() || !this.canFormat()) {
            return false;
        }
        const code = engine.getValue();
        if (!code.trim()) {
            return false;
        }
        const formatter = this.formatter();
        let result: string | null | undefined;
        try {
            result = formatter ? await formatter(code, { language: this.languageName(), tabSize: this.tabSize() }) : engine.formatJson();
        } catch {
            if (!this.destroyed) {
                this.say(this.labelOf('formatFailed'));
            }
            return false;
        }
        if (this.destroyed || this.locked() || engine.getValue() !== code) {
            return false;
        }
        if (typeof result !== 'string') {
            this.say(this.labelOf('formatErrors'));
            return false;
        }
        engine.replaceCode(result);
        this.say(this.labelOf('formatted'));
        return true;
    }

    /**
     * Opens the search bar and moves the focus to it.
     * @group Method
     */
    openSearch() {
        const engine = this.engine();
        if (!engine) {
            return;
        }
        this.searchOpen.set(true);
        this.search.set(engine.openSearch(this.search()));
        this.countMatches();
        this.focusAfterRender(() => this.searchInputEl(), true);
    }

    /**
     * Closes the search bar and moves the focus to the code.
     * @group Method
     */
    closeSearch() {
        clearTimeout(this.countTimer);
        this.applySearch();
        this.engine()?.closeSearch();
        this.searchOpen.set(false);
        this.focus();
    }

    /**
     * Moves the caret to a line and a column, both from 1, and the focus to the code.
     * @param {number} line - The line.
     * @param {number} column - The column.
     * @group Method
     */
    goTo(line: number, column = 1) {
        this.engine()?.goTo(line, column);
    }

    /**
     * Returns the selected text and its place.
     * @group Method
     */
    getSelection(): CodeEditorSelection {
        return this.engine()?.selection() ?? { from: 0, to: 0, text: '' };
    }

    /**
     * Inserts a text at the caret, in place of the selection. Does nothing while the code cannot be changed.
     * @param {string} text - The text.
     * @group Method
     */
    insertText(text: string) {
        this.engine()?.insertText(text);
    }

    /**
     * Undoes the last change.
     * @group Method
     */
    undo() {
        this.engine()?.undo();
    }

    /**
     * Redoes the last change undone.
     * @group Method
     */
    redo() {
        this.engine()?.redo();
    }

    /**
     * Copies the whole code.
     * @group Method
     */
    async copy(): Promise<void> {
        let text: string;
        try {
            await writeToClipboard(this.document, this.engine()?.getValue() ?? this.code());
            text = this.labelOf('copied');
        } catch {
            text = this.labelOf('copyFailed');
        }
        if (!this.destroyed) {
            this.say(text);
        }
    }

    /** @internal The element that FormField labels and describes. */
    formFieldElement(): HTMLElement | null | undefined {
        return this.engine()?.view.contentDOM ?? this.textareaEl()?.nativeElement ?? this.plainTextEl()?.nativeElement;
    }

    /******************** Texts ********************/

    labelOf(key: keyof CodeEditorLabels): string {
        return this.mergedLabels()[key];
    }

    /** A text with its placeholders filled, plurals chosen for the locale. */
    message(key: keyof CodeEditorLabels, params: Record<string, unknown>): string {
        return formatMessage(this.labelOf(key), params, this.$locale());
    }

    /** Shows a text in the status bar and has it read by screen readers. */
    private say(text: string) {
        this.status.set(text);
        this.announce(text);
    }

    private announce(text: string) {
        // emptied first, so that the same text is read again
        this.announcement.set('');
        clearTimeout(this.announceTimer);
        this.announceTimer = setTimeout(() => this.announcement.set(text), 50);
    }

    /******************** Toolbar ********************/

    hasItem(item: CodeEditorToolbarItem): boolean {
        // the textarea that replaces an editor that cannot be loaded has no more than its text
        return (!this.failed() || item === 'copy') && (this.toolbar() ?? CODEEDITOR_DEFAULT_TOOLBAR).includes(item);
    }

    /** The controls of the toolbar are one stop of the Tab key: the last one used, or the first one. */
    tabindexOf(item: string): number {
        const shown = [
            this.hasItem('language') && this.languageOptions().length > 1 && 'language',
            this.hasItem('format') && this.canFormat() && !this.readonly() && 'format',
            this.hasItem('find') && 'find',
            this.hasItem('wrap') && 'wrap',
            this.canAskAI() && 'ai',
            this.hasItem('copy') && 'copy'
        ].filter((name) => name && !(this.aiLocked() && (name === 'language' || name === 'format')));
        const current = this.focusItem();
        return item === (shown.includes(current) ? current : shown[0]) ? 0 : -1;
    }

    onToolbarFocus(event: FocusEvent) {
        const item = (event.target as HTMLElement).closest('[data-item]')?.getAttribute('data-item');
        if (item) {
            this.focusItem.set(item);
        }
    }

    onToolbarKeydown(event: KeyboardEvent) {
        const target = event.target as HTMLElement;
        if (event.key === 'Escape') {
            event.stopPropagation();
            this.focus();
            return;
        }
        // text fields of the templates keep their arrows
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) || target.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]), textarea, [contenteditable]')) {
            return;
        }
        const items = Array.from(this.toolbarEl()?.nativeElement.querySelectorAll<HTMLElement>('button, select, input, a[href], [tabindex]') ?? []).filter((item) => !(item as HTMLButtonElement).disabled && item.offsetParent !== null);
        const current = items.indexOf(target);
        if (current < 0) {
            return;
        }
        const rtl = getComputedStyle(this.el.nativeElement).direction === 'rtl';
        const step = event.key === 'ArrowRight' ? (rtl ? -1 : 1) : event.key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0;
        const next = step ? (current + step + items.length) % items.length : event.key === 'Home' ? 0 : items.length - 1;
        event.preventDefault();
        items[next].focus();
    }

    onLanguageChange(event: Event) {
        this.language.set((event.target as HTMLSelectElement).value);
    }

    private focusToolbar(): boolean {
        const item = this.toolbarEl()?.nativeElement.querySelector<HTMLElement>('[data-item][tabindex="0"]:not(:disabled)');
        item?.focus();
        return !!item;
    }

    /******************** Search ********************/

    toggleSearch() {
        this.searchOpen() ? this.closeSearch() : this.openSearch();
    }

    updateSearch(change: Partial<SearchOptions>) {
        const typed = change.search !== undefined;
        this.search.update((search) => ({ ...search, ...change, escaped: search.escaped && (!typed || change.search!.includes('\\')) }));
        this.searchPending = true;
        // an expression being typed can be very slow to run: only the finished one is
        typed && this.search().regexp ? this.scheduleCount(250) : this.countMatches();
    }

    /** Hands the search to the editor, if it was not done yet. */
    private applySearch() {
        if (this.searchPending) {
            this.searchPending = false;
            this.engine()?.setSearch(this.search());
        }
    }

    private scheduleCount(delay = 150) {
        clearTimeout(this.countTimer);
        this.countTimer = setTimeout(() => this.countMatches(), delay);
    }

    toggleSearchOption(option: SearchOption) {
        this.updateSearch({ [option]: !this.search()[option] });
    }

    findMatch(direction: 1 | -1) {
        this.applySearch();
        this.engine()?.find(direction);
        this.countMatches();
    }

    replaceMatch() {
        this.applySearch();
        if (this.engine()?.replaceMatch()) {
            this.say(this.message('replaced', { count: 1 }));
        }
        this.countMatches();
    }

    replaceMatches() {
        this.applySearch();
        const count = this.engine()?.replaceMatches() ?? 0;
        if (count) {
            this.say(this.message('replaced', { count }));
        }
        this.countMatches();
    }

    onSearchKeydown(event: KeyboardEvent) {
        if (event.isComposing) {
            return;
        }
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            this.closeSearch();
        } else if (event.key === 'F3' || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'g')) {
            event.preventDefault();
            this.findMatch(event.shiftKey ? -1 : 1);
        } else if (event.key === 'Enter' && (event.target as HTMLElement).tagName === 'INPUT') {
            event.preventDefault();
            event.target === this.searchInputEl()?.nativeElement ? this.findMatch(event.shiftKey ? -1 : 1) : this.replaceMatch();
        }
    }

    private countMatches() {
        clearTimeout(this.countTimer);
        this.applySearch();
        const engine = this.engine();
        if (engine) {
            this.matches.set(engine.searchState());
        }
    }

    /******************** Problems ********************/

    goToProblem(problem: CodeEditorProblem) {
        this.engine()?.goTo(problem.line, problem.column);
    }

    private receiveProblems(problems: CodeEditorProblem[]) {
        if (sameProblems(problems, this.problems())) {
            return;
        }
        this.problems.set(problems);
        this.onDiagnosticsChange.emit(problems);
        // read once the typing has stopped, and only when their number changes
        clearTimeout(this.problemTimer);
        this.problemTimer = setTimeout(() => {
            if (this.problems().length !== this.toldProblems) {
                this.toldProblems = this.problems().length;
                this.announce(this.problemText());
            }
        }, 1500);
    }

    /******************** AI ********************/

    toggleAI() {
        if (this.aiStatus() === 'closed') {
            if (this.locked()) {
                return;
            }
            this.aiStatus.set('ask');
            this.focusAfterRender(() => this.aiInputEl(), true);
        } else {
            this.closeAI();
        }
    }

    onAISubmit(event: Event) {
        event.preventDefault();
        // the editor is often inside the form of the application
        event.stopPropagation();
        if (this.aiStatus() === 'ask') {
            this.aiPrompt().trim() ? this.askAI() : this.aiInputEl()?.nativeElement.focus();
        }
    }

    onAIKeydown(event: KeyboardEvent) {
        if (event.key === 'Escape' && !event.isComposing) {
            event.preventDefault();
            event.stopPropagation();
            this.aiStatus() === 'loading' || this.aiStatus() === 'streaming' ? this.stopAI() : this.closeAI();
        }
    }

    /** Sends the selection, or the whole code when nothing is selected, with what the user asks for. */
    askAI() {
        const engine = this.engine();
        const adapter = this.adapter();
        const prompt = this.aiPrompt().trim();
        if (!engine || !adapter || !prompt || this.locked()) {
            return;
        }
        const code = engine.getValue();
        const { from, to, text } = engine.selection();
        const whole = !text;
        const [before, original, after] = whole ? ['', code, ''] : [code.slice(0, from), text, code.slice(to)];
        const language = this.languageName();
        this.aiText.set('');
        this.aiStatus.set('loading');
        this.announce(this.labelOf('generating'));
        this.focusAfterRender(() => this.aiButtonEl());
        // an answer without any text is not the same as an empty one, which deletes the code
        let answered = false;
        this.request = runAIAssist(adapter, {
            task: 'inline',
            text: original,
            instructions: codeInstructions(language, prompt, whole),
            context: { action: 'prompt', prompt, before: before.slice(-AI_CONTEXT_LENGTH), after: after.slice(0, AI_CONTEXT_LENGTH), wholeField: whole, language }
        }).subscribe({
            next: (update) => {
                if (!update.done) {
                    answered = true;
                    this.aiText.set(update.text);
                    this.aiStatus.set('streaming');
                    return;
                }
                this.request = null;
                if (engine.getValue() !== code) {
                    // the application wrote another code in the meantime: the answer is about the old one
                    this.endAI(this.hasFocus());
                    this.say(this.labelOf('discarded'));
                    return;
                }
                const proposal = cleanCodeEditorProposal(update.text, original, language);
                const lines = answered ? engine.review(before + proposal + after) : null;
                if (!lines) {
                    this.aiStatus.set('ask');
                    this.say(this.labelOf('noChange'));
                    this.keepFocus(() => this.aiInputEl(), true);
                    return;
                }
                this.proposal = { prompt, original, proposal };
                this.aiStatus.set('review');
                this.status.set('');
                this.announce(this.message('proposalReady', lines));
                this.keepFocus(() => this.aiButtonEl());
            },
            error: (error) => {
                console.error('The AI adapter of CodeEditor failed.', error);
                this.request = null;
                this.aiStatus.set('error');
                this.announce(this.labelOf('aiError'));
                this.keepFocus(() => this.aiButtonEl());
            }
        });
        if (this.aiStatus() !== 'loading' && this.aiStatus() !== 'streaming') {
            // answered at once
            this.request = null;
        }
    }

    stopAI() {
        this.request?.unsubscribe();
        this.request = null;
        this.aiStatus.set('ask');
        this.say(this.labelOf('stopped'));
        this.focusAfterRender(() => this.aiInputEl(), true);
    }

    applyAI() {
        const { proposal } = this;
        const engine = this.engine();
        if (!proposal || !engine) {
            return;
        }
        if (this.readonly() || this.$disabled()) {
            this.cancelAI();
            return;
        }
        this.proposal = null;
        engine.applyReview();
        this.endAI();
        this.say(this.labelOf('applied'));
        this.onAIApply.emit(proposal);
    }

    discardAI() {
        const { proposal } = this;
        if (!proposal) {
            return;
        }
        this.proposal = null;
        this.engine()?.discardReview();
        this.endAI();
        this.say(this.labelOf('discarded'));
        this.onAIDiscard.emit(proposal);
    }

    closeAI() {
        if (this.aiStatus() === 'review') {
            this.discardAI();
            return;
        }
        this.request?.unsubscribe();
        this.request = null;
        this.endAI();
    }

    private endAI(focus = true) {
        this.aiStatus.set('closed');
        this.aiPrompt.set('');
        this.aiText.set('');
        if (focus) {
            this.focus();
        }
    }

    /** Ends what the AI is doing without the user: the code can no longer be changed, or was changed from outside. */
    private cancelAI() {
        if (this.aiStatus() === 'closed') {
            return;
        }
        const { proposal, request } = this;
        this.request = null;
        this.proposal = null;
        request?.unsubscribe();
        this.engine()?.discardReview();
        this.endAI(this.hasFocus());
        if (proposal) {
            this.say(this.labelOf('discarded'));
            this.onAIDiscard.emit(proposal);
        } else if (request) {
            this.say(this.labelOf('stopped'));
        }
    }

    /******************** Focus and fallback ********************/

    onEditorMouseDown(event: MouseEvent) {
        // a click under the last line places the caret at the end
        const engine = this.engine();
        if (engine && !this.$disabled() && event.button === 0 && (event.target === this.editorEl().nativeElement || event.target === engine.view.scrollDOM)) {
            const { bottom } = engine.view.contentDOM.getBoundingClientRect();
            if (event.clientY > bottom) {
                event.preventDefault();
                engine.moveTo(Infinity);
            }
        }
    }

    onEditorFocus(event: FocusEvent) {
        if (!this.focused()) {
            this.focused.set(true);
            this.onFocus.emit(event);
        }
    }

    onEditorBlur(event: FocusEvent) {
        this.whenLeft(event, this.editorEl().nativeElement, () => {
            this.focused.set(false);
            this.onBlur.emit(event);
        });
    }

    onHostFocusIn() {
        this.focusInside = true;
    }

    /** The field is touched when the focus leaves the component, not when it moves to its toolbar. */
    onHostFocusOut(event: FocusEvent) {
        this.whenLeft(event, this.el.nativeElement, () => {
            this.focusInside = false;
            this.onModelTouched();
        });
    }

    /** Calls back when the focus leaves an element, and not when what had it is removed and the focus comes back, as when CodeMirror replaces the plain text. */
    private whenLeft(event: FocusEvent, container: HTMLElement, left: () => void) {
        const next = event.relatedTarget as Node | null;
        if (container.contains(next)) {
            return;
        }
        if (next) {
            left();
            return;
        }
        // some browsers send the event before they remove the element: whether it was removed is only known afterwards
        queueMicrotask(() => {
            if (this.destroyed) {
                return;
            }
            if ((event.target as Node).isConnected) {
                left();
                return;
            }
            setTimeout(() => {
                if (!this.destroyed && !container.contains(this.activeElement())) {
                    left();
                }
            });
        });
    }

    private activeElement(): Element | null {
        return ((this.el.nativeElement as HTMLElement).getRootNode() as Document | ShadowRoot).activeElement ?? null;
    }

    /** Whether the focus is in the component, or nowhere because the element of the component that had it was removed. */
    private hasFocus(): boolean {
        const active = this.activeElement();
        return (this.el.nativeElement as HTMLElement).contains(active) || (this.focusInside && (!active || active === this.document.body));
    }

    /** Moves the focus once rendered, unless the user has left the component: for what happens without the user asking at that moment. */
    private keepFocus(target: () => ElementRef<HTMLElement> | undefined, select = false) {
        if (this.hasFocus()) {
            this.focusAfterRender(target, select);
        }
    }

    onTextareaInput(event: Event) {
        this.receive((event.target as HTMLTextAreaElement).value);
    }

    private focusAfterRender(target: () => ElementRef<HTMLElement> | undefined, select = false) {
        afterNextRender(
            () => {
                const element = target()?.nativeElement;
                element?.focus();
                if (select) {
                    (element as HTMLInputElement | undefined)?.select();
                }
            },
            { injector: this.injector }
        );
    }

    /******************** Forms ********************/

    writeControlValue(value: unknown, setModelValue: (value: unknown) => void): void {
        const code = normalizeCode(value);
        setModelValue(code);
        this.value.set(code);
        this.engine()?.setValue(code);
    }

    /** The user changed the code. */
    private receive(value: string) {
        this.value.set(value);
        this.writeModelValue(value);
        this.onModelChange(value);
        this.onChange.emit({ value });
    }

    onDestroy() {
        this.destroyed = true;
        [this.announceTimer, this.countTimer, this.problemTimer].forEach((timer) => clearTimeout(timer));
        this.request?.unsubscribe();
        this.engine()?.destroy();
    }

    /******************** Engine ********************/

    /** @internal Loads CodeMirror and the engine, each as chunks of their own. */
    loadEngine() {
        return Promise.all([import('./engine/engine').catch(importAgain), import('./engine/languages').catch(importAgain), loadCodeMirror()]);
    }

    /** @internal Creates the editor, or tries again after a failure. */
    async createEngine() {
        if (!isPlatformBrowser(this.platformId) || this.loading()) {
            return;
        }
        this.loading.set(true);
        let engine: CodeEditorEngine;
        try {
            const [{ CodeEditorEngine }, { loadLanguage }, modules] = await this.loadEngine();
            const { name, languages, sqlSchema, key } = this.languageRequest();
            const language = await loadLanguage(name, languages, sqlSchema);
            if (this.destroyed) {
                return;
            }
            const build = (extension: Extension) =>
                new CodeEditorEngine(modules, this.createHost(), {
                    parent: this.editorEl().nativeElement,
                    value: this.code(),
                    nonce: this.config?.csp?.()?.nonce,
                    unstyled: this.$unstyled(),
                    config: this.engineConfig(),
                    language: extension
                });
            try {
                engine = build(language);
            } catch (error) {
                // a language that CodeMirror refuses must not take the editor away; anything else fails again
                engine = build([]);
                console.error(`CodeEditor could not use the language "${name}".`, error);
            }
            // the language may have changed while it was loading: the effect loads the new one
            this.loadedLanguage = key;
        } catch (error) {
            if (!this.destroyed) {
                console.error((error as Error)?.message ?? error);
                const again = this.failed();
                this.loading.set(false);
                this.packageMissing.set(isMissingPackage(error));
                this.swapEditor(() => this.failed.set(true));
                if (again) {
                    this.announce(this.labelOf('loadError'));
                }
            }
            return;
        }
        engine.tabChanged = (escaping) => this.escaping.set(escaping);
        this.loading.set(false);
        this.swapEditor(() => {
            this.failed.set(false);
            this.engine.set(engine);
        });
        this.onReady.emit({ view: engine.view });
    }

    /** Replaces what shows the code, and gives the focus to the new element when the old one had it. */
    private swapEditor(swap: () => void) {
        const host = this.el.nativeElement as HTMLElement;
        const inside = host.contains(this.activeElement());
        swap();
        this.cd.detectChanges();
        if (this.focusWhenReady || (inside && !host.contains(this.activeElement()))) {
            this.focus();
        }
        this.focusWhenReady = false;
    }

    private createHost(): EngineHost {
        return {
            language: () => untracked(this.languageName),
            locale: () => untracked(this.$locale),
            labels: () => untracked(this.mergedLabels),
            completions: () => untracked(this.completions) ?? null,
            jsonSchema: () => untracked(this.jsonSchema) ?? null,
            validator: () => untracked(this.validator) ?? null,
            changed: (value) => {
                this.status.set('');
                this.receive(value);
            },
            moved: (line, column) => {
                if (untracked(this.searchOpen)) {
                    this.scheduleCount();
                }
                const position = untracked(this.position);
                if (position.line !== line || position.column !== column) {
                    this.position.set({ line, column });
                }
            },
            problems: (problems) => untracked(() => this.receiveProblems(problems)),
            searchChanged: (open) => {
                if (open && !this.searchOpen()) {
                    // opened by a key of CodeMirror, such as F3 without a search
                    queueMicrotask(() => {
                        if (!this.searchOpen() && this.engine()?.searchIsOpen()) {
                            this.openSearch();
                        }
                    });
                } else if (!open) {
                    this.searchOpen.set(false);
                }
            },
            reviewLost: () => untracked(() => this.cancelAI()),
            escape: () => {
                if (!this.aiLocked()) {
                    return false;
                }
                this.aiStatus() === 'review' ? this.discardAI() : this.stopAI();
                return true;
            },
            announce: (text) => this.announce(text),
            openSearch: () => this.openSearch(),
            format: () => void this.format(),
            focusToolbar: () => this.focusToolbar(),
            toggleTab: () => {
                if (!this.locked()) {
                    this.tabReversed.update((reversed) => !reversed);
                    this.announce(this.tabHelp());
                }
            }
        };
    }
}

@NgModule({
    imports: [CodeEditor, SharedModule],
    exports: [CodeEditor, SharedModule]
})
export class CodeEditorModule {}
