import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'api-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <div class="doc-tablewrapper" tabindex="0">
                <table class="doc-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Entry point</th>
                            <th>Description</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>provideExhaustive(&#123; translation &#125;)</td>
                            <td>config</td>
                            <td>The texts of the components, merged key by key into the English defaults.</td>
                        </tr>
                        <tr>
                            <td>provideExhaustive(&#123; locale &#125;)</td>
                            <td>config</td>
                            <td>The BCP 47 locale of numbers, plurals, dates, sorting and matching, when a component has no locale input. Defaults to LOCALE_ID.</td>
                        </tr>
                        <tr>
                            <td>provideExhaustive(&#123; filterIgnoreAccents &#125;)</td>
                            <td>config</td>
                            <td>Whether every filter and typeahead ignores accents. False by default.</td>
                        </tr>
                        <tr>
                            <td>Exhaustive.setTranslation(texts)</td>
                            <td>config</td>
                            <td>Merges texts into the translation at runtime; the components update at once.</td>
                        </tr>
                        <tr>
                            <td>Exhaustive.locale</td>
                            <td>config</td>
                            <td>The configured locale, as a writable signal.</td>
                        </tr>
                        <tr>
                            <td>Exhaustive.translations</td>
                            <td>config</td>
                            <td>The current translation, as a signal.</td>
                        </tr>
                        <tr>
                            <td>injectTranslation()</td>
                            <td>config</td>
                            <td>The translation as a signal, in an injection context.</td>
                        </tr>
                        <tr>
                            <td>injectLabels(key, defaults, own?)</td>
                            <td>config</td>
                            <td>The texts of a component as a signal: its labels input, then the key section of the translation, then the defaults.</td>
                        </tr>
                        <tr>
                            <td>injectLocale(own?)</td>
                            <td>config</td>
                            <td>The locale as a signal: the component's own, then the configured locale, then LOCALE_ID.</td>
                        </tr>
                        <tr>
                            <td>injectFormatLocale(own?)</td>
                            <td>config</td>
                            <td>Like injectLocale, but undefined instead of LOCALE_ID, so that Intl takes the locale of the browser.</td>
                        </tr>
                        <tr>
                            <td>injectTextMatcher(own?)</td>
                            <td>config</td>
                            <td>The text matcher of the filters and typeahead, for the locale and filterIgnoreAccents, as a signal.</td>
                        </tr>
                        <tr>
                            <td>formatMessage(message, params?, locale?)</td>
                            <td>config</td>
                            <td>Fills the placeholders of a message: positional and named values, number, plural, selectordinal and select.</td>
                        </tr>
                        <tr>
                            <td>injectKeyNames(own?)</td>
                            <td>config</td>
                            <td>The names of the keyboard keys, from the keyNames group of the translation, then English, as a signal.</td>
                        </tr>
                        <tr>
                            <td>keyName(key, names)</td>
                            <td>config</td>
                            <td>The translated name of a key written as in a shortcut or as KeyboardEvent.key gives it; undefined for a key without a name.</td>
                        </tr>
                        <tr>
                            <td>injectDateNames(own?)</td>
                            <td>date</td>
                            <td>The names of the months and the days and the first day of the week, from the translation or from Intl, as a signal.</td>
                        </tr>
                        <tr>
                            <td>DateAdapter</td>
                            <td>date</td>
                            <td>Reads, shows and writes the dates of the components; injectable, NativeDateAdapter by default.</td>
                        </tr>
                        <tr>
                            <td>provideNativeDateAdapter(&#123; zone, valueType &#125;)</td>
                            <td>date</td>
                            <td>The native adapter, in the local zone or UTC, writing Date objects, ISO instants or ISO dates.</td>
                        </tr>
                        <tr>
                            <td>provideLuxonDateAdapter(&#123; zone, valueType &#125;)</td>
                            <td>date/luxon</td>
                            <td>The Luxon adapter, in any IANA zone, writing ISO instants in UTC by default. Needs luxon.</td>
                        </tr>
                        <tr>
                            <td>createTextMatcher, compareText, formatFileSize, formatList</td>
                            <td>utils</td>
                            <td>The locale-aware matching, sorting, file size and list helpers of the components.</td>
                        </tr>
                        <tr>
                            <td>isRtl(element)</td>
                            <td>utils</td>
                            <td>Whether an element is laid out right-to-left.</td>
                        </tr>
                        <tr>
                            <td>logicalArrowKey(key, element)</td>
                            <td>utils</td>
                            <td>The left-to-right arrow key that has the same meaning in the direction of the element.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>The entry points are under <i>&#64;exhaustive-ui/core/</i>, such as <i>&#64;exhaustive-ui/core/date/luxon</i>.</p>
        </app-docsectiontext>
    `
})
export class ApiDoc {}
