import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'upgrading-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>The internationalization overhaul that followed version 22.20 changes a few visible behaviours of existing applications. An English application with no translation of its own sees only the English text fixes.</p>

            <h3>Texts</h3>
            <ul>
                <li><i>setTranslation</i> merges nested sections: <i>setTranslation(&#123; aria: &#123; close: 'Fermer' &#125; &#125;)</i> no longer drops the other <i>aria</i> texts.</li>
                <li>Every component follows <i>setTranslation</i> after startup; several used to read the translation once.</li>
                <li>
                    English fixes that come with the plurals: "1 item selected" instead of "1 items selected", "2 files added" instead of "2 file(s) added", "1 empty cell", "1 row by 2 columns", "1 loss". The Editor alignment options are capitalized
                    (Center, Right, Justify) and the left option is named "Left".
                </li>
                <li>
                    The <i>minlength</i> and <i>maxlength</i> errors of FormField are plurals ("1 character"), and the numbers of every FormField error are formatted for the locale ("1,000"). Old texts with <i>&#123;requiredLength&#125;</i>
                    keep working.
                </li>
                <li>Shortcut hints use the shared key names: InlineAIAssist shows Escape as "Esc" and ArrowUp as "↑", and CommandPalette shows "Page Up" instead of "Pageup".</li>
                <li><i>&#64;exhaustive-ui/locale</i> exports <i>./js/*.js</i> and <i>./cjs/*.js</i>, so <i>import &#123; fr &#125; from '&#64;exhaustive-ui/locale/js/fr.js'</i> resolves and loads one language without the bundle of all 62.</li>
                <li>Count texts are ICU plural messages. The former singular texts (<i>changeCountOne</i>, <i>oneKey</i>, <i>oneItem</i>, <i>itemCountOne</i>...) are deprecated, and still win when an application sets them.</li>
                <li>
                    When their input is not set, the <i>invalidFile*</i> messages of FileUpload, the prompt and strength labels of Password and <i>currentPageReportTemplate</i> of Paginator, Table, TreeTable and DataView come from the translation. An
                    explicit input still wins.
                </li>
                <li>
                    The locale files no longer have the keys that no component read: <i>custom</i>, <i>filter</i>, <i>now</i>, <i>showMonthAfterYear</i>, <i>aria.selectLabel</i> and <i>aria.unselectLabel</i>. <i>searchMessage</i> and
                    <i>fileChosenMessage</i> take the count as <i>&#123;0&#125;</i> in English too, and the <i>dateFormat</i> of <i>en-CA</i> is <i>yy-mm-dd</i>. The <i>ku</i> file is now Kurmanji in Latin script: applications that loaded it for
                    Sorani load <i>ckb</i> instead.
                </li>
            </ul>

            <h3>Dates</h3>
            <ul>
                <li>With a non-English locale and no translation of the names, the names of the months and the days come from <i>Intl</i>, in the typed text of DatePicker too.</li>
                <li>With <i>fr-FR</i> and no translation, the weeks of DatePicker, Scheduler and CalendarHeatmap start on Monday. English locales keep Sunday unless the translation sets <i>firstDayOfWeek</i>.</li>
                <li>
                    The months and days are always Gregorian, named in the language of the locale: in <i>fa-IR</i> or <i>ar-SA</i>, the adapters, DatePicker, Scheduler, CalendarHeatmap and StampDesigner used to take the Persian or Islamic names of
                    <i>Intl</i> for Gregorian dates. Translations that set <i>monthNames</i> keep priority.
                </li>
                <li>An explicit <i>firstDayOfWeek="0"</i> on DatePicker now wins over the translation.</li>
                <li>
                    An ISO text in the model of DatePicker is read as a date, not through <i>dateFormat</i>. A date-only text such as <i>2026-12-09</i> in DateRangePicker and custom presets is local midnight instead of UTC midnight, which fixes
                    ranges shifted by a day west of UTC.
                </li>
                <li>The dates of the FormField error messages use the locale of the application instead of the browser's.</li>
                <li>
                    The <i>dateBefore</i> and <i>dateAfter</i> filters compare calendar days, which only matters when the filter value has a time of day. The FilterService date matchers read texts instead of throwing, and the min and max checks of
                    FormRenderer apply to ISO texts.
                </li>
                <li>StampDesigner stamps a date with a time with its day in the display zone, not the UTC day of the text.</li>
                <li>The <i>modified</i>, <i>createdAt</i> and detail values of FileManager and Chat are typed <i>unknown</i>, as they can be any value of the adapter.</li>
            </ul>

            <h3>Sorting, numbers and search</h3>
            <ul>
                <li>Text sorting compares the numbers inside texts by value, and the texts that only differ by case are equal.</li>
                <li>Sorting without a configured locale uses <i>LOCALE_ID</i> instead of the locale of the browser.</li>
                <li>Gauge, Treemap, Sparkline, Heatmap and AnimatedNumber use the configured locale before <i>LOCALE_ID</i>; PhoneInput names and orders the countries with it instead of the <i>lang</i> of the document.</li>
                <li>Outside English, file sizes use the units of the locale when the translation does not set <i>fileSizeTypes</i>, and announcements join names with <i>Intl.ListFormat</i>.</li>
                <li>Matching follows the case rules of the locale; in Turkish, a capital <i>I</i> can now be found.</li>
            </ul>

            <h3>Right-to-left</h3>
            <ul>
                <li>In a right-to-left page, ArrowLeft and ArrowRight swap in the keyboard navigation of the tabs, menus, trees, steps, sliders, splitters, carousels and date grids.</li>
                <li>The submenus of ContextMenu and TieredMenu open toward the inline end, and the expanded chevrons are flipped instead of rotated.</li>
            </ul>
        </app-docsectiontext>
    `
})
export class UpgradingDoc {}
