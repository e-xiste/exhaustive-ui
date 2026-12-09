import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, RouterLink],
    template: ` <div>
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>
                The conversation is a scrollable <i>group</i> named "Conversation" that can be focused to scroll it with the keyboard; it is not a landmark, so that a page can hold several chats. Each message is an <i>article</i> named by its author,
                "You" or "Assistant" by default or the <i>author.name</i> of the message; the name of the user is visually hidden. Avatars are decorative and hidden from screen readers. The answers are rendered with Markdown: headings, lists, tables
                and code blocks keep their native semantics.
            </p>
            <p>
                The text of an answer is not announced token by token. A visually hidden <i>log</i> region, polite, receives each answer once it is complete, as plain text: an answer whose status leaves <i>streaming</i>, or a complete answer added at
                the end of the conversation. The messages present at start and the older messages loaded with the history are not announced, and an answer in error is announced with its error. <i>announceMessages</i> turns this off. While an answer
                is generated, the conversation and the answer are <i>aria-busy</i> and a polite status announces "Generating an answer"; stopping it announces "Generation stopped".
            </p>
            <p>
                The textarea of the composer is named "Message" and described by the character counter when <i>maxLength</i> is set. The send button is named "Send"; it keeps the focus and becomes "Stop generating" while an answer is generated. It is
                never disabled while it has the focus: when there is nothing to send it is <i>aria-disabled</i>. The icon buttons of the messages are named "Copy", "Regenerate", "Good response", "Bad response" and "Edit"; the thumbs are toggle
                buttons with <i>aria-pressed</i>, and a copy announces "Copied". The actions of a message are grouped and named "Message actions". The suggestions and the attachments are lists named "Suggestions" and "Attached files", and each remove
                button is named "Remove" followed by the file name.
            </p>
            <p>
                Every text, announcements included, can be translated with <i>labels</i>, or for the whole application with the <i>chat</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a> given to
                <i>provideExhaustive</i>. The count of older messages loaded is an ICU plural message.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>Function</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><i>enter</i></td>
                        <td>In the composer, sends the message. With <i>sendOnEnter</i> false, adds a line.</td>
                    </tr>
                    <tr>
                        <td><i>shift</i> + <i>enter</i></td>
                        <td>In the composer, adds a line.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>enter</i> / <i>⌘</i> + <i>enter</i></td>
                        <td>In the composer, sends the message, whatever <i>sendOnEnter</i>.</td>
                    </tr>
                    <tr>
                        <td><i>tab</i></td>
                        <td>Moves the focus through the conversation, the actions of the messages, the jump to latest button, the suggestions, the attachments and the composer.</td>
                    </tr>
                    <tr>
                        <td><i>page down</i> / <i>page up</i></td>
                        <td>On a message or one of its actions, moves the focus to the next or the previous message. Page Up on the first message loads older messages.</td>
                    </tr>
                    <tr>
                        <td><i>ctrl</i> + <i>home</i> / <i>ctrl</i> + <i>end</i></td>
                        <td>On a message, moves the focus to the element before or after the conversation.</td>
                    </tr>
                    <tr>
                        <td><i>arrow keys</i></td>
                        <td>On the focused conversation, scroll it.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>escape</i></td>
                        <td>In the edit textarea of a message, save or cancel the edit. Cancelling moves the focus back to the edit button.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        typescript: `<p-chat [messages]="messages()" [labels]="{ messages: 'Conversation avec l’assistant', input: 'Votre message', send: 'Envoyer', stop: 'Arrêter', user: 'Vous' }" />

// or for every Chat of the application
provideExhaustive({
    translation: {
        chat: { send: 'Envoyer', historyLoaded: '{count, plural, one {# ancien message chargé} other {# anciens messages chargés}}' }
    }
});`
    };
}
