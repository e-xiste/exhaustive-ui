import type { TemplateRef } from '@angular/core';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Chat.pt}
 * @group Interface
 */
export interface ChatPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the header, around the header template.
     */
    header?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the container of the message list and the jump to latest button.
     */
    body?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the scrollable region of the conversation.
     */
    messages?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the list of messages.
     */
    list?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the indicator shown while older messages load.
     */
    historyLoader?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to each message.
     */
    message?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the avatar of a message.
     */
    avatar?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the bubble of a message, around its author, content, attachments and actions.
     */
    bubble?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the author and time of a message.
     */
    meta?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the name of the author of a message.
     */
    author?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the time of a message.
     */
    time?: PassThroughOption<HTMLTimeElement, I>;
    /**
     * Used to pass attributes to the content of a message.
     */
    content?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the list of the attachments of a message.
     */
    messageAttachments?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to an attachment of a message.
     */
    messageAttachment?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the error of a message.
     */
    error?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the retry button of a message in error.
     */
    retryButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the actions of a message.
     */
    actions?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the action buttons of a message: copy, regenerate, feedback and edit.
     */
    action?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the form that edits a message.
     */
    editor?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the textarea that edits a message.
     */
    editInput?: PassThroughOption<HTMLTextAreaElement, I>;
    /**
     * Used to pass attributes to the save and cancel buttons of the edit form.
     */
    editButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the jump to latest button.
     */
    jumpButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the empty state.
     */
    empty?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the title of the empty state.
     */
    emptyTitle?: PassThroughOption<HTMLParagraphElement, I>;
    /**
     * Used to pass attributes to the list of suggestions.
     */
    suggestions?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to each suggestion button.
     */
    suggestion?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the composer, at the bottom.
     */
    composer?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the frame of the composer, around the attachments, the textarea and the buttons.
     */
    composerBox?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the list of the attachments to send.
     */
    attachmentList?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to an attachment to send.
     */
    attachment?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the remove button of an attachment to send.
     */
    attachmentRemoveButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the textarea of the composer.
     */
    input?: PassThroughOption<HTMLTextAreaElement, I>;
    /**
     * Used to pass attributes to the toolbar of the composer.
     */
    toolbar?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the attach button.
     */
    attachButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the hidden file input.
     */
    fileInput?: PassThroughOption<HTMLInputElement, I>;
    /**
     * Used to pass attributes to the character counter.
     */
    counter?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the send button, which is the stop button while an answer is generated.
     */
    sendButton?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the footer, around the footer template.
     */
    footer?: PassThroughOption<HTMLDivElement, I>;
}

/**
 * Defines valid pass-through options in Chat component.
 * @see {@link ChatPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type ChatPassThrough<I = unknown> = PassThrough<I, ChatPassThroughOptions<I>>;

/**
 * Role of the author of a message.
 * @group Types
 */
export type ChatRole = 'user' | 'assistant' | 'system';

/**
 * Status of a message: `streaming` while the answer arrives, `error` when it failed, `done` once complete. A message without status is complete.
 * @group Types
 */
export type ChatMessageStatus = 'streaming' | 'error' | 'done';

/**
 * Feedback given on an answer.
 * @group Types
 */
export type ChatFeedback = 'up' | 'down';

/**
 * Messages that show an avatar.
 * @group Types
 */
export type ChatAvatars = 'assistant' | 'all' | 'none';

/**
 * Author of a message, shown next to it.
 * @group Interface
 */
export interface ChatAuthor {
    /**
     * Name of the author.
     */
    name: string;
    /**
     * URL of the image of the avatar.
     */
    image?: string;
}

/**
 * A file attached to a message, or to the message being written.
 * @group Interface
 */
export interface ChatAttachment {
    /**
     * Unique identifier of the attachment.
     */
    id: string | number;
    /**
     * File name.
     */
    name: string;
    /**
     * Size in bytes.
     */
    size?: number;
    /**
     * MIME type.
     */
    type?: string;
    /**
     * URL to open or download the file, or of the image to preview.
     */
    url?: string;
    /**
     * The selected file, for an attachment picked in the composer.
     */
    file?: File;
}

/**
 * A message of the conversation.
 * @group Interface
 */
export interface ChatMessage {
    /**
     * Unique identifier of the message, used to track it in the list.
     */
    id: string | number;
    /**
     * Role of the author.
     */
    role: ChatRole;
    /**
     * Content, in Markdown for the assistant and system messages, as plain text for the user messages.
     */
    content: string;
    /**
     * Status of the message. Without status, the message is complete.
     */
    status?: ChatMessageStatus;
    /**
     * Date of the message: a Date, an ISO 8601 text, a timestamp or the value type of the DateAdapter. Its time is shown in the display zone of the adapter.
     */
    createdAt?: Date | string | number | unknown;
    /**
     * Files attached to the message.
     */
    attachments?: ChatAttachment[];
    /**
     * Author of the message. By default the name comes from the labels of the role.
     */
    author?: ChatAuthor;
    /**
     * Text of the error of a message in error, instead of the error label.
     */
    error?: string;
    /**
     * Feedback given on the answer, shown as pressed thumbs.
     */
    feedback?: ChatFeedback | null;
}

/**
 * Suggested prompt shown while the conversation is empty.
 * @group Interface
 */
export interface ChatSuggestion {
    /**
     * Visible text of the suggestion.
     */
    label: string;
    /**
     * Text sent when the suggestion is chosen. Defaults to the label.
     */
    text?: string;
}

/**
 * Texts of the component. `{0}` is replaced by a value.
 * @group Interface
 */
export interface ChatLabels {
    /**
     * Accessible name of the conversation.
     */
    messages: string;
    /**
     * Name of the author of the user messages.
     */
    user: string;
    /**
     * Name of the author of the assistant messages.
     */
    assistant: string;
    /**
     * Name of the author of the system messages.
     */
    system: string;
    /**
     * Accessible name of the textarea of the composer.
     */
    input: string;
    /**
     * Accessible name of the send button.
     */
    send: string;
    /**
     * Accessible name of the send button while an answer is generated, which stops it.
     */
    stop: string;
    /**
     * Accessible name of the attach button.
     */
    attach: string;
    /**
     * Accessible name of the list of the attachments to send.
     */
    attachments: string;
    /**
     * Accessible name of the remove button of an attachment. {0} file name.
     */
    removeAttachment: string;
    /**
     * Accessible name of the copy button of a message.
     */
    copy: string;
    /**
     * Accessible name of the copy button once the message is copied.
     */
    copied: string;
    /**
     * Announced once a message is copied.
     */
    copiedAnnouncement: string;
    /**
     * Announced when a message could not be copied.
     */
    copyFailed: string;
    /**
     * Visible text of the retry button of a message in error.
     */
    retry: string;
    /**
     * Accessible name of the regenerate button of an answer.
     */
    regenerate: string;
    /**
     * Accessible name of the thumbs up button.
     */
    goodResponse: string;
    /**
     * Accessible name of the thumbs down button.
     */
    badResponse: string;
    /**
     * Accessible name of the edit button of a user message.
     */
    edit: string;
    /**
     * Accessible name of the textarea that edits a message.
     */
    editInput: string;
    /**
     * Visible text of the save button of the edit form.
     */
    save: string;
    /**
     * Visible text of the cancel button of the edit form.
     */
    cancel: string;
    /**
     * Accessible name of the actions of a message.
     */
    actions: string;
    /**
     * Error shown on a message in error without its own error text.
     */
    error: string;
    /**
     * Visible text of the jump to latest button.
     */
    jumpToLatest: string;
    /**
     * Accessible name of the list of suggestions.
     */
    suggestions: string;
    /**
     * Title of the empty state.
     */
    emptyTitle: string;
    /**
     * Announced when an answer starts being generated.
     */
    generating: string;
    /**
     * Announced when the generation is stopped.
     */
    stopped: string;
    /**
     * Announced for a complete answer. {0} author, {1} text of the answer.
     */
    announcement: string;
    /**
     * Announced for an answer in error. {0} author, {1} error.
     */
    errorAnnouncement: string;
    /**
     * Character counter of the composer. {0} length, {1} maximum.
     */
    counter: string;
    /**
     * Announced and shown while older messages load.
     */
    historyLoading: string;
    /**
     * Announced once older messages are loaded. `{count}` number of messages, as an ICU plural message:
     * `{count, plural, one {# older message loaded} other {# older messages loaded}}`.
     */
    historyLoaded: string;
    /**
     * Announced once one older message is loaded, instead of historyLoaded.
     * @deprecated Use the `one` branch of the plural message of historyLoaded.
     */
    historyLoadedOne?: string;
    /**
     * Announced when the start of the conversation is reached.
     */
    historyEnd: string;
}

/**
 * Custom send event.
 * @see {@link Chat.send}
 * @group Events
 */
export interface ChatSendEvent {
    /**
     * Text of the message, trimmed.
     */
    text: string;
    /**
     * Attached files.
     */
    attachments: ChatAttachment[];
}

/**
 * Custom message event, for retry and regenerate.
 * @see {@link Chat.retry}
 * @group Events
 */
export interface ChatMessageEvent {
    /**
     * The message.
     */
    message: ChatMessage;
    /**
     * Index of the message in the messages.
     */
    index: number;
}

/**
 * Custom copy event.
 * @see {@link Chat.messageCopy}
 * @group Events
 */
export interface ChatCopyEvent {
    /**
     * The copied message.
     */
    message: ChatMessage;
    /**
     * Whether the content was copied.
     */
    success: boolean;
}

/**
 * Custom feedback event.
 * @see {@link Chat.feedback}
 * @group Events
 */
export interface ChatFeedbackEvent {
    /**
     * The rated message.
     */
    message: ChatMessage;
    /**
     * The new feedback, null when the pressed thumb is pressed again.
     */
    value: ChatFeedback | null;
}

/**
 * Custom edit event.
 * @see {@link Chat.edit}
 * @group Events
 */
export interface ChatEditEvent {
    /**
     * The edited message.
     */
    message: ChatMessage;
    /**
     * The new text, trimmed.
     */
    text: string;
}

/**
 * Custom load history event.
 * @see {@link Chat.loadHistory}
 * @group Events
 */
export interface ChatLoadHistoryEvent {
    /**
     * The oldest message shown, to load the messages before it.
     */
    firstMessage: ChatMessage | undefined;
    /**
     * Number of messages shown.
     */
    messageCount: number;
}

/**
 * Custom message template context.
 * @group Interface
 */
export interface ChatMessageTemplateContext {
    /**
     * The message.
     */
    $implicit: ChatMessage;
    /**
     * Index of the message.
     */
    index: number;
    /**
     * Whether it is the last message.
     */
    last: boolean;
    /**
     * Whether the message is being streamed.
     */
    streaming: boolean;
}

/**
 * Custom avatar template context.
 * @group Interface
 */
export interface ChatAvatarTemplateContext {
    /**
     * The message.
     */
    $implicit: ChatMessage;
    /**
     * Role of the author.
     */
    role: ChatRole;
    /**
     * Name of the author.
     */
    name: string;
}

/**
 * Custom empty template context.
 * @group Interface
 */
export interface ChatEmptyTemplateContext {
    /**
     * Sends a text, as when a suggestion is chosen.
     */
    send: (text: string) => void;
}

/**
 * Custom composer actions template context.
 * @group Interface
 */
export interface ChatComposerActionsTemplateContext {
    /**
     * Text being written.
     */
    $implicit: string;
    /**
     * Whether the composer is disabled.
     */
    disabled: boolean;
    /**
     * Whether an answer is being generated.
     */
    generating: boolean;
    /**
     * Inserts a text at the caret of the textarea.
     */
    insert: (text: string) => void;
}

/**
 * Defines valid templates in Chat.
 * @group Templates
 */
export interface ChatTemplates {
    /**
     * Custom content of a message, instead of the Markdown of the answers and the text of the user messages.
     * @param {Object} context - message data.
     */
    message(context: ChatMessageTemplateContext): TemplateRef<ChatMessageTemplateContext>;
    /**
     * Custom avatar.
     * @param {Object} context - avatar data.
     */
    avatar(context: ChatAvatarTemplateContext): TemplateRef<ChatAvatarTemplateContext>;
    /**
     * Custom empty state, shown while there is no message.
     * @param {Object} context - empty state data.
     */
    empty(context: ChatEmptyTemplateContext): TemplateRef<ChatEmptyTemplateContext>;
    /**
     * Custom header, above the conversation.
     */
    header(): TemplateRef<void>;
    /**
     * Custom footer, below the composer.
     */
    footer(): TemplateRef<void>;
    /**
     * Custom buttons in the toolbar of the composer.
     * @param {Object} context - composer data.
     */
    composerActions(context: ChatComposerActionsTemplateContext): TemplateRef<ChatComposerActionsTemplateContext>;
}
