import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'import-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText],
    template: `
        <app-code [code]="code" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                The emojis, their names in 28 languages, their keywords and their shortcodes come from
                <a href="https://emojibase.dev" target="_blank" rel="noopener noreferrer" class="doc-link">Emojibase</a>, published as <i>emojibase-data</i> under the MIT license. It is an optional peer dependency of ExhaustiveUI: install it, then
                give its loader to the pickers of the application or of a route with <i>provideEmojiPicker</i>.
            </p>
        </app-docsectiontext>
        <app-code [code]="install" [hideToggleCode]="true"></app-code>
        <app-code [code]="provider" [hideToggleCode]="true"></app-code>
        <app-docsectiontext>
            <p>
                The dataset of a locale is imported in the browser only, when a picker is shown, as lazy chunks of the application built by the Angular CLI: the pages without a picker do not download it, nothing is loaded from a CDN and there is no
                key or account. During server-side rendering, the picker renders its frame and its loading state. The loader lives in its own entry point, <i>&#64;exhaustive-ui/core/emojipicker/emojibase</i>, so an application that gives its own
                emojis, as shown in Custom Data, builds without the dependency.
            </p>
        </app-docsectiontext>
    `
})
export class ImportDoc {
    code: Code = {
        typescript: `import { EmojiPicker } from '@exhaustive-ui/core/emojipicker';`
    };

    install: Code = {
        command: `npm install emojibase-data`
    };

    provider: Code = {
        typescript: `import { ApplicationConfig } from '@angular/core';
import { provideEmojiPicker } from '@exhaustive-ui/core/emojipicker';
import { emojibase } from '@exhaustive-ui/core/emojipicker/emojibase';

export const appConfig: ApplicationConfig = {
    providers: [provideEmojiPicker({ loader: emojibase() })]
};`
    };
}
