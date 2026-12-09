import { Component } from '@angular/core';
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
    selector: 'locale-coverage-table',
    standalone: true,
    template: `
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
export class LocaleCoverageTable {
    readonly locales: LocaleCoverage[] = Object.entries(reviewStatus as Record<string, { status: string }>)
        .map(([code, entry]) => ({ code, name: languageNames.of(code) ?? code, status: STATUS_LABELS[entry.status] ?? entry.status }))
        .sort((a, b) => a.name.localeCompare(b.name, 'en'));
}
