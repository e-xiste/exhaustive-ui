import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EmojiPickerLabels, EmojiPickerModule } from '@exhaustive-ui/core/emojipicker';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'locale-doc',
    standalone: true,
    imports: [EmojiPickerModule, SelectButtonModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The names of the emojis, their keywords, their shortcodes and the names of the categories follow <i>locale</i>, or the locale of <i>provideEmojiPicker</i>, or the <i>LOCALE_ID</i> of the application. The search ignores case and
                accents, and finds names, keywords and shortcodes with or without colons, such as <i>:tada:</i>, which work in every language.
            </p>
            <p>
                The texts of the picker itself, such as the placeholder, the announcements and the names of the skin tones, come from <i>labels</i> or from the <i>emojiPicker</i> key of the translation. The number of results is an ICU plural message,
                such as <i>{{ '{' }}count, plural, one {{ '{' }}# emoji found{{ '}' }} other {{ '{' }}# emojis found{{ '}' }}{{ '}' }}</i
                >, chosen with the plural rules of the locale.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-4">
            <span id="emojipicker-locale-label" class="font-medium">Language</span>
            <p-select-button [options]="locales" [(ngModel)]="locale" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="emojipicker-locale-label" />
            <p-emoji-picker [locale]="locale()" [labels]="labels()" storageKey="emojipicker-doc-locale" />
        </div>
        <app-code></app-code>
    `
})
export class LocaleDoc {
    locale = signal('fr');

    locales = [
        { label: 'English', value: 'en' },
        { label: 'Français', value: 'fr' },
        { label: 'Deutsch', value: 'de' },
        { label: '日本語', value: 'ja' }
    ];

    private translations: Record<string, Partial<EmojiPickerLabels>> = {
        fr: {
            picker: 'Sélecteur d’émojis',
            search: 'Rechercher un émoji',
            clearSearch: 'Effacer la recherche',
            grid: 'Émojis',
            categories: 'Catégories d’émojis',
            skinTone: 'Couleur de peau',
            loading: 'Chargement des émojis…',
            empty: 'Aucun émoji trouvé',
            results: '{count, plural, one {# émoji trouvé} other {# émojis trouvés}}',
            preview: 'Choisissez un émoji…',
            frequent: 'Utilisés fréquemment',
            searchResults: 'Résultats de la recherche',
            default: 'Couleur de peau par défaut'
        },
        de: {
            picker: 'Emoji-Auswahl',
            search: 'Emojis suchen',
            clearSearch: 'Suche löschen',
            grid: 'Emojis',
            categories: 'Emoji-Kategorien',
            skinTone: 'Hautfarbe',
            loading: 'Emojis werden geladen…',
            empty: 'Kein Emoji gefunden',
            results: '{count, plural, one {# Emoji gefunden} other {# Emojis gefunden}}',
            preview: 'Emoji auswählen…',
            frequent: 'Häufig verwendet',
            searchResults: 'Suchergebnisse',
            default: 'Standard-Hautfarbe'
        },
        ja: {
            picker: '絵文字ピッカー',
            search: '絵文字を検索',
            clearSearch: '検索をクリア',
            grid: '絵文字',
            categories: '絵文字のカテゴリー',
            skinTone: '肌の色',
            loading: '絵文字を読み込み中…',
            empty: '絵文字が見つかりません',
            results: '{count, plural, other {# 件の絵文字}}',
            preview: '絵文字を選択…',
            frequent: 'よく使う絵文字',
            searchResults: '検索結果',
            default: '標準の肌の色'
        }
    };

    labels = computed(() => this.translations[this.locale()] ?? null);
}
