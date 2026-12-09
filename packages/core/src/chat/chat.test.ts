import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import { provideNativeDateAdapter } from '@exhaustive-ui/core/date';
import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';
import { InfiniteScroll } from '@exhaustive-ui/core/infinitescroll';
import type { ChatAttachment, ChatCopyEvent, ChatEditEvent, ChatFeedbackEvent, ChatLoadHistoryEvent, ChatMessage, ChatMessageEvent, ChatSendEvent } from '@exhaustive-ui/core/types/chat';
import { Chat, CHAT_DEFAULT_LABELS, chatPlainText } from './chat';

const flush = () => new Promise((resolve) => setTimeout(resolve));

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)));

const conversation = (): ChatMessage[] => [
    { id: 1, role: 'user', content: 'Hello **there**' },
    { id: 2, role: 'assistant', content: 'Hi! How can I **help**?' },
    { id: 3, role: 'user', content: 'Explain signals' },
    { id: 4, role: 'assistant', content: 'Signals are *reactive* values.' }
];

@Component({
    standalone: true,
    imports: [Chat],
    template: `
        <p-chat [messages]="messages()" [suggestions]="['Hi']" [(draft)]="draft">
            <ng-template #header><h2 class="test-header">Assistant</h2></ng-template>
            <ng-template #footer><span class="test-footer">AI can make mistakes</span></ng-template>
            <ng-template #empty let-send="send"><button type="button" class="test-empty" (click)="send('From empty')">Start</button></ng-template>
            <ng-template #message let-message let-index="index" let-streaming="streaming"
                ><span class="test-message">{{ index }}:{{ message.content }}:{{ streaming }}</span></ng-template
            >
            <ng-template #avatar let-name="name" let-role="role"
                ><span class="test-avatar">{{ role }}-{{ name }}</span></ng-template
            >
            <ng-template #composerActions let-text let-insert="insert"
                ><button type="button" class="test-action" (click)="insert('@')">{{ text.length }}</button></ng-template
            >
        </p-chat>
    `
})
class TemplateHost {
    messages = signal<ChatMessage[]>([]);

    draft = signal('');
}

describe('chatPlainText', () => {
    it('should turn Markdown into plain text', () => {
        expect(chatPlainText('# Title\n\nSome **bold** and `code`.\n\n- one\n- two\n\n```ts\nconst a = 1;\n```\n\n| a | b |\n|---|---|\n| 1 | 2 |')).toBe('Title\nSome bold and code.\none\ntwo\nconst a = 1;\na, b\n1, 2');
    });

    it('should return an empty text for nothing', () => {
        expect(chatPlainText(null)).toBe('');
        expect(chatPlainText('')).toBe('');
    });
});

describe('Chat', () => {
    let fixture: ComponentFixture<Chat>;
    let component: Chat;
    let host: HTMLElement;

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        fixture.detectChanges();
    };

    const set = async (inputs: Record<string, unknown>) => {
        Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
        await render();
    };

    const input = () => host.querySelector<HTMLTextAreaElement>('.p-chat-input')!;
    const sendButton = () => host.querySelector<HTMLButtonElement>('.p-chat-send-button')!;
    const articles = () => Array.from(host.querySelectorAll<HTMLElement>('article[data-p-chat-message]'));
    const log = () => host.querySelector<HTMLElement>('[data-p-chat-log]')!;
    const status = () => host.querySelector<HTMLElement>('[data-p-chat-status]')!;
    const scroller = () => host.querySelector<HTMLElement>('.p-chat-messages')!;

    const type = async (text: string) => {
        const element = input();
        element.value = text;
        element.dispatchEvent(new Event('input'));
        await render();
    };

    const press = async (key: string, init: KeyboardEventInit = {}, target: HTMLElement = input()) => {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
        target.dispatchEvent(event);
        await render();
        return event;
    };

    const sent = () => {
        const events: ChatSendEvent[] = [];
        component.send.subscribe((event) => events.push(event));
        return events;
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Chat, TemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(Chat);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        host.style.height = '300px';
        document.body.appendChild(host);
        await render();
    });

    afterEach(() => {
        vi.useRealTimers();
        fixture.destroy();
        host.remove();
    });

    describe('Rendering', () => {
        it('should render an empty conversation with a labelled region and composer', () => {
            expect(host.classList).toContain('p-chat');
            const region = scroller();
            expect(region.getAttribute('role')).toBe('group');
            expect(region.getAttribute('aria-label')).toBe('Conversation');
            expect(region.getAttribute('tabindex')).toBe('0');
            expect(host.querySelector('.p-chat-empty-title')!.textContent!.trim()).toBe(CHAT_DEFAULT_LABELS.emptyTitle);
            expect(input().getAttribute('aria-label')).toBe('Message');
            expect(sendButton().getAttribute('aria-label')).toBe('Send');
            expect(sendButton().getAttribute('aria-disabled')).toBe('true');
            expect(log().getAttribute('role')).toBe('log');
            expect(log().getAttribute('aria-live')).toBe('polite');
            expect(status().getAttribute('role')).toBe('status');
        });

        it('should render the messages by role', async () => {
            await set({ messages: [...conversation(), { id: 5, role: 'system', content: 'Conversation *archived*' }] });
            const items = articles();
            expect(items.length).toBe(5);
            expect(items[0].classList).toContain('p-chat-message-user');
            expect(items[1].classList).toContain('p-chat-message-assistant');
            expect(items[4].classList).toContain('p-chat-message-system');
            expect(items[0].getAttribute('data-role')).toBe('user');
            expect(host.querySelector('.p-chat-empty')).toBeNull();
        });

        it('should show the user messages as text and the answers as Markdown', async () => {
            await set({ messages: conversation() });
            const [user, assistant] = articles();
            expect(user.querySelector('.p-chat-text')!.textContent).toBe('Hello **there**');
            expect(user.querySelector('p-markdown')).toBeNull();
            expect(assistant.querySelector('p-markdown strong')!.textContent).toBe('help');
        });

        it('should show the answers as text when markdown is false', async () => {
            await set({ messages: conversation(), markdown: false });
            expect(articles()[1].querySelector('p-markdown')).toBeNull();
            expect(articles()[1].querySelector('.p-chat-text')!.textContent).toBe('Hi! How can I **help**?');
        });

        it('should label each message with its author', async () => {
            await set({ messages: [...conversation(), { id: 9, role: 'assistant', content: 'x', author: { name: 'Ada' } }] });
            const items = articles();
            const name = (article: HTMLElement) => document.getElementById(article.getAttribute('aria-labelledby')!)!.textContent!.trim();
            expect(name(items[0])).toBe('You');
            expect(name(items[1])).toBe('Assistant');
            expect(name(items[4])).toBe('Ada');
            expect(items[0].querySelector('.p-hidden-accessible')!.textContent).toBe('You');
            expect(items[1].querySelector('.p-chat-author')!.textContent!.trim()).toBe('Assistant');
            expect(new Set(items.map((item) => item.getAttribute('aria-labelledby'))).size).toBe(5);
        });

        it('should render the time of a message', async () => {
            const date = new Date(2026, 0, 2, 9, 5);
            await set({ messages: [{ id: 1, role: 'assistant', content: 'a', createdAt: date }] });
            const time = host.querySelector('time')!;
            expect(time.getAttribute('datetime')).toBe(date.toISOString());
            expect(time.textContent!.trim()).toContain('9:05');
        });

        it('should show the avatars of the assistant by default', async () => {
            await set({ messages: conversation() });
            expect(articles()[0].querySelector('.p-chat-avatar')).toBeNull();
            const avatar = articles()[1].querySelector('.p-chat-avatar')!;
            expect(avatar.getAttribute('aria-hidden')).toBe('true');
            expect(avatar.querySelector('svg')).not.toBeNull();
        });

        it('should show every avatar, initials and images', async () => {
            await set({
                avatars: 'all',
                messages: [
                    { id: 1, role: 'user', content: 'a', author: { name: 'grace hopper' } },
                    { id: 2, role: 'assistant', content: 'b', author: { name: 'Bot', image: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' } },
                    { id: 3, role: 'system', content: 'c' }
                ]
            });
            const [user, assistant, system] = articles();
            expect(user.querySelector('.p-chat-avatar')!.textContent!.trim()).toBe('GH');
            expect(assistant.querySelector('.p-chat-avatar img')!.getAttribute('alt')).toBe('');
            expect(system.querySelector('.p-chat-avatar')).toBeNull();
            await set({ avatars: 'none' });
            expect(host.querySelector('.p-chat-avatar')).toBeNull();
        });

        it('should render the attachments of a message', async () => {
            await set({
                messages: [
                    {
                        id: 1,
                        role: 'user',
                        content: 'See',
                        attachments: [
                            { id: 'a', name: 'report.pdf', size: 2048, url: '/report.pdf' },
                            { id: 'b', name: 'notes.txt' }
                        ]
                    }
                ]
            });
            const list = host.querySelector('.p-chat-message-attachments')!;
            expect(list.tagName).toBe('UL');
            expect(list.getAttribute('aria-label')).toBe('Attached files');
            const items = list.querySelectorAll('li');
            expect(items.length).toBe(2);
            expect(items[0].querySelector('a')!.getAttribute('href')).toBe('/report.pdf');
            expect(items[0].querySelector('.p-chat-attachment-size')!.textContent).toBe('2 KB');
            expect(items[1].querySelector('a')).toBeNull();
        });

        it('should render a header and a footer only with templates', () => {
            expect(host.querySelector('.p-chat-header')).toBeNull();
            expect(host.querySelector('.p-chat-footer')).toBeNull();
        });
    });

    describe('Streaming and generating', () => {
        it('should stream an answer into a busy Markdown', async () => {
            await set({
                messages: [
                    { id: 1, role: 'user', content: 'Hi' },
                    { id: 2, role: 'assistant', content: 'Hel', status: 'streaming' }
                ]
            });
            const markdown = articles()[1].querySelector('p-markdown')!;
            expect(markdown.getAttribute('aria-busy')).toBe('true');
            expect(markdown.querySelector('.p-markdown-caret')).not.toBeNull();
            expect(scroller().getAttribute('aria-busy')).toBe('true');
            expect(host.classList).toContain('p-chat-generating');
            expect(articles()[1].classList).toContain('p-chat-message-streaming');
            expect(articles()[1].querySelector('.p-chat-actions')).toBeNull();
        });

        it('should turn the send button into a stop button', async () => {
            const stops: void[] = [];
            component.stop.subscribe(() => stops.push(undefined));
            await set({ generating: true });
            const button = sendButton();
            expect(button.getAttribute('aria-label')).toBe('Stop generating');
            expect(button.classList).toContain('p-chat-stop-button');
            expect(button.hasAttribute('aria-disabled')).toBe(false);
            expect(scroller().getAttribute('aria-busy')).toBe('true');
            button.click();
            await render();
            expect(stops.length).toBe(1);
            expect(status().textContent!.trim()).toBe('Generation stopped');
        });

        it('should keep the focus on the same button when generation starts', async () => {
            await type('Hello');
            const button = sendButton();
            button.focus();
            await set({ generating: true });
            expect(sendButton()).toBe(button);
            expect(document.activeElement).toBe(button);
        });

        it('should announce that an answer is being generated', async () => {
            await set({ generating: true });
            expect(status().textContent!.trim()).toBe('Generating an answer');
        });
    });

    describe('Composer', () => {
        it('should update the draft while typing', async () => {
            const drafts: string[] = [];
            component.draft.subscribe((value) => drafts.push(value));
            await type('Hello');
            expect(component.draft()).toBe('Hello');
            expect(drafts).toEqual(['Hello']);
            expect(sendButton().hasAttribute('aria-disabled')).toBe(false);
        });

        it('should send with Enter and add a line with Shift+Enter', async () => {
            const events = sent();
            await type('  Hello  ');
            const shift = await press('Enter', { shiftKey: true });
            expect(shift.defaultPrevented).toBe(false);
            expect(events.length).toBe(0);
            const enter = await press('Enter');
            expect(enter.defaultPrevented).toBe(true);
            expect(events).toEqual([{ text: 'Hello', attachments: [] }]);
            expect(component.draft()).toBe('');
            expect(input().value).toBe('');
        });

        it('should not send an empty text', async () => {
            const events = sent();
            await type('   ');
            await press('Enter');
            sendButton().click();
            await render();
            expect(events.length).toBe(0);
            expect(sendButton().getAttribute('aria-disabled')).toBe('true');
        });

        it('should send with Ctrl+Enter when sendOnEnter is false', async () => {
            const events = sent();
            await set({ sendOnEnter: false });
            await type('Line');
            const enter = await press('Enter');
            expect(enter.defaultPrevented).toBe(false);
            expect(events.length).toBe(0);
            await press('Enter', { ctrlKey: true });
            expect(events.length).toBe(1);
        });

        it('should not send while composing with an IME', async () => {
            const events = sent();
            await type('にほん');
            await press('Enter', { isComposing: true });
            expect(events.length).toBe(0);
        });

        it('should send with the send button', async () => {
            const events = sent();
            await type('Clicked');
            sendButton().click();
            await render();
            expect(events[0].text).toBe('Clicked');
        });

        it('should not send while an answer is generated', async () => {
            const events = sent();
            await set({ generating: true });
            await type('Next');
            await press('Enter');
            expect(events.length).toBe(0);
            expect(component.draft()).toBe('Next');
        });

        it('should disable the composer', async () => {
            const events = sent();
            await set({ disabled: true, suggestions: ['Hi'] });
            expect(input().disabled).toBe(true);
            expect(sendButton().disabled).toBe(true);
            expect(host.querySelector<HTMLButtonElement>('.p-chat-suggestion')!.disabled).toBe(true);
            component.sendText('Hi');
            component.submit();
            expect(events.length).toBe(0);
            expect(host.classList).toContain('p-chat-disabled');
        });

        it('should limit the length and show a counter', async () => {
            await set({ maxLength: 10 });
            await type('Hello');
            expect(input().getAttribute('maxlength')).toBe('10');
            const counter = host.querySelector('.p-chat-counter')!;
            expect(counter.textContent!.trim()).toBe('5 / 10');
            expect(input().getAttribute('aria-describedby')).toBe(counter.id);
        });

        it('should show the placeholder', async () => {
            await set({ placeholder: 'Ask anything' });
            expect(input().getAttribute('placeholder')).toBe('Ask anything');
        });

        it('should grow with its content and shrink once sent', async () => {
            await type('one\ntwo\nthree\nfour');
            await frame();
            expect(parseFloat(input().style.height)).toBeGreaterThan(40);
            await press('Enter');
            await frame();
            expect(input().style.height).toBe('');
        });

        it('should insert a text at the caret', async () => {
            await type('Hello world');
            input().setSelectionRange(5, 5);
            component.insert(',');
            await render();
            expect(component.draft()).toBe('Hello, world');
            expect(document.activeElement).toBe(input());
        });

        it('should take the focus with autofocus', async () => {
            fixture.destroy();
            fixture = TestBed.createComponent(Chat);
            component = fixture.componentInstance;
            host = fixture.nativeElement;
            document.body.appendChild(host);
            fixture.componentRef.setInput('autofocus', true);
            await render();
            expect(document.activeElement).toBe(input());
        });
    });

    describe('Suggestions', () => {
        it('should show suggestions while the conversation is empty and send them', async () => {
            const events = sent();
            await set({ suggestions: ['Summarize', { label: 'Translate', text: 'Translate to French' }] });
            const list = host.querySelector('.p-chat-suggestions')!;
            expect(list.getAttribute('aria-label')).toBe('Suggestions');
            const buttons = list.querySelectorAll<HTMLButtonElement>('button');
            expect(Array.from(buttons).map((button) => button.textContent!.trim())).toEqual(['Summarize', 'Translate']);
            buttons[1].click();
            await render();
            expect(events).toEqual([{ text: 'Translate to French', attachments: [] }]);
            expect(document.activeElement).toBe(input());
            await set({ messages: conversation() });
            expect(host.querySelector('.p-chat-suggestions')).toBeNull();
        });
    });

    describe('Attachments', () => {
        const pick = async (...files: File[]) => {
            const fileInput = host.querySelector<HTMLInputElement>('input[type=file]')!;
            const transfer = new DataTransfer();
            files.forEach((file) => transfer.items.add(file));
            fileInput.files = transfer.files;
            fileInput.dispatchEvent(new Event('change'));
            await render();
        };

        it('should not offer attachments by default', () => {
            expect(host.querySelector('.p-chat-attach-button')).toBeNull();
            expect(host.querySelector('input[type=file]')).toBeNull();
        });

        it('should pick, list, remove and send files', async () => {
            const events = sent();
            await set({ allowAttachments: true, accept: 'image/*,.pdf' });
            const button = host.querySelector<HTMLButtonElement>('.p-chat-attach-button')!;
            expect(button.getAttribute('aria-label')).toBe('Attach files');
            const fileInput = host.querySelector<HTMLInputElement>('input[type=file]')!;
            expect(fileInput.hidden).toBe(true);
            expect(fileInput.getAttribute('accept')).toBe('image/*,.pdf');
            expect(fileInput.multiple).toBe(true);
            const click = vi.spyOn(fileInput, 'click').mockImplementation(() => {});
            button.click();
            expect(click).toHaveBeenCalled();
            click.mockRestore();

            await pick(new File(['a'], 'a.png', { type: 'image/png' }), new File(['bb'], 'b.pdf'));
            const chips = host.querySelectorAll('.p-chat-attachment');
            expect(chips.length).toBe(2);
            expect(host.querySelector('.p-chat-attachment-list')!.getAttribute('aria-label')).toBe('Attached files');
            const remove = chips[0].querySelector<HTMLButtonElement>('.p-chat-attachment-remove-button')!;
            expect(remove.getAttribute('aria-label')).toBe('Remove a.png');
            expect(sendButton().hasAttribute('aria-disabled')).toBe(false);
            remove.click();
            await render();
            expect(host.querySelectorAll('.p-chat-attachment').length).toBe(1);
            expect(document.activeElement).toBe(input());

            await press('Enter');
            expect(events.length).toBe(1);
            expect(events[0].text).toBe('');
            expect(events[0].attachments.map((attachment: ChatAttachment) => [attachment.name, attachment.size, attachment.file instanceof File])).toEqual([['b.pdf', 2, true]]);
            expect(host.querySelector('.p-chat-attachment')).toBeNull();
        });

        it('should respect maxAttachments', async () => {
            await set({ allowAttachments: true, maxAttachments: 2 });
            await pick(new File(['a'], 'a.txt'), new File(['b'], 'b.txt'), new File(['c'], 'c.txt'));
            expect(component.draftAttachments().map((attachment) => attachment.name)).toEqual(['a.txt', 'b.txt']);
            expect(host.querySelector<HTMLButtonElement>('.p-chat-attach-button')!.disabled).toBe(true);
        });

        it('should attach pasted files', async () => {
            await set({ allowAttachments: true });
            const transfer = new DataTransfer();
            transfer.items.add(new File(['x'], 'pasted.png', { type: 'image/png' }));
            const event = new ClipboardEvent('paste', { clipboardData: transfer, bubbles: true, cancelable: true });
            input().dispatchEvent(event);
            await render();
            expect(event.defaultPrevented).toBe(true);
            expect(component.draftAttachments()[0].name).toBe('pasted.png');
        });
    });

    describe('Message actions', () => {
        it('should copy a message and announce it', async () => {
            await set({ messages: conversation() });
            const events: ChatCopyEvent[] = [];
            component.messageCopy.subscribe((event) => events.push(event));
            vi.useFakeTimers();
            const execCommand = vi.spyOn(document, 'execCommand').mockReturnValue(true);
            const button = articles()[3].querySelector<HTMLButtonElement>('.p-chat-action')!;
            expect(button.getAttribute('aria-label')).toBe('Copy');
            button.click();
            fixture.detectChanges();
            expect(events).toEqual([{ message: conversation()[3], success: true }]);
            expect(button.getAttribute('aria-label')).toBe('Copied');
            expect(button.classList).toContain('p-chat-action-copied');
            expect(status().textContent!.trim()).toBe('Copied');
            vi.advanceTimersByTime(2100);
            fixture.detectChanges();
            expect(button.getAttribute('aria-label')).toBe('Copy');
            execCommand.mockRestore();
        });

        it('should announce a failed copy', async () => {
            await set({ messages: conversation() });
            const execCommand = vi.spyOn(document, 'execCommand').mockReturnValue(false);
            articles()[1].querySelector<HTMLButtonElement>('.p-chat-action')!.click();
            await render();
            expect(status().textContent!.trim()).toBe(CHAT_DEFAULT_LABELS.copyFailed);
            execCommand.mockRestore();
        });

        it('should regenerate the last answer only', async () => {
            await set({ messages: conversation() });
            const events: ChatMessageEvent[] = [];
            component.retry.subscribe((event) => events.push(event));
            const regenerate = (article: HTMLElement) => article.querySelector<HTMLButtonElement>('[aria-label="Regenerate"]');
            expect(regenerate(articles()[1])).toBeNull();
            regenerate(articles()[3])!.click();
            await render();
            expect(events).toEqual([{ message: conversation()[3], index: 3 }]);
            await set({ generating: true });
            expect(regenerate(articles()[3])!.disabled).toBe(true);
        });

        it('should show an answer in error with a retry button', async () => {
            await set({
                messages: [
                    { id: 1, role: 'user', content: 'Hi' },
                    { id: 2, role: 'assistant', content: 'Partial', status: 'error' }
                ]
            });
            const events: ChatMessageEvent[] = [];
            component.retry.subscribe((event) => events.push(event));
            const article = articles()[1];
            expect(article.classList).toContain('p-chat-message-error');
            expect(article.querySelector('.p-chat-error-text')!.textContent!.trim()).toBe(CHAT_DEFAULT_LABELS.error);
            expect(article.querySelector('.p-chat-actions')).toBeNull();
            const retry = article.querySelector<HTMLButtonElement>('.p-chat-retry-button')!;
            expect(retry.textContent!.trim()).toBe('Retry');
            expect(retry.hasAttribute('aria-label')).toBe(false);
            retry.click();
            await render();
            expect(events[0].index).toBe(1);
            await set({ messages: [{ id: 2, role: 'assistant', content: '', status: 'error', error: 'Rate limit reached' }] });
            expect(host.querySelector('.p-chat-error-text')!.textContent!.trim()).toBe('Rate limit reached');
        });

        it('should give feedback with toggle buttons', async () => {
            await set({ feedback: true, messages: [{ id: 1, role: 'assistant', content: 'a', feedback: 'up' }] });
            const events: ChatFeedbackEvent[] = [];
            component.feedbackChange.subscribe((event) => events.push(event));
            const up = host.querySelector<HTMLButtonElement>('[aria-label="Good response"]')!;
            const down = host.querySelector<HTMLButtonElement>('[aria-label="Bad response"]')!;
            expect(up.getAttribute('aria-pressed')).toBe('true');
            expect(down.getAttribute('aria-pressed')).toBe('false');
            expect(up.classList).toContain('p-chat-action-pressed');
            up.click();
            down.click();
            expect(events.map((event) => event.value)).toEqual([null, 'down']);
        });

        it('should hide the copy and retry buttons', async () => {
            await set({ messages: conversation(), copyButton: false, retryButton: false });
            expect(host.querySelector('.p-chat-actions')).toBeNull();
        });

        it('should not give actions to system messages', async () => {
            await set({ messages: [{ id: 1, role: 'system', content: 'Info' }] });
            expect(host.querySelector('.p-chat-actions')).toBeNull();
        });

        it('should edit the last user message', async () => {
            await set({ messages: conversation(), editable: true });
            const events: ChatEditEvent[] = [];
            component.edit.subscribe((event) => events.push(event));
            expect(articles()[0].querySelector('[aria-label="Edit"]')).toBeNull();
            const edit = articles()[2].querySelector<HTMLButtonElement>('[aria-label="Edit"]')!;
            edit.click();
            await render();
            await frame();
            const textarea = articles()[2].querySelector<HTMLTextAreaElement>('.p-chat-edit-input')!;
            expect(textarea.getAttribute('aria-label')).toBe('Edit message');
            expect(articles()[2].classList).toContain('p-chat-message-editing');
            expect(textarea.value).toBe('Explain signals');
            expect(document.activeElement).toBe(textarea);

            await press('Escape', {}, textarea);
            await frame();
            expect(articles()[2].querySelector('.p-chat-edit-input')).toBeNull();
            expect(document.activeElement).toBe(articles()[2].querySelector('[aria-label="Edit"]'));
            expect(events.length).toBe(0);

            articles()[2].querySelector<HTMLButtonElement>('[aria-label="Edit"]')!.click();
            await render();
            const again = articles()[2].querySelector<HTMLTextAreaElement>('.p-chat-edit-input')!;
            again.value = 'Explain computed signals ';
            again.dispatchEvent(new Event('input'));
            await press('Enter', {}, again);
            expect(events).toEqual([{ message: conversation()[2], text: 'Explain computed signals' }]);
            expect(articles()[2].querySelector('.p-chat-edit-input')).toBeNull();
            expect(document.activeElement).toBe(input());
        });

        it('should save an edit with the button only when the text changed', async () => {
            await set({ messages: conversation(), editable: true });
            const events: ChatEditEvent[] = [];
            component.edit.subscribe((event) => events.push(event));
            articles()[2].querySelector<HTMLButtonElement>('[aria-label="Edit"]')!.click();
            await render();
            const buttons = articles()[2].querySelectorAll<HTMLButtonElement>('.p-chat-edit-button');
            expect(Array.from(buttons).map((button) => button.textContent!.trim())).toEqual(['Cancel', 'Save']);
            buttons[1].click();
            await render();
            expect(events.length).toBe(0);
        });
    });

    describe('Announcements', () => {
        const entries = () => Array.from(log().querySelectorAll('p')).map((p) => p.textContent!.trim());

        it('should not announce the first messages', async () => {
            await set({ messages: conversation() });
            expect(entries()).toEqual([]);
        });

        it('should announce a streamed answer once it is complete', async () => {
            await set({ messages: [{ id: 1, role: 'user', content: 'Hi' }] });
            await set({
                messages: [
                    { id: 1, role: 'user', content: 'Hi' },
                    { id: 2, role: 'assistant', content: 'Hel', status: 'streaming' }
                ]
            });
            await set({
                messages: [
                    { id: 1, role: 'user', content: 'Hi' },
                    { id: 2, role: 'assistant', content: 'Hello **you**', status: 'streaming' }
                ]
            });
            expect(entries()).toEqual([]);
            await set({
                messages: [
                    { id: 1, role: 'user', content: 'Hi' },
                    { id: 2, role: 'assistant', content: 'Hello **you**', status: 'done' }
                ]
            });
            expect(entries()).toEqual(['Assistant: Hello you']);
            await set({
                messages: [
                    { id: 1, role: 'user', content: 'Hi' },
                    { id: 2, role: 'assistant', content: 'Hello **you**' }
                ]
            });
            expect(entries()).toEqual(['Assistant: Hello you']);
        });

        it('should announce a new complete answer but not older messages', async () => {
            await set({ messages: conversation().slice(2) });
            await set({ messages: [...conversation(), { id: 5, role: 'assistant', content: 'More' }] });
            expect(entries()).toEqual(['Assistant: More']);
        });

        it('should not announce the user messages', async () => {
            await set({ messages: conversation().slice(0, 2) });
            await set({ messages: conversation().slice(0, 3) });
            expect(entries()).toEqual([]);
        });

        it('should announce an error', async () => {
            await set({
                messages: [
                    { id: 1, role: 'user', content: 'Hi' },
                    { id: 2, role: 'assistant', content: '', status: 'streaming' }
                ]
            });
            await set({
                messages: [
                    { id: 1, role: 'user', content: 'Hi' },
                    { id: 2, role: 'assistant', content: '', status: 'error' }
                ]
            });
            expect(entries()).toEqual([`Assistant: ${CHAT_DEFAULT_LABELS.error}`]);
        });

        it('should not announce with announceMessages false', async () => {
            await set({ announceMessages: false, messages: [{ id: 1, role: 'user', content: 'Hi' }] });
            await set({
                messages: [
                    { id: 1, role: 'user', content: 'Hi' },
                    { id: 2, role: 'assistant', content: 'Yo' }
                ]
            });
            expect(entries()).toEqual([]);
        });
    });

    describe('Scrolling', () => {
        const many = (count: number, last: Partial<ChatMessage> = {}): ChatMessage[] =>
            Array.from({ length: count }, (_, index) => ({ id: index, role: index % 2 ? 'assistant' : 'user', content: `Message number ${index}\n\nwith a second paragraph`, ...(index === count - 1 ? last : {}) }) as ChatMessage);

        const atEnd = () => {
            const element = scroller();
            return element.scrollHeight - element.scrollTop - element.clientHeight <= 24;
        };

        it('should start at the newest message', async () => {
            await set({ messages: many(30) });
            await frame();
            expect(scroller().scrollHeight).toBeGreaterThan(scroller().clientHeight);
            expect(atEnd()).toBe(true);
            expect(host.querySelector('.p-chat-jump-button')).toBeNull();
        });

        it('should follow a streamed answer while the reader is at the end', async () => {
            await set({ messages: many(30, { status: 'streaming' }) });
            await frame();
            await set({ messages: many(30, { status: 'streaming', content: 'A long answer\n\n'.repeat(20) }) });
            await frame();
            await frame();
            expect(atEnd()).toBe(true);
        });

        it('should not move when the reader scrolled up, and offer to jump to the latest', async () => {
            await set({ messages: many(30, { status: 'streaming' }) });
            // the infinite scroll observes the end of the list on the next frames
            await frame();
            await frame();
            await frame();
            scroller().scrollTop = 0;
            scroller().dispatchEvent(new Event('scroll'));
            await render();
            const jump = host.querySelector<HTMLButtonElement>('.p-chat-jump-button')!;
            expect(jump.textContent!.trim()).toBe('Jump to latest');
            await set({ messages: many(30, { status: 'streaming', content: 'A long answer\n\n'.repeat(20) }) });
            await frame();
            await frame();
            expect(scroller().scrollTop).toBe(0);
            jump.click();
            await render();
            await frame();
            expect(document.activeElement).toBe(input());
            expect(host.querySelector('.p-chat-jump-button')).toBeNull();
        });

        it('should scroll to the end after sending', async () => {
            await set({ messages: many(30) });
            await frame();
            scroller().scrollTop = 0;
            scroller().dispatchEvent(new Event('scroll'));
            await type('New question');
            await press('Enter');
            await set({ messages: [...many(30), { id: 'new', role: 'user', content: 'New question' }] });
            // The scroll lands once the new message is laid out, which can take a few frames on a slow runner.
            await expect.poll(() => atEnd()).toBe(true);
        });
    });

    describe('History', () => {
        it('should ask for older messages through the infinite scroll', async () => {
            await set({ messages: conversation(), hasMoreHistory: true });
            await frame();
            const events: ChatLoadHistoryEvent[] = [];
            component.loadHistory.subscribe((event) => events.push(event));
            const directive = fixture.debugElement.query(By.directive(InfiniteScroll)).injector.get(InfiniteScroll);
            expect(directive.direction()).toBe('up');
            expect(directive.loadMore()).toBe(true);
            expect(events[events.length - 1]).toEqual({ firstMessage: conversation()[0], messageCount: 4 });
        });

        it('should not ask for older messages without hasMoreHistory', async () => {
            await set({ messages: conversation() });
            await frame();
            const directive = fixture.debugElement.query(By.directive(InfiniteScroll)).injector.get(InfiniteScroll);
            expect(directive.loadMore()).toBe(false);
        });

        it('should show a loader while older messages load', async () => {
            await set({ messages: conversation(), hasMoreHistory: true, loadingHistory: true });
            const loader = host.querySelector('.p-chat-history-loader')!;
            expect(loader.getAttribute('aria-hidden')).toBe('true');
            expect(loader.textContent!.trim()).toBe('Loading older messages');
            expect(host.querySelector('.p-chat-list')!.getAttribute('aria-busy')).toBe('true');
        });

        it('should move between messages with Page Up and Page Down', async () => {
            await set({ messages: conversation() });
            const items = articles();
            items[1].focus();
            await press('PageDown', {}, items[1]);
            expect(document.activeElement).toBe(items[2]);
            await press('PageUp', {}, items[2]);
            expect(document.activeElement).toBe(items[1]);
        });
    });

    describe('Labels', () => {
        it('should replace the texts', async () => {
            await set({
                messages: conversation(),
                maxLength: 50,
                labels: { messages: 'Conversation avec l’assistant', input: 'Votre message', send: 'Envoyer', copy: 'Copier', user: 'Vous', assistant: 'Assistant IA', counter: '{0} sur {1}' }
            });
            expect(scroller().getAttribute('aria-label')).toBe('Conversation avec l’assistant');
            expect(input().getAttribute('aria-label')).toBe('Votre message');
            expect(sendButton().getAttribute('aria-label')).toBe('Envoyer');
            expect(articles()[1].querySelector('.p-chat-action')!.getAttribute('aria-label')).toBe('Copier');
            expect(articles()[0].querySelector('.p-hidden-accessible')!.textContent).toBe('Vous');
            expect(articles()[1].querySelector('.p-chat-author')!.textContent!.trim()).toBe('Assistant IA');
            expect(host.querySelector('.p-chat-counter')!.textContent!.trim()).toBe('0 sur 50');
        });
    });

    describe('Translation', () => {
        const historyDirective = () => fixture.debugElement.query(By.directive(InfiniteScroll)).injector.get(InfiniteScroll);
        // the text given to the live region, read without waiting for it against the loads the directive announces on its own
        const historyAnnouncement = async (count: number) => {
            const directive = historyDirective() as any;
            const say = vi.spyOn(directive, 'say').mockImplementation(() => undefined);
            directive.announceLoaded(count);
            const text = say.mock.calls.length ? say.mock.calls[0][0] : '';
            say.mockRestore();
            return text;
        };

        it('should use the chat section of the translation and follow its changes', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ chat: { send: 'Envoyer', input: 'Votre message' } });
            await set({ messages: conversation() });
            expect(sendButton().getAttribute('aria-label')).toBe('Envoyer');
            expect(input().getAttribute('aria-label')).toBe('Votre message');
            config.setTranslation({ chat: { send: 'Expédier' } });
            await render();
            expect(sendButton().getAttribute('aria-label')).toBe('Expédier');
            expect(input().getAttribute('aria-label')).toBe('Votre message');
        });

        it('should prefer the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ chat: { send: 'Envoyer', copy: 'Copier' } });
            await set({ messages: conversation(), labels: { send: 'Go' } });
            expect(sendButton().getAttribute('aria-label')).toBe('Go');
            expect(articles()[1].querySelector('.p-chat-action')!.getAttribute('aria-label')).toBe('Copier');
        });

        it('should follow the file size units of the translation', async () => {
            const config = TestBed.inject(Exhaustive);
            await set({ messages: [{ id: 1, role: 'user', content: 'See', attachments: [{ id: 'a', name: 'report.pdf', size: 2048 }] }] });
            expect(host.querySelector('.p-chat-attachment-size')!.textContent).toBe('2 KB');
            config.setTranslation({ fileSizeTypes: ['o', 'Ko', 'Mo', 'Go', 'To'] });
            await render();
            expect(host.querySelector('.p-chat-attachment-size')!.textContent).toBe('2 Ko');
        });

        it('should announce the older messages with the plural form of the count', async () => {
            await set({ messages: conversation(), hasMoreHistory: true });
            expect(await historyAnnouncement(1)).toBe('1 older message loaded');
            expect(await historyAnnouncement(2)).toBe('2 older messages loaded');
        });

        it('should announce the older messages with the plural rules of the locale', async () => {
            const config = TestBed.inject(Exhaustive);
            config.locale.set('fr');
            config.setTranslation({ chat: { historyLoaded: '{count, plural, one {# ancien message chargé} other {# anciens messages chargés}}' } });
            await set({ messages: conversation(), hasMoreHistory: true });
            expect(await historyAnnouncement(0)).toBe('');
            expect(await historyAnnouncement(1)).toBe('1 ancien message chargé');
            expect(await historyAnnouncement(1500)).toBe('1\u202f500 anciens messages chargés');
        });

        it('should keep the historyLoadedOne text when it is given', async () => {
            await set({ messages: conversation(), hasMoreHistory: true, labels: { historyLoadedOne: 'Un ancien message' } });
            expect(await historyAnnouncement(1)).toBe('Un ancien message');
            expect(await historyAnnouncement(3)).toBe('3 older messages loaded');
        });

        it('should fill the positional placeholders of the texts', async () => {
            await set({ maxLength: 20, labels: { counter: '{0} sur {1}' } });
            expect(host.querySelector('.p-chat-counter')!.textContent!.trim()).toBe('0 sur 20');
        });
    });

    describe('Pass Through and unstyled', () => {
        it('should pass attributes through pt', async () => {
            await set({
                messages: conversation(),
                pt: {
                    root: { 'data-test': 'root' },
                    messages: { class: 'pt-messages' },
                    message: { 'data-test': 'message' },
                    bubble: { class: 'pt-bubble' },
                    action: { class: 'pt-action' },
                    input: { 'data-test': 'input' },
                    sendButton: { class: 'pt-send' }
                }
            });
            expect(host.getAttribute('data-test')).toBe('root');
            expect(scroller().classList).toContain('pt-messages');
            expect(articles()[0].getAttribute('data-test')).toBe('message');
            expect(host.querySelector('.p-chat-bubble')!.classList).toContain('pt-bubble');
            expect(host.querySelector('.p-chat-action')!.classList).toContain('pt-action');
            expect(input().getAttribute('data-test')).toBe('input');
            expect(sendButton().classList).toContain('pt-send');
        });

        it('should render without classes when unstyled', async () => {
            await set({ unstyled: true, messages: conversation() });
            expect(host.classList).not.toContain('p-chat');
            expect(host.querySelector('.p-chat-message')).toBeNull();
            expect(host.querySelector('.p-chat-input')).toBeNull();
            expect(host.querySelectorAll('article').length).toBe(4);
            expect(host.querySelector('textarea')).not.toBeNull();
        });
    });
});

describe('Chat templates', () => {
    let fixture: ComponentFixture<TemplateHost>;
    let host: HTMLElement;

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        fixture.detectChanges();
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        fixture = TestBed.createComponent(TemplateHost);
        host = fixture.nativeElement;
        document.body.appendChild(host);
        await render();
    });

    afterEach(() => {
        fixture.destroy();
        host.remove();
    });

    it('should render the header, footer and empty templates', async () => {
        expect(host.querySelector('.p-chat-header .test-header')!.textContent).toBe('Assistant');
        expect(host.querySelector('.p-chat-footer .test-footer')).not.toBeNull();
        expect(host.querySelector('.p-chat-empty-title')).toBeNull();
        const chat = fixture.debugElement.query(By.directive(Chat)).componentInstance as Chat;
        const events: ChatSendEvent[] = [];
        chat.send.subscribe((event) => events.push(event));
        host.querySelector<HTMLButtonElement>('.test-empty')!.click();
        await render();
        expect(events[0].text).toBe('From empty');
    });

    it('should render the message and avatar templates', async () => {
        fixture.componentInstance.messages.set([
            { id: 'a', role: 'user', content: 'Hi' },
            { id: 'b', role: 'assistant', content: 'Yo', status: 'streaming' }
        ]);
        await render();
        expect(Array.from(host.querySelectorAll('.test-message')).map((element) => element.textContent)).toEqual(['0:Hi:false', '1:Yo:true']);
        expect(host.querySelector('p-markdown')).toBeNull();
        expect(host.querySelector('.test-avatar')!.textContent).toBe('assistant-Assistant');
    });

    it('should render the composer actions with the draft and an insert function', async () => {
        fixture.componentInstance.draft.set('abc');
        await render();
        const action = host.querySelector<HTMLButtonElement>('.p-chat-toolbar .test-action')!;
        expect(action.textContent).toBe('3');
        action.click();
        await render();
        expect(fixture.componentInstance.draft()).toBe('abc@');
    });
});

describe('Chat dates and time zones', () => {
    async function timeOf(providers: any[], createdAt: unknown, dateFormat = 'yyyy-MM-dd HH:mm') {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({ imports: [Chat], providers: [provideZonelessChangeDetection(), ...providers] }).compileComponents();
        const fixture = TestBed.createComponent(Chat);
        fixture.componentRef.setInput('messages', [{ id: 1, role: 'assistant', content: 'a', createdAt }]);
        fixture.componentRef.setInput('dateFormat', dateFormat);
        fixture.detectChanges();
        await fixture.whenStable();
        const time = (fixture.nativeElement as HTMLElement).querySelector('time')!;
        return { text: time.textContent!.trim(), datetime: time.getAttribute('datetime') };
    }

    it('shows the time in the zone of the device with the default adapter', async () => {
        expect(await timeOf([], new Date(2026, 11, 9, 23, 0))).toEqual({ text: '2026-12-09 23:00', datetime: new Date(2026, 11, 9, 23, 0).toISOString() });
    });

    it('shows the time in Paris with the Luxon adapter', async () => {
        expect(await timeOf([provideLuxonDateAdapter({ zone: 'Europe/Paris' })], '2026-12-09T23:00:00Z')).toEqual({ text: '2026-12-10 00:00', datetime: '2026-12-09T23:00:00.000Z' });
        // On the day Paris moves to summer time, 01:30 UTC is 03:30 in Paris
        expect((await timeOf([provideLuxonDateAdapter({ zone: 'Europe/Paris' })], '2026-03-29T01:30:00Z')).text).toBe('2026-03-29 03:30');
    });

    it('shows the time in UTC with the native adapter in UTC', async () => {
        expect(await timeOf([provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' })], '2026-12-09T23:00:00Z')).toEqual({ text: '2026-12-09 23:00', datetime: '2026-12-09T23:00:00.000Z' });
    });
});

describe('Chat - locale (i18n)', () => {
    const create = (providers: unknown[] = [], inputs: Record<string, unknown> = {}) => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [Chat], providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
        const fixture = TestBed.createComponent(Chat);
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        return fixture;
    };

    it('formats the sizes of the attachments with the units of the locale outside English', () => {
        const chat = create([provideExhaustive({ locale: 'fr-FR' })]).componentInstance;
        expect(chat.sizeOf(1536 * 1024)).toMatch(/^1,5[\s\u00a0\u202f]?Mo$/);
    });

    it('keeps the English output and the units of a translation that sets fileSizeTypes', () => {
        expect(create().componentInstance.sizeOf(1536 * 1024)).toBe('1.5 MB');
        const chat = create([provideExhaustive({ locale: 'fr-FR', translation: { fileSizeTypes: ['o', 'Ko', 'Mo', 'Go', 'To'] } })]).componentInstance;
        expect(chat.sizeOf(1536 * 1024)).toBe('1.5 Mo');
    });
});
