import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { TagModule } from '@exhaustive-ui/core/tag';
import { TimelineModule } from '@exhaustive-ui/core/timeline';

@Component({
    standalone: true,
    imports: [CommonModule, TagModule, TimelineModule],
    template: `
        <div>
            <div class="doc-intro">
                <h1>Roadmap</h1>
                <p>
                    This community fork is meant to provide a MIT sustainable version of the now closed-source PrimeNG library. Priorities are fixing bugs and providing new versions to match major angular version compatibility. Feature requests will
                    be triaged but implemented only with the help of community contributions.
                </p>
            </div>

            <div class="card mt-8">
                <p-timeline [value]="events" align="alternate" class="customized-timeline">
                    <ng-template #content let-event>
                        <div class="p-4 mb-4 border rounded-xl shadow-xs bg-surface-0 dark:bg-surface-900 border-surface-200 dark:border-surface-800">
                            <div class="flex items-center gap-2 mb-2">
                                <h2 class="text-xl font-semibold m-0">{{ event.title }}</h2>
                                <p-tag *ngIf="event.shipped" value="Shipped" severity="success" />
                            </div>
                            <p *ngIf="event.description" class="text-surface-600 dark:text-surface-400 m-0">{{ event.description }}</p>
                            <ul *ngIf="event.features" class="mt-2 mb-0 list-inside list-disc text-surface-600 dark:text-surface-400">
                                <li *ngFor="let feature of event.features" class="mb-1">{{ feature }}</li>
                            </ul>
                            <a *ngIf="event.link" [href]="event.link" target="_blank" rel="noopener" class="mt-3 inline-block text-primary hover:underline">View milestone</a>
                        </div>
                    </ng-template>
                </p-timeline>
            </div>
        </div>
    `
})
export class RoadmapDemo {
    events: any[];

    constructor(
        private titleService: Title,
        private metaService: Meta
    ) {
        this.titleService.setTitle('Roadmap - ExhaustiveUI');
        this.metaService.updateTag({ name: 'description', content: 'ExhaustiveUI Roadmap' });

        this.events = [
            {
                title: 'v22 alpha',
                shipped: true,
                features: [
                    'Forked from Optimus UI, rebranded as ExhaustiveUI',
                    'Angular v22, versions aligned on Angular majors',
                    'Whole library on the Signals API: signal inputs, model() and signal queries',
                    'OnPush change detection and built-in control flow',
                    'ng update migrations for removed and renamed inputs',
                    'npm packages published with provenance'
                ],
                link: 'https://github.com/e-xiste/exhaustive-ui/releases'
            },
            {
                title: 'v22 release candidate',
                shipped: true,
                features: [
                    'Fixes for the inherited high- and medium-severity bugs, each with a regression test',
                    'Fixes for 108 inherited low-severity bugs',
                    'Tailwind CSS v4 plugin, docs site and PrimeFlex migration',
                    'PassThrough attributes rendered on the server and styles inside Shadow DOM hosts',
                    'Every remaining inherited bug report reproduced in a real browser test: about 85 fixed',
                    'Public API cleaned up before the freeze, with ng update migrations',
                    'Small and large form fields inside FloatLabel and IftaLabel, Signal Forms examples'
                ],
                link: 'https://github.com/e-xiste/exhaustive-ui/releases'
            },
            {
                title: 'v22 stable',
                shipped: true,
                features: [
                    'ExhaustiveUI 22.0.0, the first stable release of the fork',
                    'Public API frozen for the v22 line: minor releases add features without breaking changes',
                    'Migration guide to v22, from an ExhaustiveUI prerelease, PrimeNG v21 or Optimus UI',
                    'Nine ng update migrations, each reporting what it leaves for review',
                    'Migration guides and schematics from PrimeNG v21 and from Optimus UI v2 (22.0.1)',
                    'Simpler SelectButton and ToggleButton design (22.1.0)'
                ],
                link: 'https://github.com/e-xiste/exhaustive-ui/releases/tag/v22.0.0'
            },
            {
                title: 'v22 minor releases',
                features: [
                    'FileInput, a new component to select, validate and upload files, with list, images and avatar variants',
                    'Tour, a new component for guided onboarding tours, with a spotlight on each step and an accessible card',
                    'InputChips, a new component to type free-text values as chips, with separators, limits and validation',
                    'Mention, a new component that suggests users, tags or commands after @, # or / in a textarea or an input',
                    'CommandPalette, a new command menu opened with Ctrl+K or ⌘K, with fuzzy search, groups, nested pages and recent commands',
                    'Scheduler, a free event calendar with month, week, day and agenda views, drag and drop and keyboard editing',
                    'RichTextEditor, a new rich text editor built on Tiptap, with an accessible themed toolbar, HTML or JSON values and a character limit',
                    'Kanban, a free task board with work in progress limits, drop rules and keyboard and screen reader dragging',
                    'QRCode, a new component that draws QR codes as SVG or canvas, with a logo, module styles, an expired status and PNG or SVG downloads',
                    'InfiniteScroll, a directive that loads the next page of any list when its end comes into view, up or down, with a keyboard friendly load more fallback',
                    'DashboardGrid, a free dashboard layout with draggable and resizable tiles, responsive layouts and keyboard and screen reader editing',
                    'ImageCropper, a dependency-free image cropper with zoom, rotation, round crops and keyboard support, that gives the result as a Blob',
                    'Markdown, a new component that renders GitHub flavoured Markdown and streamed AI answers, with highlighted code blocks and a copy button',
                    'CopyButton, a new button and directive that copy a value, an async result or the text of an element, with a rich HTML copy, feedback and announcements',
                    'PhoneInput, a form control for international phone numbers with a searchable country list, formatting as you type and built-in or libphonenumber-js validation',
                    'JsonViewer, a new read-only JSON tree with search, copy of values and paths, JSON text parsing and paging of large arrays',
                    'SignaturePad, a dependency-free signature pad with smooth pressure-sensitive strokes, undo and redo, a typed alternative and PNG, SVG or points values',
                    'StampDesigner, a dependency-free editor of company and official rubber stamps with curved texts that always fit, a live SVG preview and PNG or SVG downloads',
                    'Chat, a new accessible conversation UI for AI assistants, with streamed Markdown answers, a stop button, attachments, message actions and history loaded on scroll',
                    'Heatmap and CalendarHeatmap, two new SVG charts: a matrix of values on a sequential or diverging color scale, and a year of days in weeks like a contribution graph, both keyboard navigable grids for screen readers',
                    'Sparkline, a word-sized SVG chart for tables and KPI cards: line, area, bar, win-loss and bullet, with markers, a reference line, a tooltip and a text summary for screen readers',
                    'InlineAIAssist, SmartPasteButton and SmartTextarea, three new AI-assisted components for rewriting a selection, filling a form from the clipboard and completing sentences, with any model through a small adapter to your own backend',
                    'SpeechToTextButton, a new voice dictation button that writes into inputs, textareas and the Chat composer with the speech recognition of the browser or your own engine',
                    'Excel export: a dependency-free xlsx utility with typed cells, dates, number formats and several sheets, and exportExcel() on Table',
                    'Barcode, a dependency-free linear barcode component for Code 128, EAN, UPC, Code 39, ITF-14 and Codabar, with check digits, validation errors and PNG or SVG downloads',
                    'ProgressCircle, a new circular progress indicator with the value or any content in its center, segments for steps, severities, sizes and an indeterminate mode',
                    'FormField, a new wrapper that gives any control a label, a hint and localized error messages from Reactive, template-driven or Signal Forms, wired for screen readers without ids',
                    'Map, a new interactive map of OpenStreetMap places on Leaflet, an optional peer dependency, with popups rendered by Angular, a list of the places and no API key',
                    'FilterBuilder, a new query builder for nested AND / OR conditions, with typed operators and editors, a serializable value and in-memory filtering',
                    'Gauge, a new read-only SVG meter drawn as an arc, a dial with a needle or a linear bar, with colored ranges, a scale and a center template',
                    'Diagram, a dependency-free node-based flow editor for workflows, with custom nodes, connection handles, a pannable and zoomable canvas, a minimap and keyboard and screen reader editing',
                    'DateRangePicker, a new date range picker with two months side by side, presets such as Today, Last 7 days or Last month, typed ranges and announcements of the selected range',
                    'PdfViewer, a new PDF reader built on pdf.js, an optional dependency, with lazily drawn pages, selectable and searchable text, zoom, rotation, protected files and an accessible toolbar',
                    'ImageEditor, a dependency-free photo editor with crop, rotation, resize, adjustments, filters and annotations, non-destructive edits with undo and redo, and a keyboard operable toolbar',
                    'FileManager, a file explorer bound to your own backend through a provider, with a folder tree, details, list and grid views, drag and drop, uploads and full keyboard support',
                    'MediaPlayer, a dependency-free video and audio player with accessible custom controls, captions and chapters from WebVTT, playback speed, Picture-in-Picture, fullscreen and keyboard shortcuts',
                    'FormRenderer, schema-driven forms from plain JSON with every control inside FormField, validation, conditions, sections, columns, steps and repeatable groups',
                    'FormBuilder, a visual form editor with a palette, drag and drop or keyboard reordering, properties, conditions, steps, undo and JSON export',
                    'AnimatedNumber, a dependency-free animated number for KPIs and prices: digits that roll to the new value or a count-up, Intl formatting for currencies, percents and compact numbers, and a screen reader text that always holds the final value',
                    'CookieConsent, a consent banner where rejecting is as easy as accepting, with preferences per purpose, consent-gated content and scripts, a revisioned record and Google consent mode v2',
                    'EmojiPicker, a new emoji picker with categories, a localized search, skin tones, frequently used emojis and a preview, in a keyboard accessible grid fed by emojibase-data, an optional dependency, or your own data',
                    'DiffViewer, a dependency-free text and code diff with split and unified views, word highlights, collapsed regions, a JSON mode and an accept or reject review of AI suggestions',
                    'Spreadsheet, a dependency-free spreadsheet with an Excel compatible formula engine, suggestions and colored references, rows and columns virtualized for 100,000 rows, frozen panes, clipboard interoperability with Excel and Google Sheets, fill, undo, and .xlsx and .csv import and export',
                    'Gantt, a dependency-free project planning chart with summary tasks, milestones, the four dependency types with lags, automatic scheduling on a working calendar, the critical path, drag and keyboard editing, undo, 10,000 virtualized tasks, and PNG and Excel exports',
                    'PivotGrid, a dependency-free pivot table with a drag and drop field panel and keyboard equivalents, custom aggregates, subtotals, date grouping, filters, sorting by value, drill-down, a heat map, 100,000 records and an Excel export',
                    'DockLayout, a workspace whose panels the user arranges in tabs, splits, floating windows and edges with the pointer, by touch or with the keyboard, keeping the content of every panel when it moves, with a layout saved as plain JSON',
                    'CodeEditor, a code editor for forms built on CodeMirror 6 and loaded on demand, with JSON, SQL, TypeScript, HTML, CSS and Markdown, completion from a SQL or a JSON schema, synchronous and asynchronous validation, search and replace, formatting, and AI proposals reviewed as added and removed lines',
                    'Treemap, a dependency-free hierarchical chart with drill down, a breadcrumb, colors by group or by value with readable text on every tile, and keyboard and screen reader navigation as a tree',
                    'Signal Forms: no invalid style before the user interacts with a field',
                    'The inherited bugs that need a redesign: virtual lists taller than the browser limit, TreeTable rows with frozen columns, overlay width with virtual scroll',
                    'Feedback and bug reports on 22.0.0',
                    'Documentation code modernization'
                ]
            },
            {
                title: 'v23',
                features: ['A matching major for Angular 23, with ng update migrations', 'Feature requests triaged with the community']
            }
        ];
    }
}
