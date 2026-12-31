export interface NewComponent {
    id: string;
    name: string;
    route: string;
    since: string;
    summary: string;
}

/** The components ExhaustiveUI added on top of the PrimeNG v21 set, newest first: the landing page and the docs menu use them. */
export const NEW_COMPONENTS: NewComponent[] = [
    {
        id: 'docklayout',
        name: 'DockLayout',
        route: '/docklayout',
        since: '22.28',
        summary: 'A workspace whose panels the user arranges: tabs, splits, floating windows, panels minimized to the edges, all from the keyboard too. The content of a panel is kept when it moves, and the layout is plain JSON to save and restore.'
    },
    {
        id: 'codeeditor',
        name: 'CodeEditor',
        route: '/codeeditor',
        since: '22.27',
        summary:
            'A code editor for forms: JSON, SQL, TypeScript, HTML, CSS and Markdown, completion from your data or a schema, problems listed under the code, search and replace, formatting, and AI proposals reviewed line by line before they are applied.'
    },
    {
        id: 'pivotgrid',
        name: 'PivotGrid',
        route: '/pivotgrid',
        since: '22.24',
        summary: 'A pivot table with a drag and drop field panel, sums, averages, counts and custom aggregates, subtotals, date grouping, filters, sorting by value, drill-down to the records, a heat map, 100,000 records and an Excel export.'
    },
    {
        id: 'gantt',
        name: 'Gantt',
        route: '/gantt',
        since: '22.23',
        summary: 'A project planning chart with summary tasks, milestones, the four dependency types, automatic scheduling on a working calendar, the critical path, 10,000 virtualized tasks, undo, and PNG and Excel exports.'
    },
    {
        id: 'spreadsheet',
        name: 'Spreadsheet',
        route: '/spreadsheet',
        since: '22.22',
        summary: 'An Excel compatible spreadsheet with formulas and suggestions, 100,000 virtualized rows, frozen panes, clipboard with Excel and Google Sheets, fill, undo, and .xlsx and .csv files.'
    },
    {
        id: 'animatednumber',
        name: 'AnimatedNumber',
        route: '/animatednumber',
        since: '22.19',
        summary: 'Numbers that roll digit by digit or count up to their new value, formatted with Intl for currencies, percents and compact figures, for KPI cards, prices and live counters.'
    },
    {
        id: 'cookieconsent',
        name: 'CookieConsent',
        route: '/cookieconsent',
        since: '22.19',
        summary: 'A cookie banner where rejecting is as easy as accepting, preferences per purpose, consent-gated content and scripts, a revisioned proof of consent and Google consent mode v2.'
    },
    {
        id: 'emojipicker',
        name: 'EmojiPicker',
        route: '/emojipicker',
        since: '22.19',
        summary: 'Native emojis by category with a localized search, skin tones, frequently used emojis and a preview, in a keyboard accessible grid that draws only the visible rows.'
    },
    {
        id: 'diffviewer',
        name: 'DiffViewer',
        route: '/diffviewer',
        since: '22.19',
        summary: 'Compare two texts side by side or unified, with word highlights, collapsed unchanged lines, JSON mode, syntax highlighting and an accept or reject review of AI suggestions.'
    },
    {
        id: 'treemap',
        name: 'Treemap',
        route: '/treemap',
        since: '22.19',
        summary: 'Hierarchical data as nested rectangles with drill down, a breadcrumb, colors by group or by value with readable text on every tile, and keyboard navigation as a tree.'
    },
    {
        id: 'heatmap',
        name: 'Heatmap',
        route: '/heatmap',
        since: '22.19',
        summary: 'A matrix of values colored on a sequential or diverging scale, in pure SVG, with a legend, values, tooltips and a keyboard navigable grid for screen readers.'
    },
    {
        id: 'calendarheatmap',
        name: 'CalendarHeatmap',
        route: '/calendarheatmap',
        since: '22.19',
        summary: 'A year or a range of days in columns of weeks, like a contribution graph, colored from the primary palette, with localized labels, tooltips and keyboard navigation.'
    },
    {
        id: 'mediaplayer',
        name: 'MediaPlayer',
        route: '/mediaplayer',
        since: '22.19',
        summary: 'A video and audio player with accessible custom controls: seek slider with chapters, volume, speed, captions drawn above the controls, Picture-in-Picture, fullscreen and keyboard shortcuts.'
    },
    {
        id: 'imageeditor',
        name: 'ImageEditor',
        route: '/imageeditor',
        since: '22.16',
        summary: 'Edit photos in the browser: crop, rotate, resize, color adjustments, filters and annotations, with undo and redo, keyboard and touch support, and the result as a Blob.'
    },
    {
        id: 'filemanager',
        name: 'FileManager',
        route: '/filemanager',
        since: '22.16',
        summary: 'A file explorer for your own backend: folder tree, details, list and grid views, drag and drop, uploads with progress and full keyboard support.'
    },
    {
        id: 'inlineaiassist',
        name: 'InlineAIAssist',
        route: '/inlineaiassist',
        since: '22.16',
        summary: 'Rewrite the selected text of any field with AI: improve, fix, shorten, change the tone or your own instructions, streamed into a preview and undone with Ctrl+Z.'
    },
    {
        id: 'smartpastebutton',
        name: 'SmartPasteButton',
        route: '/smartpastebutton',
        since: '22.16',
        summary: 'Fill a reactive, template-driven or Signal Forms form from the clipboard with AI, with checked and converted values, a preview and announced results.'
    },
    {
        id: 'smarttextarea',
        name: 'SmartTextarea',
        route: '/smarttextarea',
        since: '22.16',
        summary: 'Ghost-text sentence completion in a textarea from a role, a context and phrases, accepted with Tab, with IME support and screen reader announcements.'
    },
    {
        id: 'formbuilder',
        name: 'FormBuilder',
        route: '/formbuilder',
        since: '22.16',
        summary: 'A visual form editor: a palette of field types, drag and drop or keyboard reordering, properties, validation and conditions, steps, undo and JSON export.'
    },
    {
        id: 'formrenderer',
        name: 'FormRenderer',
        route: '/formrenderer',
        since: '22.16',
        summary: 'Forms from a plain JSON schema: every library control inside FormField, validation, conditional fields, sections, columns, steps and repeatable groups.'
    },
    {
        id: 'sparkline',
        name: 'Sparkline',
        route: '/sparkline',
        since: '22.14',
        summary: 'Word-sized line, area, bar, win-loss and bullet charts in pure SVG for tables and KPIs, rendered on the server, with tooltips and a spoken summary.'
    },
    {
        id: 'speechtotextbutton',
        name: 'SpeechToTextButton',
        route: '/speechtotextbutton',
        since: '22.14',
        summary: 'Voice dictation into any input, textarea or Chat composer with the speech recognition of the browser, live interim text and a pluggable engine.'
    },
    {
        id: 'stampdesigner',
        name: 'StampDesigner',
        route: '/stampdesigner',
        since: '22.14',
        summary: 'Design company and official rubber stamps with curved texts that always fit, a live SVG preview, a worn ink look and PNG or SVG downloads.'
    },
    {
        id: 'barcode',
        name: 'Barcode',
        route: '/barcode',
        since: '22.14',
        summary: 'Retail and logistics barcodes as crisp SVG: Code 128, EAN, UPC, Code 39, ITF-14 and Codabar, with check digits, validation and PNG or SVG export.'
    },
    {
        id: 'progresscircle',
        name: 'ProgressCircle',
        route: '/progresscircle',
        since: '22.14',
        summary: 'Task progress as a ring that fills up, with the value, an icon or "3/5" in its center, segments for steps, severities and an indeterminate mode.'
    },
    {
        id: 'formfield',
        name: 'FormField',
        route: '/formfield',
        since: '22.14',
        summary: 'Label, hint and localized error messages for any control, from Reactive, template-driven or Signal Forms, wired for screen readers without an id to write.'
    },
    {
        id: 'map',
        name: 'Map',
        route: '/map',
        since: '22.14',
        summary: 'Interactive OpenStreetMap maps with markers, Angular popups and a list of the places, on Leaflet loaded only where a map is shown, with no API key.'
    },
    {
        id: 'filterbuilder',
        name: 'FilterBuilder',
        route: '/filterbuilder',
        since: '22.14',
        summary: 'A query builder for nested AND / OR conditions, with typed operators and editors, a JSON value and in-memory filtering of any array.'
    },
    {
        id: 'gauge',
        name: 'Gauge',
        route: '/gauge',
        since: '22.14',
        summary: 'A read-only SVG meter as an arc, a dial with a needle or a linear bar, with colored ranges, a scale and smooth transitions, rendered on the server.'
    },
    {
        id: 'diagram',
        name: 'Diagram',
        route: '/diagram',
        since: '22.14',
        summary: 'A node-based flow editor for workflows and automations: custom nodes, drag to connect, pan, zoom and a minimap, all usable with the keyboard.'
    },
    {
        id: 'pdfviewer',
        name: 'PdfViewer',
        route: '/pdfviewer',
        since: '22.14',
        summary: 'PDF documents in the page with pdf.js: pages drawn on demand, searchable text for screen readers, zoom, rotation and protected files.'
    },
    {
        id: 'chat',
        name: 'Chat',
        route: '/chat',
        since: '22.11',
        summary: 'An accessible AI conversation UI: streamed Markdown answers, a stop button, attachments and message actions, for any model or backend.'
    },
    {
        id: 'phoneinput',
        name: 'PhoneInput',
        route: '/phoneinput',
        since: '22.11',
        summary: 'International phone numbers with a searchable country list, formatting as you type and E.164 values, with no dependency required.'
    },
    {
        id: 'signaturepad',
        name: 'SignaturePad',
        route: '/signaturepad',
        since: '22.11',
        summary: 'Handwritten signatures with a mouse, pen or finger, smooth pressure-sensitive strokes and a typed alternative, as PNG, SVG or points.'
    },
    {
        id: 'jsonviewer',
        name: 'JsonViewer',
        route: '/jsonviewer',
        since: '22.11',
        summary: 'Inspect any JSON as an accessible tree: search, copy paths and values, and open 10,000-item arrays without a freeze.'
    },
    {
        id: 'copybutton',
        name: 'CopyButton',
        route: '/copybutton',
        since: '22.11',
        summary: 'Copy any value, async result or element text to the clipboard, with a rich HTML copy, visual feedback and screen reader announcements.'
    },
    {
        id: 'markdown',
        name: 'Markdown',
        route: '/markdown',
        since: '22.10',
        summary: 'GitHub-flavoured Markdown and streamed AI answers, correct while they stream, cheap to update, rendered on the server, sanitized and accessible.'
    },
    {
        id: 'commandpalette',
        name: 'CommandPalette',
        route: '/commandpalette',
        since: '22.10',
        summary: 'A command menu opened with Ctrl+K or ⌘K, with fuzzy search, groups, nested pages and full keyboard support.'
    },
    {
        id: 'qrcode',
        name: 'QRCode',
        route: '/qrcode',
        since: '22.10',
        summary: 'Crisp QR codes rendered on the server, with a logo, styled modules, an expired state and PNG or SVG export, with no dependency.'
    },
    {
        id: 'dashboardgrid',
        name: 'DashboardGrid',
        route: '/dashboardgrid',
        since: '22.10',
        summary: 'Drag-and-drop, resizable dashboards that render on the server, work with the keyboard alone and need no dependency.'
    },
    {
        id: 'imagecropper',
        name: 'ImageCropper',
        route: '/imagecropper',
        since: '22.10',
        summary: 'Crop, zoom and rotate images with the mouse, a finger or the keyboard, and get the result as a Blob, with no dependency.'
    },
    {
        id: 'infinitescroll',
        name: 'InfiniteScroll',
        route: '/infinitescroll',
        since: '22.10',
        summary: 'Load the next page of any list when its end comes into view, with a load more fallback for the keyboard.'
    },
    {
        id: 'scheduler',
        name: 'Scheduler',
        route: '/scheduler',
        since: '22.8',
        summary: 'A free, MIT event calendar: month, week, day and agenda views with drag and drop, and no calendar library underneath.'
    },
    {
        id: 'richtexteditor',
        name: 'RichTextEditor',
        route: '/richtexteditor',
        since: '22.8',
        summary: 'A modern, accessible rich text editor built on Tiptap and ProseMirror, free and MIT.'
    },
    {
        id: 'mention',
        name: 'Mention',
        route: '/mention',
        since: '22.8',
        summary: '@users, #tags and /commands suggested while typing, in a textarea or a single-line input.'
    },
    {
        id: 'kanban',
        name: 'Kanban',
        route: '/kanban',
        since: '22.8',
        summary: 'A free, accessible task board: drag cards between columns with the mouse, touch or keyboard, with WIP limits and drop rules.'
    },
    {
        id: 'inputchips',
        name: 'InputChips',
        route: '/inputchips',
        since: '22.8',
        summary: 'Type tags, keywords or emails as chips, without suggestions, with separators, limits and validation built in.'
    },
    {
        id: 'tour',
        name: 'Tour',
        route: '/tour',
        since: '22.8',
        summary: 'Guided onboarding tours: a spotlight on each step and an accessible card that explains it.'
    },
    {
        id: 'fileinput',
        name: 'FileInput',
        route: '/fileinput',
        since: '22.2',
        summary: 'Select, validate and upload files, from the file picker, by drag and drop, folders included, or by pasting a screenshot. Each file gets its own request, progress, cancel and retry.'
    }
];

/** Names of the components added since the fork, marked with a New badge in the menu and the indexes. */
export const NEW_COMPONENT_NAMES: readonly string[] = NEW_COMPONENTS.map((component) => component.name);
