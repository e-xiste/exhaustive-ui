import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';

@Component({
    selector: 'runtime-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <p>
                The <i>Exhaustive</i> service of <i>&#64;exhaustive-ui/core/config</i> changes the texts after startup. <i>setTranslation</i> merges the given texts into the current translation: nested sections, such as <i>aria</i> or the section of
                a component, are merged key by key, so <i>setTranslation(&#123; aria: &#123; close: 'Fermer' &#125; &#125;)</i> keeps every other accessible name. Lists, such as the names of the months, replace the previous list. Every component
                reads the translation as a signal and updates at once, overlays and announcements included.
            </p>
            <p>The <i>locale</i> of the configuration is a signal too: <i>locale.set('de-DE')</i> changes the numbers, the plural forms, the dates and the sorting of every component that has no <i>locale</i> input of its own.</p>
            <app-code [code]="basicCode" [hideToggleCode]="true"></app-code>

            <h3>Lazy loading a language</h3>
            <p>
                Loading every language up front makes the bundle larger for nothing. Import the JSON file of a language only when the user picks it: the bundler puts each file in its own chunk. A JSON file holds its texts under the language code,
                hence the <i>default.fr</i>.
            </p>
            <p>
                Because <i>setTranslation</i> merges, a text that the next language does not set would stay in the previous language. The locale files are complete, so loading the whole file of the next language, English included, replaces every
                text.
            </p>

            <h3>A language switcher</h3>
            <p>This component loads the language, updates the locale, and sets the <i>lang</i> and <i>dir</i> attributes of the page, so that screen readers pronounce the texts in the right language and Arabic is laid out right-to-left.</p>
            <app-code [code]="switcherCode" [hideToggleCode]="true"></app-code>

            <h3>With a translation library</h3>
            <p>Applications that already translate their own texts with a library, such as ngx-translate or Transloco, can keep the texts of the components in their own files and hand them to <i>setTranslation</i> when the language changes.</p>
            <app-code [code]="libraryCode" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class RuntimeDoc {
    basicCode: Code = {
        typescript: `import { inject } from '@angular/core';
import { Exhaustive } from '@exhaustive-ui/core/config';

const config = inject(Exhaustive);

config.setTranslation({ accept: 'Oui', reject: 'Non' });
config.locale.set('fr-FR');`
    };

    switcherCode: Code = {
        typescript: `import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Translation } from '@exhaustive-ui/core/api';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { Select } from '@exhaustive-ui/core/select';

const LANGUAGES: Record<string, () => Promise<Translation>> = {
    en: () => import('@exhaustive-ui/locale/en.json').then((file) => file.default.en),
    fr: () => import('@exhaustive-ui/locale/fr.json').then((file) => file.default.fr),
    ar: () => import('@exhaustive-ui/locale/ar.json').then((file) => file.default.ar)
};

@Component({
    selector: 'app-language-switcher',
    imports: [FormsModule, Select],
    template: '<p-select [options]="languages" optionLabel="label" optionValue="code" [ngModel]="language()" (ngModelChange)="use($event)" ariaLabel="Language" />'
})
export class LanguageSwitcher {
    private readonly config = inject(Exhaustive);
    private readonly document = inject(DOCUMENT);

    readonly languages = [
        { code: 'en', label: 'English' },
        { code: 'fr', label: 'Français' },
        { code: 'ar', label: 'العربية' }
    ];

    readonly language = signal('en');

    async use(code: string) {
        this.config.setTranslation(await LANGUAGES[code]());
        this.config.locale.set(code);
        this.document.documentElement.lang = code;
        this.document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
        this.language.set(code);
    }
}`
    };

    libraryCode: Code = {
        typescript: `import { inject } from '@angular/core';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { TranslateService } from '@ngx-translate/core';

export class LanguageService {
    private readonly config = inject(Exhaustive);
    private readonly translate = inject(TranslateService);

    use(language: string) {
        this.translate.use(language);
        // the 'exhaustive' key of your translation files holds the texts of the components
        this.translate.get('exhaustive').subscribe((texts) => this.config.setTranslation(texts));
        this.config.locale.set(language);
    }
}`
    };
}
