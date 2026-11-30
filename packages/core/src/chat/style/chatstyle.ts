import { Injectable } from '@angular/core';
import { style as chat_style } from '@exhaustive-ui/styles/chat';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => ['p-chat p-component', { 'p-chat-generating': instance.isGenerating(), 'p-chat-disabled': instance.disabled() }],
    header: 'p-chat-header',
    body: 'p-chat-body',
    messages: 'p-chat-messages',
    list: 'p-chat-list',
    historyLoader: 'p-chat-history-loader',
    spinner: 'p-chat-spinner',
    message: ({ message, editing }) => [
        'p-chat-message',
        `p-chat-message-${message.role}`,
        {
            'p-chat-message-streaming': message.status === 'streaming',
            'p-chat-message-error': message.status === 'error',
            'p-chat-message-editing': editing
        }
    ],
    avatar: ({ message }) => ['p-chat-avatar', `p-chat-avatar-${message.role}`],
    avatarImage: 'p-chat-avatar-image',
    messageMain: 'p-chat-message-main',
    bubble: 'p-chat-bubble',
    meta: 'p-chat-meta',
    author: 'p-chat-author',
    time: 'p-chat-time',
    content: 'p-chat-content',
    text: 'p-chat-text',
    messageAttachments: 'p-chat-message-attachments',
    messageAttachment: 'p-chat-message-attachment',
    error: 'p-chat-error',
    errorText: 'p-chat-error-text',
    retryButton: 'p-chat-retry-button',
    actions: 'p-chat-actions',
    action: ({ pressed, copied }) => ['p-chat-action', { 'p-chat-action-pressed': pressed, 'p-chat-action-copied': copied }],
    editor: 'p-chat-editor',
    editInput: 'p-chat-edit-input',
    editorActions: 'p-chat-editor-actions',
    editButton: ({ primary }) => ['p-chat-edit-button', { 'p-chat-edit-button-primary': primary }],
    jumpButton: 'p-chat-jump-button',
    empty: 'p-chat-empty',
    emptyTitle: 'p-chat-empty-title',
    suggestions: 'p-chat-suggestions',
    suggestion: 'p-chat-suggestion',
    composer: 'p-chat-composer',
    composerBox: 'p-chat-composer-box',
    attachmentList: 'p-chat-attachment-list',
    attachment: 'p-chat-attachment',
    attachmentName: 'p-chat-attachment-name',
    attachmentSize: 'p-chat-attachment-size',
    attachmentRemoveButton: 'p-chat-attachment-remove-button',
    input: 'p-chat-input',
    toolbar: 'p-chat-toolbar',
    attachButton: 'p-chat-attach-button',
    spacer: 'p-chat-spacer',
    counter: 'p-chat-counter',
    sendButton: ({ generating }) => ['p-chat-send-button', { 'p-chat-stop-button': generating }],
    footer: 'p-chat-footer',
    icon: 'p-chat-icon'
};

@Injectable()
export class ChatStyle extends BaseStyle {
    name = 'chat';

    style = chat_style;

    classes = classes;
}

/**
 *
 * Chat is an accessible conversation UI for AI assistants, with streamed Markdown answers, a composer, message actions and older messages loaded on scroll.
 *
 * [Live Demo](https://exhaustive-ui.com/chat/)
 *
 * @module chatstyle
 *
 */
export enum ChatClasses {
    /**
     * Class name of the root element
     */
    root = 'p-chat',
    /**
     * Class name of the root element while an answer is generated
     */
    generating = 'p-chat-generating',
    /**
     * Class name of the header element
     */
    header = 'p-chat-header',
    /**
     * Class name of the element around the conversation and the jump to latest button
     */
    body = 'p-chat-body',
    /**
     * Class name of the scrollable region of the conversation
     */
    messages = 'p-chat-messages',
    /**
     * Class name of the list of messages
     */
    list = 'p-chat-list',
    /**
     * Class name of the indicator shown while older messages load
     */
    historyLoader = 'p-chat-history-loader',
    /**
     * Class name of a message
     */
    message = 'p-chat-message',
    /**
     * Class name of a user message
     */
    messageUser = 'p-chat-message-user',
    /**
     * Class name of an assistant message
     */
    messageAssistant = 'p-chat-message-assistant',
    /**
     * Class name of a system message
     */
    messageSystem = 'p-chat-message-system',
    /**
     * Class name of a message being streamed
     */
    messageStreaming = 'p-chat-message-streaming',
    /**
     * Class name of a message in error
     */
    messageError = 'p-chat-message-error',
    /**
     * Class name of the avatar of a message
     */
    avatar = 'p-chat-avatar',
    /**
     * Class name of the bubble of a message
     */
    bubble = 'p-chat-bubble',
    /**
     * Class name of the author and time of a message
     */
    meta = 'p-chat-meta',
    /**
     * Class name of the author of a message
     */
    author = 'p-chat-author',
    /**
     * Class name of the time of a message
     */
    time = 'p-chat-time',
    /**
     * Class name of the content of a message
     */
    content = 'p-chat-content',
    /**
     * Class name of the attachments of a message
     */
    messageAttachments = 'p-chat-message-attachments',
    /**
     * Class name of the error of a message
     */
    error = 'p-chat-error',
    /**
     * Class name of the retry button
     */
    retryButton = 'p-chat-retry-button',
    /**
     * Class name of the actions of a message
     */
    actions = 'p-chat-actions',
    /**
     * Class name of an action button
     */
    action = 'p-chat-action',
    /**
     * Class name of the edit form
     */
    editor = 'p-chat-editor',
    /**
     * Class name of the jump to latest button
     */
    jumpButton = 'p-chat-jump-button',
    /**
     * Class name of the empty state
     */
    empty = 'p-chat-empty',
    /**
     * Class name of the list of suggestions
     */
    suggestions = 'p-chat-suggestions',
    /**
     * Class name of a suggestion
     */
    suggestion = 'p-chat-suggestion',
    /**
     * Class name of the composer
     */
    composer = 'p-chat-composer',
    /**
     * Class name of the frame of the composer
     */
    composerBox = 'p-chat-composer-box',
    /**
     * Class name of an attachment to send
     */
    attachment = 'p-chat-attachment',
    /**
     * Class name of the textarea of the composer
     */
    input = 'p-chat-input',
    /**
     * Class name of the toolbar of the composer
     */
    toolbar = 'p-chat-toolbar',
    /**
     * Class name of the attach button
     */
    attachButton = 'p-chat-attach-button',
    /**
     * Class name of the character counter
     */
    counter = 'p-chat-counter',
    /**
     * Class name of the send button
     */
    sendButton = 'p-chat-send-button',
    /**
     * Class name of the send button while it stops the generation
     */
    stopButton = 'p-chat-stop-button',
    /**
     * Class name of the footer
     */
    footer = 'p-chat-footer'
}
