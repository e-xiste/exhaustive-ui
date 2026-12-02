import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, signal, viewChildren } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Button } from '@exhaustive-ui/core/button';
import { ChatMessage, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { CommandPaletteItem, CommandPaletteModule } from '@exhaustive-ui/core/commandpalette';
import { DashboardGridItem, DashboardGridModule } from '@exhaustive-ui/core/dashboardgrid';
import { DiagramEdge, DiagramModule, DiagramNode } from '@exhaustive-ui/core/diagram';
import { FilterBuilderExpression, FilterBuilderField, FilterBuilderModule } from '@exhaustive-ui/core/filterbuilder';
import { GaugeModule, GaugeRange } from '@exhaustive-ui/core/gauge';
import { JsonViewerModule } from '@exhaustive-ui/core/jsonviewer';
import { KanbanColumn, KanbanModule } from '@exhaustive-ui/core/kanban';
import { QRCodeModule } from '@exhaustive-ui/core/qrcode';
import { SchedulerEvent, SchedulerEventChangeEvent, SchedulerModule } from '@exhaustive-ui/core/scheduler';
import { calendar, chevronLeft, chevronRight, comments, objectsColumn, search, thLarge } from '@exhaustive-ui/icons/round';
import { HomeCodeCard } from './codecard.component';
import { NEW_COMPONENTS, NewComponent } from './newcomponents.data';

type ShowcaseId = 'diagram' | 'gauge' | 'filterbuilder' | 'kanban' | 'scheduler' | 'chat' | 'commandpalette' | 'dashboardgrid';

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

interface ReleaseCard {
    id: number;
    title: string;
    tag: string;
}

const component = (id: string): NewComponent => {
    const found = NEW_COMPONENTS.find((entry) => entry.id === id);
    if (!found) throw new Error(`Unknown component ${id}`);
    return found;
};

/** The tabs of the showcase, with the snippets of their right column: written against the real inputs and outputs. */
const TABS: ShowcaseTab[] = [
    {
        id: 'diagram',
        component: component('diagram'),
        description: 'Node-based editors and flowcharts: drag the nodes, connect their handles, pan and zoom. Any Angular template draws a node, and the whole graph is two models you can save as JSON.',
        snippets: [
            {
                fileName: 'pipeline.component.html',
                language: 'html',
                code: `<p-diagram
  [(nodes)]="nodes"
  [(edges)]="edges"
  fitViewOnInit
  (onConnect)="check($event)"
/>`
            },
            {
                fileName: 'pipeline.component.ts',
                language: 'ts',
                code: `nodes: DiagramNode[] = [
  { id: 'build', position: { x: 0, y: 60 }, data: { label: 'Build' } },
  { id: 'publish', position: { x: 440, y: 60 }, data: { label: 'Publish' } }
];
edges: DiagramEdge[] = [{ id: 'b-p', source: 'build', target: 'publish' }];`
            }
        ]
    },
    {
        id: 'gauge',
        component: component('gauge'),
        description: 'Arc, radial and linear gauges drawn in SVG, with colored ranges, a scale and an animated value. Screen readers get a meter with its value in words.',
        snippets: [
            {
                fileName: 'health.component.html',
                language: 'html',
                code: `<p-gauge
  [value]="coverage()"
  [ranges]="ranges"
  label="Test coverage"
/>
<p-gauge type="radial" [value]="budget()" />
<p-gauge type="linear" [value]="issues()" />`
            },
            {
                fileName: 'health.component.ts',
                language: 'ts',
                code: `ranges: GaugeRange[] = [
  { from: 0, to: 60, severity: 'danger', label: 'Low' },
  { from: 60, to: 80, severity: 'warn', label: 'Fair' },
  { from: 80, to: 100, label: 'Good',
    color: 'var(--p-primary-color)' }
];`
            }
        ]
    },
    {
        id: 'filterbuilder',
        component: component('filterbuilder'),
        description: 'Let people build nested AND / OR filters from your fields, with operators and editors that follow each type. The value is a plain tree, ready to store or to send to an API.',
        snippets: [
            {
                fileName: 'issues.component.html',
                language: 'html',
                code: `<p-filter-builder
  [(ngModel)]="filter"
  [fields]="fields"
  (onlyValid)="search($event)"
/>`
            },
            {
                fileName: 'issues.component.ts',
                language: 'ts',
                code: `fields: FilterBuilderField[] = [
  { name: 'title', label: 'Title', type: 'text' },
  { name: 'points', label: 'Points', type: 'number' },
  { name: 'label', label: 'Label', type: 'select', options: labels }
];`
            }
        ]
    },
    {
        id: 'kanban',
        component: component('kanban'),
        description: 'A task board people can drag with a mouse, a finger or the keyboard. Columns, limits and drop rules are inputs; the board is a model you keep in a signal.',
        snippets: [
            {
                fileName: 'board.component.html',
                language: 'html',
                code: `<p-kanban
  [(columns)]="columns"
  dataKey="id"
  itemLabel="title"
  (onCardMove)="save($event)"
/>`
            },
            {
                fileName: 'board.component.ts',
                language: 'ts',
                code: `// The board is a model: moving a card updates the signal.
columns = signal<KanbanColumn<Task>[]>([
  { id: 'todo', title: 'To do', items: todo },
  { id: 'doing', title: 'In progress', items: [], limit: 3 },
  { id: 'done', title: 'Done', items: [] }
]);`
            }
        ]
    },
    {
        id: 'scheduler',
        component: component('scheduler'),
        description: 'Month, week, day and agenda views with drag and drop, written from scratch: no calendar library underneath and nothing to pay for.',
        snippets: [
            {
                fileName: 'planning.component.html',
                language: 'html',
                code: `<p-scheduler
  [events]="events()"
  [(view)]="view"
  [showWeekends]="false"
  editable
  (onEventChange)="move($event)"
/>`
            },
            {
                fileName: 'planning.component.ts',
                language: 'ts',
                code: `view = signal<SchedulerView>('week');
events = signal<SchedulerEvent[]>([
  { id: 1, title: 'Ship 22.14', start: wed10, end: wed12 }
]);`
            }
        ]
    },
    {
        id: 'chat',
        component: component('chat'),
        description: 'An AI conversation UI for any model or backend: streamed Markdown answers, a stop button, attachments and message actions, announced to screen readers.',
        snippets: [
            {
                fileName: 'assistant.component.html',
                language: 'html',
                code: `<p-chat
  [messages]="messages()"
  [generating]="streaming()"
  allowAttachments
  (send)="ask($event)"
  (stop)="abort()"
/>`
            },
            {
                fileName: 'assistant.component.ts',
                language: 'ts',
                code: `// Plug any model: append the tokens as they stream.
messages = signal<ChatMessage[]>([]);
streaming = signal(false);`
            }
        ]
    },
    {
        id: 'commandpalette',
        component: component('commandpalette'),
        description: 'A command menu on Ctrl K or ⌘K with fuzzy search, groups, nested pages and recent items, fully usable from the keyboard.',
        snippets: [
            {
                fileName: 'app.component.html',
                language: 'html',
                code: `<p-command-palette
  [items]="commands"
  [(visible)]="open"
  shortcut="mod+k"
  (onSelect)="run($event)"
/>`
            },
            {
                fileName: 'app.component.ts',
                language: 'ts',
                code: `open = signal(false);
commands: CommandPaletteItem[] = [
  { label: 'Components', items: components },
  { label: 'New release', shortcut: 'R', command: () => this.release() }
];`
            }
        ]
    },
    {
        id: 'dashboardgrid',
        component: component('dashboardgrid'),
        description: 'Drag-and-drop, resizable dashboards that render on the server and work with the keyboard alone. Put any component in a tile.',
        snippets: [
            {
                fileName: 'home.component.html',
                language: 'html',
                code: `<p-dashboard-grid [(layout)]="layout" [columns]="4" editable>
  <ng-template [pDashboardGridItem]="layout()" let-tile>
    @if (tile.id === 'qr') {
      <p-qr-code value="https://exhaustive-ui.com" />
    }
  </ng-template>
</p-dashboard-grid>`
            }
        ]
    }
];

const MANIFEST = {
    release: '22.14.0',
    status: 'release-candidate',
    checks: { build: 'passed', e2e: 'passed', axeViolations: 0 },
    owners: { release: 'Mira', qa: 'Priya' }
};

const ANSWERS: { keywords: string[]; text: string }[] = [
    {
        keywords: ['left', 'block', 'todo', 'remain', 'status'],
        text: 'One blocker is left before **22.14.0**: the `worker` still runs 22.13.4, and its export queue needs a migration. The build and the end-to-end suite are green.'
    },
    {
        keywords: ['when', 'date', 'ship', 'publish', 'day'],
        text: 'The **go / no-go** is on Thursday at 15:00, and **22.14.0** is published on Friday at 11:00 if it is a go.'
    }
];

const FALLBACK_ANSWER = 'I only know about **Release 22.14**: ask me what is left or when it ships. My answers are written in advance, with no network.';

/** "New in the library": a tab per recent component, with a live demo and the code it takes. */
@Component({
    selector: 'showcase-section',
    standalone: true,
    imports: [FormsModule, RouterModule, Button, ChatModule, CommandPaletteModule, DashboardGridModule, DiagramModule, FilterBuilderModule, GaugeModule, JsonViewerModule, KanbanModule, QRCodeModule, SchedulerModule, HomeCodeCard],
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
                                        @case ('diagram') {
                                            <p-diagram class="block h-full" [(nodes)]="nodes" [(edges)]="edges" fitViewOnInit ariaLabel="Release pipeline" />
                                        }
                                        @case ('gauge') {
                                            <div class="flex h-full flex-col justify-center gap-8 px-2">
                                                <div class="flex flex-wrap items-end justify-center gap-6">
                                                    <p-gauge [value]="86" label="Test coverage" [ranges]="coverageRanges" [valueFormatter]="percent" size="160px" />
                                                    <p-gauge type="radial" [value]="64" label="Bundle budget" [valueFormatter]="percent" size="140px" />
                                                </div>
                                                <p-gauge type="linear" [value]="12" [max]="40" label="Open issues" />
                                            </div>
                                        }
                                        @case ('filterbuilder') {
                                            <p-filter-builder [(ngModel)]="filter" [fields]="filterFields" ariaLabel="Issue filter" />
                                        }
                                        @case ('kanban') {
                                            <p-kanban class="block h-full" [(columns)]="columns" dataKey="id" scrollHeight="100%" ariaLabel="Release board" [dt]="kanbanTokens">
                                                <ng-template #card let-card>
                                                    <span class="flex flex-col gap-1 text-left">
                                                        <span class="text-sm font-medium leading-snug">{{ card.title }}</span>
                                                        <span class="text-xs text-muted-color">{{ card.tag }}</span>
                                                    </span>
                                                </ng-template>
                                            </p-kanban>
                                        }
                                        @case ('scheduler') {
                                            <p-scheduler
                                                class="block h-full"
                                                [events]="events()"
                                                view="week"
                                                [views]="['week', 'day', 'agenda']"
                                                [showWeekends]="false"
                                                [dayStartHour]="8"
                                                [dayEndHour]="19"
                                                [scrollToHour]="9"
                                                scrollHeight="232px"
                                                editable
                                                (onEventChange)="moveEvent($event)"
                                                ariaLabel="Release week"
                                            >
                                                <ng-template #header let-title let-prev="prev" let-next="next" let-today="today">
                                                    <div class="flex items-center gap-1 px-2 py-1">
                                                        <span class="flex-1 truncate text-sm font-medium px-1">{{ title }}</span>
                                                        <p-button [icon]="chevronLeft" severity="secondary" text size="small" ariaLabel="Previous week" (onClick)="prev()" />
                                                        <p-button label="Today" severity="secondary" text size="small" (onClick)="today()" />
                                                        <p-button [icon]="chevronRight" severity="secondary" text size="small" ariaLabel="Next week" (onClick)="next()" />
                                                    </div>
                                                </ng-template>
                                            </p-scheduler>
                                        }
                                        @case ('chat') {
                                            <p-chat class="h-full" [messages]="chatMessages()" [generating]="chatGenerating()" [suggestions]="chatSuggestions" placeholder="Ask about Release 22.14" (send)="sendChat($event)" (stop)="stopChat()" />
                                        }
                                        @case ('commandpalette') {
                                            <div class="flex flex-col gap-2 h-full">
                                                <p-command-palette inline [items]="commands" [shortcut]="false" scrollHeight="232px" placeholder="Search the release" ariaLabel="Release commands" />
                                                <p class="home-showcase-status" aria-live="polite">Last command: {{ lastCommand() }}</p>
                                            </div>
                                        }
                                        @case ('dashboardgrid') {
                                            <p-dashboard-grid [(layout)]="layout" [columns]="4" [rowHeight]="44" [gap]="8" editable [stackBelow]="320" ariaLabel="Release dashboard" [dt]="gridTokens">
                                                <ng-template [pDashboardGridItem]="layout()" let-tile>
                                                    <span class="text-[13px] font-semibold">{{ tile.label }}</span>
                                                    @switch (tile.id) {
                                                        @case ('qr') {
                                                            <p-qr-code class="mt-1" value="https://exhaustive-ui.com" [size]="96" [margin]="1" ariaLabel="QR code of exhaustive-ui.com" />
                                                        }
                                                        @case ('manifest') {
                                                            <p-json-viewer class="border-0! p-0!" [value]="manifest" [expandDepth]="1" rootName="release" scrollHeight="96px" ariaLabel="Release manifest" />
                                                        }
                                                        @default {
                                                            <span class="text-[13px] text-muted-color">{{ tile.data }}</span>
                                                        }
                                                    }
                                                </ng-template>
                                            </p-dashboard-grid>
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

    readonly active = signal<ShowcaseId>('diagram');

    nodes: DiagramNode[] = [
        { id: 'build', position: { x: 0, y: 90 }, data: { label: 'Build' } },
        { id: 'tests', position: { x: 220, y: 0 }, data: { label: 'Tests' } },
        { id: 'audit', position: { x: 220, y: 180 }, data: { label: 'Accessibility audit' } },
        { id: 'publish', position: { x: 440, y: 90 }, data: { label: 'Publish' } }
    ];

    edges: DiagramEdge[] = [
        { id: 'build-tests', source: 'build', target: 'tests' },
        { id: 'build-audit', source: 'build', target: 'audit' },
        { id: 'tests-publish', source: 'tests', target: 'publish' },
        { id: 'audit-publish', source: 'audit', target: 'publish' }
    ];

    readonly coverageRanges: GaugeRange[] = [
        { from: 0, to: 60, severity: 'danger', label: 'Low' },
        { from: 60, to: 80, severity: 'warn', label: 'Fair' },
        { from: 80, to: 100, color: 'var(--p-primary-color)', label: 'Good' }
    ];

    readonly percent = (value: number) => `${value} %`;

    readonly filterFields: FilterBuilderField[] = [
        { name: 'title', label: 'Title', type: 'text' },
        { name: 'points', label: 'Points', type: 'number' },
        { name: 'label', label: 'Label', type: 'select', options: ['a11y', 'docs', 'feature', 'i18n'] }
    ];

    filter: FilterBuilderExpression = {
        logic: 'and',
        filters: [
            { field: 'label', operator: 'equals', value: 'feature' },
            { field: 'points', operator: 'lt', value: 5 }
        ]
    };

    readonly chevronLeft = chevronLeft;
    readonly chevronRight = chevronRight;

    readonly kanbanTokens = { board: { padding: '0' }, column: { width: '100%', minWidth: '8.5rem' } };

    readonly gridTokens = { item: { padding: '0.625rem', shadow: 'none' } };

    readonly columns = signal<KanbanColumn<ReleaseCard>[]>([
        {
            id: 'todo',
            title: 'To do',
            items: [
                { id: 1, title: 'Write the 22.14 notes', tag: 'docs' },
                { id: 2, title: 'Review PhoneInput locales', tag: 'i18n' }
            ]
        },
        {
            id: 'doing',
            title: 'In progress',
            limit: 3,
            items: [
                { id: 3, title: 'Scheduler week view', tag: 'feature' },
                { id: 4, title: 'Docs search', tag: 'docs' }
            ]
        },
        {
            id: 'done',
            title: 'Done',
            items: [{ id: 5, title: 'Run the axe audit', tag: 'a11y' }]
        }
    ]);

    readonly events = signal<SchedulerEvent[]>(createEvents());

    readonly chatMessages = signal<ChatMessage[]>([
        { id: 1, role: 'user', content: 'What is left before 22.14?' },
        { id: 2, role: 'assistant', content: ANSWERS[0].text }
    ]);

    readonly chatGenerating = signal(false);

    readonly chatSuggestions = ['When does it ship?'];

    private chatId = 3;

    private chatTimer?: ReturnType<typeof setInterval>;

    readonly lastCommand = signal('none');

    readonly commands: CommandPaletteItem[] = [
        {
            label: 'Release',
            items: [
                { id: 'board', label: 'Open the release board', icon: objectsColumn, command: () => this.lastCommand.set('Open the release board') },
                { id: 'calendar', label: 'Schedule the go / no-go', icon: calendar, command: () => this.lastCommand.set('Schedule the go / no-go') },
                { id: 'assistant', label: 'Ask the release assistant', icon: comments, command: () => this.lastCommand.set('Ask the release assistant') }
            ]
        },
        {
            label: 'Components',
            items: TABS.map((tab) => ({ id: tab.id, label: tab.component.name, description: tab.component.summary, icon: thLarge, command: () => this.select(tab.id) }))
        },
        {
            label: 'Docs',
            items: [{ id: 'search', label: 'Search the documentation', icon: search, command: () => this.lastCommand.set('Search the documentation') }]
        }
    ];

    readonly layout = signal<DashboardGridItem<string>[]>([
        { id: 'qr', label: 'QRCode', x: 0, y: 0, w: 2, h: 3 },
        { id: 'manifest', label: 'JsonViewer', x: 2, y: 0, w: 2, h: 3 },
        { id: 'status', label: 'Status', x: 0, y: 3, w: 1, h: 2, data: 'rc.2' },
        { id: 'checks', label: 'Checks', x: 1, y: 3, w: 1, h: 2, data: 'All green' },
        { id: 'owner', label: 'Owner', x: 2, y: 3, w: 2, h: 2, data: 'Mira, with Priya on QA' }
    ]);

    readonly manifest = MANIFEST;

    constructor() {
        inject(DestroyRef).onDestroy(() => clearInterval(this.chatTimer));
    }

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

    moveEvent(event: SchedulerEventChangeEvent) {
        this.events.update((events) => events.map((e) => (e.id === event.event.id ? { ...e, start: event.start, end: event.end } : e)));
    }

    sendChat({ text }: ChatSendEvent) {
        const answerId = this.chatId + 1;
        this.chatMessages.update((messages) => [...messages, { id: this.chatId, role: 'user', content: text }, { id: answerId, role: 'assistant', content: '', status: 'streaming' }]);
        this.chatId += 2;
        const question = text.toLowerCase();
        const answer = ANSWERS.find((entry) => entry.keywords.some((keyword) => question.includes(keyword)))?.text ?? FALLBACK_ANSWER;
        let length = 0;
        clearInterval(this.chatTimer);
        this.chatGenerating.set(true);
        this.chatTimer = setInterval(() => {
            length = Math.min(answer.length, length + 3 + Math.floor(Math.random() * 5));
            const done = length >= answer.length;
            this.chatMessages.update((messages) => messages.map((message) => (message.id === answerId ? { ...message, content: answer.slice(0, length), status: done ? 'done' : 'streaming' } : message)));
            if (done) this.stopChat();
        }, 30);
    }

    stopChat() {
        clearInterval(this.chatTimer);
        this.chatGenerating.set(false);
        this.chatMessages.update((messages) => messages.map((message) => (message.status === 'streaming' ? { ...message, status: 'done' } : message)));
    }
}

/** The events of the release, in the current week, so that the calendar always opens on them. */
function createEvents(): SchedulerEvent[] {
    const today = new Date();
    const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7));
    const at = (day: number, hour: number, minute = 0) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + day, hour, minute);
    return [
        { id: 1, title: 'Release planning', start: at(0, 9), end: at(0, 11) },
        { id: 2, title: 'Pairing on Chat', start: at(1, 11), end: at(1, 13), color: '#475569' },
        { id: 3, title: 'Ship 22.14', start: at(2, 10), end: at(2, 12), color: '#0f766e' },
        { id: 4, title: 'Docs review', start: at(3, 9), end: at(3, 10), color: '#475569' },
        { id: 5, title: 'Retro', start: at(4, 12), end: at(4, 13) }
    ];
}
