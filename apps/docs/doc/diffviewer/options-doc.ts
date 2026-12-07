import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DiffViewerModule } from '@exhaustive-ui/core/diffviewer';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'options-doc',
    standalone: true,
    imports: [DiffViewerModule, ToggleSwitchModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p><i>ignoreWhitespace</i> treats lines that differ only by indentation, trailing spaces or the amount of whitespace between words as equal, and <i>ignoreCase</i> lines that differ only by case. Each side still shows its own text.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-6">
                <div class="flex items-center gap-2">
                    <p-toggle-switch [(ngModel)]="ignoreWhitespace" inputId="dv-whitespace" />
                    <label for="dv-whitespace">Ignore whitespace</label>
                </div>
                <div class="flex items-center gap-2">
                    <p-toggle-switch [(ngModel)]="ignoreCase" inputId="dv-case" />
                    <label for="dv-case">Ignore case</label>
                </div>
            </div>
            <p-diff-viewer [oldValue]="before" [newValue]="after" [ignoreWhitespace]="ignoreWhitespace()" [ignoreCase]="ignoreCase()" view="unified" />
        </div>
        <app-code></app-code>
    `
})
export class OptionsDoc {
    ignoreWhitespace = signal(true);

    ignoreCase = signal(false);

    before = `SELECT id, name
FROM customers
WHERE country = 'FR'
  AND active = 1
ORDER BY name;`;

    after = `select id, name
from customers
where country = 'FR'
    and   active = 1
    and   created_at > '2026-01-01'
order by name;`;
}
