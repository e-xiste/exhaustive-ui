import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import reviewStatus from '../../../../../packages/locale/review-status.json';

interface LocaleCoverage {
    code: string;
    name: string;
    status: string;
}

const STATUS_LABELS: Record<string, string> = {
    'reviewed-by-maintainer': 'Reviewed',
    'translated-needs-native-review': 'Needs a native review'
};

const languageNames = new Intl.DisplayNames(['en'], { type: 'language' });

@Component({
    selector: 'coverage-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Every locale of <i>&#64;exhaustive-ui/locale</i> translates all the texts of the components: the English source, <i>en.json</i>, is generated from the defaults of the code, and a test fails as soon as a locale misses a key, changes a
                placeholder or lacks a plural form of its language. The review status tells which translations a native speaker has checked.
            </p>
            <p>
                Native speakers are welcome to review a language: open a pull request on the
                <a href="https://github.com/e-xiste/exhaustive-ui/tree/main/packages/locale" target="_blank" rel="noopener noreferrer">locale package</a> with your corrections, and you will be credited in the changelog.
            </p>
        </app-docsectiontext>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Language</th>
                        <th>Code</th>
                        <th>Keys</th>
                        <th>Review</th>
                    </tr>
                </thead>
                <tbody>
                    @for (locale of locales; track locale.code) {
                        <tr>
                            <td>{{ locale.name }}</td>
                            <td>
                                <i>{{ locale.code }}</i>
                            </td>
                            <td>100%</td>
                            <td>{{ locale.status }}</td>
                        </tr>
                    }
                </tbody>
            </table>
        </div>
    `
})
export class CoverageDoc {
    readonly locales: LocaleCoverage[] = Object.entries(reviewStatus as Record<string, { status: string }>)
        .map(([code, entry]) => ({ code, name: languageNames.of(code) ?? code, status: STATUS_LABELS[entry.status] ?? entry.status }))
        .sort((a, b) => a.name.localeCompare(b.name, 'en'));
}
