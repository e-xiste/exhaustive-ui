import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';

@Component({
    selector: 'numbers-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCode],
    template: `
        <app-docsectiontext>
            <h3>Which locale</h3>
            <p>Numbers, plural forms, sorting and text matching use the first locale set in this order:</p>
            <ol>
                <li>the <i>locale</i> input of the component, when it has one (InputNumber, Paginator, Table, DatePicker, Scheduler, FileManager, Heatmap, Sparkline...), or <i>filterLocale</i> for the filters;</li>
                <li>the <i>locale</i> of <i>provideExhaustive</i>;</li>
                <li>the <i>LOCALE_ID</i> of the application.</li>
            </ol>
            <p>
                InputNumber, Paginator and FileManager format their numbers with the default locale of the browser instead of <i>LOCALE_ID</i> at the last step, as they always did: set <i>locale</i> in <i>provideExhaustive</i> to make them follow the
                application.
            </p>

            <h3>Sorting</h3>
            <p>
                Table, TreeTable, DataView and <i>ObjectUtils</i> sort texts with <i>Intl.Collator</i> and the <i>numeric</i> option: letters come in the order of the locale (<i>é</i> between <i>e</i> and <i>f</i> in French, <i>ä</i> after
                <i>z</i> in Swedish), numbers inside texts are compared by value (<i>item 2</i> before <i>item 10</i>), and two texts that only differ by case are equal, so they keep their order.
            </p>

            <h3>Filters and typeahead</h3>
            <p>
                The filters of Select, MultiSelect, Listbox, AutoComplete, CascadeSelect, Tree, TreeSelect, OrderList, PickList, Table, TreeTable and DataView, the typeahead of the lists and menus, and the search of CommandPalette, FileManager or
                JsonViewer compare texts without case, with the case rules of the locale. In Turkish, <i>I</i> lowers to <i>ı</i> and <i>İ</i> to <i>i</i>, so typing <i>ırmak</i> finds <i>Irmak</i>; in other languages, <i>i</i> finds <i>I</i>. The
                <i>filterLocale</i> input sets the locale of one component.
            </p>
            <p>
                Accents count by default: typing <i>e</i> does not find <i>é</i> in the typeahead, and the text match modes of FilterService only ignore the accents of Latin letters. <i>filterIgnoreAccents: true</i> ignores every accent in every
                filter and typeahead, so <i>tieng</i> finds <i>Tiếng Việt</i>.
            </p>
            <app-code [code]="filterCode" [hideToggleCode]="true"></app-code>

            <h3>File sizes and lists</h3>
            <p>
                FileUpload, FileInput, FileManager and Chat show file sizes with the units of the translation when it sets <i>fileSizeTypes</i> (the locale files do). Otherwise, outside English, they use the units of the locale through
                <i>Intl.NumberFormat</i>, such as <i>1,5 Mo</i> in French; English keeps <i>1.5 MB</i>.
            </p>
            <p>The announcements that name several items, in Diagram, ImageEditor and FileManager, join them with <i>Intl.ListFormat</i> outside English: <i>a, b et c</i> in French.</p>
            <p>The helpers behind these features are exported by <i>&#64;exhaustive-ui/core/utils</i> for application code:</p>
            <app-code [code]="utilsCode" [hideToggleCode]="true"></app-code>
        </app-docsectiontext>
    `
})
export class NumbersDoc {
    filterCode: Code = {
        typescript: `provideExhaustive({
    locale: 'tr-TR',
    filterIgnoreAccents: true
});`
    };

    utilsCode: Code = {
        typescript: `import { compareText, createTextMatcher, formatFileSize, formatList } from '@exhaustive-ui/core/utils';

['item 10', 'Item 2', 'élan'].sort((a, b) => compareText(a, b, 'fr')); // ['élan', 'Item 2', 'item 10']
createTextMatcher('tr').contains('Irmak', 'ırm'); // true
formatFileSize(1536, 'fr'); // '1,5 ko'
formatList(['a', 'b', 'c'], 'fr'); // 'a, b et c'`
    };
}
