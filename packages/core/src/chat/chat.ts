import { Clipboard } from '@angular/cdk/clipboard';
import { DatePipe, isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    effect,
    ElementRef,
    input,
    model,
    NgModule,
    numberAttribute,
    output,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation,
    inject
} from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { formatMessage, injectFileSizeLocale, injectLabels, injectLocale, injectTranslation } from '@exhaustive-ui/core/config';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { DateAdapter } from '@exhaustive-ui/core/date';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { InfiniteScroll } from '@exhaustive-ui/core/infinitescroll';
import { Markdown, markdownPlainText, parseMarkdown } from '@exhaustive-ui/core/markdown';
import type { InfiniteScrollLabels } from '@exhaustive-ui/core/types/infinitescroll';
import type { MarkdownBlock } from '@exhaustive-ui/core/types/markdown';
import type {
    ChatAttachment,
    ChatAvatars,
    ChatAvatarTemplateContext,
    ChatComposerActionsTemplateContext,
    ChatCopyEvent,
    ChatEditEvent,
    ChatEmptyTemplateContext,
    ChatFeedback,
    ChatFeedbackEvent,
    ChatLabels,
    ChatLoadHistoryEvent,
    ChatMessage,
    ChatMessageEvent,
    ChatMessageTemplateContext,
    ChatPassThrough,
    ChatSendEvent,
    ChatSuggestion
} from '@exhaustive-ui/core/types/chat';
import { uuid } from '@exhaustive-ui/utils';
import { ChatStyle } from './style/chatstyle';
import { formatFileSize } from '@exhaustive-ui/core/utils';

/**
 * Default texts of Chat.
 * @group Constants
 */
export const CHAT_DEFAULT_LABELS: ChatLabels = {
    messages: 'Conversation',
    user: 'You',
    assistant: 'Assistant',
    system: 'System',
    input: 'Message',
    send: 'Send',
    stop: 'Stop generating',
    attach: 'Attach files',
    attachments: 'Attached files',
    removeAttachment: 'Remove {0}',
    copy: 'Copy',
    copied: 'Copied',
    copiedAnnouncement: 'Copied',
    copyFailed: 'The message could not be copied',
    retry: 'Retry',
    regenerate: 'Regenerate',
    goodResponse: 'Good response',
    badResponse: 'Bad response',
    edit: 'Edit',
    editInput: 'Edit message',
    save: 'Save',
    cancel: 'Cancel',
    actions: 'Message actions',
    error: 'The answer could not be generated.',
    jumpToLatest: 'Jump to latest',
    suggestions: 'Suggestions',
    emptyTitle: 'How can I help you today?',
    generating: 'Generating an answer',
    stopped: 'Generation stopped',
    announcement: '{0}: {1}',
    errorAnnouncement: '{0}: {1}',
    counter: '{0} / {1}',
    historyLoading: 'Loading older messages',
    historyLoaded: '{count, plural, one {# older message loaded} other {# older messages loaded}}',
    historyEnd: 'Start of the conversation'
};

/**
 * Distance in pixels from the end of the conversation under which it is considered read to the end.
 */
const BOTTOM_THRESHOLD = 24;

const LOG_SIZE = 20;

const ICONS = {
    send: 'M12 19V5M5 12l7-7 7 7',
    stop: 'M7 7h10v10H7z',
    attach: 'M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48',
    copy: 'M9 9h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2zM5 15a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2',
    check: 'M5 12l5 5L20 7',
    regenerate: 'M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6',
    up: 'M7 10v11M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88z',
    down: 'M17 14V3M9 18.12L10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88z',
    edit: 'M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z',
    close: 'M18 6L6 18M6 6l12 12',
    jump: 'M12 5v14M19 12l-7 7-7-7',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6',
    assistant: 'M12 3l1.9 5.8L20 10.5l-6.1 1.7L12 18l-1.9-5.8L4 10.5l6.1-1.7zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
    user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    error: 'M12 8v4M12 16h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z'
};

function blocksText(blocks: MarkdownBlock[]): string[] {
    const parts: string[] = [];
    for (const block of blocks) {
        switch (block.type) {
            case 'heading':
                parts.push(block.text);
                break;
            case 'paragraph':
                parts.push(markdownPlainText(block.children));
                break;
            case 'code':
                parts.push(block.code);
                break;
            case 'blockquote':
                parts.push(...blocksText(block.children));
                break;
            case 'list':
                block.items.forEach((item) => parts.push(...blocksText(item.children)));
                break;
            case 'table':
                [block.header, ...block.rows].forEach((row) => parts.push(row.map((cell) => markdownPlainText(cell)).join(', ')));
                break;
            case 'html':
                parts.push(block.html.replace(/<[^>]*>/g, ' '));
                break;
        }
    }
    return parts.filter((part) => part.trim());
}

/**
 * Plain text of a Markdown text, to announce it to screen readers.
 * @group Functions
 */
export function chatPlainText(markdown: string | null | undefined): string {
    return blocksText(parseMarkdown(markdown ?? '').blocks)
        .join('\n')
        .replace(/[ \t]+/g, ' ')
        .trim();
}

/**
 * Chat is an accessible conversation UI for AI assistants: streamed Markdown answers, a composer with attachments and suggestions, copy, regenerate, feedback and edit actions, older messages loaded on scroll and screen reader announcements of the complete answers.
 * @group Components
 */
@Component({
    selector: 'p-chat',
    standalone: true,
    imports: [NgTemplateOutlet, DatePipe, Markdown, InfiniteScroll, SharedModule, BindModule],
    template: `
        @if (headerTemplate()) {
            <div [class]="cx('header')" [pBind]="ptm('header')">
                <ng-container *ngTemplateOutlet="headerTemplate()!" />
            </div>
        }
        <div [class]="cx('body')" [pBind]="ptm('body')">
            <div #scroller [class]="cx('messages')" role="group" tabindex="0" [attr.aria-label]="labelOf('messages')" [attr.aria-busy]="isGenerating() || null" [pBind]="ptm('messages')">
                @if (!messageList().length) {
                    <div [class]="cx('empty')" [pBind]="ptm('empty')">
                        @if (emptyTemplate()) {
                            <ng-container *ngTemplateOutlet="emptyTemplate()!; context: emptyContext" />
                        } @else {
                            <p [class]="cx('emptyTitle')" [pBind]="ptm('emptyTitle')">{{ labelOf('emptyTitle') }}</p>
                        }
                    </div>
                }
                <div
                    [class]="cx('list')"
                    data-p-chat-list
                    pInfiniteScroll
                    direction="up"
                    itemSelector="[data-p-chat-message]"
                    [scrollContainer]="scroller"
                    [hasMore]="hasMoreHistory()"
                    [loading]="loadingHistory()"
                    [labels]="historyLabels()"
                    (scrolledUp)="onScrolledUp()"
                    [pBind]="ptm('list')"
                >
                    @if (loadingHistory()) {
                        <div [class]="cx('historyLoader')" aria-hidden="true" [pBind]="ptm('historyLoader')">
                            <span [class]="cx('spinner')"></span>
                            <span>{{ labelOf('historyLoading') }}</span>
                        </div>
                    }
                    @for (message of messageList(); track message.id; let index = $index; let last = $last) {
                        <article data-p-chat-message tabindex="-1" [class]="cx('message', { message, editing: editingId() === message.id })" [attr.data-role]="message.role" [attr.aria-labelledby]="idOf(message, 'author')" [pBind]="ptm('message')">
                            @if (hasAvatar(message)) {
                                <div [class]="cx('avatar', { message })" aria-hidden="true" [pBind]="ptm('avatar')">
                                    @if (avatarTemplate()) {
                                        <ng-container *ngTemplateOutlet="avatarTemplate()!; context: avatarContext(message)" />
                                    } @else if (message.author?.image) {
                                        <img [class]="cx('avatarImage')" [attr.src]="message.author!.image" alt="" />
                                    } @else if (message.role === 'user' && message.author?.name) {
                                        <span>{{ initialsOf(message.author!.name) }}</span>
                                    } @else {
                                        <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                                            <path [attr.d]="message.role === 'user' ? icons.user : icons.assistant" />
                                        </svg>
                                    }
                                </div>
                            }
                            <div [class]="cx('messageMain')">
                                <div [class]="cx('bubble')" [pBind]="ptm('bubble')">
                                    @if (message.role === 'user') {
                                        <span class="p-hidden-accessible" [attr.id]="idOf(message, 'author')">{{ authorOf(message) }}</span>
                                    }
                                    @if (message.role !== 'user' || message.createdAt != null) {
                                        <div [class]="cx('meta')" [pBind]="ptm('meta')">
                                            @if (message.role !== 'user') {
                                                <span [class]="cx('author')" [attr.id]="idOf(message, 'author')" [pBind]="ptm('author')">{{ authorOf(message) }}</span>
                                            }
                                            @if (message.createdAt != null) {
                                                <time [class]="cx('time')" [attr.datetime]="isoOf(message.createdAt)" [pBind]="ptm('time')">{{ wallClockOf(message.createdAt) | date: dateFormat() }}</time>
                                            }
                                        </div>
                                    }
                                    @if (editingId() === message.id) {
                                        <div [class]="cx('editor')" [pBind]="ptm('editor')">
                                            <textarea
                                                [class]="cx('editInput')"
                                                [attr.id]="idOf(message, 'edit-input')"
                                                [value]="editText()"
                                                rows="2"
                                                [attr.maxlength]="maxLength() ?? null"
                                                [attr.aria-label]="labelOf('editInput')"
                                                (input)="onEditInput($event)"
                                                (keydown)="onEditKeydown($event, message)"
                                                [pBind]="ptm('editInput')"
                                            ></textarea>
                                            <div [class]="cx('editorActions')">
                                                <button type="button" [class]="cx('editButton', { primary: false })" (click)="cancelEdit(message)" [pBind]="ptm('editButton')">{{ labelOf('cancel') }}</button>
                                                <button type="button" [class]="cx('editButton', { primary: true })" [attr.aria-disabled]="!editText().trim() || null" (click)="saveEdit(message)" [pBind]="ptm('editButton')">
                                                    {{ labelOf('save') }}
                                                </button>
                                            </div>
                                        </div>
                                    } @else {
                                        <div [class]="cx('content', { message })" [pBind]="ptm('content')">
                                            @if (messageTemplate()) {
                                                <ng-container *ngTemplateOutlet="messageTemplate()!; context: messageContext(message, index, last)" />
                                            } @else if (message.role === 'user' || !markdown()) {
                                                <span [class]="cx('text')">{{ message.content }}</span>
                                            } @else {
                                                <p-markdown [value]="message.content" [streaming]="message.status === 'streaming'" [breaks]="true" [linkTarget]="linkTarget()" />
                                            }
                                        </div>
                                    }
                                    @if (message.attachments?.length) {
                                        <ul [class]="cx('messageAttachments')" [attr.aria-label]="labelOf('attachments')" [pBind]="ptm('messageAttachments')">
                                            @for (attachment of message.attachments; track attachment.id) {
                                                <li [class]="cx('messageAttachment')" [pBind]="ptm('messageAttachment')">
                                                    <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                                        <path [attr.d]="icons.file" />
                                                    </svg>
                                                    @if (attachment.url) {
                                                        <a [class]="cx('attachmentName')" [attr.href]="attachment.url" target="_blank" rel="noopener noreferrer">{{ attachment.name }}</a>
                                                    } @else {
                                                        <span [class]="cx('attachmentName')">{{ attachment.name }}</span>
                                                    }
                                                    @if (attachment.size != null) {
                                                        <span [class]="cx('attachmentSize')">{{ sizeOf(attachment.size) }}</span>
                                                    }
                                                </li>
                                            }
                                        </ul>
                                    }
                                    @if (message.status === 'error') {
                                        <div [class]="cx('error')" [pBind]="ptm('error')">
                                            <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                                <path [attr.d]="icons.error" />
                                            </svg>
                                            <span [class]="cx('errorText')">{{ message.error || labelOf('error') }}</span>
                                            @if (retryButton()) {
                                                <button type="button" [class]="cx('retryButton')" (click)="onRetry(message, index)" [pBind]="ptm('retryButton')">
                                                    <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                                        <path [attr.d]="icons.regenerate" />
                                                    </svg>
                                                    <span>{{ labelOf('retry') }}</span>
                                                </button>
                                            }
                                        </div>
                                    }
                                </div>
                                @if (hasActions(message, index)) {
                                    <div [class]="cx('actions')" role="group" [attr.aria-label]="labelOf('actions')" [pBind]="ptm('actions')">
                                        @if (copyButton()) {
                                            <button
                                                type="button"
                                                [class]="cx('action', { copied: copiedId() === message.id })"
                                                [attr.aria-label]="copiedId() === message.id ? labelOf('copied') : labelOf('copy')"
                                                [attr.title]="copiedId() === message.id ? labelOf('copied') : labelOf('copy')"
                                                (click)="copy(message)"
                                                [pBind]="ptm('action')"
                                            >
                                                <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                                    <path [attr.d]="copiedId() === message.id ? icons.check : icons.copy" />
                                                </svg>
                                            </button>
                                        }
                                        @if (message.role === 'assistant') {
                                            @if (retryButton() && index === lastAssistantIndex()) {
                                                <button
                                                    type="button"
                                                    [class]="cx('action')"
                                                    [attr.aria-label]="labelOf('regenerate')"
                                                    [attr.title]="labelOf('regenerate')"
                                                    [disabled]="isGenerating()"
                                                    (click)="onRetry(message, index)"
                                                    [pBind]="ptm('action')"
                                                >
                                                    <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                                        <path [attr.d]="icons.regenerate" />
                                                    </svg>
                                                </button>
                                            }
                                            @if (feedback()) {
                                                <button
                                                    type="button"
                                                    [class]="cx('action', { pressed: message.feedback === 'up' })"
                                                    [attr.aria-label]="labelOf('goodResponse')"
                                                    [attr.title]="labelOf('goodResponse')"
                                                    [attr.aria-pressed]="message.feedback === 'up'"
                                                    (click)="onFeedback(message, 'up')"
                                                    [pBind]="ptm('action')"
                                                >
                                                    <svg
                                                        [class]="cx('icon')"
                                                        viewBox="0 0 24 24"
                                                        [attr.fill]="message.feedback === 'up' ? 'currentColor' : 'none'"
                                                        stroke="currentColor"
                                                        stroke-width="2"
                                                        stroke-linecap="round"
                                                        stroke-linejoin="round"
                                                        aria-hidden="true"
                                                        focusable="false"
                                                    >
                                                        <path [attr.d]="icons.up" />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    [class]="cx('action', { pressed: message.feedback === 'down' })"
                                                    [attr.aria-label]="labelOf('badResponse')"
                                                    [attr.title]="labelOf('badResponse')"
                                                    [attr.aria-pressed]="message.feedback === 'down'"
                                                    (click)="onFeedback(message, 'down')"
                                                    [pBind]="ptm('action')"
                                                >
                                                    <svg
                                                        [class]="cx('icon')"
                                                        viewBox="0 0 24 24"
                                                        [attr.fill]="message.feedback === 'down' ? 'currentColor' : 'none'"
                                                        stroke="currentColor"
                                                        stroke-width="2"
                                                        stroke-linecap="round"
                                                        stroke-linejoin="round"
                                                        aria-hidden="true"
                                                        focusable="false"
                                                    >
                                                        <path [attr.d]="icons.down" />
                                                    </svg>
                                                </button>
                                            }
                                        }
                                        @if (message.role === 'user' && editable() && index === lastUserIndex()) {
                                            <button
                                                type="button"
                                                [class]="cx('action')"
                                                [attr.id]="idOf(message, 'edit')"
                                                [attr.aria-label]="labelOf('edit')"
                                                [attr.title]="labelOf('edit')"
                                                [disabled]="isGenerating() || disabled()"
                                                (click)="startEdit(message)"
                                                [pBind]="ptm('action')"
                                            >
                                                <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                                    <path [attr.d]="icons.edit" />
                                                </svg>
                                            </button>
                                        }
                                    </div>
                                }
                            </div>
                        </article>
                    }
                </div>
            </div>
            @if (showJumpButton()) {
                <button type="button" [class]="cx('jumpButton')" (click)="jumpToLatest()" [pBind]="ptm('jumpButton')">
                    <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                        <path [attr.d]="icons.jump" />
                    </svg>
                    <span>{{ labelOf('jumpToLatest') }}</span>
                </button>
            }
        </div>
        <div [class]="cx('composer')" [pBind]="ptm('composer')">
            @if (showSuggestions()) {
                <ul [class]="cx('suggestions')" [attr.aria-label]="labelOf('suggestions')" [pBind]="ptm('suggestions')">
                    @for (suggestion of normalizedSuggestions(); track $index) {
                        <li>
                            <button type="button" [class]="cx('suggestion')" [disabled]="disabled()" (click)="sendText(suggestion.text ?? suggestion.label)" [pBind]="ptm('suggestion')">{{ suggestion.label }}</button>
                        </li>
                    }
                </ul>
            }
            <div [class]="cx('composerBox')" [pBind]="ptm('composerBox')">
                @if (draftAttachments().length) {
                    <ul [class]="cx('attachmentList')" [attr.aria-label]="labelOf('attachments')" [pBind]="ptm('attachmentList')">
                        @for (attachment of draftAttachments(); track attachment.id) {
                            <li [class]="cx('attachment')" [pBind]="ptm('attachment')">
                                <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                    <path [attr.d]="icons.file" />
                                </svg>
                                <span [class]="cx('attachmentName')">{{ attachment.name }}</span>
                                @if (attachment.size != null) {
                                    <span [class]="cx('attachmentSize')">{{ sizeOf(attachment.size) }}</span>
                                }
                                <button
                                    type="button"
                                    [class]="cx('attachmentRemoveButton')"
                                    [attr.aria-label]="removeLabel(attachment)"
                                    [attr.title]="removeLabel(attachment)"
                                    [disabled]="disabled()"
                                    (click)="removeAttachment(attachment)"
                                    [pBind]="ptm('attachmentRemoveButton')"
                                >
                                    <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                        <path [attr.d]="icons.close" />
                                    </svg>
                                </button>
                            </li>
                        }
                    </ul>
                }
                <textarea
                    #input
                    [class]="cx('input')"
                    rows="1"
                    [value]="draft()"
                    [disabled]="disabled()"
                    [attr.placeholder]="placeholder() || null"
                    [attr.maxlength]="maxLength() ?? null"
                    [attr.aria-label]="labelOf('input')"
                    [attr.aria-describedby]="maxLength() ? uid + '_counter' : null"
                    (input)="onInput($event)"
                    (keydown)="onInputKeydown($event)"
                    (paste)="onPaste($event)"
                    [pBind]="ptm('input')"
                ></textarea>
                <div [class]="cx('toolbar')" [pBind]="ptm('toolbar')">
                    @if (allowAttachments()) {
                        <button type="button" [class]="cx('attachButton')" [attr.aria-label]="labelOf('attach')" [attr.title]="labelOf('attach')" [disabled]="disabled() || attachmentsFull()" (click)="openFilePicker()" [pBind]="ptm('attachButton')">
                            <svg [class]="cx('icon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                <path [attr.d]="icons.attach" />
                            </svg>
                        </button>
                        <input #fileInput type="file" hidden tabindex="-1" aria-hidden="true" [attr.accept]="accept() || null" [multiple]="maxAttachments() !== 1" (change)="onFilesSelected($event)" [pBind]="ptm('fileInput')" />
                    }
                    @if (composerActionsTemplate()) {
                        <ng-container *ngTemplateOutlet="composerActionsTemplate()!; context: composerContext()" />
                    }
                    <span [class]="cx('spacer')"></span>
                    @if (maxLength()) {
                        <span [class]="cx('counter')" [attr.id]="uid + '_counter'" [pBind]="ptm('counter')">{{ counterText() }}</span>
                    }
                    <button
                        type="button"
                        [class]="cx('sendButton', { generating: isGenerating() })"
                        [attr.aria-label]="isGenerating() ? labelOf('stop') : labelOf('send')"
                        [attr.title]="isGenerating() ? labelOf('stop') : labelOf('send')"
                        [attr.aria-disabled]="isGenerating() ? null : !canSend() || null"
                        [disabled]="disabled() && !isGenerating()"
                        (click)="isGenerating() ? onStop() : submit()"
                        [pBind]="ptm('sendButton')"
                    >
                        <svg [class]="cx('icon')" viewBox="0 0 24 24" [attr.fill]="isGenerating() ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                            <path [attr.d]="isGenerating() ? icons.stop : icons.send" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
        @if (footerTemplate()) {
            <div [class]="cx('footer')" [pBind]="ptm('footer')">
                <ng-container *ngTemplateOutlet="footerTemplate()!" />
            </div>
        }
        <div class="p-hidden-accessible" role="log" aria-live="polite" data-p-chat-log>
            @for (entry of logEntries(); track entry.key) {
                <p>{{ entry.text }}</p>
            }
        </div>
        <span class="p-hidden-accessible" role="status" aria-live="polite" aria-atomic="true" data-p-chat-status>{{ statusMessage() }}</span>
    `,
    providers: [ChatStyle, { provide: PARENT_INSTANCE, useExisting: Chat }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class Chat extends BaseComponent<ChatPassThrough> {
    componentName = 'Chat';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(ChatStyle);

    private clipboard = inject(Clipboard);

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        effect(() => {
            const messages = this.messageList();
            untracked(() => this.trackMessages(messages));
        });

        effect(() => {
            const generating = this.isGenerating();
            untracked(() => {
                if (generating && this.wasGenerating === false) {
                    this.say(this.labelOf('generating'));
                }
                this.wasGenerating = generating;
            });
        });

        effect(() => {
            this.draft();
            untracked(() => afterNextRender(() => this.resizeInput(), { injector: this.injector }));
        });

        afterNextRender(() => {
            if (!isPlatformBrowser(this.platformId)) {
                return;
            }
            this.setupScroll();
            if (this.autofocus()) {
                this.focus();
            }
        });
    }

    onDestroy() {
        clearTimeout(this.copiedTimer);
        this.scrollCleanup?.();
        this.scrollCleanup = null;
    }

    /******************** Inputs ********************/

    /**
     * Messages of the conversation, from the oldest to the newest. Each message needs a unique id.
     * @group Props
     */
    readonly messages = input<ChatMessage[] | null | undefined>([]);
    /**
     * Whether an answer is being generated: the send button becomes a stop button and the conversation is aria-busy. A message with the streaming status has the same effect.
     * @defaultValue false
     * @group Props
     */
    readonly generating = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Text being written in the composer.
     * @group Props
     */
    readonly draft = model<string>('');
    /**
     * Files attached to the message being written.
     * @group Props
     */
    readonly draftAttachments = model<ChatAttachment[]>([]);
    /**
     * Placeholder of the composer.
     * @group Props
     */
    readonly placeholder = input<string | null | undefined>();
    /**
     * When present, the composer and the suggestions are disabled.
     * @defaultValue false
     * @group Props
     */
    readonly disabled = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Maximum number of characters of a message. Shows a counter.
     * @group Props
     */
    readonly maxLength = input<number | null | undefined, unknown>(undefined, { transform: (value: unknown) => (value == null || value === '' ? undefined : numberAttribute(value)) });
    /**
     * Whether Enter sends the message and Shift+Enter adds a line. When false, Enter adds a line and Ctrl+Enter or ⌘+Enter sends.
     * @defaultValue true
     * @group Props
     */
    readonly sendOnEnter = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the composer takes the focus once rendered.
     * @defaultValue false
     * @group Props
     */
    readonly autofocus = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Suggested prompts shown while the conversation is empty. Choosing one sends it.
     * @group Props
     */
    readonly suggestions = input<(string | ChatSuggestion)[] | null | undefined>();
    /**
     * Whether files can be attached, with the attach button or by pasting them.
     * @defaultValue false
     * @group Props
     */
    readonly allowAttachments = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * File types accepted by the file picker, as in the accept attribute.
     * @group Props
     */
    readonly accept = input<string | null | undefined>();
    /**
     * Maximum number of files attached to a message.
     * @group Props
     */
    readonly maxAttachments = input<number | null | undefined, unknown>(undefined, { transform: (value: unknown) => (value == null || value === '' ? undefined : numberAttribute(value)) });
    /**
     * Whether the messages have a copy button.
     * @defaultValue true
     * @group Props
     */
    readonly copyButton = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the last answer has a regenerate button and the answers in error a retry button.
     * @defaultValue true
     * @group Props
     */
    readonly retryButton = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the answers have thumbs up and down buttons.
     * @defaultValue false
     * @group Props
     */
    readonly feedback = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the last user message can be edited.
     * @defaultValue false
     * @group Props
     */
    readonly editable = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Messages that show an avatar.
     * @defaultValue 'assistant'
     * @group Props
     */
    readonly avatars = input<ChatAvatars>('assistant');
    /**
     * Whether the answers are rendered as Markdown. When false, they are shown as plain text.
     * @defaultValue true
     * @group Props
     */
    readonly markdown = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Target of the links of the answers to other sites, such as `_blank`.
     * @group Props
     */
    readonly linkTarget = input<string | null | undefined>();
    /**
     * Format of the time of the messages, as in the date pipe.
     * @defaultValue 'shortTime'
     * @group Props
     */
    readonly dateFormat = input<string>('shortTime');
    /**
     * Whether there are older messages to load when the conversation is scrolled to its start.
     * @defaultValue false
     * @group Props
     */
    readonly hasMoreHistory = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether older messages are loading.
     * @defaultValue false
     * @group Props
     */
    readonly loadingHistory = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the complete answers are announced to screen readers.
     * @defaultValue true
     * @group Props
     */
    readonly announceMessages = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Texts of the component, merged with the `chat` section of the translation and the default ones.
     * @group Props
     */
    readonly labels = input<Partial<ChatLabels> | null | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when a message is sent, with its text and its attachments. The composer is then emptied.
     * @param {ChatSendEvent} event - Send event.
     * @group Emits
     */
    send = output<ChatSendEvent>();
    /**
     * Callback to invoke when the stop button is pressed while an answer is generated.
     * @group Emits
     */
    stop = output<void>();
    /**
     * Callback to invoke when the retry button of an answer in error or the regenerate button of the last answer is pressed.
     * @param {ChatMessageEvent} event - Message event.
     * @group Emits
     */
    retry = output<ChatMessageEvent>();
    /**
     * Callback to invoke when a thumb is pressed.
     * @param {ChatFeedbackEvent} event - Feedback event.
     * @group Emits
     */
    feedbackChange = output<ChatFeedbackEvent>();
    /**
     * Callback to invoke when the last user message is edited.
     * @param {ChatEditEvent} event - Edit event.
     * @group Emits
     */
    edit = output<ChatEditEvent>();
    /**
     * Callback to invoke when a message is copied.
     * @param {ChatCopyEvent} event - Copy event.
     * @group Emits
     */
    messageCopy = output<ChatCopyEvent>();
    /**
     * Callback to invoke when the conversation is scrolled to its start and hasMoreHistory is set, to load older messages.
     * @param {ChatLoadHistoryEvent} event - Load event.
     * @group Emits
     */
    loadHistory = output<ChatLoadHistoryEvent>();

    /******************** Templates ********************/

    /**
     * Custom content of a message.
     * @param {ChatMessageTemplateContext} context - message context.
     * @see {@link ChatMessageTemplateContext}
     * @group Templates
     */
    readonly messageTemplate = contentChild<TemplateRef<ChatMessageTemplateContext>>('message', { descendants: false });
    /**
     * Custom avatar.
     * @param {ChatAvatarTemplateContext} context - avatar context.
     * @see {@link ChatAvatarTemplateContext}
     * @group Templates
     */
    readonly avatarTemplate = contentChild<TemplateRef<ChatAvatarTemplateContext>>('avatar', { descendants: false });
    /**
     * Custom empty state.
     * @param {ChatEmptyTemplateContext} context - empty state context.
     * @see {@link ChatEmptyTemplateContext}
     * @group Templates
     */
    readonly emptyTemplate = contentChild<TemplateRef<ChatEmptyTemplateContext>>('empty', { descendants: false });
    /**
     * Custom header.
     * @group Templates
     */
    readonly headerTemplate = contentChild<TemplateRef<void>>('header', { descendants: false });
    /**
     * Custom footer.
     * @group Templates
     */
    readonly footerTemplate = contentChild<TemplateRef<void>>('footer', { descendants: false });
    /**
     * Custom buttons of the composer toolbar.
     * @param {ChatComposerActionsTemplateContext} context - composer context.
     * @see {@link ChatComposerActionsTemplateContext}
     * @group Templates
     */
    readonly composerActionsTemplate = contentChild<TemplateRef<ChatComposerActionsTemplateContext>>('composerActions', { descendants: false });

    /******************** View ********************/

    private readonly scrollerRef = viewChild<ElementRef<HTMLDivElement>>('scroller');

    private readonly inputRef = viewChild<ElementRef<HTMLTextAreaElement>>('input');

    private readonly fileInputRef = viewChild<ElementRef<HTMLInputElement>>('fileInput');

    /******************** State ********************/

    readonly uid = uuid('pn_id_');

    readonly icons = ICONS;

    readonly messageList = computed(() => this.messages() ?? []);

    readonly isGenerating = computed(() => this.generating() || this.messageList().some((message) => message.status === 'streaming'));

    private readonly translation = injectTranslation();

    private readonly locale = injectLocale();

    /** Locale of the sizes of the attachments, or null to keep the units of the translation. */
    private readonly fileSizeLocale = injectFileSizeLocale();

    private readonly dateAdapter = inject(DateAdapter);

    readonly mergedLabels = injectLabels<ChatLabels>('chat', CHAT_DEFAULT_LABELS, this.labels);

    readonly historyLabels = computed<InfiniteScrollLabels>(() => ({
        loading: this.labelOf('historyLoading'),
        loaded: this.labelOf('historyLoaded'),
        loadedOne: this.mergedLabels().historyLoadedOne,
        end: this.labelOf('historyEnd')
    }));

    readonly normalizedSuggestions = computed<ChatSuggestion[]>(() => (this.suggestions() ?? []).map((suggestion) => (typeof suggestion === 'string' ? { label: suggestion } : suggestion)));

    readonly showSuggestions = computed(() => !this.messageList().length && this.normalizedSuggestions().length > 0);

    readonly canSend = computed(() => !this.disabled() && !this.isGenerating() && (this.draft().trim().length > 0 || this.draftAttachments().length > 0));

    readonly attachmentsFull = computed(() => {
        const max = this.maxAttachments();
        return max != null && this.draftAttachments().length >= max;
    });

    readonly lastAssistantIndex = computed(() => this.lastIndexOf('assistant'));

    readonly lastUserIndex = computed(() => this.lastIndexOf('user'));

    readonly counterText = computed(() => this.format('counter', [this.draft().length, this.maxLength() ?? 0]));

    /**
     * Whether the conversation is scrolled to its end. New content keeps it there.
     */
    readonly atBottom = signal(true);

    readonly showJumpButton = computed(() => !this.atBottom() && this.messageList().length > 0);

    readonly editingId = signal<string | number | null>(null);

    readonly editText = signal('');

    readonly copiedId = signal<string | number | null>(null);

    readonly logEntries = signal<{ key: number; text: string }[]>([]);

    readonly statusMessage = signal('');

    readonly dataP = computed(() => this.cn({ generating: this.isGenerating(), disabled: this.disabled() }));

    readonly emptyContext: ChatEmptyTemplateContext = { send: (text: string) => this.sendText(text) };

    readonly composerContext = computed<ChatComposerActionsTemplateContext>(() => ({
        $implicit: this.draft(),
        disabled: this.disabled(),
        generating: this.isGenerating(),
        insert: (text: string) => this.insert(text)
    }));

    private known = new Map<string | number, string>();

    private wasGenerating: boolean | undefined;

    private logKey = 0;

    private announceToggle = false;

    private copiedTimer?: ReturnType<typeof setTimeout>;

    /** A scroll to the end was asked for (a message was sent) and has not landed yet. */
    private followPending = false;

    private scrollCleanup: VoidFunction | null = null;

    /******************** Template helpers ********************/

    labelOf(key: Exclude<keyof ChatLabels, 'historyLoadedOne'>): string {
        return this.mergedLabels()[key];
    }

    /** A text of the component with its placeholders filled for the locale. */
    format(key: Exclude<keyof ChatLabels, 'historyLoadedOne'>, params: (string | number)[]): string {
        return formatMessage(this.labelOf(key), params, this.locale());
    }

    idOf(message: ChatMessage, part: string): string {
        return `${this.uid}_${String(message.id).replace(/[^\w-]/g, '_')}_${part}`;
    }

    authorOf(message: ChatMessage): string {
        return message.author?.name || this.labelOf(message.role);
    }

    initialsOf(name: string): string {
        return name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join('');
    }

    hasAvatar(message: ChatMessage): boolean {
        const avatars = this.avatars();
        return message.role !== 'system' && (avatars === 'all' || (avatars === 'assistant' && message.role === 'assistant'));
    }

    hasActions(message: ChatMessage, index: number): boolean {
        if (message.role === 'system' || message.status === 'streaming' || message.status === 'error' || this.editingId() === message.id) {
            return false;
        }
        if (message.role === 'assistant') {
            return this.copyButton() || this.feedback() || (this.retryButton() && index === this.lastAssistantIndex());
        }
        return this.copyButton() || (this.editable() && index === this.lastUserIndex());
    }

    /** The ISO 8601 instant of a message date, for the `datetime` attribute. */
    isoOf(value: unknown): string | null {
        const date = this.readDate(value);
        return date === null ? null : this.dateAdapter.toIsoString(date);
    }

    /** A message date on the wall clock of the display zone of the DateAdapter, which the date pipe formats. */
    wallClockOf(value: unknown): Date | null {
        const date = this.readDate(value);
        return date === null ? null : this.dateAdapter.toWallClockDate(date);
    }

    /** A message date read by the DateAdapter; a text that is not ISO 8601 is read as `Date.parse` reads it. */
    private readDate(value: unknown): unknown {
        const date = this.dateAdapter.deserialize(value);
        if (date !== null || typeof value !== 'string') return date;
        const parsed = new Date(value);
        return isNaN(parsed.getTime()) ? null : this.dateAdapter.deserialize(parsed);
    }

    sizeOf(bytes: number): string {
        const intlLocale = this.fileSizeLocale();
        if (intlLocale) {
            return formatFileSize(bytes, intlLocale);
        }
        const units: readonly string[] = this.translation().fileSizeTypes ?? ['B', 'KB', 'MB', 'GB', 'TB'];
        if (bytes < 1024) {
            return `${bytes} ${units[0]}`;
        }
        const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
        return `${parseFloat((bytes / Math.pow(1024, exponent)).toFixed(1))} ${units[exponent]}`;
    }

    removeLabel(attachment: ChatAttachment): string {
        return this.format('removeAttachment', [attachment.name]);
    }

    messageContext(message: ChatMessage, index: number, last: boolean): ChatMessageTemplateContext {
        return { $implicit: message, index, last, streaming: message.status === 'streaming' };
    }

    avatarContext(message: ChatMessage): ChatAvatarTemplateContext {
        return { $implicit: message, role: message.role, name: this.authorOf(message) };
    }

    /******************** Composer ********************/

    onInput(event: Event) {
        this.draft.set((event.target as HTMLTextAreaElement).value);
        this.resizeInput();
    }

    onInputKeydown(event: KeyboardEvent) {
        if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) {
            return;
        }
        const modifier = event.ctrlKey || event.metaKey;
        const sends = this.sendOnEnter() ? !event.shiftKey && !event.altKey : modifier;
        if (sends) {
            event.preventDefault();
            this.submit();
        }
    }

    onPaste(event: ClipboardEvent) {
        if (!this.allowAttachments() || this.disabled()) {
            return;
        }
        const files = Array.from(event.clipboardData?.files ?? []);
        if (files.length) {
            event.preventDefault();
            this.addFiles(files);
        }
    }

    /**
     * Sends the text of the composer with its attachments, unless it is empty, disabled or an answer is being generated.
     * @group Method
     */
    submit() {
        if (!this.canSend()) {
            return;
        }
        this.emitSend(this.draft().trim(), this.draftAttachments());
    }

    /**
     * Sends a text, with the attachments of the composer, as when a suggestion is chosen.
     * @param {string} text - Text to send.
     * @group Method
     */
    sendText(text: string) {
        const value = text.trim();
        if (!value || this.disabled() || this.isGenerating()) {
            return;
        }
        this.emitSend(value, this.draftAttachments());
        this.focus();
    }

    /**
     * Inserts a text at the caret of the composer.
     * @param {string} text - Text to insert.
     * @group Method
     */
    insert(text: string) {
        const element = this.inputRef()?.nativeElement;
        const value = this.draft();
        const start = element?.selectionStart ?? value.length;
        const end = element?.selectionEnd ?? value.length;
        const next = value.slice(0, start) + text + value.slice(end);
        const max = this.maxLength();
        this.draft.set(max != null ? next.slice(0, max) : next);
        if (element) {
            element.value = this.draft();
            const caret = Math.min(start + text.length, this.draft().length);
            element.setSelectionRange(caret, caret);
            element.focus();
        }
    }

    /**
     * Moves the focus to the composer.
     * @group Method
     */
    focus() {
        this.inputRef()?.nativeElement.focus();
    }

    onStop() {
        this.stop.emit();
        this.say(this.labelOf('stopped'));
    }

    openFilePicker() {
        this.fileInputRef()?.nativeElement.click();
    }

    onFilesSelected(event: Event) {
        const element = event.target as HTMLInputElement;
        this.addFiles(Array.from(element.files ?? []));
        element.value = '';
    }

    /**
     * Attaches files to the message being written, up to maxAttachments.
     * @param {File[]} files - Files to attach.
     * @group Method
     */
    addFiles(files: File[]) {
        const max = this.maxAttachments();
        const current = this.draftAttachments();
        const room = max != null ? Math.max(0, max - current.length) : files.length;
        const added: ChatAttachment[] = files.slice(0, room).map((file) => ({ id: uuid('pn_file_'), name: file.name, size: file.size, type: file.type, file }));
        if (added.length) {
            this.draftAttachments.set([...current, ...added]);
        }
    }

    removeAttachment(attachment: ChatAttachment) {
        this.draftAttachments.set(this.draftAttachments().filter((item) => item !== attachment));
        this.focus();
    }

    private emitSend(text: string, attachments: ChatAttachment[]) {
        this.send.emit({ text, attachments });
        this.draft.set('');
        this.draftAttachments.set([]);
        const element = this.inputRef()?.nativeElement;
        if (element) {
            element.value = '';
        }
        this.resizeInput();
        this.scrollToBottomAfterRender();
    }

    private resizeInput() {
        const element = this.inputRef()?.nativeElement;
        if (!element || !isPlatformBrowser(this.platformId)) {
            return;
        }
        element.style.height = 'auto';
        if (element.value) {
            element.style.height = `${element.scrollHeight}px`;
        } else {
            element.style.height = '';
        }
    }

    /******************** Message actions ********************/

    /**
     * Copies the content of a message to the clipboard and announces it.
     * @param {ChatMessage} message - Message to copy.
     * @group Method
     */
    copy(message: ChatMessage) {
        const success = this.clipboard.copy(message.content);
        this.say(this.labelOf(success ? 'copiedAnnouncement' : 'copyFailed'));
        this.copiedId.set(success ? message.id : null);
        clearTimeout(this.copiedTimer);
        if (success) {
            this.copiedTimer = setTimeout(() => this.copiedId.set(null), 2000);
        }
        this.messageCopy.emit({ message, success });
    }

    onRetry(message: ChatMessage, index: number) {
        if (message.status !== 'error' && this.isGenerating()) {
            return;
        }
        this.retry.emit({ message, index });
    }

    onFeedback(message: ChatMessage, value: ChatFeedback) {
        this.feedbackChange.emit({ message, value: message.feedback === value ? null : value });
    }

    startEdit(message: ChatMessage) {
        this.editText.set(message.content);
        this.editingId.set(message.id);
        afterNextRender(
            () => {
                const element = this.document.getElementById(this.idOf(message, 'edit-input')) as HTMLTextAreaElement | null;
                if (element) {
                    element.focus();
                    element.setSelectionRange(element.value.length, element.value.length);
                }
            },
            { injector: this.injector }
        );
    }

    onEditInput(event: Event) {
        this.editText.set((event.target as HTMLTextAreaElement).value);
    }

    onEditKeydown(event: KeyboardEvent, message: ChatMessage) {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            this.cancelEdit(message);
        } else if (event.key === 'Enter' && !event.isComposing && (this.sendOnEnter() ? !event.shiftKey && !event.altKey : event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            this.saveEdit(message);
        }
    }

    cancelEdit(message: ChatMessage) {
        this.editingId.set(null);
        afterNextRender(() => (this.document.getElementById(this.idOf(message, 'edit')) as HTMLElement | null)?.focus(), { injector: this.injector });
    }

    saveEdit(message: ChatMessage) {
        const text = this.editText().trim();
        if (!text) {
            return;
        }
        this.editingId.set(null);
        if (text !== message.content.trim()) {
            this.edit.emit({ message, text });
        }
        this.focus();
    }

    /******************** Scrolling ********************/

    /**
     * Scrolls the conversation to its newest message.
     * @param {boolean} smooth - Whether the scroll is animated, unless the user prefers reduced motion.
     * @group Method
     */
    scrollToBottom(smooth = false) {
        const scroller = this.scrollerRef()?.nativeElement;
        if (!scroller) {
            return;
        }
        const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (smooth && !reduced && typeof scroller.scrollTo === 'function') {
            scroller.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' });
        } else {
            scroller.scrollTop = scroller.scrollHeight;
        }
        this.atBottom.set(true);
    }

    jumpToLatest() {
        this.scrollToBottom(true);
        this.focus();
    }

    onScrolledUp() {
        const messages = this.messageList();
        this.loadHistory.emit({ firstMessage: messages[0], messageCount: messages.length });
    }

    private setupScroll() {
        const scroller = this.scrollerRef()?.nativeElement;
        const list = scroller?.querySelector<HTMLElement>('[data-p-chat-list]');
        if (!scroller) {
            return;
        }
        const onScroll = () => {
            const atBottom = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= BOTTOM_THRESHOLD;
            if (this.followPending && !atBottom) {
                // a scroll event queued before the message was sent: the end still wins
                scroller.scrollTop = scroller.scrollHeight;
                return;
            }
            if (atBottom !== this.atBottom()) {
                this.atBottom.set(atBottom);
            }
        };
        scroller.addEventListener('scroll', onScroll, { passive: true });
        // the reader takes over: a pending scroll to the end no longer applies
        const onIntent = () => (this.followPending = false);
        const intents = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
        intents.forEach((type) => scroller.addEventListener(type, onIntent, { passive: true }));
        let observer: ResizeObserver | null = null;
        if (typeof ResizeObserver === 'function' && list) {
            // the answer grows while it streams: stay at the end only if the reader is there
            observer = new ResizeObserver(() => {
                if (this.atBottom() || this.followPending) {
                    scroller.scrollTop = scroller.scrollHeight;
                }
            });
            observer.observe(list);
        }
        this.scrollCleanup = () => {
            scroller.removeEventListener('scroll', onScroll);
            intents.forEach((type) => scroller.removeEventListener(type, onIntent));
            observer?.disconnect();
        };
        this.scrollToBottom();
    }

    private scrollToBottomAfterRender() {
        // Follow the end right away: the list observer keeps the new message in view as soon as it is laid out, and a
        // scroll event queued before the send cannot pull the view back up. Two frames later the reader is in charge again.
        this.followPending = true;
        this.atBottom.set(true);
        const land = () => {
            if (this.followPending) {
                this.scrollToBottom();
            }
        };
        afterNextRender(land, { injector: this.injector });
        if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(() => {
                land();
                requestAnimationFrame(() => {
                    land();
                    this.followPending = false;
                });
            });
        } else {
            this.followPending = false;
        }
    }

    /******************** Announcements ********************/

    /**
     * Announces the answers once they are complete: a streamed answer when its status leaves streaming, a new complete answer when it is added at the end. The first messages and the older ones loaded later are not announced.
     */
    private trackMessages(messages: ChatMessage[]) {
        const previous = this.known;
        const next = new Map<string | number, string>();
        const firstKnown = messages.findIndex((message) => previous.has(message.id));
        messages.forEach((message, index) => {
            const status = message.status ?? 'done';
            next.set(message.id, status);
            if (!previous.size || message.role === 'user' || status === 'streaming') {
                return;
            }
            const before = previous.get(message.id);
            const isNew = before === undefined && (firstKnown === -1 || index > firstKnown);
            if (isNew || (before !== undefined && before !== status)) {
                this.announceMessage(message);
            }
        });
        this.known = next;
        if (previous.size && messages.length > previous.size && messages[messages.length - 1]?.role === 'user' && !previous.has(messages[messages.length - 1].id)) {
            // the user sent a message: show it, and the answer that follows
            this.scrollToBottomAfterRender();
        }
    }

    private announceMessage(message: ChatMessage) {
        if (!this.announceMessages()) {
            return;
        }
        const author = this.authorOf(message);
        const text = message.status === 'error' ? this.format('errorAnnouncement', [author, message.error || this.labelOf('error')]) : this.format('announcement', [author, chatPlainText(message.content)]);
        const key = ++this.logKey;
        this.logEntries.update((entries) => [...entries, { key, text }].slice(-LOG_SIZE));
    }

    private say(message: string) {
        this.announceToggle = !this.announceToggle;
        this.statusMessage.set(message + (this.announceToggle ? '' : ' '));
    }

    private lastIndexOf(role: ChatMessage['role']): number {
        const messages = this.messageList();
        for (let index = messages.length - 1; index >= 0; index--) {
            if (messages[index].role === role) {
                return index;
            }
        }
        return -1;
    }
}

@NgModule({
    imports: [Chat, SharedModule],
    exports: [Chat, SharedModule]
})
export class ChatModule {}
