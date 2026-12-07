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
    searchMessage?: string;
    selectionMessage?: string;
    emptySelectionMessage?: string;
    emptySearchMessage?: string;
    /**
     * Texts of the date range presets of DatePicker and DateRangePicker; missing keys fall back to English.
     */
    datePresets?: DatePresetsTranslation;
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
     * Texts of FormBuilder; missing keys fall back to English.
     */
    formBuilder?: { [key: string]: string };
    /**
     * Texts of CookieConsent, by key of `CookieConsentLabels` (title, message, acceptAll, rejectAll...); missing keys fall back to English.
     */
    cookieConsent?: { [key: string]: string };
    /**
     * Texts of EmojiPicker, by key of `EmojiPickerLabels` (search, frequent, skinTone, food-drink...), with {0} placeholders; missing keys fall back to the names of the dataset, then to English.
     */
    emojiPicker?: { [key: string]: string };
}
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
