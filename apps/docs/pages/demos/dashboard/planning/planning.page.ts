import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { Avatar } from '@exhaustive-ui/core/avatar';
import { Button } from '@exhaustive-ui/core/button';
import { DatePicker } from '@exhaustive-ui/core/datepicker';
import { Dialog } from '@exhaustive-ui/core/dialog';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { Kanban, KanbanCardMoveEvent, KanbanColumn } from '@exhaustive-ui/core/kanban';
import { Scheduler, SchedulerDateClickEvent, SchedulerEvent, SchedulerEventChangeEvent, SchedulerEventClickEvent, SchedulerView } from '@exhaustive-ui/core/scheduler';
import { Select } from '@exhaustive-ui/core/select';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { Tag } from '@exhaustive-ui/core/tag';
import { ToggleButton } from '@exhaustive-ui/core/togglebutton';
import { Tour, TourStep } from '@exhaustive-ui/core/tour';
import { compass, plus } from '@exhaustive-ui/icons/round';
import { TEAM, TODAY } from '../data/dashboard-data';
import { CAMPAIGN_COLUMNS, CampaignTask, KIND_COLORS, KIND_LABELS, PLAN_EVENTS, PlanData, PlanKind, Priority } from './planning.data';

interface EventForm {
    id: string | number | null;
    title: string;
    kind: PlanKind;
    day: Date;
    from: Date;
    to: Date;
    member: string | null;
}

const PRIORITY_SEVERITY: Record<Priority, 'warn' | 'info' | 'secondary'> = {
    High: 'warn',
    Medium: 'info',
    Low: 'secondary'
};

const withTime = (day: Date, time: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), time.getHours(), time.getMinutes());

@Component({
    selector: 'dashboard-planning-page',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DatePipe, FormsModule, Avatar, Button, DatePicker, Dialog, InputText, Kanban, Scheduler, Select, SelectButton, Tag, ToggleButton, Tour],
    styles: `
        :host {
            display: flex;
            flex-direction: column;
            gap: 18px;
        }
        .pl-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }
        .pl-legend {
            display: flex;
            flex-wrap: wrap;
            gap: 14px;
            margin: 10px 0 12px;
            font-size: 12px;
            font-weight: 600;
        }
        .pl-legend span {
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        .pl-swatch {
            width: 10px;
            height: 10px;
            border-radius: 3px;
        }
        .pl-team-body {
            display: grid;
            grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
            gap: 24px;
            margin-top: 12px;
        }
        .pl-team {
            list-style: none;
            margin: 0;
            padding: 0;
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
            gap: 12px 24px;
            align-content: start;
        }
        .pl-team li {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .pl-team-text {
            flex: 1 1 auto;
            min-width: 0;
            display: flex;
            flex-direction: column;
        }
        .pl-team-avatar.p-avatar {
            flex: none;
            background: var(--dash-ink);
            color: var(--p-content-background, #fff);
            font-size: 12px;
            font-weight: 700;
        }
        .pl-team-avatar.pl-off.p-avatar {
            background: var(--dash-track);
            color: var(--dash-muted);
        }
        .pl-today {
            padding-left: 24px;
            border-left: 1px solid var(--dash-line-strong);
        }
        @media (max-width: 960px) {
            .pl-team-body {
                grid-template-columns: minmax(0, 1fr);
            }
            .pl-today {
                padding: 14px 0 0;
                border-left: 0;
                border-top: 1px solid var(--dash-line-strong);
            }
        }
        .pl-today ul {
            list-style: none;
            margin: 8px 0 0;
            padding: 0;
            display: flex;
            flex-direction: column;
            gap: 8px;
            font-size: 12.5px;
        }
        .pl-today time {
            display: inline-block;
            min-width: 3rem;
            color: var(--dash-muted);
            font-family: var(--font-mono, 'JetBrains Mono', monospace);
            font-size: 12px;
        }
        .pl-card {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }
        .pl-card-title {
            font-weight: 600;
            line-height: 1.35;
        }
        .pl-card-foot {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
        }
        .pl-card-meta {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 12px;
            color: var(--dash-muted);
        }
        .pl-late {
            color: color-mix(in srgb, var(--dash-warn) 80%, var(--dash-ink));
            font-weight: 700;
        }
        .pl-card-avatar.p-avatar {
            width: 1.75rem;
            height: 1.75rem;
            background: color-mix(in srgb, var(--dash-data) 16%, transparent);
            color: var(--dash-primary);
            font-size: 11px;
            font-weight: 700;
        }
        .pl-column-head {
            display: flex;
            align-items: center;
            gap: 8px;
            width: 100%;
        }
        .pl-column-head span:last-child {
            margin-left: auto;
            color: var(--dash-muted);
            font-size: 12px;
        }
        .pl-form {
            display: flex;
            flex-direction: column;
            gap: 14px;
        }
        .pl-field {
            display: flex;
            flex-direction: column;
            gap: 6px;
        }
        .pl-field label,
        .pl-field-label {
            font-size: 12px;
            font-weight: 700;
        }
        .pl-times {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
        }
        .pl-error {
            margin: 0;
            color: var(--dash-danger);
            font-size: 12px;
        }
        .pl-dialog-foot {
            display: flex;
            justify-content: flex-end;
            gap: 8px;
            width: 100%;
        }
        .pl-dialog-foot .pl-delete {
            margin-right: auto;
        }
    `,
    template: `
        <div class="dash-page-head">
            <div>
                <h1>Planning</h1>
                <p>Deliveries, showroom appointments and team shifts, plus the Winter campaign board.</p>
            </div>
            <div class="pl-actions">
                <p-button id="pl-tour-button" label="Take the tour" [icon]="compass" severity="secondary" [outlined]="true" [rounded]="true" (onClick)="tourVisible.set(true)" />
                <p-button id="pl-new-event" label="New event" [icon]="plus" [rounded]="true" (onClick)="openNew()" />
            </div>
        </div>

        <section class="dash-grid">
            <article class="dash-card dash-span-3" id="pl-scheduler" aria-labelledby="pl-scheduler-title">
                <div class="dash-card-head">
                    <div>
                        <h2 class="dash-card-title" id="pl-scheduler-title">This week</h2>
                        <p class="dash-card-subtitle">Select a free slot to add an event, drag an event to move it.</p>
                    </div>
                </div>
                <div class="pl-legend" aria-hidden="true">
                    @for (kind of kinds; track kind.value) {
                        <span><span class="pl-swatch" [style.background]="colors[kind.value].color"></span>{{ kind.label }}</span>
                    }
                </div>
                <p-scheduler
                    [events]="events()"
                    [(view)]="view"
                    [(date)]="date"
                    [views]="views"
                    locale="en-GB"
                    [firstDayOfWeek]="1"
                    [dayStartHour]="7"
                    [dayEndHour]="21"
                    [scrollToHour]="7"
                    scrollHeight="32rem"
                    style="--p-scheduler-slot-height: 26px"
                    [editable]="true"
                    [nowIndicator]="false"
                    ariaLabel="Planning of the shop"
                    (onSlotClick)="openAt($event)"
                    (onDateClick)="openAt($event)"
                    (onEventClick)="openEvent($event)"
                    (onEventChange)="moveEvent($event)"
                />
            </article>

            <article class="dash-card dash-span-3" id="pl-team" aria-labelledby="pl-team-title">
                <h2 class="dash-card-title" id="pl-team-title">Team</h2>
                <p class="dash-card-subtitle">{{ availableCount() }} of {{ team.length }} available today. People who are off cannot be booked.</p>
                <div class="pl-team-body">
                    <ul class="pl-team">
                        @for (member of team; track member.id) {
                            <li>
                                <p-avatar [label]="member.initials" shape="circle" class="pl-team-avatar" [class.pl-off]="!availability()[member.id]" aria-hidden="true" />
                                <span class="pl-team-text">
                                    <span class="dash-strong" [id]="'pl-member-' + member.id">{{ member.name }}</span>
                                    <span class="dash-muted">{{ member.role }}</span>
                                </span>
                                <p-toggle-button
                                    [ngModel]="availability()[member.id]"
                                    (ngModelChange)="setAvailable(member.id, $event)"
                                    onLabel="Available"
                                    offLabel="Off"
                                    size="small"
                                    [ariaLabel]="(availability()[member.id] ? 'Available' : 'Off') + ', ' + member.name"
                                />
                            </li>
                        }
                    </ul>
                    <div class="pl-today">
                        <h3 class="dash-card-title">Today, {{ today | date: 'EEEE d' }}</h3>
                        <ul>
                            @for (event of todayEvents(); track event.id) {
                                <li>
                                    <time [attr.datetime]="event.start.toISOString()">{{ event.start | date: 'HH:mm' }}</time> {{ event.title }}
                                </li>
                            } @empty {
                                <li class="dash-muted">Nothing planned.</li>
                            }
                        </ul>
                    </div>
                </div>
            </article>

            <article class="dash-card dash-span-3" id="pl-kanban" aria-labelledby="pl-kanban-title">
                <div class="dash-card-head">
                    <div>
                        <h2 class="dash-card-title" id="pl-kanban-title">Winter campaign</h2>
                        <p class="dash-card-subtitle">Gift guide, lookbook and showroom window. Drag a card, or pick it up with Space and move it with the arrows.</p>
                    </div>
                    <p-tag [value]="doneCount() + ' of ' + taskCount() + ' done'" severity="info" [rounded]="true" />
                </div>
                <div style="margin-top:12px;overflow-x:auto">
                    <p-kanban [(columns)]="columns" dataKey="id" itemLabel="title" ariaLabelledBy="pl-kanban-title" (onCardMove)="cardMoved($event)" style="display:block;min-width:52rem">
                        <ng-template #columnHeader let-column let-count="count">
                            <span class="pl-column-head">
                                <span class="dash-strong">{{ column.title }}</span>
                                <span>{{ count }}</span>
                            </span>
                        </ng-template>
                        <ng-template #card let-task let-column="column">
                            <div class="pl-card">
                                <span class="pl-card-title">{{ task.title }}</span>
                                <div class="pl-card-foot">
                                    <span class="pl-card-meta">
                                        <p-tag [value]="task.priority" [severity]="prioritySeverity[task.priority]" [rounded]="true" />
                                        <span [class.pl-late]="isLate(task, column.id)">{{ isLate(task, column.id) ? 'Late, ' : 'Due ' }}{{ task.due | date: 'MMM d' }}</span>
                                    </span>
                                    <p-avatar [label]="member(task.assignee).initials" shape="circle" class="pl-card-avatar" [ariaLabel]="'Assigned to ' + member(task.assignee).name" />
                                </div>
                            </div>
                        </ng-template>
                    </p-kanban>
                </div>
            </article>
        </section>

        <p-dialog [(visible)]="dialogVisible" [header]="form().id === null ? 'New event' : 'Edit event'" [modal]="true" [style]="{ width: '30rem' }" [breakpoints]="{ '640px': '94vw' }" [draggable]="false">
            <div class="pl-form">
                <div class="pl-field">
                    <label for="pl-title">Title</label>
                    <input id="pl-title" pInputText [ngModel]="form().title" (ngModelChange)="patch({ title: $event })" placeholder="Supplier delivery, customer visit…" />
                </div>
                <div class="pl-field">
                    <span class="pl-field-label" id="pl-kind-label">Type</span>
                    <p-select-button [options]="kinds" optionLabel="label" optionValue="value" [ngModel]="form().kind" (ngModelChange)="patch({ kind: $event })" [allowEmpty]="false" size="small" ariaLabelledBy="pl-kind-label" />
                </div>
                <div class="pl-field">
                    <label for="pl-day">Day</label>
                    <p-date-picker inputId="pl-day" [ngModel]="form().day" (ngModelChange)="patch({ day: $event })" dateFormat="D d M yy" [showIcon]="true" appendTo="body" [firstDayOfWeek]="1" />
                </div>
                <div class="pl-times">
                    <div class="pl-field">
                        <label for="pl-from">From</label>
                        <p-date-picker inputId="pl-from" [ngModel]="form().from" (ngModelChange)="patch({ from: $event })" [timeOnly]="true" [stepMinute]="15" appendTo="body" />
                    </div>
                    <div class="pl-field">
                        <label for="pl-to">To</label>
                        <p-date-picker inputId="pl-to" [ngModel]="form().to" (ngModelChange)="patch({ to: $event })" [timeOnly]="true" [stepMinute]="15" appendTo="body" />
                    </div>
                </div>
                @if (timeError()) {
                    <p class="pl-error" role="alert">The end must be after the start.</p>
                }
                <div class="pl-field">
                    <label for="pl-member">Team member</label>
                    <p-select
                        inputId="pl-member"
                        [options]="memberOptions()"
                        optionLabel="label"
                        optionValue="value"
                        optionDisabled="disabled"
                        [ngModel]="form().member"
                        (ngModelChange)="patch({ member: $event })"
                        placeholder="Who is in charge?"
                        appendTo="body"
                    />
                </div>
            </div>
            <ng-template #footer>
                <div class="pl-dialog-foot">
                    @if (form().id !== null) {
                        <p-button class="pl-delete" label="Delete" severity="danger" [text]="true" (onClick)="deleteEvent()" />
                    }
                    <p-button label="Cancel" severity="secondary" [outlined]="true" [rounded]="true" (onClick)="dialogVisible.set(false)" />
                    <p-button label="Save" [rounded]="true" [disabled]="!canSave()" (onClick)="save()" />
                </div>
            </ng-template>
        </p-dialog>

        <p-tour [steps]="tourSteps" [(visible)]="tourVisible" />
    `
})
export class PlanningPage {
    private readonly messages = inject(MessageService);

    readonly plus = plus;
    readonly compass = compass;
    readonly today = TODAY;
    readonly team = TEAM;
    readonly colors = KIND_COLORS;
    readonly prioritySeverity = PRIORITY_SEVERITY;
    readonly kinds = (Object.keys(KIND_LABELS) as PlanKind[]).map((value) => ({ label: KIND_LABELS[value], value }));

    readonly events = signal<SchedulerEvent[]>(PLAN_EVENTS);
    readonly view = signal<SchedulerView>('week');
    readonly date = signal<Date>(new Date(TODAY));
    readonly views: SchedulerView[] = ['day', 'week', 'month'];

    readonly availability = signal<Record<string, boolean>>(Object.fromEntries(TEAM.map((member) => [member.id, member.id !== 't4'])));
    readonly availableCount = computed(() => Object.values(this.availability()).filter(Boolean).length);
    readonly memberOptions = computed(() => TEAM.map((member) => ({ label: `${member.name}, ${member.role}${this.availability()[member.id] ? '' : ' (off)'}`, value: member.id, disabled: !this.availability()[member.id] })));

    readonly todayEvents = computed(() =>
        this.events()
            .filter((event) => event.start.toDateString() === TODAY.toDateString())
            .sort((a, b) => a.start.getTime() - b.start.getTime())
    );

    readonly columns = signal<KanbanColumn<CampaignTask>[]>(CAMPAIGN_COLUMNS.map((column) => ({ id: column.id, title: column.title, items: column.tasks })));
    readonly taskCount = computed(() => this.columns().reduce((sum, column) => sum + column.items.length, 0));
    readonly doneCount = computed(() => this.columns().find((column) => column.id === 'done')?.items.length ?? 0);

    readonly dialogVisible = signal(false);
    readonly form = signal<EventForm>(this.blankForm(new Date(2026, 11, 8, 10)));
    readonly timeError = computed(() => {
        const { from, to } = this.form();
        return !!from && !!to && to.getHours() * 60 + to.getMinutes() <= from.getHours() * 60 + from.getMinutes();
    });
    readonly canSave = computed(() => {
        const form = this.form();
        return !!form.title.trim() && !!form.day && !!form.from && !!form.to && !!form.member && !this.timeError();
    });

    readonly tourVisible = signal(false);
    readonly tourSteps: TourStep[] = [
        { target: '#pl-scheduler', title: 'Your week', content: 'Deliveries in blue, showroom appointments in dark blue and team shifts in light blue. Switch to the day or the month with the buttons on the top right.', placement: 'bottom' },
        { target: '#pl-new-event', title: 'Add an event', content: 'Click here or on a free slot of the calendar. Drag an event to move it to another time or day.' },
        { target: '#pl-team', title: 'Who is in today', content: 'Mark someone as off: they cannot be booked on new events until they are back.', placement: 'top' },
        { target: '#pl-kanban', title: 'Winter campaign', content: 'Each card is a task with its owner, its priority and its due date. Move it to the next column when it progresses.', placement: 'top' }
    ];

    member(id: string) {
        return TEAM.find((member) => member.id === id) ?? TEAM[0];
    }

    isLate(task: CampaignTask, columnId: string) {
        return columnId !== 'done' && task.due < '2026-12-08';
    }

    setAvailable(id: string, available: boolean) {
        this.availability.update((all) => ({ ...all, [id]: available }));
    }

    patch(change: Partial<EventForm>) {
        this.form.update((form) => ({ ...form, ...change }));
    }

    openNew() {
        this.form.set(this.blankForm(new Date(2026, 11, 8, 10)));
        this.dialogVisible.set(true);
    }

    openAt(event: SchedulerDateClickEvent) {
        const start = event.allDay ? new Date(event.start.getFullYear(), event.start.getMonth(), event.start.getDate(), 10) : event.start;
        this.form.set(this.blankForm(start));
        this.dialogVisible.set(true);
    }

    openEvent({ event }: SchedulerEventClickEvent) {
        const data = event.data as PlanData;
        const end = event.end ?? new Date(event.start.getTime() + 3600000);
        this.form.set({ id: event.id, title: event.title, kind: data.kind, day: new Date(event.start), from: new Date(event.start), to: end, member: data.member });
        this.dialogVisible.set(true);
    }

    moveEvent({ event, start, end }: SchedulerEventChangeEvent) {
        this.events.update((events) => events.map((item) => (item.id === event.id ? { ...item, start, end } : item)));
        const time = start.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        this.messages.add({ severity: 'info', summary: 'Event moved', detail: `${event.title}: ${time}.`, life: 3000 });
    }

    save() {
        if (!this.canSave()) return;
        const form = this.form();
        const start = withTime(form.day, form.from);
        const end = withTime(form.day, form.to);
        const data: PlanData = { kind: form.kind, member: form.member! };
        const event: SchedulerEvent = { id: form.id ?? Date.now(), title: form.title.trim(), start, end, ...KIND_COLORS[form.kind], data };
        if (form.id === null) {
            this.events.update((events) => [...events, event]);
            this.messages.add({ severity: 'success', summary: 'Event added', detail: `${event.title}, ${this.member(data.member).name} is in charge.`, life: 3000 });
        } else {
            this.events.update((events) => events.map((item) => (item.id === form.id ? event : item)));
            this.messages.add({ severity: 'success', summary: 'Event updated', detail: event.title, life: 3000 });
        }
        this.date.set(new Date(start));
        this.dialogVisible.set(false);
    }

    deleteEvent() {
        const id = this.form().id;
        const title = this.form().title;
        this.events.update((events) => events.filter((item) => item.id !== id));
        this.messages.add({ severity: 'secondary', summary: 'Event deleted', detail: title, life: 3000 });
        this.dialogVisible.set(false);
    }

    cardMoved({ item, fromColumn, toColumn }: KanbanCardMoveEvent<CampaignTask>) {
        if (fromColumn.id === toColumn.id) return;
        this.messages.add({ severity: toColumn.id === 'done' ? 'success' : 'info', summary: `Moved to ${toColumn.title}`, detail: item.title, life: 3000 });
    }

    private blankForm(start: Date): EventForm {
        const end = new Date(start.getTime() + 3600000);
        const firstAvailable = TEAM.find((member) => this.availability?.()[member.id] ?? true)?.id ?? null;
        return { id: null, title: '', kind: 'showroom', day: new Date(start), from: new Date(start), to: end, member: firstAvailable };
    }
}
