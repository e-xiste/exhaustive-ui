import { Component, signal, viewChild } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CodeEditor, CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'search-doc',
    standalone: true,
    imports: [CodeEditorModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <b>Find</b>, or <i>Ctrl+F</i> (<i>⌘F</i> on a Mac), opens the search bar with the selected text. <i>Enter</i> and <i>Shift+Enter</i> go through the matches, which are counted, with options for the case, whole words and regular
                expressions; the second line replaces one match or all of them. <i>Escape</i> returns to the code.
            </p>
            <p>
                Line breaks in the selected text are shown as <i>\\n</i> in the field. Regular expressions run in the page, a moment after the typing stops: one with nested repetitions, such as <i>(a+)+$</i>, can block the tab of the person who typed
                it on a long line.
            </p>
            <p>The component has methods for your own buttons: <i>openSearch</i>, <i>goTo</i>, <i>insertText</i>, <i>getSelection</i>, <i>format</i>, <i>undo</i>, <i>redo</i> and <i>focus</i>.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-3">
            <div class="flex flex-wrap gap-2">
                <button pButton severity="secondary" size="small" (click)="editor().openSearch()"><span pButtonLabel>Find</span></button>
                <button pButton severity="secondary" size="small" (click)="editor().goTo(5, 3)"><span pButtonLabel>Go to line 5</span></button>
                <button pButton severity="secondary" size="small" (click)="editor().insertText('/* checked */ ')"><span pButtonLabel>Insert a comment</span></button>
            </div>
            <p-code-editor [(value)]="code" language="css" ariaLabel="Style sheet" />
        </div>
        <app-code></app-code>
    `
})
export class SearchDoc {
    editor = viewChild.required(CodeEditor);

    code = signal(`.invoice {
  color: #1e293b;
  border: 1px solid #e2e8f0;
}
.invoice-title {
  color: #1e293b;
  font-weight: 600;
}
.invoice-total {
  color: #0f172a;
}`);
}
