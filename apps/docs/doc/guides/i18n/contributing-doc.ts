import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';

@Component({
    selector: 'contributing-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>This part is for the contributors of the library. Every text a component shows or announces is translatable; a hardcoded English string is a bug.</p>

            <h3>Adding a translatable text</h3>
            <ol>
                <li>Add the key to the <i>*Labels</i> interface of the component and its English text to its <i>*_DEFAULT_LABELS</i> constant. A text with a count is an ICU plural message.</li>
                <li>Read the texts with <i>injectLabels</i>, which merges the <i>labels</i> input, the section of the translation and the defaults, and format the messages with <i>formatMessage</i> and the locale of <i>injectLocale</i>.</li>
                <li>For a new component, add its section to the <i>Translation</i> interface of <i>packages/core/src/api/translation.ts</i>, typed as a <i>TranslationSection</i>.</li>
                <li>Run <i>pnpm i18n:locale:en</i>: it regenerates <i>packages/locale/src/en.json</i> from the defaults of the code. Never edit en.json by hand.</li>
                <li>Translate the new keys in the 62 locale files, with the plural categories of each language. <i>pnpm test:locale</i>, the structure test run by the CI, lists every missing key, placeholder or plural form.</li>
            </ol>
            <app-code [code]="componentCode" [hideToggleCode]="true"></app-code>
            <p>
                A key name shown to the user, in a shortcut hint or a key cap, comes from the shared <i>keyNames</i> group: read it with <i>injectKeyNames()</i> and translate one key with <i>keyName(key, names)</i>, which accepts the shortcut
                spelling (<i>ctrl</i>, <i>esc</i>) or <i>KeyboardEvent.key</i> (<i>Escape</i>, <i>ArrowUp</i>) and returns undefined for a letter. A text drawn by CSS <i>content</i> reads a custom property that the component sets from its texts, as
                Editor does with <i>--p-editor-text-&lt;name&gt;</i>, never a literal string.
            </p>
            <app-code [code]="keyNamesCode" [hideToggleCode]="true"></app-code>

            <h3>Audit tools</h3>
            <ul>
                <li>
                    <i>pnpm i18n:audit</i> scans <i>packages/core/src</i> (default texts, <i>labels</i> inputs, hardcoded texts in templates and code, <i>Date</i> and <i>Intl</i> usage, string matching, plural messages) and checks every locale file
                    against <i>Translation</i>: missing and unknown keys, placeholder mismatches, texts left in English.
                </li>
                <li>
                    <i>pnpm i18n:audit:runtime</i> crawls the docs dev server with a pseudo-locale, where every text becomes <i>⟦…⟧</i> and about 40% longer, and reports each library text still rendered in English, page by page. Start the server
                    first with <i>npx ng serve --port 4710</i> in <i>apps/docs</i>; <i>--routes /table,/tree</i> limits the crawl to some pages. The pseudo texts, longer than English, also reveal the layouts that break with longer languages.
                </li>
                <li><i>pnpm i18n:audit:report</i> merges both results into one Markdown and JSON report, written outside the repository.</li>
                <li>
                    <i>pnpm i18n:audit:check</i>, run by the CI, fails on any hardcoded user-visible string of the library that is not justified in <i>scripts/i18n-audit/allowlist.json</i>. A string that is not shown to the user, such as an error
                    thrown to the developer or a format pattern, is added there with its file and a reason.
                </li>
                <li><i>pnpm i18n:locale:check [lang...]</i> lists the problems of some locale files.</li>
            </ul>
        </app-docsectiontext>
    `
})
export class ContributingDoc {
    keyNamesCode: Code = {
        typescript: `import { computed } from '@angular/core';
import { injectKeyNames, keyName } from '@exhaustive-ui/core/config';

private readonly keyNames = injectKeyNames();

// 'Esc' in English, the translated name otherwise
readonly closeHint = computed(() => keyName('Escape', this.keyNames()));`
    };

    componentCode: Code = {
        typescript: `// types/poll/poll.types.ts
export interface PollLabels {
    clear: string;
    votes: string;
}

// poll.ts
export const POLL_DEFAULT_LABELS: PollLabels = {
    clear: 'Clear',
    votes: '{count, plural, one {# vote} other {# votes}}'
};

export class Poll {
    readonly labels = input<Partial<PollLabels> | undefined>();

    readonly count = input(0);

    // labels input, then the poll section of the translation, then English; follows setTranslation
    readonly texts = injectLabels<PollLabels>('poll', POLL_DEFAULT_LABELS, this.labels);

    private readonly locale = injectLocale();

    readonly votesText = computed(() => formatMessage(this.texts().votes, { count: this.count() }, this.locale()));
}

// api/translation.ts
export interface Translation {
    poll?: TranslationSection;
}`
    };
}
