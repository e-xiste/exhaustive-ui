import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Accordion, AccordionContent, AccordionHeader, AccordionPanel } from '@exhaustive-ui/core/accordion';
import { runAIAssist } from '@exhaustive-ui/core/aiassist';
import { MessageService } from '@exhaustive-ui/core/api';
import { Avatar } from '@exhaustive-ui/core/avatar';
import { Badge } from '@exhaustive-ui/core/badge';
import { Button } from '@exhaustive-ui/core/button';
import { ChatFeedbackEvent, ChatMessage, ChatMessageEvent, ChatModule, ChatSendEvent } from '@exhaustive-ui/core/chat';
import { Chip } from '@exhaustive-ui/core/chip';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { Markdown } from '@exhaustive-ui/core/markdown';
import { MultiSelect } from '@exhaustive-ui/core/multiselect';
import { Select } from '@exhaustive-ui/core/select';
import { Slider } from '@exhaustive-ui/core/slider';
import { ToggleSwitch } from '@exhaustive-ui/core/toggleswitch';
import { plus, sparkles } from '@exhaustive-ui/icons/round';
import { Subscription } from 'rxjs';
import { Approval, APPROVALS, CURRENT_USER } from '../data/dashboard-data';
import { assistantAdapter, AssistantSettings, FOLLOW_UPS, intentOf, Source, SOURCES, STARTERS, Tone, TONES } from './assistant.data';

@Component({
    selector: 'dashboard-assistant-page',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, Accordion, AccordionPanel, AccordionHeader, AccordionContent, Avatar, Badge, Button, ChatModule, Chip, SvgIcon, Markdown, MultiSelect, Select, Slider, ToggleSwitch],
    styles: `
        .as-layout {
            display: grid;
            grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
            gap: 18px;
            align-items: start;
        }
        .as-side {
            display: flex;
            flex-direction: column;
            gap: 18px;
            min-width: 0;
        }
        .as-chat-card {
            display: flex;
            flex-direction: column;
            gap: 12px;
            min-width: 0;
        }
        .as-chat {
            height: 640px;
        }
        .as-sources {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 6px;
            font-size: 12.5px;
        }
        .as-empty {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 12px;
            text-align: center;
            max-width: 30rem;
        }
        .as-empty-icon {
            width: 2.5rem;
            height: 2.5rem;
            padding: 8px;
            border-radius: 14px;
            color: #fff;
            background: var(--dash-ai-gradient, var(--dash-ai));
        }
        .as-empty p {
            margin: 0;
        }
        .as-empty-title {
            font-size: 16px;
            font-weight: 700;
        }
        .as-starters,
        .as-followups {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 8px;
        }
        .as-followups {
            justify-content: flex-start;
            align-items: center;
            font-size: 12.5px;
        }
        .as-ai-avatar {
            background: var(--dash-ai-gradient, var(--dash-ai));
            color: #fff;
        }
        .as-user-avatar {
            background: var(--dash-primary);
            color: #fff;
        }
        .as-approval {
            margin-top: 12px;
            padding: 12px;
            border: 1px solid var(--dash-line-strong);
            border-radius: 14px;
        }
        .as-approval p {
            margin: 8px 0 0;
            font-size: 12.5px;
            line-height: 1.5;
        }
        .as-approval-head {
            display: flex;
            justify-content: space-between;
            gap: 8px;
        }
        .as-approval-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-top: 10px;
        }
        .as-mono {
            font-family: var(--font-mono, 'JetBrains Mono', monospace);
            font-size: 12px;
        }
        .as-settings {
            display: flex;
            flex-direction: column;
            gap: 16px;
            margin-top: 14px;
        }
        .as-setting {
            display: flex;
            flex-direction: column;
            gap: 6px;
            font-size: 12.5px;
        }
        .as-setting label,
        .as-setting-label {
            font-weight: 600;
        }
        .as-setting-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
        }
        .as-slider-head {
            display: flex;
            justify-content: space-between;
        }
        .as-can {
            margin: 0;
            padding-left: 18px;
            list-style: disc;
            font-size: 12.5px;
            line-height: 1.6;
        }
        .as-empty-text {
            margin: 16px 0 4px;
            color: var(--dash-muted);
        }
        @media (max-width: 1100px) {
            .as-layout {
                grid-template-columns: minmax(0, 1fr);
            }
        }
        @media (max-width: 760px) {
            .as-chat {
                height: 560px;
            }
        }
    `,
    template: `
        <div class="dash-page-head">
            <div>
                <h1>AI assistant</h1>
                <p>Ask about sales, stock and orders. Answers come from the shop data of the last 30 days.</p>
            </div>
            <p-button label="New chat" [icon]="plusIcon" severity="secondary" [outlined]="true" [rounded]="true" [disabled]="!messages().length" (onClick)="newChat()" />
        </div>

        <div class="as-layout">
            <article class="dash-card as-chat-card" aria-labelledby="as-chat-title">
                <div class="dash-card-head">
                    <div>
                        <h2 class="dash-card-title" id="as-chat-title">Conversation</h2>
                        <p class="dash-card-subtitle">Answers can be wrong: check the figures before you act on them.</p>
                    </div>
                </div>
                <div class="as-sources">
                    <span class="dash-muted" id="as-sources-label">Reads</span>
                    @for (source of sources(); track source) {
                        <p-chip [label]="source" [removable]="sources().length > 1" (onRemove)="removeSource(source)" />
                    }
                </div>
                <p-chat
                    class="as-chat"
                    [messages]="messages()"
                    avatars="all"
                    [feedback]="true"
                    placeholder="Ask about products, stock, orders or revenue"
                    [labels]="{ messages: 'Conversation with the assistant' }"
                    (send)="onSend($event)"
                    (stop)="stop()"
                    (retry)="onRetry($event)"
                    (feedbackChange)="onFeedback($event)"
                >
                    <ng-template #empty let-send="send">
                        <div class="as-empty">
                            <svg pIcon [icon]="sparklesIcon" class="as-empty-icon" aria-hidden="true"></svg>
                            <p class="as-empty-title">What do you want to know about the shop?</p>
                            <p class="dash-muted">Pick a question to start, or type your own.</p>
                            <div class="as-starters">
                                @for (starter of starters; track starter.label) {
                                    <p-button [label]="starter.label" [rounded]="true" [outlined]="true" severity="secondary" size="small" (onClick)="send(starter.text)" />
                                }
                            </div>
                        </div>
                    </ng-template>
                    <ng-template #avatar let-role="role">
                        @if (role === 'user') {
                            <p-avatar [label]="user.initials" shape="circle" class="as-user-avatar" />
                        } @else {
                            <p-avatar [icon]="sparklesIcon" shape="circle" class="as-ai-avatar" />
                        }
                    </ng-template>
                    <ng-template #message let-message let-streaming="streaming">
                        @if (message.role === 'user') {
                            <span style="white-space:pre-wrap">{{ message.content }}</span>
                        } @else {
                            <p-markdown [value]="message.content" [streaming]="streaming" />
                        }
                    </ng-template>
                </p-chat>
                @if (autoSuggest() && followUps().length && !generating()) {
                    <div class="as-followups">
                        <span class="dash-muted">Next:</span>
                        @for (question of followUps(); track question) {
                            <p-button [label]="question" [rounded]="true" [text]="true" size="small" (onClick)="ask(question)" />
                        }
                    </div>
                }
            </article>

            <div class="as-side">
                <article class="dash-card" aria-labelledby="as-approvals-title">
                    <div class="dash-card-head">
                        <div>
                            <h2 class="dash-card-title" id="as-approvals-title">Suggestions to approve</h2>
                            <p class="dash-card-subtitle">The assistant suggests, you decide</p>
                        </div>
                        @if (approvals().length) {
                            <p-badge [value]="approvals().length" class="dash-ai-badge" /><span class="p-hidden-accessible">suggestions waiting</span>
                        }
                    </div>
                    @for (item of approvals(); track item.id) {
                        <div class="as-approval">
                            <div class="as-approval-head">
                                <span class="dash-strong">{{ item.title }}</span>
                                <span class="dash-muted">{{ item.when }}</span>
                            </div>
                            <div class="dash-muted as-mono">{{ item.reference }}</div>
                            <p>{{ item.body }}</p>
                            <div class="as-approval-actions">
                                <p-button [label]="item.action" size="small" [rounded]="true" (onClick)="approve(item)" />
                                <p-button label="Dismiss" size="small" [rounded]="true" severity="secondary" [outlined]="true" (onClick)="dismiss(item)" />
                            </div>
                        </div>
                    } @empty {
                        <p class="as-empty-text">All caught up. New suggestions appear here.</p>
                    }
                </article>

                <article class="dash-card" aria-labelledby="as-settings-title">
                    <h2 class="dash-card-title" id="as-settings-title">Settings</h2>
                    <p class="dash-card-subtitle">How the assistant answers</p>
                    <div class="as-settings">
                        <div class="as-setting-row">
                            <label for="as-auto">Suggest next questions</label>
                            <p-toggle-switch inputId="as-auto" [ngModel]="autoSuggest()" (ngModelChange)="autoSuggest.set($event)" />
                        </div>
                        <div class="as-setting">
                            <label for="as-tone">Tone</label>
                            <p-select inputId="as-tone" [options]="tones" [ngModel]="tone()" (ngModelChange)="tone.set($event)" appendTo="body" />
                        </div>
                        <div class="as-setting">
                            <div class="as-slider-head">
                                <span class="as-setting-label" id="as-creativity-label">Creativity</span>
                                <span class="dash-muted">{{ creativity() }}%{{ creativity() >= 60 ? ', adds ideas' : '' }}</span>
                            </div>
                            <p-slider [ngModel]="creativity()" (ngModelChange)="creativity.set($event)" [step]="10" ariaLabelledBy="as-creativity-label" />
                        </div>
                        <div class="as-setting">
                            <label for="as-sources">Data sources</label>
                            <p-multi-select inputId="as-sources" [options]="allSources" [ngModel]="sources()" (ngModelChange)="setSources($event)" display="chip" [filter]="false" [showToggleAll]="false" appendTo="body" placeholder="Choose sources" />
                        </div>
                    </div>
                </article>

                <article class="dash-card" aria-labelledby="as-can-title">
                    <h2 class="dash-card-title" id="as-can-title">What the assistant can do</h2>
                    <p-accordion value="read" style="margin-top:8px">
                        <p-accordion-panel value="read">
                            <p-accordion-header>Read your shop data</p-accordion-header>
                            <p-accordion-content>
                                <ul class="as-can">
                                    <li>Top products of the week, by revenue</li>
                                    <li>Products under their reorder threshold</li>
                                    <li>Orders older than 3 days and not delivered</li>
                                    <li>Revenue against the previous 30 days</li>
                                </ul>
                            </p-accordion-content>
                        </p-accordion-panel>
                        <p-accordion-panel value="suggest">
                            <p-accordion-header>Suggest actions</p-accordion-header>
                            <p-accordion-content>
                                <p class="as-can" style="padding:0;margin:0">Reorders, refunds and price changes wait in <span class="dash-ai-text dash-strong">Suggestions to approve</span>. Nothing happens until you approve.</p>
                            </p-accordion-content>
                        </p-accordion-panel>
                        <p-accordion-panel value="limits">
                            <p-accordion-header>What it cannot do</p-accordion-header>
                            <p-accordion-content>
                                <p class="as-can" style="padding:0;margin:0">It does not email customers, pay suppliers or change prices on its own, and it only reads the sources you turn on.</p>
                            </p-accordion-content>
                        </p-accordion-panel>
                    </p-accordion>
                </article>
            </div>
        </div>
    `
})
export class AssistantPage {
    private readonly toasts = inject(MessageService);

    readonly plusIcon = plus;
    readonly sparklesIcon = sparkles;
    readonly user = CURRENT_USER;
    readonly starters = STARTERS;
    readonly tones = TONES;
    readonly allSources = SOURCES;

    readonly messages = signal<ChatMessage[]>([]);
    readonly approvals = signal<Approval[]>([...APPROVALS]);
    readonly autoSuggest = signal(true);
    readonly tone = signal<Tone>('Friendly');
    readonly creativity = signal(40);
    readonly sources = signal<Source[]>(['Orders', 'Stock', 'Revenue']);

    readonly generating = computed(() => this.messages().some((message) => message.status === 'streaming'));

    readonly followUps = computed(() => {
        const lastQuestion = [...this.messages()].reverse().find((message) => message.role === 'user');
        return lastQuestion ? FOLLOW_UPS[intentOf(lastQuestion.content)] : [];
    });

    private readonly adapter = assistantAdapter(() => this.settings());
    private nextId = 1;
    private running: Subscription | null = null;

    constructor() {
        inject(DestroyRef).onDestroy(() => this.running?.unsubscribe());
    }

    private settings(): AssistantSettings {
        return { tone: this.tone(), creativity: this.creativity(), sources: this.sources() };
    }

    onSend({ text }: ChatSendEvent) {
        this.ask(text);
    }

    ask(text: string) {
        if (this.generating()) {
            return;
        }
        this.messages.update((messages) => [...messages, { id: this.nextId++, role: 'user', content: text, createdAt: new Date(), author: { name: CURRENT_USER.name } }]);
        this.answer(text);
    }

    onRetry({ message }: ChatMessageEvent) {
        const list = this.messages();
        const index = list.findIndex((item) => item.id === message.id);
        const question = [...list.slice(0, index)].reverse().find((item) => item.role === 'user');
        this.messages.set(list.filter((item) => item.id !== message.id));
        if (question) {
            this.answer(question.content);
        }
    }

    onFeedback(event: ChatFeedbackEvent) {
        this.messages.update((messages) => messages.map((message) => (message.id === event.message.id ? { ...message, feedback: event.value } : message)));
        if (event.value) {
            this.toasts.add({ severity: 'info', summary: 'Thanks', detail: event.value === 'up' ? 'Glad it helped.' : 'Noted, the answer will be reviewed.', life: 2500 });
        }
    }

    stop() {
        this.running?.unsubscribe();
        this.running = null;
        this.messages.update((messages) => messages.map((message) => (message.status === 'streaming' ? { ...message, status: 'done', content: message.content || '*Stopped before answering.*' } : message)));
    }

    newChat() {
        this.stop();
        this.messages.set([]);
    }

    removeSource(source: Source) {
        this.sources.update((sources) => sources.filter((item) => item !== source));
    }

    setSources(sources: Source[] | null) {
        // the assistant needs at least one source
        this.sources.set(sources?.length ? SOURCES.filter((source) => sources.includes(source)) : [this.sources()[0]]);
    }

    approve(item: Approval) {
        this.approvals.update((items) => items.filter((approval) => approval.id !== item.id));
        this.toasts.add({ severity: 'success', summary: 'Approved', detail: `${item.title}: done.`, life: 3000 });
    }

    dismiss(item: Approval) {
        this.approvals.update((items) => items.filter((approval) => approval.id !== item.id));
        this.toasts.add({ severity: 'secondary', summary: 'Dismissed', detail: `${item.title}: the assistant will not suggest it again this week.`, life: 3000 });
    }

    private answer(question: string) {
        const id = this.nextId++;
        this.messages.update((messages) => [...messages, { id, role: 'assistant', content: '', status: 'streaming', createdAt: new Date(), author: { name: 'Shop assistant' } }]);
        this.running?.unsubscribe();
        this.running = runAIAssist(this.adapter, { task: 'completion', text: question, instructions: 'Answer the shop manager from the shop data, in Markdown.', context: { phrases: [], after: '', maxWords: 400 } }).subscribe({
            next: (update) => this.update(id, { content: update.text, status: update.done ? 'done' : 'streaming' }),
            error: () => this.update(id, { status: 'error', error: 'The assistant could not answer. Try again.' })
        });
    }

    private update(id: number, changes: Partial<ChatMessage>) {
        this.messages.update((messages) => messages.map((message) => (message.id === id ? { ...message, ...changes } : message)));
    }
}
