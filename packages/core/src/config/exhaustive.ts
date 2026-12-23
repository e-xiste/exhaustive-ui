import { ElementRef, inject, Injectable, PLATFORM_ID, signal, TemplateRef } from '@angular/core';
import { FILTER_IGNORE_ACCENTS, FilterMatchMode, OverlayOptions, Translation } from '@exhaustive-ui/core/api';
import { Subject } from 'rxjs';
import type { ExhaustiveConfigType, ThemeConfigType, ZIndex } from './exhaustive.types';
import { mergeTranslation } from './merge';
import { ThemeProvider } from './themeprovider';

@Injectable({ providedIn: 'root' })
export class Exhaustive extends ThemeProvider {
    ripple = signal<boolean>(false);

    public platformId: any = inject(PLATFORM_ID);
    inputVariant = signal<'outlined' | 'filled' | null>(null);

    overlayAppendTo = signal<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>('self');

    overlayOptions = signal<OverlayOptions>({});

    topLayer = signal<boolean>(false);

    csp = signal<{ nonce: string | undefined }>({ nonce: undefined });

    unstyled = signal<boolean | undefined>(undefined);

    pt = signal<ExhaustiveConfigType['pt']>(undefined);

    ptOptions = signal<ExhaustiveConfigType['ptOptions']>(undefined);

    filterMatchModeOptions = {
        text: [FilterMatchMode.STARTS_WITH, FilterMatchMode.CONTAINS, FilterMatchMode.NOT_CONTAINS, FilterMatchMode.ENDS_WITH, FilterMatchMode.EQUALS, FilterMatchMode.NOT_EQUALS],
        numeric: [FilterMatchMode.EQUALS, FilterMatchMode.NOT_EQUALS, FilterMatchMode.LESS_THAN, FilterMatchMode.LESS_THAN_OR_EQUAL_TO, FilterMatchMode.GREATER_THAN, FilterMatchMode.GREATER_THAN_OR_EQUAL_TO],
        date: [FilterMatchMode.DATE_IS, FilterMatchMode.DATE_IS_NOT, FilterMatchMode.DATE_BEFORE, FilterMatchMode.DATE_AFTER]
    };

    public translation: Translation = {
        startsWith: 'Starts with',
        contains: 'Contains',
        notContains: 'Not contains',
        endsWith: 'Ends with',
        equals: 'Equals',
        notEquals: 'Not equals',
        noFilter: 'No Filter',
        lt: 'Less than',
        lte: 'Less than or equal to',
        gt: 'Greater than',
        gte: 'Greater than or equal to',
        is: 'Is',
        isNot: 'Is not',
        before: 'Before',
        after: 'After',
        dateIs: 'Date is',
        dateIsNot: 'Date is not',
        dateBefore: 'Date is before',
        dateAfter: 'Date is after',
        clear: 'Clear',
        apply: 'Apply',
        matchAll: 'Match All',
        matchAny: 'Match Any',
        addRule: 'Add Rule',
        removeRule: 'Remove Rule',
        accept: 'Yes',
        reject: 'No',
        choose: 'Choose',
        completed: 'Completed',
        upload: 'Upload',
        cancel: 'Cancel',
        pending: 'Pending',
        fileSizeTypes: ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'],
        dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        dayNamesMin: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
        monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
        monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        chooseYear: 'Choose Year',
        chooseMonth: 'Choose Month',
        chooseDate: 'Choose Date',
        prevDecade: 'Previous Decade',
        nextDecade: 'Next Decade',
        prevYear: 'Previous Year',
        nextYear: 'Next Year',
        prevMonth: 'Previous Month',
        nextMonth: 'Next Month',
        prevHour: 'Previous Hour',
        nextHour: 'Next Hour',
        prevMinute: 'Previous Minute',
        nextMinute: 'Next Minute',
        prevSecond: 'Previous Second',
        nextSecond: 'Next Second',
        am: 'am',
        pm: 'pm',
        dateFormat: 'mm/dd/yy',
        firstDayOfWeek: 0,
        today: 'Today',
        weekHeader: 'Wk',
        weak: 'Weak',
        medium: 'Medium',
        strong: 'Strong',
        passwordPrompt: 'Enter a password',
        emptyMessage: 'No results found',
        searchMessage: '{0} results are available',
        selectionMessage: '{count, plural, one {# item selected} other {# items selected}}',
        emptySelectionMessage: 'No selected item',
        emptySearchMessage: 'No results found',
        emptyFilterMessage: 'No results found',
        fileChosenMessage: '{0} files',
        noFileChosenMessage: 'No file chosen',
        currentPageReportTemplate: '{currentPage} of {totalPages}',
        invalidFileSizeMessageSummary: '{0}: Invalid file size, ',
        invalidFileSizeMessageDetail: 'maximum upload size is {0}.',
        invalidFileTypeMessageSummary: '{0}: Invalid file type, ',
        invalidFileTypeMessageDetail: 'allowed file types: {0}.',
        invalidFileLimitMessageSummary: 'Maximum number of files exceeded, ',
        invalidFileLimitMessageDetail: 'limit is {0} at most.',
        aria: {
            trueLabel: 'True',
            falseLabel: 'False',
            nullLabel: 'Not Selected',
            star: '1 star',
            stars: '{star, plural, one {# star} other {# stars}}',
            selectAll: 'All items selected',
            unselectAll: 'All items unselected',
            close: 'Close',
            previous: 'Previous',
            next: 'Next',
            navigation: 'Navigation',
            home: 'Home',
            scrollTop: 'Scroll Top',
            moveTop: 'Move Top',
            moveUp: 'Move Up',
            moveDown: 'Move Down',
            moveBottom: 'Move Bottom',
            moveToTarget: 'Move to Target',
            moveToSource: 'Move to Source',
            moveAllToTarget: 'Move All to Target',
            moveAllToSource: 'Move All to Source',
            pageLabel: '{page}',
            firstPageLabel: 'First Page',
            lastPageLabel: 'Last Page',
            nextPageLabel: 'Next Page',
            prevPageLabel: 'Previous Page',
            rowsPerPageLabel: 'Rows per page',
            previousPageLabel: 'Previous Page',
            jumpToPageDropdownLabel: 'Jump to Page Dropdown',
            jumpToPageInputLabel: 'Jump to Page Input',
            selectRow: 'Row Selected',
            unselectRow: 'Row Unselected',
            expandRow: 'Row Expanded',
            collapseRow: 'Row Collapsed',
            showFilterMenu: 'Show Filter Menu',
            hideFilterMenu: 'Hide Filter Menu',
            filterOperator: 'Filter Operator',
            filterConstraint: 'Filter Constraint',
            editRow: 'Row Edit',
            saveEdit: 'Save Edit',
            cancelEdit: 'Cancel Edit',
            listView: 'List View',
            gridView: 'Grid View',
            slide: 'Slide',
            slideNumber: '{slideNumber}',
            zoomImage: 'Zoom Image',
            zoomIn: 'Zoom In',
            zoomOut: 'Zoom Out',
            rotateRight: 'Rotate Right',
            rotateLeft: 'Rotate Left',
            listLabel: 'Option List',
            selectColor: 'Select a color',
            removeLabel: 'Remove',
            browseFiles: 'Browse Files',
            maximizeLabel: 'Maximize',
            minimizeLabel: 'Minimize',
            columnMoved: 'Column moved to position {position} of {total}',
            rowMoved: 'Row moved to position {position} of {total}',
            expandLabel: 'Expand',
            collapseLabel: 'Collapse',
            moreOptions: 'More options',
            showOptions: 'Show options',
            filterLabel: 'Filter',
            otpLabel: 'Please enter one time password character {0}',
            bold: 'Bold',
            italic: 'Italic',
            underline: 'Underline',
            heading: 'Heading',
            font: 'Font',
            textColor: 'Text Color',
            backgroundColor: 'Background Color',
            textAlign: 'Text Alignment',
            orderedList: 'Ordered List',
            unorderedList: 'Unordered List',
            insertLink: 'Insert Link',
            insertImage: 'Insert Image',
            insertCodeBlock: 'Insert Code Block',
            removeStyles: 'Remove Styles',
            uploadProgress: 'Upload Progress',
            comparisonSlider: 'Comparison Slider',
            passwordHide: 'Hide Password',
            passwordShow: 'Show Password',
            dropdownTrigger: 'dropdown trigger',
            treeSelectTrigger: 'treeselect trigger',
            loading: 'Loading...',
            toggleOn: 'Yes',
            toggleOff: 'No',
            breadcrumb: 'Breadcrumb'
        }
    };

    zIndex: ZIndex = {
        modal: 1100,
        overlay: 1000,
        menu: 1000,
        tooltip: 1100
    };

    private translationSource = new Subject<any>();

    translationObserver = this.translationSource.asObservable();

    private readonly translationState = signal<Translation>(this.translation);

    /**
     * The translation as a signal: the English defaults merged with every translation set since.
     */
    readonly translations = this.translationState.asReadonly();

    private readonly providedKeysState = signal<ReadonlySet<string>>(new Set());

    /**
     * Top-level keys of the translation that the application set with `provideExhaustive` or `setTranslation`, as opposed to the English defaults.
     * Lets a component take what the defaults do not say, such as the names of the days, from the locale instead.
     */
    readonly providedTranslationKeys = this.providedKeysState.asReadonly();

    /**
     * Locale used to format numbers, dates, lists and plurals when a component is not given its own. Falls back to the `LOCALE_ID` of the application.
     */
    readonly locale = signal<string | undefined>(undefined);

    /**
     * Whether the text filters and the typeahead of the components ignore accents, so that `e` finds `é`. False by default.
     * Set with `provideExhaustive({ filterIgnoreAccents: true })`.
     */
    readonly filterIgnoreAccents = inject(FILTER_IGNORE_ACCENTS);

    getTranslation(key: string): any {
        return this.translation[key as keyof typeof this.translation];
    }

    /**
     * Merges texts into the translation. Nested sections, such as `aria` or the section of a component, are merged key by key, so a partial section keeps the other texts.
     * @param value - The texts to set.
     */
    setTranslation(value: Translation) {
        this.translation = mergeTranslation(this.translation, value);
        const provided = new Set(this.providedKeysState());
        Object.entries(value ?? {}).forEach(([key, entry]) => entry !== undefined && provided.add(key));
        this.providedKeysState.set(provided);
        this.translationState.set(this.translation);
        this.translationSource.next(this.translation);
    }

    setConfig(config: ExhaustiveConfigType): void {
        const { csp, ripple, inputVariant, theme, overlayOptions, topLayer, translation, locale, filterIgnoreAccents, filterMatchModeOptions, overlayAppendTo, zIndex, ptOptions, pt, unstyled } = config || {};

        if (csp) this.csp.set(csp);
        if (overlayAppendTo) this.overlayAppendTo.set(overlayAppendTo);
        if (ripple) this.ripple.set(ripple);
        if (inputVariant) this.inputVariant.set(inputVariant);
        if (overlayOptions) this.overlayOptions.set(overlayOptions);
        if (topLayer !== undefined) this.topLayer.set(topLayer);
        if (translation) this.setTranslation(translation);
        if (locale) this.locale.set(locale);
        if (filterIgnoreAccents !== undefined) this.filterIgnoreAccents.set(filterIgnoreAccents);
        if (filterMatchModeOptions) this.filterMatchModeOptions = filterMatchModeOptions;
        if (zIndex) this.zIndex = zIndex;
        if (pt) this.pt.set(pt);
        if (ptOptions) this.ptOptions.set(ptOptions);
        if (unstyled) this.unstyled.set(unstyled);

        if (theme)
            this.setThemeConfig({
                theme,
                csp
            } as ThemeConfigType);
    }
}
