import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChildren } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AIAssistAdapter, fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { AnimatedNumber, AnimatedNumberFormat } from '@exhaustive-ui/core/animatednumber';
import { Button } from '@exhaustive-ui/core/button';
import { CalendarHeatmap, CalendarHeatmapDatum } from '@exhaustive-ui/core/calendarheatmap';
import { CodeEditorModule, CodeEditorSqlSchema } from '@exhaustive-ui/core/codeeditor';
import { DiffViewer } from '@exhaustive-ui/core/diffviewer';
import { DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { EmojiPicker, EmojiPickerLoader, EmojiPickerSelectEvent } from '@exhaustive-ui/core/emojipicker';
import { GanttColumn, GanttDependency, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { MediaPlayer, MediaPlayerSource, MediaPlayerTrack } from '@exhaustive-ui/core/mediaplayer';
import { PivotField, PivotGridModule, PivotLayout } from '@exhaustive-ui/core/pivotgrid';
import { SpreadsheetColumn, SpreadsheetData, SpreadsheetModule } from '@exhaustive-ui/core/spreadsheet';
import { Textarea } from '@exhaustive-ui/core/textarea';
import { Treemap, TreemapNode } from '@exhaustive-ui/core/treemap';
import { HomeCodeCard } from './codecard.component';
import { NEW_COMPONENTS, NewComponent } from './newcomponents.data';

type ShowcaseId = 'docklayout' | 'codeeditor' | 'pivotgrid' | 'gantt' | 'spreadsheet' | 'diffviewer' | 'mediaplayer' | 'emojipicker' | 'treemap' | 'calendarheatmap' | 'animatednumber';

interface Snippet {
    fileName: string;
    language: 'html' | 'ts';
    code: string;
}

interface ShowcaseTab {
    id: ShowcaseId;
    component: NewComponent;
    description: string;
    snippets: Snippet[];
}

interface Kpi {
    title: string;
    format: AnimatedNumberFormat;
    suffix?: string;
}

const component = (id: string): NewComponent => {
    const found = NEW_COMPONENTS.find((entry) => entry.id === id);
    if (!found) throw new Error(`Unknown component ${id}`);
    return found;
};

/** The tabs of the showcase, with the snippets of their right column: written against the real inputs and outputs. */
const TABS: ShowcaseTab[] = [
    {
        id: 'docklayout',
        component: component('docklayout'),
        description:
            'A workspace whose panels the user arranges: drag a tab to split a group, float a panel or minimize it to an edge. What is inside a panel stays as it was, wherever it goes. Every move is also in a menu and works from the keyboard.',
        snippets: [
            {
                fileName: 'support.component.html',
                language: 'html',
                code: `<p-dock-layout [(layout)]="layout" stateKey="support">
  <ng-template pDockPanel="inbox" header="Inbox">
    <app-inbox />
  </ng-template>
  <ng-template pDockPanel="reply" header="Reply">
    <app-reply />
  </ng-template>
  <ng-template pDockPanel="order" header="Order">
    <app-order />
  </ng-template>
</p-dock-layout>`
            },
            {
                fileName: 'support.component.ts',
                language: 'ts',
                code: `// Plain JSON: save it, restore it, offer presets.
layout = signal<DockLayoutState | undefined>({
  version: 1,
  root: {
    direction: 'row',
    sizes: [0.4, 0.6],
    children: [
      { panels: ['inbox'] },
      { panels: ['reply', 'order'] }
    ]
  }
});`
            }
        ]
    },
    {
        id: 'codeeditor',
        component: component('codeeditor'),
        description:
            'A code editor that is a form field: completion from your data or a schema, problems explained in the language of the user, search and formatting. Ask AI proposes added and removed lines, and only Apply writes them. CodeMirror is loaded only when an editor is shown.',
        snippets: [
            {
                fileName: 'report.component.html',
                language: 'html',
                code: `<p-code-editor
  [(value)]="query"
  language="sql"
  [sqlSchema]="schema"
  [aiAssist]="adapter"
  ariaLabel="Report query"
/>`
            },
            {
                fileName: 'report.component.ts',
                language: 'ts',
                code: `// Tables and columns are suggested as you type.
schema: CodeEditorSqlSchema = {
  orders: ['id', 'customer_id', 'total', 'status'],
  customers: ['id', 'name', 'country']
};
// Your model, behind your own endpoint.
adapter: AIAssistAdapter = {
  complete: (request) => this.ai.suggest(request)
};`
            }
        ]
    },
    {
        id: 'pivotgrid',
        component: component('pivotgrid'),
        description:
            'Flat records summarized in a cross table: rows and columns grouped by fields, subtotals and grand totals, sums, averages, distinct counts or your own aggregate, values shown as shares, a heat map. Fields move between zones with the mouse or the keyboard; virtualized, with an Excel export and no dependency.',
        snippets: [
            {
                fileName: 'sales.component.html',
                language: 'html',
                code: `<p-pivot-grid
  [data]="sales"
  [fields]="fields"
  [(layout)]="layout"
  (drillDown)="open($event.records)"
/>`
            },
            {
                fileName: 'sales.component.ts',
                language: 'ts',
                code: `fields: PivotField[] = [
  { name: 'region', header: 'Region' },
  { name: 'quarter', header: 'Quarter' },
  { name: 'revenue', header: 'Revenue', type: 'number' }
];
layout = signal<PivotLayout>({
  rows: ['region'],
  columns: ['quarter'],
  values: [{ field: 'revenue', aggregate: 'sum' }]
});`
            }
        ]
    },
    {
        id: 'gantt',
        component: component('gantt'),
        description:
            'A project plan with summary tasks, milestones and the four dependency types: drag a bar and its successors move along a working calendar, the critical path shows what sets the end date. Every drag has a keyboard equivalent; undo, PNG and Excel exports, with no dependency.',
        snippets: [
            {
                fileName: 'plan.component.html',
                language: 'html',
                code: `<p-gantt
  [(tasks)]="tasks"
  [dependencies]="links"
  [calendar]="{ holidays }"
  [showCriticalPath]="true"
  (taskChange)="save($event.task)"
/>`
            },
            {
                fileName: 'plan.component.ts',
                language: 'ts',
                code: `// Successors are placed by the scheduler.
const start = new Date(2027, 0, 4);
tasks = signal<GanttTask[]>([
  { id: 'design', name: 'Design', start, duration: 6 },
  { id: 'build', name: 'Build', start, duration: 10 },
  { id: 'launch', name: 'Launch', start, type: 'milestone' }
]);
links: GanttDependency[] = [
  { id: 1, from: 'design', to: 'build' },
  { id: 2, from: 'build', to: 'launch', lag: 1 }
];`
            }
        ]
    },
    {
        id: 'spreadsheet',
        component: component('spreadsheet'),
        description:
            'A spreadsheet with Excel-compatible formulas: function suggestions as you type, references picked with a click, only the cells that depend on a change recalculated. Copy and paste with Excel and Google Sheets, undo, and .xlsx and .csv files, with no dependency.',
        snippets: [
            {
                fileName: 'budget.component.html',
                language: 'html',
                code: `<p-spreadsheet
  [(data)]="budget"
  [columns]="columns"
  [frozenRows]="1"
  fileName="budget-2027"
  (cellChange)="save($event)"
/>`
            },
            {
                fileName: 'budget.component.ts',
                language: 'ts',
                code: `// Formulas are texts that start with =, as in Excel.
budget = signal<SpreadsheetData>([
  ['Search', 12400, 13100, '=SUM(B1:C1)'],
  ['Social', 8000, 9200, '=SUM(B2:C2)'],
  ['Total', '=SUM(B1:B2)', '=SUM(C1:C2)', '=SUM(D1:D2)']
]);`
            }
        ]
    },
    {
        id: 'diffviewer',
        component: component('diffviewer'),
        description: 'Two versions of a text side by side or unified, with the changed words highlighted and the unchanged lines collapsed. In review mode, each change can be accepted or rejected, for example the edits of a model.',
        snippets: [
            {
                fileName: 'review.component.html',
                language: 'html',
                code: `<p-diff-viewer
  [oldValue]="draft"
  [newValue]="suggestion"
  review
  oldTitle="Before"
  newTitle="After"
  (hunkAccept)="onHunkAccept($event)"
  (resultChange)="result.set($event)"
/>`
            },
            {
                fileName: 'review.component.ts',
                language: 'ts',
                code: `// Accepted changes are applied, the others keep the old text.
onHunkAccept(event: DiffViewerHunkEvent) {
  console.log(\`Change \${event.index + 1} accepted\`);
}`
            }
        ]
    },
    {
        id: 'mediaplayer',
        component: component('mediaplayer'),
        description: 'A video and audio player with its own controls on top of the native element: seek bar, volume, speed, captions, Picture-in-Picture and fullscreen, all reachable from the keyboard.',
        snippets: [
            {
                fileName: 'tutorial.component.html',
                language: 'html',
                code: `<p-media-player
  [sources]="sources"
  [tracks]="tracks"
  poster="/media/poster.jpg"
  ariaLabel="Tutorial"
/>`
            },
            {
                fileName: 'tutorial.component.ts',
                language: 'ts',
                code: `sources: MediaPlayerSource[] = [
  { src: '/media/tutorial.webm', type: 'video/webm' },
  { src: '/media/tutorial.mp4', type: 'video/mp4' }
];
tracks: MediaPlayerTrack[] = [
  { kind: 'captions', src: '/media/en.vtt', srclang: 'en',
    label: 'English', default: true }
];`
            }
        ]
    },
    {
        id: 'emojipicker',
        component: component('emojipicker'),
        description: 'Native emojis by category, with a search by name and shortcode, skin tones and the emojis used most. The data is loaded per locale only when a picker is shown.',
        snippets: [
            {
                fileName: 'reactions.component.html',
                language: 'html',
                code: `<p-emoji-picker
  [columns]="8"
  (emojiSelect)="react($event.unicode)"
/>`
            },
            {
                fileName: 'app.config.ts',
                language: 'ts',
                code: `// emojibase-data, imported per locale in the browser.
providers: [
  provideEmojiPicker({ loader: emojibase() })
]`
            }
        ]
    },
    {
        id: 'treemap',
        component: component('treemap'),
        description: 'A hierarchy drawn as nested rectangles sized by value. Click a group to drill down, and use the breadcrumb or the keyboard to move back up.',
        snippets: [
            {
                fileName: 'disk.component.html',
                language: 'html',
                code: `<p-treemap
  [value]="folders"
  [valueFormatter]="megabytes"
  ariaLabel="Disk usage"
  (drill)="path = $event.path"
/>`
            },
            {
                fileName: 'disk.component.ts',
                language: 'ts',
                code: `folders: TreemapNode[] = [
  { label: 'src', children: [
    { label: 'app', value: 9.2 },
    { label: 'assets', value: 18.5 }
  ] },
  { label: 'dist', value: 28.4 }
];`
            }
        ]
    },
    {
        id: 'calendarheatmap',
        component: component('calendarheatmap'),
        description: 'One value per day over a year, in columns of weeks, with month and day labels in the language of the page. Each day has a tooltip, and the arrow keys move from day to day.',
        snippets: [
            {
                fileName: 'activity.component.html',
                language: 'html',
                code: `<p-calendar-heatmap
  [data]="commits"
  [year]="2026"
  [valueFormatter]="format"
  (dayClick)="open($event.day.date)"
/>`
            },
            {
                fileName: 'activity.component.ts',
                language: 'ts',
                code: `commits: CalendarHeatmapDatum[] = [
  { date: '2026-03-02', value: 4 },
  { date: '2026-03-03', value: 9 }
];
format = (value: number) => \`\${value} commits\`;`
            }
        ]
    },
    {
        id: 'animatednumber',
        component: component('animatednumber'),
        description: 'Numbers that roll digit by digit or count up when their value changes, formatted with Intl. With reduced motion, the new value is shown at once.',
        snippets: [
            {
                fileName: 'kpi.component.html',
                language: 'html',
                code: `<p-animated-number
  [value]="revenue()"
  [format]="{ style: 'currency', currency: 'EUR' }"
  locale="en-US"
/>`
            },
            {
                fileName: 'kpi.component.ts',
                language: 'ts',
                code: `// Set the signal: the digits roll to the new value.
revenue = signal(48_200);
refresh() {
  this.revenue.set(52_940);
}`
            }
        ]
    }
];

/** "New in the library": a tab per recent component, with a live demo and the code it takes. */
@Component({
    selector: 'showcase-section',
    standalone: true,
    imports: [RouterModule, AnimatedNumber, Button, CalendarHeatmap, CodeEditorModule, DiffViewer, DockLayoutModule, EmojiPicker, GanttModule, MediaPlayer, PivotGridModule, SpreadsheetModule, Textarea, Treemap, HomeCodeCard],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <section class="home-section home-showcase" aria-labelledby="showcase-title">
            <header class="home-section-header home-center">
                <h2 id="showcase-title" class="home-h2">New in the library</h2>
                <p>{{ total }} recent components, with the same theming, accessibility and Signals API as the rest of the library.</p>
            </header>

            <div class="home-tabs" role="tablist" aria-label="New components">
                @for (tab of tabs; track tab.id; let index = $index) {
                    <button
                        #tabButton
                        type="button"
                        role="tab"
                        class="home-tab"
                        [id]="'showcase-tab-' + tab.id"
                        [class.is-active]="active() === tab.id"
                        [attr.aria-selected]="active() === tab.id"
                        [attr.aria-controls]="'showcase-panel'"
                        [tabIndex]="active() === tab.id ? 0 : -1"
                        (click)="select(tab.id)"
                        (keydown)="onTabKeydown($event, index)"
                    >
                        {{ tab.component.name }}
                    </button>
                }
            </div>

            @for (tab of tabs; track tab.id) {
                @if (active() === tab.id) {
                    <div id="showcase-panel" class="home-card home-showcase-panel" role="tabpanel" [attr.aria-labelledby]="'showcase-tab-' + tab.id" tabindex="-1">
                        <div class="home-showcase-main">
                            <div class="home-showcase-intro">
                                <h3>{{ tab.component.name }}</h3>
                                <p>{{ tab.description }}</p>
                            </div>
                            @defer (on viewport) {
                                <div class="home-showcase-demo">
                                    @switch (tab.id) {
                                        @case ('docklayout') {
                                            <p-dock-layout [(layout)]="desk" [stackBelow]="480" ariaLabel="Support desk">
                                                <ng-template pDockPanel="inbox" header="Inbox" [badge]="deskMessages.length">
                                                    <ul class="list-none m-0 p-3 flex flex-col gap-3 text-sm">
                                                        @for (message of deskMessages; track message.from) {
                                                            <li>
                                                                <span class="block font-medium">{{ message.from }}</span>
                                                                <span class="block text-muted-color">{{ message.subject }}</span>
                                                            </li>
                                                        }
                                                    </ul>
                                                </ng-template>
                                                <ng-template pDockPanel="reply" header="Reply">
                                                    <div class="p-3">
                                                        <label for="showcase-reply" class="block mb-2 text-sm">Reply to Nora Lind</label>
                                                        <textarea pTextarea id="showcase-reply" rows="3" class="w-full text-sm" placeholder="Type here, then move this panel"></textarea>
                                                    </div>
                                                </ng-template>
                                                <ng-template pDockPanel="notes" header="Notes"><p class="m-0 p-3 text-sm">Prefers a pickup point near the station.</p></ng-template>
                                                <ng-template pDockPanel="order" header="Order">
                                                    <dl class="m-0 p-3 grid grid-cols-2 gap-2 text-sm">
                                                        <dt class="text-muted-color">Order</dt>
                                                        <dd class="m-0">1042</dd>
                                                        <dt class="text-muted-color">Status</dt>
                                                        <dd class="m-0">On its way</dd>
                                                    </dl>
                                                </ng-template>
                                            </p-dock-layout>
                                        }
                                        @case ('codeeditor') {
                                            <p-code-editor [(value)]="query" language="sql" [sqlSchema]="querySchema" [aiAssist]="queryAdapter" ariaLabel="Report query" />
                                        }
                                        @case ('pivotgrid') {
                                            <p-pivot-grid
                                                [data]="pivotSales"
                                                [fields]="pivotFields"
                                                [(layout)]="pivotLayout"
                                                [showFieldPanel]="false"
                                                [showToolbar]="false"
                                                [showStatusBar]="false"
                                                [heatmap]="true"
                                                [rowHeaderWidth]="150"
                                                [columnWidth]="96"
                                                scrollHeight="100%"
                                                size="small"
                                                locale="en-US"
                                                ariaLabel="Revenue by region and quarter"
                                            />
                                        }
                                        @case ('gantt') {
                                            <p-gantt
                                                [(tasks)]="plan"
                                                [dependencies]="planLinks"
                                                [columns]="planColumns"
                                                [listWidth]="190"
                                                [showToolbar]="false"
                                                [showStatusBar]="false"
                                                [showCriticalPath]="true"
                                                scrollHeight="100%"
                                                size="small"
                                                locale="en-US"
                                                ariaLabel="Website relaunch plan"
                                            />
                                        }
                                        @case ('spreadsheet') {
                                            <p-spreadsheet [(data)]="sheet" [columns]="sheetColumns" [rowCount]="6" [colCount]="5" [showToolbar]="false" locale="en-US" size="small" fileName="budget-2027" ariaLabel="Marketing budget" />
                                        }
                                        @case ('diffviewer') {
                                            <p-diff-viewer
                                                [oldValue]="diffBefore"
                                                [newValue]="diffAfter"
                                                review
                                                oldTitle="Before"
                                                newTitle="After"
                                                [contextLines]="1"
                                                ariaLabel="Changes to profile.ts"
                                                (hunkAccept)="diffStatus.set('Change ' + ($event.index + 1) + ' accepted')"
                                                (hunkReject)="diffStatus.set('Change ' + ($event.index + 1) + ' rejected')"
                                            />
                                            <p class="home-showcase-status" aria-live="polite">{{ diffStatus() }}</p>
                                        }
                                        @case ('mediaplayer') {
                                            <div class="flex h-full items-center">
                                                <p-media-player class="w-full" [sources]="videoSources" [tracks]="videoTracks" poster="/demo/media/poster.jpg" ariaLabel="Test pattern clip with captions" />
                                            </div>
                                        }
                                        @case ('emojipicker') {
                                            <div class="flex h-full flex-wrap items-start justify-center gap-6">
                                                <p-emoji-picker [loader]="emojiLoader" [columns]="8" scrollHeight="14rem" ariaLabel="Emojis" (emojiSelect)="emoji.set($event)" />
                                                <div class="hidden min-w-32 flex-col gap-2 pt-2 sm:flex" aria-live="polite">
                                                    @if (emoji(); as choice) {
                                                        <span class="text-5xl leading-none">{{ choice.unicode }}</span>
                                                        <span class="text-sm">{{ choice.label }}</span>
                                                    } @else {
                                                        <span class="home-showcase-status">Choose an emoji</span>
                                                    }
                                                </div>
                                            </div>
                                        }
                                        @case ('treemap') {
                                            <p-treemap [value]="folders" [valueFormatter]="megabytes" height="320px" ariaLabel="Disk usage of a project" />
                                        }
                                        @case ('calendarheatmap') {
                                            <div class="flex h-full flex-col justify-center gap-6">
                                                <p-calendar-heatmap [data]="commits" [year]="2026" [cellSize]="7" [cellGap]="2" [valueFormatter]="commitFormat" locale="en-US" ariaLabel="Commits in 2026" />
                                                <ul class="home-showcase-kpis home-showcase-kpis-3">
                                                    @for (stat of commitStats; track stat.label) {
                                                        <li>
                                                            <span class="home-showcase-status">{{ stat.label }}</span>
                                                            <span class="text-2xl font-semibold">{{ stat.value }}</span>
                                                        </li>
                                                    }
                                                </ul>
                                            </div>
                                        }
                                        @case ('animatednumber') {
                                            <div class="flex h-full flex-col justify-center gap-6">
                                                <ul class="home-showcase-kpis">
                                                    @for (kpi of kpis; track kpi.title; let index = $index) {
                                                        <li>
                                                            <span class="home-showcase-status">{{ kpi.title }}</span>
                                                            <p-animated-number [value]="kpiValues()[index]" [format]="kpi.format" [suffix]="kpi.suffix" locale="en-US" class="text-3xl font-semibold" />
                                                        </li>
                                                    }
                                                </ul>
                                                <p-button class="self-center" label="Next month" severity="secondary" [outlined]="true" (onClick)="nextMonth()" />
                                            </div>
                                        }
                                    }
                                </div>
                            } @placeholder {
                                <div class="home-showcase-demo" aria-hidden="true"></div>
                            }
                            <a [routerLink]="tab.component.route" class="home-btn home-showcase-link">Explore {{ tab.component.name }}</a>
                        </div>
                        <div class="home-showcase-code">
                            @for (snippet of tab.snippets; track snippet.fileName) {
                                <home-code-card [fileName]="snippet.fileName" [code]="snippet.code" [language]="snippet.language" />
                            }
                        </div>
                    </div>
                }
            }
        </section>
    `
})
export class ShowcaseSection {
    private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');

    readonly tabs = TABS;

    readonly total = NEW_COMPONENTS.length;

    readonly active = signal<ShowcaseId>('docklayout');

    readonly deskMessages = [
        { from: 'Nora Lind', subject: 'Where is my parcel?' },
        { from: 'Paul Mercier', subject: 'Change of address' },
        { from: 'Aya Tanaka', subject: 'Invoice for March' }
    ];

    readonly desk = signal<DockLayoutState | undefined>({
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.38, 0.62],
            children: [{ panels: ['inbox'] }, { direction: 'column', sizes: [0.58, 0.42], children: [{ panels: ['reply', 'notes'] }, { panels: ['order'] }] }]
        }
    });

    readonly query = signal(`SELECT c.name, SUM(o.total) AS revenue
FROM orders o
JOIN customers c ON c.id = o.customer_id
GROUP BY c.name
ORDER BY revenue DESC;`);

    readonly querySchema: CodeEditorSqlSchema = { orders: ['id', 'customer_id', 'total', 'status'], customers: ['id', 'name', 'country'] };

    /** Answers offline: whatever is asked, it keeps the paid orders and the first ten customers. */
    readonly queryAdapter: AIAssistAdapter = fakeAIAssistAdapter({
        respond: ({ text }) => text.replace('customer_id\nGROUP', "customer_id\nWHERE o.status = 'paid'\nGROUP").replace('revenue DESC;', 'revenue DESC\nLIMIT 10;')
    });

    readonly pivotSales = pivotSales();

    readonly pivotFields: PivotField[] = [
        { name: 'region', header: 'Region' },
        { name: 'country', header: 'Country' },
        { name: 'quarter', header: 'Quarter', type: 'number', format: (quarter) => `Q${quarter}` },
        { name: 'revenue', header: 'Revenue', type: 'number', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } }
    ];

    readonly pivotLayout = signal<PivotLayout>({ rows: ['region', 'country'], columns: ['quarter'], values: [{ field: 'revenue', aggregate: 'sum' }] });

    readonly plan = signal<GanttTask[]>([
        { id: 'discovery', name: 'Discovery', start: planDay(0) },
        { id: 'interviews', name: 'Interviews', parent: 'discovery', start: planDay(0), duration: 4, progress: 100 },
        { id: 'brief', name: 'Brief approved', parent: 'discovery', start: planDay(0), type: 'milestone' },
        { id: 'design', name: 'Design', start: planDay(0) },
        { id: 'wireframes', name: 'Wireframes', parent: 'design', start: planDay(0), duration: 5, progress: 60 },
        { id: 'visual', name: 'Visual design', parent: 'design', start: planDay(0), duration: 6, progress: 10 },
        { id: 'build', name: 'Build', start: planDay(0) },
        { id: 'frontend', name: 'Front-end', parent: 'build', start: planDay(0), duration: 8 },
        { id: 'content', name: 'Content', parent: 'build', start: planDay(0), duration: 5 },
        { id: 'launch', name: 'Launch', start: planDay(0), type: 'milestone' }
    ]);

    readonly planColumns: GanttColumn[] = [
        { field: 'name', header: 'Task', width: 130 },
        { field: 'duration', header: 'Days', width: 52 }
    ];

    readonly planLinks: GanttDependency[] = [
        { id: 1, from: 'interviews', to: 'brief' },
        { id: 2, from: 'brief', to: 'wireframes' },
        { id: 3, from: 'wireframes', to: 'visual' },
        { id: 4, from: 'visual', to: 'frontend' },
        { id: 5, from: 'brief', to: 'content' },
        { id: 6, from: 'frontend', to: 'launch' },
        { id: 7, from: 'content', to: 'launch' }
    ];

    readonly sheetColumns: SpreadsheetColumn[] = [
        { header: 'Channel', width: 112 },
        { header: 'Q1', type: 'currency', currency: 'USD', format: { maximumFractionDigits: 0 }, width: 92 },
        { header: 'Q2', type: 'currency', currency: 'USD', format: { maximumFractionDigits: 0 }, width: 92 },
        { header: 'Total', type: 'currency', currency: 'USD', format: { maximumFractionDigits: 0 }, width: 100 },
        { header: 'Share', type: 'percent', format: { maximumFractionDigits: 1 }, width: 80 }
    ];

    readonly sheet = signal<SpreadsheetData>([
        ['Search', 12400, 13100, '=SUM(B1:C1)', '=D1/$D$5'],
        ['Social', 8000, 9200, '=SUM(B2:C2)', '=D2/$D$5'],
        ['Email', 2500, 2300, '=SUM(B3:C3)', '=D3/$D$5'],
        ['Events', 6000, 9500, '=SUM(B4:C4)', '=D4/$D$5'],
        ['Total', '=SUM(B1:B4)', '=SUM(C1:C4)', '=SUM(D1:D4)', '=SUM(E1:E4)']
    ]);

    readonly diffBefore = `import { load } from './api';

const user = await load(id);
if (user == null) {
  return;
}
show(user.name);
log('open', user.id);`;

    readonly diffAfter = `import { load, log } from './api';

const user = await load(id);
if (!user) return;
show(user.displayName);
log('open', user.id);`;

    readonly diffStatus = signal('');

    readonly videoSources: MediaPlayerSource[] = [
        { src: '/demo/media/sample.webm', type: 'video/webm' },
        { src: '/demo/media/sample.mp4', type: 'video/mp4' }
    ];

    readonly videoTracks: MediaPlayerTrack[] = [
        { kind: 'captions', src: '/demo/media/captions-en.vtt', srclang: 'en', label: 'English', default: true },
        { kind: 'subtitles', src: '/demo/media/captions-fr.vtt', srclang: 'fr', label: 'Français' }
    ];

    /** The emoji data and its loader are imported only when the picker is shown. */
    readonly emojiLoader: EmojiPickerLoader = async (locale) => (await import('@exhaustive-ui/core/emojipicker/emojibase')).emojibase()(locale);

    readonly emoji = signal<EmojiPickerSelectEvent | null>(null);

    readonly folders: TreemapNode[] = [
        {
            label: 'node_modules',
            children: [
                { label: '@angular', value: 96 },
                { label: 'typescript', value: 23 },
                { label: 'esbuild', value: 10 },
                { label: 'Others', value: 38 }
            ]
        },
        {
            label: '.git',
            children: [
                { label: 'objects', value: 48 },
                { label: 'packs', value: 16 }
            ]
        },
        {
            label: 'dist',
            children: [
                { label: 'browser', value: 22 },
                { label: 'server', value: 6.4 }
            ]
        },
        {
            label: 'src',
            children: [
                { label: 'assets', value: 18.5 },
                { label: 'app', value: 9.2 }
            ]
        }
    ];

    readonly megabytes = (value: number) => `${Math.round(value * 10) / 10} MB`;

    readonly commits: CalendarHeatmapDatum[] = createCommits(2026);

    readonly commitStats = summarize(this.commits);

    readonly commitFormat = (value: number) => (value === 1 ? '1 commit' : `${value} commits`);

    readonly kpis: Kpi[] = [
        { title: 'Weekly downloads', format: { notation: 'compact', maximumFractionDigits: 1 } },
        { title: 'Revenue', format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
        { title: 'Open issues', format: {} },
        { title: 'Test coverage', format: { style: 'percent', maximumFractionDigits: 1 } }
    ];

    private readonly months = [
        [48_200, 12_480, 37, 0.912],
        [53_900, 14_215, 29, 0.927],
        [61_400, 13_860, 18, 0.944]
    ];

    private month = 0;

    readonly kpiValues = signal(this.months[0]);

    select(id: ShowcaseId) {
        this.active.set(id);
    }

    /** Arrow keys, Home and End move between the tabs and select them, as in the WAI-ARIA tabs pattern. */
    onTabKeydown(event: KeyboardEvent, index: number) {
        const count = this.tabs.length;
        const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: count - 1 }[event.key];

        if (next === undefined) return;

        event.preventDefault();
        const target = (next + count) % count;
        this.select(this.tabs[target].id);
        this.tabButtons()[target]?.nativeElement.focus();
    }

    nextMonth() {
        this.month = (this.month + 1) % this.months.length;
        this.kpiValues.set(this.months[this.month]);
    }
}

/** Commits per day over a year, from a seeded generator: the same data on the server and in the browser. */
function createCommits(year: number): CalendarHeatmapDatum[] {
    let seed = year;
    // mulberry32
    const random = () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
    };
    const days = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86_400_000;
    return Array.from({ length: days }, (_, index) => {
        const date = new Date(year, 0, 1 + index);
        const weekend = date.getDay() === 0 || date.getDay() === 6;
        const busy = 3 + 3 * Math.sin(index / 14);
        const value = weekend ? (random() < 0.8 ? 0 : Math.floor(random() * 3)) : Math.max(0, Math.round(busy + random() * 6 - 2));
        return { date, value };
    });
}

/** The figures shown under the calendar: total, active days and longest streak of active days. */
function summarize(days: CalendarHeatmapDatum[]): { label: string; value: string }[] {
    let streak = 0;
    let longest = 0;
    for (const day of days) {
        streak = day.value ? streak + 1 : 0;
        longest = Math.max(longest, streak);
    }
    const format = new Intl.NumberFormat('en-US');
    return [
        { label: 'Commits in 2026', value: format.format(days.reduce((total, day) => total + (day.value ?? 0), 0)) },
        { label: 'Active days', value: format.format(days.filter((day) => day.value).length) },
        { label: 'Longest streak', value: `${longest} days` }
    ];
}

/** A day counted from the Monday of last week, so that the plan of the Gantt tab is always around today. */
function planDay(offset: number): Date {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
}

/** Revenue of 6 countries over the 4 quarters, for the PivotGrid tab: stable from one visit to the next. */
function pivotSales(): { region: string; country: string; quarter: number; revenue: number }[] {
    const countries: [string, string, number][] = [
        ['Europe', 'France', 182],
        ['Europe', 'Germany', 214],
        ['Americas', 'United States', 296],
        ['Americas', 'Canada', 121],
        ['Asia-Pacific', 'Japan', 168],
        ['Asia-Pacific', 'Australia', 97]
    ];
    return countries.flatMap(([region, country, base], c) => [1, 2, 3, 4].map((quarter) => ({ region, country, quarter, revenue: Math.round(base * (0.84 + quarter * 0.07 + ((c * 5 + quarter * 3) % 7) * 0.025)) * 1000 })));
}
