/** Lower-case, dash-separated form of a name, route or title ("Angular Button Component" -> "angular-button-component"). */
export function slugify(value: string): string {
    return value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-/, '')
        .replace(/-$/, '');
}

/** Letters and digits only ("Angular CLI" -> "angularcli"); used to compare environment names and selectors loosely. */
export function compact(value: string): string {
    return value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '');
}

export function unique<T>(values: Iterable<T>): T[] {
    return [...new Set(values)];
}

const STOP_WORDS = new Set(['a', 'an', 'and', 'as', 'by', 'for', 'from', 'how', 'i', 'in', 'is', 'of', 'on', 'or', 'the', 'to', 'use', 'with']);

/** Significant search terms of a query. */
export function tokenize(value: string): string[] {
    return unique(
        slugify(value)
            .split('-')
            .filter((term) => term.length > 1 && !STOP_WORDS.has(term))
    );
}

const SYNONYMS: Record<string, string[]> = {
    agenda: ['scheduler'],
    appointment: ['scheduler'],
    appointments: ['scheduler'],
    assistant: ['chat'],
    barcode: ['qrcode', 'ean', 'upc'],
    avatar: ['imagecropper', 'fileinput'],
    board: ['kanban'],
    busy: ['loading', 'spinner'],
    chips: ['inputchips', 'autocomplete', 'multiple'],
    crop: ['imagecropper', 'cropper'],
    cropper: ['imagecropper', 'crop'],
    cropping: ['crop'],
    calendar: ['datepicker', 'date', 'scheduler'],
    command: ['commandpalette', 'menu'],
    commands: ['command'],
    commandpalette: ['command', 'palette', 'search', 'shortcut'],
    clipboard: ['copybutton', 'copy'],
    copy: ['copybutton', 'clipboard'],
    copybutton: ['copy', 'clipboard'],
    conversation: ['chat'],
    chat: ['conversation', 'markdown', 'streaming'],
    chatbot: ['chat'],
    danger: ['severity', 'error'],
    dashboard: ['dashboardgrid', 'widget'],
    diagram: ['flow', 'workflow', 'graph', 'nodes'],
    date: ['datepicker', 'calendar'],
    daterange: ['datepicker', 'daterangepicker'],
    period: ['datepicker', 'daterangepicker'],
    presets: ['datepicker', 'daterangepicker'],
    datatable: ['table'],
    dialog: ['modal', 'popup'],
    dock: ['docklayout', 'panel'],
    docking: ['docklayout'],
    drag: ['dragdrop', 'kanban', 'dashboardgrid', 'docklayout', 'orderlist', 'picklist'],
    dropdown: ['select'],
    dropzone: ['fileinput', 'upload'],
    error: ['danger', 'severity', 'invalid'],
    excel: ['xlsx', 'export', 'spreadsheet'],
    export: ['xlsx', 'csv', 'download'],
    file: ['fileinput', 'fileupload', 'upload', 'filemanager'],
    flow: ['diagram', 'workflow'],
    flowchart: ['diagram'],
    files: ['file', 'filemanager'],
    folder: ['filemanager', 'tree'],
    folders: ['folder'],
    explorer: ['filemanager'],
    filter: ['filtering', 'filters', 'filtered', 'search', 'filterbuilder'],
    filtering: ['filter'],
    filters: ['filter'],
    gfm: ['markdown'],
    i18n: ['translation', 'locale', 'internationalization'],
    internationalization: ['i18n'],
    localization: ['i18n', 'locale'],
    language: ['i18n', 'locale'],
    locale: ['i18n', 'translation'],
    translation: ['i18n', 'locale'],
    translate: ['translation', 'i18n'],
    plural: ['i18n', 'formatmessage'],
    timezone: ['i18n', 'dateadapter', 'datepicker'],
    rtl: ['i18n', 'direction'],
    gauge: ['meter', 'dial', 'speedometer'],
    treemap: ['hierarchy', 'chart', 'squarified', 'drilldown'],
    dial: ['gauge', 'knob'],
    speedometer: ['gauge'],
    counter: ['animatednumber'],
    ticker: ['animatednumber'],
    heatmap: ['matrix', 'chart', 'correlation', 'calendarheatmap'],
    calendarheatmap: ['heatmap', 'contributions', 'activity', 'calendar'],
    contributions: ['calendarheatmap'],
    correlation: ['heatmap'],
    graph: ['diagram'],
    form: ['forms', 'ngmodel', 'reactive'],
    formfield: ['label', 'hint', 'validation', 'error'],
    formrenderer: ['form', 'schema', 'dynamic'],
    formbuilder: ['form', 'schema', 'designer'],
    schema: ['formrenderer', 'formbuilder'],
    hint: ['formfield', 'help'],
    hashtag: ['mention', 'tag'],
    forms: ['form'],
    compare: ['diffviewer', 'imagecompare'],
    changes: ['diffviewer'],
    formula: ['spreadsheet'],
    highlight: ['markdown', 'syntax', 'diffviewer'],
    icon: ['icons', 'exhaustive-icons'],
    icons: ['icon'],
    inputswitch: ['toggleswitch'],
    inspector: ['jsonviewer'],
    json: ['jsonviewer', 'codeeditor', 'tree'],
    jsonviewer: ['json', 'tree', 'inspector'],
    kanban: ['board', 'task'],
    infinite: ['infinitescroll', 'scroll', 'lazy'],
    lazy: ['virtual', 'scroller', 'loading', 'infinitescroll'],
    llm: ['chat', 'markdown', 'streaming', 'inlineaiassist', 'smartpastebutton', 'smarttextarea'],
    load: ['loading'],
    cookie: ['cookieconsent', 'consent'],
    consent: ['cookieconsent', 'cookie'],
    gdpr: ['cookieconsent', 'consent'],
    loading: ['load', 'spinner', 'busy'],
    dictation: ['speechtotextbutton', 'speech', 'voice'],
    markdown: ['md', 'gfm', 'streaming'],
    md: ['markdown'],
    mention: ['mentions', 'autocomplete', 'textarea'],
    mentions: ['mention'],
    launcher: ['commandpalette'],
    menu: ['menubar', 'tieredmenu', 'contextmenu', 'panelmenu'],
    palette: ['commandpalette'],
    modal: ['dialog'],
    notification: ['toast', 'message'],
    onboarding: ['tour', 'walkthrough'],
    overlaypanel: ['popover'],
    page: ['paginator', 'pagination', 'pages'],
    pages: ['paginator', 'pagination'],
    planner: ['scheduler', 'gantt'],
    paginate: ['paginator', 'pagination'],
    pagination: ['paginator', 'page'],
    paginator: ['pagination', 'page'],
    popup: ['popover', 'dialog', 'overlay'],
    circular: ['progresscircle'],
    progress: ['progressbar', 'progresscircle'],
    ring: ['progresscircle'],
    qr: ['qrcode'],
    qrcode: ['qr', 'barcode'],
    ean: ['barcode'],
    upc: ['barcode'],
    gtin: ['barcode'],
    photo: ['imagecropper', 'image', 'imageeditor'],
    annotate: ['imageeditor'],
    video: ['mediaplayer'],
    audio: ['mediaplayer'],
    captions: ['mediaplayer'],
    subtitles: ['mediaplayer'],
    map: ['leaflet', 'marker', 'geo', 'location'],
    leaflet: ['map'],
    marker: ['map', 'pin'],
    markers: ['marker'],
    geo: ['map', 'location'],
    location: ['map', 'geo'],
    openstreetmap: ['map', 'osm'],
    osm: ['map', 'openstreetmap'],
    emoji: ['emojipicker', 'emojis'],
    emojis: ['emojipicker', 'emoji'],
    reaction: ['emojipicker', 'emoji'],
    pdf: ['pdfviewer'],
    pdfjs: ['pdfviewer', 'pdf'],
    phone: ['phoneinput', 'telephone', 'tel'],
    query: ['filterbuilder', 'filter'],
    conditions: ['filterbuilder', 'filter'],
    rules: ['filterbuilder', 'filter'],
    predicate: ['filterbuilder', 'filter'],
    telephone: ['phone'],
    country: ['phoneinput', 'select'],
    e164: ['phoneinput', 'phone'],
    libphonenumber: ['phoneinput', 'phone'],
    pt: ['passthrough', 'pass'],
    sign: ['signaturepad', 'signature'],
    stamp: ['stampdesigner', 'seal'],
    tampon: ['stampdesigner', 'stamp'],
    seal: ['stampdesigner', 'stamp'],
    signature: ['signaturepad', 'sign'],
    autograph: ['signaturepad', 'signature'],
    handwriting: ['signaturepad'],
    passthrough: ['pt'],
    scan: ['qrcode'],
    schedule: ['scheduler', 'gantt'],
    select: ['selection', 'selected', 'dropdown'],
    selected: ['selection', 'select'],
    selection: ['select', 'selected'],
    severity: ['danger', 'error', 'success', 'warn', 'info'],
    sidebar: ['drawer'],
    sparkline: ['chart', 'trend', 'kpi', 'microchart'],
    microchart: ['sparkline'],
    trend: ['sparkline'],
    kpi: ['sparkline', 'animatednumber'],
    sort: ['sorting', 'sortable', 'sorted'],
    sortable: ['sort'],
    sorting: ['sort'],
    spinner: ['loading', 'progressspinner'],
    spotlight: ['tour'],
    speech: ['speechtotextbutton', 'dictation', 'voice'],
    rewrite: ['inlineaiassist', 'ai'],
    autofill: ['smartpastebutton', 'ai'],
    completion: ['smarttextarea', 'ai'],
    voice: ['speechtotextbutton', 'dictation', 'speech'],
    microphone: ['speechtotextbutton', 'dictation'],
    streaming: ['markdown', 'stream'],
    syntax: ['markdown', 'codeeditor', 'highlight'],
    switch: ['toggleswitch'],
    tab: ['tabs'],
    tabview: ['tabs'],
    task: ['kanban'],
    tasks: ['task'],
    template: ['templates', 'templating', 'ng-template'],
    templates: ['template'],
    templating: ['template'],
    theme: ['theming', 'themes', 'tokens', 'preset'],
    themes: ['theme'],
    timetable: ['scheduler'],
    theming: ['theme'],
    tiptap: ['richtexteditor'],
    codemirror: ['codeeditor'],
    monaco: ['codeeditor'],
    sql: ['codeeditor', 'query'],
    toggle: ['togglebutton', 'toggleswitch'],
    token: ['tokens', 'theming'],
    tokens: ['token', 'theming'],
    tooltip: ['tooltips'],
    tile: ['dashboardgrid', 'widget'],
    tiles: ['tile'],
    tour: ['onboarding', 'walkthrough'],
    trello: ['kanban'],
    upload: ['fileinput', 'fileupload', 'file'],
    validation: ['invalid', 'forms', 'formfield'],
    virtual: ['scroller', 'virtualscroll', 'lazy'],
    walkthrough: ['tour', 'onboarding'],
    workflow: ['diagram', 'flow'],
    automation: ['diagram', 'workflow'],
    widget: ['dashboardgrid', 'tile'],
    workspace: ['docklayout', 'splitter'],
    widgets: ['widget'],
    wysiwyg: ['richtexteditor', 'editor'],
    spreadsheet: ['xlsx', 'excel', 'sheet', 'formula', 'grid'],
    gantt: ['project', 'planning', 'schedule', 'timeline', 'dependency', 'milestone', 'critical'],
    pivot: ['pivotgrid', 'aggregate', 'crosstab', 'summary', 'report'],
    milestone: ['gantt', 'timeline'],
    project: ['gantt', 'kanban'],
    xlsx: ['excel', 'export', 'spreadsheet', 'pivotgrid']
};

/** Crude English stemmer, good enough to match "sorting" against "sortable". */
export function stem(term: string): string {
    return term
        .replace(/(?:ing|ers|er|ed|es|s)$/i, '')
        .replace(/(?:tion|ions)$/i, 't')
        .replace(/(?:able)$/i, '');
}

/** A term together with its synonyms and stem; every entry is at least two characters long. */
export function expandTerm(term: string): string[] {
    const base = slugify(term);
    const variants = new Set<string>([base]);

    for (const synonym of SYNONYMS[base] ?? []) {
        variants.add(synonym);
    }

    const stemmed = stem(base);

    if (stemmed !== base) {
        variants.add(stemmed);
    }

    return [...variants].filter((variant) => variant.length > 1);
}

/** Whether one of the (expanded) terms occurs in the text; prefix matches count for terms longer than three characters. */
export function matchesTerm(term: string, lowerText: string, textTerms: readonly string[]): boolean {
    return expandTerm(term).some((variant) => lowerText.includes(variant) || textTerms.includes(variant) || textTerms.some((textTerm) => variant.length > 3 && textTerm.length > 3 && (textTerm.startsWith(variant) || variant.startsWith(textTerm))));
}

/** Up to five short excerpts around the occurrences of the needle. */
export function snippets(text: string, needle: string, limit = 5): string[] {
    const lower = text.toLowerCase();
    const target = needle.toLowerCase();
    const results: string[] = [];
    let index = lower.indexOf(target);

    while (index !== -1 && results.length < limit) {
        const start = Math.max(0, index - 45);
        const end = Math.min(text.length, index + target.length + 45);

        results.push(text.slice(start, end).replace(/\s+/g, ' ').trim());
        index = lower.indexOf(target, index + target.length);
    }

    return results;
}

/** The best snippets for a term, trying its synonyms when the term itself does not occur. */
export function snippetsForTerm(text: string, term: string): string[] {
    for (const variant of expandTerm(term)) {
        const found = snippets(text, variant);

        if (found.length > 0) {
            return found;
        }
    }

    return [];
}

/** Human readable title without the "Angular ... Component" wrapper of the generated docs ("Angular Button Component" -> "Button"). */
export function shortTitle(title: string): string {
    const withoutPrefix = title.replace(/^Angular\s+/i, '');
    const suffix = /(?:^|\s)(?:Component|Directive|API)$/i.exec(withoutPrefix);
    return suffix && suffix.index > 0 ? withoutPrefix.slice(0, suffix.index).trimEnd() : withoutPrefix;
}
