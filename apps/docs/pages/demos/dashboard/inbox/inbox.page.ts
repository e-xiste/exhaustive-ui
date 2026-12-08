import { DatePipe } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { provideAIAssist } from '@exhaustive-ui/core/aiassist';
import { MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { Avatar } from '@exhaustive-ui/core/avatar';
import { Badge } from '@exhaustive-ui/core/badge';
import { Button } from '@exhaustive-ui/core/button';
import { ChatMessage, ChatModule } from '@exhaustive-ui/core/chat';
import { CopyButton } from '@exhaustive-ui/core/copybutton';
import { EmojiPicker, EmojiPickerLoader, EmojiPickerSelectEvent } from '@exhaustive-ui/core/emojipicker';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { IconField } from '@exhaustive-ui/core/iconfield';
import { InlineAIAssistModule } from '@exhaustive-ui/core/inlineaiassist';
import { InputIcon } from '@exhaustive-ui/core/inputicon';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { Listbox } from '@exhaustive-ui/core/listbox';
import { Markdown } from '@exhaustive-ui/core/markdown';
import { Mention, MentionSearchEvent } from '@exhaustive-ui/core/mention';
import { Menu } from '@exhaustive-ui/core/menu';
import { Popover } from '@exhaustive-ui/core/popover';
import { RichTextEditor, RichTextEditorToolbar } from '@exhaustive-ui/core/richtexteditor';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { SmartPasteButton, SmartPasteField } from '@exhaustive-ui/core/smartpastebutton';
import { SmartTextarea } from '@exhaustive-ui/core/smarttextarea';
import { SpeechToTextButton, SpeechToTextResult } from '@exhaustive-ui/core/speechtotextbutton';
import { SplitButton } from '@exhaustive-ui/core/splitbutton';
import { Splitter } from '@exhaustive-ui/core/splitter';
import { Tag } from '@exhaustive-ui/core/tag';
import { arrowRight, ellipsisV, faceSmile, search, send } from '@exhaustive-ui/icons/round';
import { DASHBOARD_BASE } from '../dashboard-shell.component';
import { CUSTOMERS, CURRENT_USER, euro, TEAM } from '../data/dashboard-data';
import { STATUS_SEVERITY } from '../overview/overview.page';
import { inboxAdapter, REPLY_ACTIONS } from './inbox-ai';
import { orderOf, QUICK_REPLIES, teamMember, Thread, THREADS, TOPIC_REPLY, TOPIC_SEVERITY } from './inbox.data';

type Folder = 'open' | 'unread' | 'archived';

interface MentionOption {
    value: string;
    label: string;
    detail: string;
}

/** A node of the editor document, as Tiptap gives it with getJSON(). */
interface DocNode {
    type?: string;
    text?: string;
    marks?: { type: string }[];
    content?: DocNode[];
}

/** Plain Markdown of the reply editor document, built from its JSON so no markup is ever parsed. */
function toMarkdown(node: DocNode | null | undefined): string {
    const walk = (current: DocNode): string => {
        if (current.type === 'text') {
            const marks = new Set((current.marks ?? []).map((mark) => mark.type));
            const text = current.text ?? '';
            return marks.has('bold') ? `**${text}**` : marks.has('italic') ? `*${text}*` : text;
        }
        const inner = (current.content ?? []).map(walk).join('');
        switch (current.type) {
            case 'listItem':
                return `- ${inner.trim()}\n`;
            case 'bulletList':
            case 'orderedList':
                return `${inner}\n`;
            case 'hardBreak':
                return '\n';
            case 'paragraph':
                return `${inner}\n\n`;
            default:
                return inner;
        }
    };
    return node
        ? walk(node)
              .replace(/\n{3,}/g, '\n\n')
              .trim()
        : '';
}

@Component({
    selector: 'dashboard-inbox-page',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [provideAIAssist(inboxAdapter)],
    imports: [
        DatePipe,
        FormsModule,
        ReactiveFormsModule,
        RouterLink,
        Avatar,
        Badge,
        Button,
        ChatModule,
        CopyButton,
        EmojiPicker,
        SvgIcon,
        IconField,
        InlineAIAssistModule,
        InputIcon,
        InputText,
        Listbox,
        Markdown,
        Mention,
        Menu,
        Popover,
        RichTextEditor,
        SelectButton,
        SmartPasteButton,
        SmartPasteField,
        SmartTextarea,
        SpeechToTextButton,
        SplitButton,
        Splitter,
        Tag
    ],
    styles: `
        .ib-card {
            padding: 0;
            overflow: hidden;
        }
        .ib-splitter {
            border: 0;
            background: transparent;
        }
        .ib-list {
            display: flex;
            flex-direction: column;
            gap: 10px;
            height: 100%;
            min-width: 0;
            padding: 16px;
        }
        .ib-list p-icon-field,
        .ib-list input {
            width: 100%;
        }
        .ib-list p-listbox {
            flex: 1 1 auto;
            min-height: 0;
            width: 100%;
        }
        .ib-thread {
            display: grid;
            grid-template-columns: auto minmax(0, 1fr) auto;
            gap: 4px 10px;
            align-items: start;
            width: 100%;
            min-width: 0;
        }
        .ib-thread-main {
            min-width: 0;
        }
        .ib-thread-name {
            display: block;
            font-weight: 650;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .ib-thread-subject {
            display: block;
            margin-top: 2px;
            font-size: 12.5px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .ib-thread-unread .ib-thread-subject {
            font-weight: 600;
        }
        .ib-thread-side {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 6px;
            font-size: 11.5px;
        }
        .ib-thread-tag {
            grid-column: 2 / 4;
        }
        .ib-conversation {
            display: flex;
            flex-direction: column;
            gap: 12px;
            height: 100%;
            min-width: 0;
            padding: 16px 18px;
        }
        .ib-conv-head {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
        }
        .ib-conv-who {
            display: flex;
            align-items: center;
            gap: 10px;
            min-width: 0;
        }
        .ib-conv-who h2 {
            margin: 0;
            font-size: 16px;
        }
        .ib-conv-meta {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 6px;
            font-size: 12.5px;
        }
        .ib-mono {
            font-family: var(--font-mono, 'JetBrains Mono', monospace);
            font-size: 12px;
            font-weight: 600;
        }
        .ib-chat {
            flex: 1 1 auto;
            min-height: 260px;
        }
        :host ::ng-deep .ib-chat .p-chat-composer {
            display: none;
        }
        .ib-reply {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .ib-reply-label {
            font-weight: 650;
            font-size: 13px;
        }
        .ib-reply-tools {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
        }
        .ib-spacer {
            flex: 1 1 auto;
        }
        .ib-cust {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-top: 12px;
        }
        .ib-lines {
            list-style: none;
            margin: 12px 0 0;
            padding: 0;
            display: flex;
            flex-direction: column;
            gap: 6px;
            font-size: 12.5px;
        }
        .ib-lines li {
            display: flex;
            justify-content: space-between;
            gap: 10px;
        }
        .ib-form {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px 12px;
            margin-top: 12px;
        }
        .ib-field {
            display: flex;
            flex-direction: column;
            gap: 4px;
            font-size: 12.5px;
            min-width: 0;
        }
        .ib-field label {
            font-weight: 600;
        }
        .ib-field input,
        .ib-field p-smart-textarea {
            width: 100%;
        }
        .ib-wide {
            grid-column: 1 / -1;
        }
        .ib-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-top: 12px;
        }
        .ib-notes {
            list-style: none;
            margin: 12px 0;
            padding: 0;
            display: flex;
            flex-direction: column;
            gap: 10px;
        }
        .ib-note {
            display: flex;
            gap: 8px;
            font-size: 12.5px;
            line-height: 1.45;
        }
        .ib-note p {
            margin: 2px 0 0;
        }
        .ib-empty {
            margin: auto;
            text-align: center;
        }
        @media (max-width: 760px) {
            .ib-form {
                grid-template-columns: 1fr;
            }
        }
    `,
    template: `
        <div class="dash-page-head">
            <div>
                <h1>Inbox</h1>
                <p>{{ openCount() }} open conversations, {{ unreadCount() }} unread. Replies go out within 2 hours on average.</p>
            </div>
        </div>

        <section class="dash-card ib-card" aria-label="Conversations">
            <p-splitter class="ib-splitter" [layout]="narrow() ? 'vertical' : 'horizontal'" [panelSizes]="narrow() ? [32, 68] : [34, 66]" [minSizes]="[22, 40]" [style]="{ height: narrow() ? '1240px' : '730px' }">
                <ng-template #panel>
                    <div class="ib-list">
                        <p-icon-field>
                            <p-input-icon [icon]="searchIcon" />
                            <input pInputText type="search" aria-label="Search the conversations" placeholder="Search a name, order or subject" [ngModel]="query()" (ngModelChange)="query.set($event)" />
                        </p-icon-field>
                        <span id="ib-folder-label" class="p-hidden-accessible">Folder</span>
                        <p-select-button [options]="folders" [ngModel]="folder()" (ngModelChange)="folder.set($event)" optionLabel="label" optionValue="value" [allowEmpty]="false" size="small" ariaLabelledBy="ib-folder-label" />
                        <p-listbox
                            [options]="visibleThreads()"
                            [ngModel]="selectedId()"
                            (ngModelChange)="select($event)"
                            optionValue="id"
                            optionLabel="customer"
                            scrollHeight="100%"
                            ariaLabel="Conversations"
                            emptyMessage="No conversation matches."
                            [listStyle]="{ height: '100%' }"
                            [style]="{ height: '100%', width: '100%' }"
                        >
                            <ng-template #item let-thread>
                                <div class="ib-thread" [class.ib-thread-unread]="thread.unread">
                                    <p-avatar [label]="thread.initials" shape="circle" aria-hidden="true" />
                                    <div class="ib-thread-main">
                                        <span class="ib-thread-name">{{ thread.customer }}</span>
                                        <span class="ib-thread-subject">{{ thread.subject }}</span>
                                    </div>
                                    <div class="ib-thread-side">
                                        <span class="dash-muted">{{ lastAt(thread) | date: 'MMM d' }}</span>
                                        @if (thread.unread) {
                                            <p-badge [value]="thread.unread" /><span class="p-hidden-accessible">unread</span>
                                        }
                                    </div>
                                    <div class="ib-thread-tag">
                                        <p-tag [value]="thread.topic" [severity]="topicSeverity[thread.topic]" [rounded]="true" />
                                        <span class="dash-muted" style="margin-left:6px;font-size:11.5px">{{ thread.channel }}</span>
                                    </div>
                                </div>
                            </ng-template>
                        </p-listbox>
                    </div>
                </ng-template>
                <ng-template #panel>
                    @if (thread(); as current) {
                        <div class="ib-conversation">
                            <div class="ib-conv-head">
                                <div class="ib-conv-who">
                                    <p-avatar [label]="current.initials" shape="circle" size="large" aria-hidden="true" />
                                    <div>
                                        <h2>{{ current.subject }}</h2>
                                        <div class="ib-conv-meta">
                                            <span class="dash-strong">{{ current.customer }}</span>
                                            <span class="dash-muted">{{ current.city }} · {{ current.channel }}</span>
                                            <span class="ib-mono" id="ib-order-id">{{ current.orderId }}</span>
                                            <p-copy-button [value]="current.orderId" [iconOnly]="true" variant="text" size="small" [rounded]="true" [ariaLabel]="'Copy the order number ' + current.orderId" [tooltip]="true" />
                                            <p-tag [value]="order().status" [severity]="statusSeverity[order().status]" [rounded]="true" />
                                        </div>
                                    </div>
                                </div>
                                <div class="ib-conv-meta">
                                    <span class="dash-muted">Assigned to</span>
                                    <p-avatar [label]="assignee().initials" shape="circle" size="normal" aria-hidden="true" />
                                    <span class="dash-strong">{{ assignee().name }}</span>
                                    <p-button [icon]="moreIcon" [text]="true" [rounded]="true" severity="secondary" ariaLabel="Conversation actions" aria-haspopup="true" (onClick)="menu.toggle($event)" />
                                    <p-menu #menu [model]="threadMenu()" [popup]="true" appendTo="body" />
                                </div>
                            </div>

                            <p-chat class="ib-chat" [messages]="chatMessages()" avatars="all" [retryButton]="false" dateFormat="MMM d, HH:mm" [labels]="{ messages: 'Messages with ' + current.customer }">
                                <ng-template #avatar let-message>
                                    <p-avatar [label]="initialsOf(message.author?.name)" shape="circle" [style]="message.role === 'user' ? { background: 'var(--dash-primary)', color: '#fff' } : null" />
                                </ng-template>
                                <ng-template #message let-message>
                                    <p-markdown [value]="message.content" />
                                </ng-template>
                            </p-chat>

                            <div class="ib-reply">
                                <span class="ib-reply-label" id="ib-reply-label">Reply to {{ firstName(current.customer) }}</span>
                                <div #replyBox>
                                    <p-rich-text-editor
                                        [(ngModel)]="reply"
                                        (onInit)="replyEditor = $event.editor"
                                        [toolbar]="toolbar"
                                        ariaLabelledBy="ib-reply-label"
                                        placeholder="Write your reply, or start from a quick reply"
                                        minHeight="5.5rem"
                                        maxHeight="12rem"
                                        size="small"
                                    />
                                </div>
                                <div class="ib-reply-tools">
                                    <p-inline-ai-assist [for]="replyBox" [actions]="replyActions" size="small" variant="outlined" [labels]="{ trigger: 'Rewrite' }" />
                                    <p-button [icon]="smileIcon" severity="secondary" [outlined]="true" size="small" ariaLabel="Insert an emoji" aria-haspopup="dialog" (onClick)="emojiPanel.toggle($event)" />
                                    <p-popover #emojiPanel ariaLabel="Insert an emoji">
                                        <p-emoji-picker [loader]="emojiLoader" [columns]="8" scrollHeight="14rem" [autofocus]="true" ariaLabel="Emojis" (emojiSelect)="insertEmoji($event); emojiPanel.hide()" />
                                    </p-popover>
                                    <p-speech-to-text-button [iconOnly]="true" variant="outlined" size="small" ariaLabel="Dictate the reply" [tooltip]="true" (onResult)="dictate($event)" />
                                    <span class="ib-spacer"></span>
                                    <p-split-button [label]="quickLabel()" [model]="quickReplies()" severity="secondary" [outlined]="true" size="small" expandAriaLabel="More quick replies" appendTo="body" (onClick)="useQuickReply(defaultReply())" />
                                    <p-button label="Send" [icon]="sendIcon" iconPos="right" size="small" [disabled]="!hasReply()" (onClick)="sendReply()" />
                                </div>
                            </div>
                        </div>
                    } @else {
                        <div class="ib-conversation">
                            <p class="ib-empty dash-muted">Select a conversation to read it.</p>
                        </div>
                    }
                </ng-template>
            </p-splitter>
        </section>

        @if (thread(); as current) {
            <section class="dash-grid" aria-label="Details of the conversation">
                <article class="dash-card" aria-labelledby="ib-customer-title">
                    <div class="dash-card-head">
                        <div>
                            <h2 class="dash-card-title" id="ib-customer-title">Customer</h2>
                            <p class="dash-card-subtitle">Order {{ current.orderId }}, {{ order().date | date: 'MMM d' }} · {{ order().carrier }}</p>
                        </div>
                        <p-tag [value]="customer().tier" [severity]="customer().tier === 'VIP' ? 'info' : 'secondary'" [rounded]="true" />
                    </div>
                    <div class="ib-cust">
                        <p-avatar [label]="current.initials" shape="circle" size="large" aria-hidden="true" />
                        <div style="min-width:0">
                            <div class="dash-strong">{{ current.customer }}</div>
                            <div class="dash-muted" style="font-size:12.5px;overflow-wrap:anywhere">{{ current.email }}</div>
                        </div>
                    </div>
                    <ul class="ib-lines" aria-label="Items of the order">
                        @for (line of order().lines; track $index) {
                            <li>
                                <span>{{ line.quantity }} × {{ line.name }}</span
                                ><span class="dash-strong">{{ euro(line.quantity * line.price) }}</span>
                            </li>
                        }
                    </ul>
                    <div class="dash-stats">
                        <div>
                            <div class="dash-muted">Orders</div>
                            <div class="dash-stat-value">{{ customer().orders }}</div>
                        </div>
                        <div>
                            <div class="dash-muted">Spent</div>
                            <div class="dash-stat-value">{{ euro(customer().spent) }}</div>
                        </div>
                        <div>
                            <div class="dash-muted">Total</div>
                            <div class="dash-stat-value">{{ euro(order().total) }}</div>
                        </div>
                    </div>
                    <a class="dash-link" [routerLink]="base + '/orders'" [queryParams]="{ order: current.orderId }">Open the order <svg pIcon [icon]="arrowRight" aria-hidden="true"></svg></a>
                </article>

                <article class="dash-card" aria-labelledby="ib-address-title">
                    <h2 class="dash-card-title" id="ib-address-title">Delivery address</h2>
                    <p class="dash-card-subtitle">Copy an address from a message, then Smart paste fills the fields.</p>
                    <form class="ib-form" [formGroup]="address" (ngSubmit)="saveAddress()">
                        <div class="ib-field ib-wide">
                            <label for="ib-name">Recipient</label>
                            <input pInputText id="ib-name" formControlName="name" autocomplete="off" />
                        </div>
                        <div class="ib-field ib-wide">
                            <label for="ib-street">Street</label>
                            <input pInputText id="ib-street" formControlName="street" autocomplete="off" />
                        </div>
                        <div class="ib-field">
                            <label for="ib-postcode">Postcode</label>
                            <input pInputText id="ib-postcode" formControlName="postcode" autocomplete="off" />
                        </div>
                        <div class="ib-field">
                            <label for="ib-city">City</label>
                            <input pInputText id="ib-city" formControlName="city" autocomplete="off" />
                        </div>
                        <div class="ib-field ib-wide">
                            <label for="ib-phone">Phone</label>
                            <input pInputText id="ib-phone" type="tel" formControlName="phone" autocomplete="off" />
                        </div>
                        <div class="ib-field ib-wide">
                            <label for="ib-instructions">Instructions for the driver</label>
                            <p-smart-textarea inputId="ib-instructions" formControlName="instructions" [rows]="2" autoResize [role]="driverRole" placeholder="Try: Call" pSmartPasteField [smartPasteIgnore]="true" fluid />
                        </div>
                        <div class="ib-actions ib-wide">
                            <p-smart-paste-button size="small" [overwrite]="true" />
                            <p-button type="submit" label="Save the address" size="small" />
                        </div>
                    </form>
                </article>

                <article class="dash-card" aria-labelledby="ib-notes-title">
                    <h2 class="dash-card-title" id="ib-notes-title">Internal notes</h2>
                    <p class="dash-card-subtitle">Only the team sees them. Type &#64; for a teammate, # for an order.</p>
                    <ul class="ib-notes">
                        @for (note of current.notes; track note.id) {
                            <li class="ib-note">
                                <p-avatar [label]="member(note.authorId).initials" shape="circle" aria-hidden="true" />
                                <div>
                                    <span class="dash-strong">{{ member(note.authorId).name }}</span
                                    ><span class="dash-muted" style="margin-left:6px">{{ note.at | date: 'MMM d, HH:mm' }}</span>
                                    <p>{{ note.text }}</p>
                                </div>
                            </li>
                        } @empty {
                            <li class="dash-muted" style="font-size:12.5px">No note yet.</li>
                        }
                    </ul>
                    <p-mention
                        [(ngModel)]="note"
                        [triggers]="['@', '#']"
                        [suggestions]="mentionSuggestions()"
                        optionLabel="value"
                        (onSearch)="searchMention($event)"
                        [rows]="2"
                        autoResize
                        placeholder="Ask @yanis to check #MS-10426"
                        ariaLabel="New internal note"
                        appendTo="body"
                        fluid
                    >
                        <ng-template #item let-option>
                            <span class="dash-strong">{{ option.label }}</span>
                            <span class="dash-muted" style="margin-left:6px">{{ option.detail }}</span>
                        </ng-template>
                    </p-mention>
                    <div class="ib-actions">
                        <p-button label="Add the note" size="small" severity="secondary" [outlined]="true" [disabled]="!note.trim()" (onClick)="addNote()" />
                    </div>
                </article>
            </section>
        }
    `
})
export class InboxPage {
    private readonly messages = inject(MessageService);

    readonly base = DASHBOARD_BASE;
    readonly euro = euro;
    readonly arrowRight = arrowRight;
    readonly searchIcon = search;
    readonly moreIcon = ellipsisV;
    readonly smileIcon = faceSmile;
    readonly sendIcon = send;
    readonly topicSeverity = TOPIC_SEVERITY;
    readonly statusSeverity = STATUS_SEVERITY;
    readonly replyActions = REPLY_ACTIONS;
    readonly driverRole = 'Instructions for the delivery driver of a home decoration shop';
    readonly toolbar: RichTextEditorToolbar = ['bold', 'italic', 'underline', '|', 'bulletList', 'orderedList', '|', 'link', '|', 'clear'];

    /** emojibase-data, imported only when the picker opens. */
    readonly emojiLoader: EmojiPickerLoader = async (locale) => (await import('@exhaustive-ui/core/emojipicker/emojibase')).emojibase()(locale);

    readonly folders: { label: string; value: Folder }[] = [
        { label: 'Open', value: 'open' },
        { label: 'Unread', value: 'unread' },
        { label: 'Archived', value: 'archived' }
    ];

    readonly threads = signal<Thread[]>(THREADS.map((thread) => ({ ...thread, messages: [...thread.messages], notes: [...thread.notes] })));
    readonly query = signal('');
    readonly folder = signal<Folder>('open');
    readonly selectedId = signal<string | null>(THREADS[0].id);
    readonly narrow = signal(false);
    readonly mentionSuggestions = signal<MentionOption[]>([]);

    reply: string | null = null;
    note = '';

    readonly editor = viewChild(RichTextEditor);

    readonly address = new FormGroup({
        name: new FormControl(''),
        street: new FormControl(''),
        postcode: new FormControl(''),
        city: new FormControl(''),
        phone: new FormControl(''),
        instructions: new FormControl('')
    });

    readonly visibleThreads = computed(() => {
        const query = this.query().trim().toLowerCase();
        const folder = this.folder();
        return this.threads()
            .filter((thread) => (folder === 'archived' ? thread.archived : !thread.archived && (folder === 'open' || thread.unread > 0)))
            .filter((thread) => !query || [thread.customer, thread.orderId, thread.subject, thread.topic].some((text) => text.toLowerCase().includes(query)))
            .sort((a, b) => this.lastAt(b).localeCompare(this.lastAt(a)));
    });

    readonly openCount = computed(() => this.threads().filter((thread) => !thread.archived).length);
    readonly unreadCount = computed(() => this.threads().filter((thread) => !thread.archived && thread.unread > 0).length);

    readonly thread = computed(() => this.threads().find((thread) => thread.id === this.selectedId()) ?? null);
    readonly order = computed(() => orderOf(this.thread()?.orderId ?? ''));
    readonly customer = computed(() => CUSTOMERS.find((customer) => customer.id === this.thread()?.customerId) ?? CUSTOMERS[0]);
    readonly assignee = computed(() => teamMember(this.thread()?.assigneeId));

    readonly chatMessages = computed<ChatMessage[]>(() => {
        const thread = this.thread();
        if (!thread) {
            return [];
        }
        return thread.messages.map((message) => ({
            id: message.id,
            role: message.from === 'team' ? 'user' : 'assistant',
            content: message.text,
            createdAt: message.at,
            author: { name: message.from === 'team' ? teamMember(message.authorId).name : thread.customer }
        }));
    });

    readonly defaultReply = computed(() => {
        const thread = this.thread();
        const id = thread?.orderId === 'MS-10425' ? 'delay' : TOPIC_REPLY[thread?.topic ?? 'Delivery'];
        return QUICK_REPLIES.find((reply) => reply.id === id) ?? QUICK_REPLIES[0];
    });

    readonly quickLabel = computed(() => this.defaultReply().label);

    readonly quickReplies = computed<MenuItem[]>(() => QUICK_REPLIES.filter((reply) => reply !== this.defaultReply()).map((reply) => ({ label: reply.label, command: () => this.useQuickReply(reply) })));

    readonly threadMenu = computed<MenuItem[]>(() => {
        const thread = this.thread();
        if (!thread) {
            return [];
        }
        return [
            {
                label: 'Conversation',
                items: [
                    { label: 'Mark as unread', disabled: thread.unread > 0, command: () => this.markUnread(thread) },
                    { label: thread.archived ? 'Move back to open' : 'Archive', command: () => this.toggleArchive(thread) }
                ]
            },
            {
                label: 'Assign to',
                items: TEAM.map((member) => ({
                    label: member.id === thread.assigneeId ? `${member.name} (assigned)` : member.name,
                    disabled: member.id === thread.assigneeId,
                    command: () => this.assign(thread, member.id)
                }))
            }
        ];
    });

    constructor() {
        // the address form follows the selected conversation
        effect(() => {
            const thread = this.thread();
            if (thread) {
                this.address.reset({ name: thread.customer, street: '', postcode: '', city: thread.city, phone: this.customer().phone, instructions: '' });
            }
        });

        const destroyRef = inject(DestroyRef);
        afterNextRender(() => {
            const query = window.matchMedia('(max-width: 760px)');
            const update = () => this.narrow.set(query.matches);
            update();
            query.addEventListener('change', update);
            destroyRef.onDestroy(() => query.removeEventListener('change', update));
        });

        this.markRead(THREADS[0].id);
    }

    lastAt(thread: Thread) {
        return thread.messages[thread.messages.length - 1]?.at ?? '';
    }

    member(id: string) {
        return teamMember(id);
    }

    firstName(name: string) {
        return name.split(' ')[0];
    }

    initialsOf(name: string | undefined) {
        return (name ?? '')
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2);
    }

    /** The Tiptap editor of the reply box, to read its document as JSON. */
    replyEditor: { getJSON(): DocNode } | null = null;

    hasReply() {
        return !!this.reply && this.replyMarkdown().length > 0;
    }

    private replyMarkdown() {
        return toMarkdown(this.replyEditor?.getJSON());
    }

    select(id: string | null) {
        const previous = this.selectedId();
        if (!id) {
            // a second click on the open conversation keeps it open
            this.selectedId.set(null);
            queueMicrotask(() => this.selectedId.set(previous));
            return;
        }
        if (id !== previous) {
            this.reply = null;
            this.note = '';
        }
        this.selectedId.set(id);
        this.markRead(id);
    }

    private update(id: string, changes: (thread: Thread) => Partial<Thread>) {
        this.threads.update((threads) => threads.map((thread) => (thread.id === id ? { ...thread, ...changes(thread) } : thread)));
    }

    private markRead(id: string) {
        this.update(id, () => ({ unread: 0 }));
    }

    markUnread(thread: Thread) {
        this.update(thread.id, () => ({ unread: 1 }));
        this.messages.add({ severity: 'info', summary: 'Marked as unread', detail: thread.customer, life: 2500 });
    }

    toggleArchive(thread: Thread) {
        this.update(thread.id, (current) => ({ archived: !current.archived }));
        this.messages.add({ severity: 'info', summary: thread.archived ? 'Moved back to open' : 'Archived', detail: `${thread.customer}: ${thread.subject}`, life: 2500 });
        const next = this.visibleThreads()[0];
        this.selectedId.set(next?.id ?? null);
    }

    assign(thread: Thread, memberId: string) {
        this.update(thread.id, () => ({ assigneeId: memberId }));
        this.messages.add({ severity: 'info', summary: 'Assigned', detail: `${thread.customer} is now handled by ${teamMember(memberId).name}.`, life: 2500 });
    }

    useQuickReply(reply: { html: string }) {
        const thread = this.thread();
        this.reply = reply.html.replace('{name}', this.firstName(thread?.customer ?? ''));
    }

    insertEmoji(event: EmojiPickerSelectEvent) {
        this.editor()?.getEditor()?.chain().focus().insertContent(event.unicode).run();
    }

    dictate(result: SpeechToTextResult) {
        if (result.isFinal && result.transcript.trim()) {
            this.editor()
                ?.getEditor()
                ?.chain()
                .focus()
                .insertContent(result.transcript.trim() + ' ')
                .run();
        }
    }

    sendReply() {
        const thread = this.thread();
        if (!thread || !this.reply) {
            return;
        }
        const text = this.replyMarkdown();
        if (!text) {
            return;
        }
        const at = new Date().toISOString();
        this.update(thread.id, (current) => ({ messages: [...current.messages, { id: `${thread.id}-r${current.messages.length + 1}`, from: 'team', authorId: CURRENT_USER.id, at, text }] }));
        this.reply = null;
        this.messages.add({ severity: 'success', summary: 'Reply sent', detail: `${thread.customer} gets it by ${thread.channel === 'Instagram' ? 'Instagram' : 'email'}.`, life: 3000 });
    }

    saveAddress() {
        const thread = this.thread();
        const value = this.address.value;
        if (!thread) {
            return;
        }
        this.messages.add({ severity: 'success', summary: 'Address saved', detail: `${thread.orderId} goes to ${[value.street, value.postcode, value.city].filter(Boolean).join(', ')}.`, life: 3000 });
    }

    searchMention(event: MentionSearchEvent) {
        const query = event.query.toLowerCase();
        if (event.trigger === '#') {
            const orders = this.threads().map((thread) => ({ value: thread.orderId, label: thread.orderId, detail: thread.customer }));
            this.mentionSuggestions.set(orders.filter((order) => order.value.toLowerCase().includes(query)));
        } else {
            const people = TEAM.map((member) => ({ value: member.name.split(' ')[0].toLowerCase(), label: member.name, detail: member.role }));
            this.mentionSuggestions.set(people.filter((person) => person.value.startsWith(query) || person.label.toLowerCase().includes(query)));
        }
    }

    addNote() {
        const thread = this.thread();
        const text = this.note.trim();
        if (!thread || !text) {
            return;
        }
        this.update(thread.id, (current) => ({ notes: [...current.notes, { id: `${thread.id}-n${current.notes.length + 1}`, authorId: CURRENT_USER.id, at: new Date().toISOString(), text }] }));
        this.note = '';
        const mentioned = TEAM.filter((member) => text.toLowerCase().includes('@' + member.name.split(' ')[0].toLowerCase()));
        this.messages.add({ severity: 'info', summary: 'Note added', detail: mentioned.length ? `${mentioned.map((member) => member.name).join(', ')} will be notified.` : 'The team can see it.', life: 3000 });
    }
}
