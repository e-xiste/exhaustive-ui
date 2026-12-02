import { isPlatformBrowser } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, inject, PLATFORM_ID, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Button } from '@exhaustive-ui/core/button';
import { ChatMessage, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { CommandPaletteItem, CommandPaletteModule } from '@exhaustive-ui/core/commandpalette';
import { DashboardGridItem, DashboardGridItemPosition, DashboardGridModule } from '@exhaustive-ui/core/dashboardgrid';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { InputChipsModule } from '@exhaustive-ui/core/inputchips';
import { JsonViewerModule } from '@exhaustive-ui/core/jsonviewer';
import { KanbanColumn, KanbanModule } from '@exhaustive-ui/core/kanban';
import { MentionModule, MentionSearchEvent } from '@exhaustive-ui/core/mention';
import { PhoneInputModule } from '@exhaustive-ui/core/phoneinput';
import { QRCodeModule } from '@exhaustive-ui/core/qrcode';
import { SchedulerEvent, SchedulerEventChangeEvent, SchedulerModule } from '@exhaustive-ui/core/scheduler';
import { SignaturePadModule } from '@exhaustive-ui/core/signaturepad';
import { chevronLeft, chevronRight, refresh, search } from '@exhaustive-ui/icons/round';
import { NEW_COMPONENTS, NewComponent } from './newcomponents.data';

interface WidgetData {
    /** The ExhaustiveUI component the widget shows. */
    component: NewComponent;
}

interface ReleaseCard {
    id: number;
    title: string;
    owner: string;
    tag: string;
}

/** Height of a grid row and the space between the tiles, in pixels. */
const ROW_HEIGHT = 36;
const GAP = 12;
/** Height of the header of a tile, its bottom border included. */
const HEADER_HEIGHT = 36;
/** Below this grid width, the tiles are stacked in one column and can not be moved: with the page gutters, it is the lg breakpoint. */
const STACK_BELOW = 960;

const component = (id: string): NewComponent => {
    const found = NEW_COMPONENTS.find((entry) => entry.id === id);
    if (!found) throw new Error(`Unknown component ${id}`);
    return found;
};

/** The tiles of the workbench on a 12-column grid, 16 rows high. */
const DEFAULT_LAYOUT: DashboardGridItem<WidgetData>[] = [
    { id: 'kanban', label: 'Release board', x: 0, y: 0, w: 6, h: 8, minW: 4, minH: 5, data: { component: component('kanban') } },
    { id: 'scheduler', label: 'Release week', x: 6, y: 0, w: 6, h: 8, minW: 4, minH: 6, data: { component: component('scheduler') } },
    { id: 'chat', label: 'Release assistant', x: 0, y: 8, w: 4, h: 8, minW: 3, minH: 6, data: { component: component('chat') } },
    { id: 'phoneinput', label: 'Release contact', x: 4, y: 8, w: 3, h: 8, minW: 3, minH: 7, data: { component: component('phoneinput') } },
    { id: 'jsonviewer', label: 'Release manifest', x: 7, y: 8, w: 5, h: 4, minW: 3, minH: 3, data: { component: component('jsonviewer') } },
    { id: 'signaturepad', label: 'Sign the release', x: 7, y: 12, w: 3, h: 4, minW: 2, minH: 4, data: { component: component('signaturepad') } },
    { id: 'qrcode', label: 'Docs on your phone', x: 10, y: 12, w: 2, h: 4, minW: 2, minH: 4, data: { component: component('qrcode') } }
];

const cloneLayout = () => DEFAULT_LAYOUT.map((item) => ({ ...item }));

/** The components that make the workbench, for the command palette. */
const WORKBENCH_COMPONENTS = ['dashboardgrid', 'commandpalette', 'kanban', 'scheduler', 'chat', 'phoneinput', 'inputchips', 'mention', 'jsonviewer', 'signaturepad', 'qrcode'];

const TEAM = ['mira', 'jonas', 'priya', 'theo', 'ana'];

const TAGS = ['a11y', 'blocker', 'docs', 'i18n', 'release', 'rc'];

const MANIFEST = {
    release: '22.14.0',
    status: 'release-candidate',
    candidate: 2,
    services: [
        { name: 'web', version: '22.14.0-rc.2', deployed: true },
        { name: 'api', version: '22.14.0-rc.2', deployed: true },
        { name: 'worker', version: '22.13.4', deployed: false }
    ],
    checks: { build: 'passed', unitTests: 4812, e2e: 'passed', axeViolations: 0 },
    owners: { release: 'Mira Okafor', qa: 'Priya Raman' },
    blockers: ['worker: migrate the export queue']
};

/** Answers of the demo assistant, written in advance: the first one whose keywords match the question is streamed. */
const ANSWERS: { keywords: string[]; text: string }[] = [
    {
        keywords: ['left', 'block', 'todo', 'remain', 'status'],
        text: [
            'One blocker is left before **22.14.0**:',
            '',
            '- `worker` still runs 22.13.4, the export queue needs its migration',
            '',
            'Everything else is green: the build, 4,812 unit tests, the end-to-end suite and an axe audit with 0 violations.'
        ].join('\n')
    },
    {
        keywords: ['sign', 'who', 'owner', 'approve'],
        text: 'Mira Okafor owns the release and signs it off once Priya Raman, on QA, has run the go / no-go on **Thursday at 15:00**. The SignaturePad widget is where it happens.'
    },
    {
        keywords: ['when', 'date', 'ship', 'publish', 'day'],
        text: 'The plan is in the calendar: the **go / no-go** is on Thursday at 15:00, and **22.14.0** is published on Friday at 11:00 if it is a go.'
    }
];

const FALLBACK_ANSWER = 'I only know about **Release 22.14**: ask me what is left, who signs it off, or when it ships. My answers are written in advance, with no network.';

@Component({
    selector: 'workbench-section',
    standalone: true,
    imports: [FormsModule, RouterModule, SvgIcon, Button, ChatModule, CommandPaletteModule, DashboardGridModule, InputChipsModule, JsonViewerModule, KanbanModule, MentionModule, PhoneInputModule, QRCodeModule, SchedulerModule, SignaturePadModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <section class="workbench catalogue-section" aria-labelledby="workbench-title">
            <header class="catalogue-section-header">
                <h2 id="workbench-title">The new components, working together</h2>
                <p>A release week planned with components added since the fork. Everything here works: move a card, drag a panel by its title, sign, or ask the assistant.</p>
            </header>
            @defer (on viewport) {
                <div>
                    <div class="flex items-center gap-3 h-[36px] mb-[12px]">
                        <button
                            type="button"
                            class="flex items-center gap-2 h-[36px] px-3 flex-1 sm:flex-none sm:w-80 min-w-0 rounded-md border border-surface bg-surface-0 dark:bg-surface-900 text-sm text-muted-color hover:text-color cursor-pointer transition-colors"
                            aria-haspopup="dialog"
                            (click)="paletteVisible.set(true)"
                        >
                            <svg pIcon [icon]="search" aria-hidden="true"></svg>
                            <span class="truncate">Search the workbench</span>
                            <kbd class="ml-auto shrink-0 px-1.5 rounded border border-surface font-sans text-xs leading-5" aria-label="Shortcut {{ shortcutLabel() }}">{{ shortcutLabel() }}</kbd>
                        </button>
                        <span class="hidden lg:inline text-sm text-muted-color">Drag a panel by its title, resize it from its corner.</span>
                        <p-button class="ml-auto" label="Reset layout" [icon]="refresh" severity="secondary" variant="outlined" size="small" (onClick)="resetLayout()" />
                    </div>
                    <p-command-palette [items]="commands" [(visible)]="paletteVisible" placeholder="Search the workbench components" ariaLabel="Workbench components" />

                    <p-dashboard-grid [(layout)]="layout" editable dragHandle=".workbench-handle" [rowHeight]="rowHeight" [gap]="gap" [stackBelow]="stackBelow" [dt]="gridTokens" ariaLabel="Release 22.14 workbench">
                        <ng-template [pDashboardGridItem]="layout()" let-tile let-position="position">
                            <div class="workbench-handle flex items-center gap-2 h-[36px] shrink-0 px-3 border-b border-surface text-[13px] leading-none">
                                <a [routerLink]="tile.data.component.route" draggable="false" class="font-medium text-color hover:text-primary hover:underline underline-offset-2">{{ tile.data.component.name }}</a>
                                <span class="text-muted-color"><span class="sr-only">added in </span>{{ tile.data.component.since }}</span>
                                @if (position.w > 2) {
                                    <span class="ml-auto truncate text-muted-color">{{ tile.label }}</span>
                                }
                            </div>
                            <div class="flex flex-col flex-1 min-h-0 min-w-0 overflow-hidden">
                                @switch (tile.id) {
                                    @case ('kanban') {
                                        <p-kanban class="block h-full" [(columns)]="columns" dataKey="id" scrollHeight="100%" ariaLabel="Release board" [dt]="kanbanTokens">
                                            <ng-template #card let-card>
                                                <span class="flex flex-col gap-2 text-left">
                                                    <span class="text-sm font-medium leading-snug">{{ card.title }}</span>
                                                    <span class="flex items-center gap-2 text-xs text-muted-color">
                                                        <span class="px-1.5 rounded border border-surface">{{ card.tag }}</span>
                                                        <span class="ml-auto">{{ card.owner }}</span>
                                                    </span>
                                                </span>
                                            </ng-template>
                                        </p-kanban>
                                    }
                                    @case ('scheduler') {
                                        <p-scheduler
                                            class="shrink-0 border-0! rounded-none!"
                                            [events]="events()"
                                            view="week"
                                            [views]="['week', 'day', 'agenda']"
                                            [showWeekends]="false"
                                            [dayStartHour]="8"
                                            [dayEndHour]="19"
                                            [scrollToHour]="9"
                                            [scrollHeight]="schedulerHeight(position)"
                                            [editable]="true"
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
                                        <p-chat
                                            class="h-full border-0! rounded-none!"
                                            [messages]="chatMessages()"
                                            [generating]="chatGenerating()"
                                            [suggestions]="chatSuggestions"
                                            placeholder="Ask about Release 22.14"
                                            (send)="sendChat($event)"
                                            (stop)="stopChat()"
                                        />
                                    }
                                    @case ('phoneinput') {
                                        <div class="flex flex-col gap-3 p-3 overflow-auto">
                                            <div class="flex flex-col gap-1.5">
                                                <label for="workbench-phone" class="text-[13px] font-medium">On-call phone</label>
                                                <p-phone-input [(ngModel)]="phone" inputId="workbench-phone" defaultCountry="FR" [preferredCountries]="['FR', 'DE', 'GB', 'US']" size="small" fluid />
                                            </div>
                                            <div class="flex flex-col gap-1.5">
                                                <label for="workbench-labels" class="text-[13px] font-medium">Labels <span class="text-muted-color font-normal">(InputChips)</span></label>
                                                <p-input-chips [(ngModel)]="labels" inputId="workbench-labels" separator="," [max]="6" placeholder="Add a label" size="small" fluid />
                                            </div>
                                            <div class="flex flex-col gap-1.5">
                                                <label for="workbench-note" class="text-[13px] font-medium">Note to the team <span class="text-muted-color font-normal">(Mention)</span></label>
                                                <p-mention
                                                    [(ngModel)]="note"
                                                    inputId="workbench-note"
                                                    [suggestions]="mentionSuggestions()"
                                                    (onSearch)="searchMention($event)"
                                                    [triggers]="['@', '#']"
                                                    [rows]="3"
                                                    placeholder="Type @ for a teammate, # for a label"
                                                    fluid
                                                />
                                            </div>
                                        </div>
                                    }
                                    @case ('jsonviewer') {
                                        <p-json-viewer class="px-1 py-1 border-0! rounded-none!" [value]="manifest" [expandDepth]="1" rootName="release" [scrollHeight]="bodyHeight(position) - 8 + 'px'" ariaLabel="Release manifest" />
                                    }
                                    @case ('signaturepad') {
                                        <div class="flex flex-col gap-2 p-3 h-full" [style.--p-signaturepad-pad-height]="bodyHeight(position) - 64 + 'px'">
                                            <p-signature-pad #pad class="block" [(ngModel)]="signature" [showToolbar]="false" [allowTyping]="false" ariaLabel="Release sign-off signature" />
                                            <div class="flex items-center gap-2">
                                                <span class="text-[13px] text-muted-color truncate" aria-live="polite">{{ signature ? 'Signed for 22.14' : 'Not signed yet' }}</span>
                                                <p-button class="ml-auto" label="Clear" severity="secondary" text size="small" [disabled]="pad.isEmpty()" (onClick)="pad.clear()" />
                                            </div>
                                        </div>
                                    }
                                    @case ('qrcode') {
                                        <div class="flex flex-col items-center justify-center gap-1 h-full p-2">
                                            <p-qr-code value="https://exhaustive-ui.com" [size]="qrSize(position)" [margin]="2" ariaLabel="QR code of exhaustive-ui.com" />
                                            <span class="text-[13px] text-muted-color">exhaustive-ui.com</span>
                                        </div>
                                    }
                                }
                            </div>
                        </ng-template>
                    </p-dashboard-grid>
                </div>
            } @placeholder {
                <div class="h-[2148px] lg:h-[804px]"></div>
            }
        </section>
    `
})
export class WorkbenchSection {
    readonly search = search;
    readonly refresh = refresh;
    readonly chevronLeft = chevronLeft;
    readonly chevronRight = chevronRight;

    readonly rowHeight = ROW_HEIGHT;
    readonly gap = GAP;
    readonly stackBelow = STACK_BELOW;

    /** Flat tiles: no padding (each widget sets its own), no shadow, small radius. */
    readonly gridTokens = {
        item: { padding: '0', shadow: 'none', grabbedShadow: 'none', draggingShadow: 'none', borderRadius: '6px' },
        placeholder: { borderRadius: '6px' }
    };

    readonly kanbanTokens = { board: { padding: '0.75rem' }, column: { width: '100%', minWidth: '9.5rem' } };

    readonly layout = signal<DashboardGridItem<WidgetData>[]>(cloneLayout());

    readonly paletteVisible = signal(false);

    readonly shortcutLabel = signal('Ctrl K');

    readonly commands: CommandPaletteItem[] = [
        {
            label: 'Component docs',
            items: WORKBENCH_COMPONENTS.map((id) => {
                const entry = component(id);
                return { label: entry.name, description: entry.summary, routerLink: entry.route, keywords: [`added in ${entry.since}`] };
            })
        },
        {
            label: 'Workbench',
            items: [{ label: 'Reset layout', keywords: ['grid', 'tiles'], command: () => this.resetLayout() }]
        }
    ];

    columns: KanbanColumn<ReleaseCard>[] = [
        {
            id: 'todo',
            title: 'To do',
            items: [
                { id: 1, title: 'Write the 22.14 release notes', owner: 'Mira', tag: 'docs' },
                { id: 2, title: 'Migrate the export queue of the worker', owner: 'Jonas', tag: 'blocker' },
                { id: 3, title: 'Record the calendar walkthrough', owner: 'Theo', tag: 'docs' }
            ]
        },
        {
            id: 'doing',
            title: 'In progress',
            limit: 3,
            items: [
                { id: 4, title: 'Translate the assistant labels', owner: 'Ana', tag: 'i18n' },
                { id: 5, title: 'Fix the focus ring of the board in dark mode', owner: 'Priya', tag: 'a11y' }
            ]
        },
        {
            id: 'done',
            title: 'Done',
            items: [
                { id: 6, title: 'Freeze the public API', owner: 'Jonas', tag: 'release' },
                { id: 7, title: 'Run the axe audit', owner: 'Priya', tag: 'a11y' },
                { id: 8, title: 'Deploy rc.2 to staging', owner: 'Mira', tag: 'rc' }
            ]
        }
    ];

    readonly events = signal<SchedulerEvent[]>(createEvents());

    readonly chatMessages = signal<ChatMessage[]>([
        { id: 1, role: 'assistant', content: 'Hi, I follow **Release 22.14** for the team. Ask me what is left, who signs it off, or when it ships.' },
        { id: 2, role: 'user', content: 'What is left before 22.14?' },
        { id: 3, role: 'assistant', content: ANSWERS[0].text }
    ]);

    readonly chatGenerating = signal(false);

    readonly chatSuggestions = ['Who signs off the release?', 'When does it ship?'];

    private chatId = 4;

    private chatTimer?: ReturnType<typeof setInterval>;

    phone: string | null = '+33612345678';

    labels: string[] = ['22.14', 'rc.2', 'a11y'];

    note = '@priya can you run the go / no-go checklist on Thursday? #release';

    readonly mentionSuggestions = signal<string[]>([]);

    readonly manifest = MANIFEST;

    signature: string | null = null;

    constructor() {
        const platformId = inject(PLATFORM_ID);
        afterNextRender(() => {
            if (isPlatformBrowser(platformId) && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
                this.shortcutLabel.set('⌘K');
            }
        });
        inject(DestroyRef).onDestroy(() => clearInterval(this.chatTimer));
    }

    resetLayout() {
        this.layout.set(cloneLayout());
    }

    /** Height of the body of a tile, under its header, in pixels. */
    bodyHeight(position: DashboardGridItemPosition) {
        return position.h * ROW_HEIGHT + (position.h - 1) * GAP - HEADER_HEIGHT - 2;
    }

    /** The time grid of the scheduler takes the height left under its toolbar, its day names and its all-day row. */
    schedulerHeight(position: DashboardGridItemPosition) {
        return Math.max(120, this.bodyHeight(position) - 148) + 'px';
    }

    qrSize(position: DashboardGridItemPosition) {
        const width = position.w * 89 + (position.w - 1) * GAP;
        return Math.max(72, Math.min(width - 24, this.bodyHeight(position) - 36));
    }

    moveEvent(event: SchedulerEventChangeEvent) {
        this.events.update((events) => events.map((e) => (e.id === event.event.id ? { ...e, start: event.start, end: event.end } : e)));
    }

    searchMention(event: MentionSearchEvent) {
        const values = event.trigger === '#' ? TAGS : TEAM;
        this.mentionSuggestions.set(values.filter((value) => value.startsWith(event.query.toLowerCase())));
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
            if (done) {
                this.stopChat();
            }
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
        { id: 1, title: 'Release kickoff', start: at(0, 9, 30), end: at(0, 10, 30) },
        { id: 2, title: 'API freeze review', start: at(0, 14), end: at(0, 15, 30), color: '#475569' },
        { id: 3, title: 'Accessibility pass', start: at(1, 10), end: at(1, 12), color: '#0f766e' },
        { id: 4, title: 'Docs walkthrough', start: at(2, 13), end: at(2, 14), color: '#475569' },
        { id: 5, title: 'Cut rc.2', start: at(3, 9, 30), end: at(3, 10, 30) },
        { id: 6, title: 'Go / no-go', start: at(3, 15), end: at(3, 16), color: '#0f766e' },
        { id: 7, title: 'Publish 22.14.0', start: at(4, 11), end: at(4, 12) }
    ];
}
