/**
 * Represents a set of translated strings used in a component or application.
 * @group Interface
 */
export interface Translation {
    startsWith?: string;
    contains?: string;
    notContains?: string;
    endsWith?: string;
    equals?: string;
    completed?: string;
    notEquals?: string;
    noFilter?: string;
    lt?: string;
    lte?: string;
    gt?: string;
    gte?: string;
    is?: string;
    isNot?: string;
    before?: string;
    after?: string;
    dateIs?: string;
    dateIsNot?: string;
    dateBefore?: string;
    dateAfter?: string;
    clear?: string;
    apply?: string;
    matchAll?: string;
    matchAny?: string;
    addRule?: string;
    removeRule?: string;
    accept?: string;
    reject?: string;
    choose?: string;
    upload?: string;
    cancel?: string;
    fileSizeTypes?: string[];
    dayNames?: string[];
    dayNamesShort?: string[];
    dayNamesMin?: string[];
    monthNames?: string[];
    monthNamesShort?: string[];
    dateFormat?: string;
    firstDayOfWeek?: number;
    today?: string;
    weekHeader?: string;
    weak?: string;
    medium?: string;
    strong?: string;
    passwordPrompt?: string;
    emptyMessage?: string;
    emptyFilterMessage?: string;
    /**
     * Label of the basic FileUpload when several files are chosen. `{0}` is the number of files.
     */
    fileChosenMessage?: string;
    noFileChosenMessage?: string;
    pending?: string;
    chooseYear?: string;
    chooseMonth?: string;
    chooseDate?: string;
    prevDecade?: string;
    nextDecade?: string;
    prevYear?: string;
    nextYear?: string;
    prevMonth?: string;
    nextMonth?: string;
    prevHour?: string;
    nextHour?: string;
    prevMinute?: string;
    nextMinute?: string;
    prevSecond?: string;
    nextSecond?: string;
    am?: string;
    pm?: string;
    /**
     * Text announced when search or filter results are shown, such as in AutoComplete, CascadeSelect, Listbox and Mention. `{0}` is the number of results.
     */
    searchMessage?: string;
    /**
     * Text announced, or shown by MultiSelect, for the selected items. `{0}` and `{count}` are their number; ICU plurals such as `{count, plural, one {# item selected} other {# items selected}}` are supported.
     */
    selectionMessage?: string;
    emptySelectionMessage?: string;
    emptySearchMessage?: string;
    /**
     * Texts of the date range presets of DatePicker and DateRangePicker; missing keys fall back to English.
     */
    datePresets?: DatePresetsTranslation;
    /**
     * Names of the keyboard keys written in shortcut hints (CommandPalette, InlineAIAssist...), shared by every component; missing keys fall back to English.
     * The modifier symbols of Apple devices (⌘ ⌃ ⌥ ⇧) are not translated.
     */
    keyNames?: KeyNamesTranslation;
    aria?: Aria;
    /**
     * Messages of the validation errors shown by FormField, by error key (required, email, minlength...), with {param} placeholders.
     */
    formErrors?: { [key: string]: string };
    /**
     * Texts of ImageEditor, by label key (crop, rotateLeft, brightness...); missing keys fall back to English.
     */
    imageEditor?: { [key: string]: string };
    /**
     * Texts of FileManager, by key of `FileManagerLabels` (newFolder, emptyFolder, deleteMessage...), with {0} placeholders; missing keys fall back to English.
     */
    fileManager?: { [key: string]: string };
    /**
     * Texts of MediaPlayer, by key of `MediaPlayerLabels` (play, pause, captions, seek...), with {0} placeholders; missing keys fall back to English.
     */
    mediaPlayer?: { [key: string]: string };
    /**
     * Texts of FormRenderer; missing keys fall back to English.
     */
    formRenderer?: FormRendererTranslation;
    /**
     * Texts of FormBuilder, by key of `FormBuilderLabels`, with the labels of the field types in the nested `types` group; missing keys fall back to English.
     */
    formBuilder?: TranslationSection;
    /**
     * Texts of CookieConsent, by key of `CookieConsentLabels` (title, message, acceptAll, rejectAll...); missing keys fall back to English.
     */
    cookieConsent?: { [key: string]: string };
    /**
     * Texts of EmojiPicker, by key of `EmojiPickerLabels` (search, frequent, skinTone, food-drink...), with {0} placeholders; missing keys fall back to the names of the dataset, then to English.
     */
    emojiPicker?: { [key: string]: string };
    /**
     * Texts of Barcode, by key of `BarcodeLabels`; missing keys fall back to English.
     */
    barcode?: TranslationSection;
    /**
     * Texts of CalendarHeatmap, by key of `CalendarHeatmapLabels`; missing keys fall back to English.
     */
    calendarHeatmap?: TranslationSection;
    /**
     * Texts of Chat, by key of `ChatLabels`; missing keys fall back to English.
     */
    chat?: TranslationSection;
    /**
     * Texts of CodeEditor, by key of `CodeEditorLabels`; missing keys fall back to English.
     */
    codeEditor?: TranslationSection;
    /**
     * Texts of CommandPalette, by key of `CommandPaletteLabels`; missing keys fall back to English.
     */
    commandPalette?: TranslationSection;
    /**
     * Texts of CopyButton, by key of `CopyButtonLabels`; missing keys fall back to English.
     */
    copyButton?: TranslationSection;
    /**
     * Texts of DashboardGrid, by key of `DashboardGridLabels`; missing keys fall back to English.
     */
    dashboardGrid?: TranslationSection;
    /**
     * Texts of DateRangePicker, by key of `DateRangePickerLabels`; missing keys fall back to English.
     */
    dateRangePicker?: TranslationSection;
    /**
     * Texts of Diagram, by key of `DiagramLabels`; missing keys fall back to English.
     */
    diagram?: TranslationSection;
    /**
     * Texts of DiffViewer, by key of `DiffViewerLabels`; missing keys fall back to English.
     */
    diffViewer?: TranslationSection;
    /**
     * Texts of DockLayout, by key of `DockLayoutLabels`; missing keys fall back to English.
     */
    dockLayout?: TranslationSection;
    /**
     * Texts of FileInput, by key of `FileInputLabels`; missing keys fall back to English.
     */
    fileInput?: TranslationSection;
    /**
     * Texts of FilterBuilder, by key of `FilterBuilderLabels`; missing keys fall back to English.
     */
    filterBuilder?: TranslationSection;
    /**
     * Texts of FormField, by key of `FormFieldLabels`; missing keys fall back to English.
     */
    formField?: TranslationSection;
    /**
     * Texts of Gantt, by key of `GanttLabels`; missing keys fall back to English.
     */
    gantt?: TranslationSection;
    /**
     * Texts of Gauge, by key of `GaugeLabels`; missing keys fall back to English.
     */
    gauge?: TranslationSection;
    /**
     * Texts of Heatmap, by key of `HeatmapLabels`; missing keys fall back to English.
     */
    heatmap?: TranslationSection;
    /**
     * Texts of ImageCropper, by key of `ImageCropperLabels`; missing keys fall back to English.
     */
    imageCropper?: TranslationSection;
    /**
     * Texts of InfiniteScroll, by key of `InfiniteScrollLabels`; missing keys fall back to English.
     */
    infiniteScroll?: TranslationSection;
    /**
     * Texts of InlineAiAssist, by key of `InlineAIAssistLabels`; missing keys fall back to English.
     */
    inlineAiAssist?: TranslationSection;
    /**
     * Texts of InputChips, by key of `InputChipsLabels`; missing keys fall back to English.
     */
    inputChips?: TranslationSection;
    /**
     * Texts of JsonViewer, by key of `JsonViewerLabels`; missing keys fall back to English.
     */
    jsonViewer?: TranslationSection;
    /**
     * Texts of Kanban, by key of `KanbanLabels`; missing keys fall back to English.
     */
    kanban?: TranslationSection;
    /**
     * Texts of Map, by key of `MapLabels`; missing keys fall back to English.
     */
    map?: TranslationSection;
    /**
     * Texts of Markdown, by key of `MarkdownLabels`; missing keys fall back to English.
     */
    markdown?: TranslationSection;
    /**
     * Texts of PdfViewer, by key of `PdfViewerLabels`; missing keys fall back to English.
     */
    pdfViewer?: TranslationSection;
    /**
     * Texts of PhoneInput, by key of `PhoneInputLabels`; missing keys fall back to English.
     */
    phoneInput?: TranslationSection;
    /**
     * Texts of PivotGrid, by key of `PivotGridLabels`; missing keys fall back to English.
     */
    pivotGrid?: TranslationSection;
    /**
     * Texts of QRCode, by key of `QRCodeLabels`; missing keys fall back to English.
     */
    qrCode?: TranslationSection;
    /**
     * Texts of RichTextEditor, by key of `RichTextEditorLabels`; missing keys fall back to English.
     */
    richTextEditor?: TranslationSection;
    /**
     * Texts of Scheduler, by key of `SchedulerLabels`; missing keys fall back to English.
     */
    scheduler?: TranslationSection;
    /**
     * Texts of SignaturePad, by key of `SignaturePadLabels`; missing keys fall back to English.
     */
    signaturePad?: TranslationSection;
    /**
     * Texts of Spreadsheet, by key of `SpreadsheetLabels`; missing keys fall back to English. Function names stay in English.
     */
    spreadsheet?: TranslationSection;
    /**
     * Texts of SmartPasteButton, by key of `SmartPasteButtonLabels`; missing keys fall back to English.
     */
    smartPasteButton?: TranslationSection;
    /**
     * Texts of SmartTextarea, by key of `SmartTextareaLabels`; missing keys fall back to English.
     */
    smartTextarea?: TranslationSection;
    /**
     * Texts of Sparkline, by key of `SparklineLabels`; missing keys fall back to English.
     */
    sparkline?: TranslationSection;
    /**
     * Texts of SpeechToTextButton, by key of `SpeechToTextButtonLabels`; missing keys fall back to English.
     */
    speechToTextButton?: TranslationSection;
    /**
     * Texts of StampDesigner, by key of `StampDesignerLabels`; missing keys fall back to English.
     */
    stampDesigner?: TranslationSection;
    /**
     * Texts of Tour, by key of `TourLabels`; missing keys fall back to English.
     */
    tour?: TranslationSection;
    /**
     * Texts of Treemap, by key of `TreemapLabels`; missing keys fall back to English.
     */
    treemap?: TranslationSection;
    /**
     * Texts of Editor, by key of `EditorLabels`; missing keys fall back to English.
     */
    editor?: TranslationSection;
    /**
     * Template of the current page report of Paginator, also used by Table, TreeTable and DataView. Placeholders: `{currentPage}`, `{totalPages}`, `{first}`, `{last}`, `{rows}` and `{totalRecords}`; ICU plurals such as `{totalRecords, plural, one {# record} other {# records}}` are supported.
     */
    currentPageReportTemplate?: string;
    /**
     * Summary of the FileUpload message for a file that is too large. `{0}` is the name of the file.
     */
    invalidFileSizeMessageSummary?: string;
    /**
     * Detail of the FileUpload message for a file that is too large. `{0}` is the maximum size.
     */
    invalidFileSizeMessageDetail?: string;
    /**
     * Summary of the FileUpload message for a file of a type that is not accepted. `{0}` is the name of the file.
     */
    invalidFileTypeMessageSummary?: string;
    /**
     * Detail of the FileUpload message for a file of a type that is not accepted. `{0}` is the list of the accepted types.
     */
    invalidFileTypeMessageDetail?: string;
    /**
     * Summary of the FileUpload message when too many files are chosen.
     */
    invalidFileLimitMessageSummary?: string;
    /**
     * Detail of the FileUpload message when too many files are chosen. `{0}` and `{count}` are the maximum number of files.
     */
    invalidFileLimitMessageDetail?: string;
}
/**
 * Texts of one component in the translation: strings, lists of strings, and nested groups of strings, by key of the labels of the component.
 * @group Types
 */
export type TranslationSection = { [key: string]: string | readonly string[] | TranslationSection | undefined };
/**
 * Names of the keyboard keys written in shortcut hints, such as `Ctrl+K`. Shared by every component through the `keyNames` group of the translation.
 * On Apple devices, the components write the modifiers as the symbols ⌘ ⌃ ⌥ ⇧, which are not translated.
 * @group Interface
 */
export interface KeyNames {
    /** The Control key, `Ctrl`. Also the `mod` key outside Apple devices. */
    ctrl: string;
    /** The Alt key, `Alt`. */
    alt: string;
    /** The Shift key, `Shift`. */
    shift: string;
    /** The Meta key (Windows or Command key), `Meta`. */
    meta: string;
    /** The Enter key, `Enter`. */
    enter: string;
    /** The Escape key, `Esc`. */
    escape: string;
    /** The Backspace key, `Backspace`. */
    backspace: string;
    /** The Delete key, `Del`. */
    delete: string;
    /** The Tab key, `Tab`. */
    tab: string;
    /** The space bar, `Space`. */
    space: string;
    /** The Home key, `Home`. */
    home: string;
    /** The End key, `End`. */
    end: string;
    /** The Page Up key, `Page Up`. */
    pageUp: string;
    /** The Page Down key, `Page Down`. */
    pageDown: string;
    /** The Up arrow key, `↑`. */
    arrowUp: string;
    /** The Down arrow key, `↓`. */
    arrowDown: string;
    /** The Left arrow key, `←`. */
    arrowLeft: string;
    /** The Right arrow key, `→`. */
    arrowRight: string;
}
/**
 * The `keyNames` group of the translation: names of the keyboard keys, each one optional.
 * @group Types
 */
export type KeyNamesTranslation = Partial<KeyNames>;
/**
 * Texts of the date range presets. `{0}` and `{1}` are replaced by the first and the last day, `{2}` by the label of the preset.
 * @group Interface
 */
export interface DatePresetsTranslation {
    presetsLabel?: string;
    custom?: string;
    today?: string;
    yesterday?: string;
    last7Days?: string;
    last30Days?: string;
    last90Days?: string;
    thisWeek?: string;
    lastWeek?: string;
    thisMonth?: string;
    lastMonth?: string;
    thisYear?: string;
    lastYear?: string;
    monthToDate?: string;
    yearToDate?: string;
    presetSelectedMessage?: string;
}
/**
 * Represents a set of translated HTML attributes used in a component or application.
 * @group Interface
 */
export interface Aria {
    trueLabel?: string;
    falseLabel?: string;
    nullLabel?: string;
    star?: string;
    stars?: string;
    selectAll?: string;
    unselectAll?: string;
    close?: string;
    previous?: string;
    next?: string;
    navigation?: string;
    home?: string;
    scrollTop?: string;
    moveTop?: string;
    moveUp?: string;
    moveDown?: string;
    moveBottom?: string;
    moveToTarget?: string;
    moveToSource?: string;
    moveAllToTarget?: string;
    moveAllToSource?: string;
    pageLabel?: string;
    firstPageLabel?: string;
    lastPageLabel?: string;
    nextPageLabel?: string;
    prevPageLabel?: string;
    rowsPerPageLabel?: string;
    previousPageLabel?: string;
    jumpToPageDropdownLabel?: string;
    jumpToPageInputLabel?: string;
    selectRow?: string;
    unselectRow?: string;
    expandRow?: string;
    collapseRow?: string;
    showFilterMenu?: string;
    hideFilterMenu?: string;
    filterOperator?: string;
    filterConstraint?: string;
    editRow?: string;
    saveEdit?: string;
    cancelEdit?: string;
    listView?: string;
    gridView?: string;
    slide?: string;
    slideNumber?: string;
    zoomImage?: string;
    zoomIn?: string;
    zoomOut?: string;
    rotateRight?: string;
    rotateLeft?: string;
    listLabel?: string;
    selectColor?: string;
    removeLabel?: string;
    browseFiles?: string;
    maximizeLabel?: string;
    minimizeLabel?: string;
    columnMoved?: string;
    rowMoved?: string;
    expandLabel?: string;
    collapseLabel?: string;
    moreOptions?: string;
    showOptions?: string;
    filterLabel?: string;
    otpLabel?: string;
    copy?: string;
    copied?: string;
    copyFailed?: string;
    bold?: string;
    italic?: string;
    underline?: string;
    heading?: string;
    font?: string;
    textColor?: string;
    backgroundColor?: string;
    textAlign?: string;
    orderedList?: string;
    unorderedList?: string;
    insertLink?: string;
    insertImage?: string;
    insertCodeBlock?: string;
    removeStyles?: string;
    uploadProgress?: string;
    comparisonSlider?: string;
    startDictation?: string;
    stopDictation?: string;
    dictationUnsupported?: string;
    dictationStarted?: string;
    dictationStopped?: string;
    fieldRequired?: string;
    fieldOptional?: string;
    characterLimit?: string;
    charactersRemaining?: string;
    charactersOver?: string;
    aiAssist?: string;
    aiAssistant?: string;
    aiPrompt?: string;
    aiSuggestion?: string;
    aiSuggestionAccepted?: string;
    smartTextareaHint?: string;
    smartPaste?: string;
    smartPasteFilled?: string;
    /**
     * Name of the button of Password that hides the password.
     */
    passwordHide?: string;
    /**
     * Name of the button of Password that shows the password.
     */
    passwordShow?: string;
    /**
     * Name of the button of Select that opens the list of options.
     */
    dropdownTrigger?: string;
    /**
     * Name of the button of TreeSelect that opens the tree.
     */
    treeSelectTrigger?: string;
    /**
     * Text announced while suggestions are loading, such as in Mention.
     */
    loading?: string;
    /**
     * Label of ToggleButton when it is on and no `onLabel` is given.
     */
    toggleOn?: string;
    /**
     * Label of ToggleButton when it is off and no `offLabel` is given.
     */
    toggleOff?: string;
    /**
     * Name of the navigation landmark of Breadcrumb when no `ariaLabel` is given.
     */
    breadcrumb?: string;
}
/**
 * Texts of FormRenderer. `{0}`, `{1}` and `{2}` are replaced as described in FormRendererLabels.
 * @group Interface
 */
export interface FormRendererTranslation {
    submit?: string;
    reset?: string;
    previous?: string;
    next?: string;
    stepsLabel?: string;
    stepMessage?: string;
    errorSummaryTitle?: string;
    errorsMessage?: string;
    addItem?: string;
    removeItem?: string;
    itemLabel?: string;
    itemAddedMessage?: string;
    itemRemovedMessage?: string;
    loading?: string;
    resetMessage?: string;
}
