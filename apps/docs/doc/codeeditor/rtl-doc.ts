import { Component, signal } from '@angular/core';
import { CodeEditorLabels, CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { FormFieldModule } from '@exhaustive-ui/core/formfield';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'rtl-doc',
    standalone: true,
    imports: [CodeEditorModule, FormFieldModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                In a right-to-left page the toolbar, the bars, the problems and the status bar follow the page, and the arrow keys of the toolbar swap. The code itself always runs from left to right, with its line numbers on the left. The texts come
                from the Arabic translation of <i>&#64;exhaustive-ui/locale</i>, here given to <i>labels</i>.
            </p>
        </app-docsectiontext>
        <div class="card" dir="rtl" lang="ar">
            <p-form-field label="إعدادات الإشعارات" hint="كائن JSON" class="w-full">
                <p-code-editor [(value)]="code" [languages]="['json', 'text']" locale="ar" [labels]="labels()" />
            </p-form-field>
        </div>
        <app-code></app-code>
    `
})
export class RtlDoc {
    /** The Arabic texts of the editor, loaded with the page; an application usually sets the whole translation with provideExhaustive. */
    labels = signal<Partial<CodeEditorLabels> | undefined>(undefined);

    constructor() {
        import('@exhaustive-ui/locale/ar.json').then((file) => this.labels.set(file.default.ar.codeEditor as Partial<CodeEditorLabels>));
    }

    code = signal('{\n  "title": "طلب جديد",\n  "channels": ["email", "sms"]\n  "sound": false\n}');
}
