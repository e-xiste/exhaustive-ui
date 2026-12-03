import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, signal, viewChildren } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Button } from '@exhaustive-ui/core/button';
import { ChatMessage, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { DiagramEdge, DiagramModule, DiagramNode } from '@exhaustive-ui/core/diagram';
import { createMemoryFileProvider, FileManagerModule } from '@exhaustive-ui/core/filemanager';
import { FormRendererModule, FormRendererValue, FormSchema } from '@exhaustive-ui/core/formrenderer';
import { fakeAIAssistAdapter } from '@exhaustive-ui/core/aiassist';
import { SmartTextareaModule } from '@exhaustive-ui/core/smarttextarea';
import { GaugeModule, GaugeRange } from '@exhaustive-ui/core/gauge';
import { KanbanColumn, KanbanModule } from '@exhaustive-ui/core/kanban';
import { SchedulerEvent, SchedulerEventChangeEvent, SchedulerModule } from '@exhaustive-ui/core/scheduler';
import { chevronLeft, chevronRight } from '@exhaustive-ui/icons/round';
import { HomeCodeCard } from './codecard.component';
import { NEW_COMPONENTS, NewComponent } from './newcomponents.data';

type ShowcaseId = 'filemanager' | 'formrenderer' | 'smarttextarea' | 'diagram' | 'gauge' | 'kanban' | 'scheduler' | 'chat';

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
        id: 'filemanager',
        component: component('filemanager'),
        description: 'A file explorer on top of your own backend: tree, breadcrumb, details and grid views, drag and drop, uploads and inline rename, all usable from the keyboard. Implement only list() to start.',
        snippets: [
            {
                fileName: 'files.component.html',
                language: 'html',
                code: `<p-file-manager
  [provider]="provider"
  [(path)]="path"
  (onFileOpen)="preview($event)"
/>`
            },
            {
                fileName: 'files.component.ts',
                language: 'ts',
                code: `// Your backend, behind a small adapter.
provider: FileManagerProvider = {
  list: (path) => this.http.get<FileItem[]>('/api/files', { params: { path } }),
  rename: (item, name) => this.http.patch('/api/files', { item, name })
};`
            }
        ]
    },
    {
        id: 'formrenderer',
        component: component('formrenderer'),
        description: 'Forms described in plain JSON and rendered with the controls of the library: validation, conditions, sections, steps and repeatable groups. Build the schema in code or with FormBuilder.',
        snippets: [
            {
                fileName: 'signup.component.html',
                language: 'html',
                code: `<p-form-renderer
  [schema]="schema"
  [(value)]="value"
  (onSubmit)="save($event.value)"
/>`
            },
            {
                fileName: 'signup.component.ts',
                language: 'ts',
                code: `schema: FormSchema = {
  version: 1,
  fields: [
    { key: 'email', type: 'email', label: 'Email', required: true },
    { key: 'plan', type: 'select', options: ['Free', 'Team'] }
  ]
};`
            }
        ]
    },
    {
        id: 'smarttextarea',
        component: component('smarttextarea'),
        description: 'Sentence completion as ghost text, accepted with Tab. Plug any model through your own endpoint: no key in the browser. Here, answers are written in advance: type "Thank you" or "Let me know".',
        snippets: [
            {
                fileName: 'reply.component.html',
                language: 'html',
                code: `<p-smart-textarea
  [(ngModel)]="reply"
  [adapter]="adapter"
  role="Support agent"
/>`
            },
            {
                fileName: 'reply.component.ts',
                language: 'ts',
                code: `// Any model, through your own backend.
adapter: AIAssistAdapter = {
  complete: (request) => this.http.post<string>('/api/complete', request)
};`
            }
        ]
    },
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
    }
];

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
    imports: [FormsModule, RouterModule, Button, ChatModule, DiagramModule, FileManagerModule, FormRendererModule, GaugeModule, KanbanModule, SmartTextareaModule, SchedulerModule, HomeCodeCard],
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
                                        @case ('filemanager') {
                                            <p-file-manager class="block h-full" style="height: 100%" [provider]="files" [(path)]="filePath" ariaLabel="Release files" />
                                        }
                                        @case ('formrenderer') {
                                            <p-form-renderer [schema]="formSchema" [(value)]="formValue" [headingLevel]="4" (onSubmit)="formSent.set(true)" />
                                            @if (formSent()) {
                                                <p class="home-showcase-status" aria-live="polite">Sent: {{ formValue.email }}</p>
                                            }
                                        }
                                        @case ('smarttextarea') {
                                            <div class="flex flex-col gap-2">
                                                <label for="home-reply" class="text-sm font-medium">Reply to the customer</label>
                                                <p-smart-textarea inputId="home-reply" [(ngModel)]="reply" [adapter]="replyAdapter" [rows]="6" fluid />
                                            </div>
                                        }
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

    readonly active = signal<ShowcaseId>('filemanager');

    readonly filePath = signal('/');

    readonly files = createMemoryFileProvider([
        {
            name: 'Release 22.16',
            children: [
                { name: 'notes.md', content: '# 22.16', modified: '2026-12-03' },
                { name: 'audit.json', size: 18_400, modified: '2026-12-03' }
            ]
        },
        {
            name: 'Design',
            children: [
                { name: 'mountain.jpg', size: 320_400, thumbnail: '/demo/galleria/galleria1s.jpg', modified: '2026-11-12' },
                { name: 'lake.jpg', size: 298_000, thumbnail: '/demo/galleria/galleria2s.jpg', modified: '2026-11-13' }
            ]
        },
        { name: 'Contracts', children: [{ name: 'support-plan.pdf', size: 1_254_000, modified: '2026-10-14' }] },
        { name: 'roadmap.xlsx', size: 42_800, modified: '2026-11-28' },
        { name: 'readme.md', content: '# ExhaustiveUI', modified: '2026-12-01' }
    ]);

    readonly formSchema: FormSchema = {
        version: 1,
        columns: 2,
        fields: [
            { key: 'name', type: 'text', label: 'Name', required: true },
            { key: 'email', type: 'email', label: 'Email', required: true },
            { key: 'plan', type: 'select', label: 'Plan', options: ['Free', 'Team', 'Enterprise'], required: true },
            { key: 'seats', type: 'number', label: 'Seats', minimum: 1, visibleWhen: { logic: 'and', filters: [{ field: 'plan', operator: 'notEquals', value: 'Free' }] } },
            { key: 'newsletter', type: 'toggle', label: 'Release notes by email', colSpan: 2 }
        ],
        submitLabel: 'Sign up'
    };

    formValue: FormRendererValue = { plan: 'Team', seats: 5 };

    readonly formSent = signal(false);

    reply = '';

    readonly replyAdapter = fakeAIAssistAdapter({
        latency: 150,
        respond: ({ text }) => {
            const endings: [RegExp, string][] = [
                [/thank you for\s*$/i, ' your quick answer.'],
                [/thank you\s*$/i, ' for your patience.'],
                [/let me know\s*$/i, ' if you have any questions.'],
                [/looking forward\s*$/i, ' to hearing from you.'],
                [/(^|[.!?]\s+)(hi|hello) \w+,?\s*$/i, ' I hope you are doing well.']
            ];
            return endings.find(([pattern]) => pattern.test(text))?.[1] ?? '';
        }
    });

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

    readonly chevronLeft = chevronLeft;
    readonly chevronRight = chevronRight;

    readonly kanbanTokens = { board: { padding: '0' }, column: { width: '100%', minWidth: '8.5rem' } };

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
