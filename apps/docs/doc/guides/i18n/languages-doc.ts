import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { LocaleCoverageTable } from '@/doc/guides/i18n/locale-coverage-table';

@Component({
    selector: 'languages-doc',
    standalone: true,
    imports: [AppDocSectionText, LocaleCoverageTable],
    template: `
        <app-docsectiontext>
            <p>
                <i>&#64;exhaustive-ui/locale</i> has 62 locale files: ar, ar-TN, bg, bn, bs, ca, ckb, cs, da, de, de-AT, de-CH, el, en, en-AU, en-CA, en-GB, es, et, fa, fi, fr, gl, he, hi, hr, ht, hu, id, is, it, ja, kk, km, ko, ku, ky, lt, lv, ms,
                my, nb-NO, nl, pl, pt, pt-BR, ro, ru, sk, sl, sq, sr-RS, sv, th, tl, tr, uk, ur, uz, vi, zh-CN and zh-TW. Every file translates all the texts of the components: <i>en.json</i> is generated from the English defaults of the code, and a
                test, run by the CI, fails as soon as a file misses a key, changes a placeholder, breaks an ICU message, lacks a plural category of its language or leaves a text in English.
            </p>
            <p>
                Regional variants carry their own spelling and settings: <i>de-CH</i> without ß, <i>en-GB</i> with British spelling and weeks starting on Monday, <i>zh-TW</i> in Traditional Chinese. The code <i>ku</i> usually means Kurmanji, written
                in Latin script, and <i>ckb</i> Sorani, written in Arabic script; the <i>ku</i> file inherited its Arabic script from the historical file and is close to Sorani, so a native speaker's decision is needed for it.
            </p>

            <h3>Review status</h3>
            <p>
                Most translations were completed by machine with care for the wording and the plural forms, and still need a native review. The status of each language is kept in <i>review-status.json</i> of the package:
                <i>reviewed-by-maintainer</i> or <i>translated-needs-native-review</i>.
            </p>
        </app-docsectiontext>
        <locale-coverage-table />
        <app-docsectiontext>
            <h3>Reviewing a language</h3>
            <p>
                If you speak one of these languages, your review is welcome: read <i>src/&lt;lang&gt;.json</i> of the
                <a href="https://github.com/e-xiste/exhaustive-ui/tree/main/packages/locale" target="_blank" rel="noopener noreferrer">locale package</a>, or see the texts live in the components, fix what sounds wrong or unnatural, run
                <i>pnpm i18n:locale:check &lt;lang&gt;</i> and open a pull request with the language in its title. Once a language is reviewed, its status changes, and reviewers are credited in the CHANGELOG. A text that is the same as English on
                purpose, such as a loanword, goes in <i>test/same-as-english.json</i> under its language.
            </p>

            <h3>Adding a language</h3>
            <p>
                Add <i>src/&lt;lang&gt;.json</i> with every key of <i>en.json</i>, the texts under the language code, the plural categories of the language in every ICU message and a <i>dateFormat</i> that DatePicker accepts. Add its entry to
                <i>review-status.json</i>, then run <i>pnpm test:locale</i>.
            </p>
        </app-docsectiontext>
    `
})
export class LanguagesDoc {}
