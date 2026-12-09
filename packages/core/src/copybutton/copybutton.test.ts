import { Component, ElementRef, PLATFORM_ID, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { CopyButtonCopyEvent, CopyButtonErrorEvent, CopyButtonValue } from '@exhaustive-ui/core/types/copybutton';
import { resolveCopyTarget, resolveCopyValue, textOfElement, writeToClipboard } from './clipboard';
import { CopyButton, CopyToClipboard } from './copybutton';

const CHECK_PATH = 'M5 12l5 5L20 7';
const FAILED_PATH = 'M18 6L6 18M6 6l12 12';

const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

interface ClipboardMock {
    writeText: ReturnType<typeof vi.fn>;
    write: ReturnType<typeof vi.fn>;
    written: { text?: string; html?: string; types?: string[] }[];
}

let clipboardDescriptor: PropertyDescriptor | undefined;

/** Replaces navigator.clipboard; restored in afterEach. */
function mockClipboard(options: { writeText?: (text: string) => Promise<void>; write?: (items: ClipboardItem[]) => Promise<void> } | null = {}): ClipboardMock {
    const mock: ClipboardMock = { written: [], writeText: vi.fn(), write: vi.fn() };
    mock.writeText.mockImplementation(
        options?.writeText ??
            (async (text: string) => {
                mock.written.push({ text });
            })
    );
    mock.write.mockImplementation(
        options?.write ??
            (async (items: ClipboardItem[]) => {
                const item = items[0];
                const entry: { text?: string; html?: string; types?: string[] } = { types: [...item.types] };
                entry.text = await (await item.getType('text/plain')).text();
                if (item.types.includes('text/html')) entry.html = await (await item.getType('text/html')).text();
                mock.written.push(entry);
            })
    );
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: options === null ? undefined : mock });
    return mock;
}

function restoreClipboard() {
    if (clipboardDescriptor) {
        Object.defineProperty(navigator, 'clipboard', clipboardDescriptor);
    } else {
        delete (navigator as unknown as Record<string, unknown>)['clipboard'];
    }
}

@Component({
    standalone: true,
    imports: [CopyButton],
    template: `
        <input #field value="input text" aria-label="Field" />
        <pre #code><code>npm install</code></pre>
        <p-copy-button [target]="field" (copied)="events.push($event)" />
        <p-copy-button [target]="code" />
        <p-copy-button target="#copybutton-test-selector" />
        <span id="copybutton-test-selector">from selector</span>
    `
})
class TargetHost {
    events: CopyButtonCopyEvent[] = [];
}

@Component({
    standalone: true,
    imports: [CopyButton],
    template: `
        <p-copybutton value="legacy">
            <ng-template #icon let-state let-iconClass="class">
                <span class="custom-icon" [class]="iconClass" [attr.data-state]="state"></span>
            </ng-template>
        </p-copybutton>
    `
})
class TemplateHost {}

@Component({
    standalone: true,
    imports: [CopyToClipboard],
    template: `
        <button type="button" id="directive-button" pCopyToClipboard="from button" [copyFeedbackDuration]="duration()" (copied)="copied.push($event)" (copyError)="errors.push($event)">Copy</button>
        <code id="directive-code" pCopyToClipboard (copied)="copied.push($event)">pnpm add @exhaustive-ui/core</code>
        <span id="directive-target" [pCopyToClipboard]="''" [copyTarget]="field" [copyDisabled]="disabled()" (copied)="copied.push($event)">Copy the field</span>
        <input #field value="secret" aria-label="Secret" />
        <a id="directive-link" href="#" [pCopyToClipboard]="fn" [copyHtml]="'<b>rich</b>'" (copied)="copied.push($event)">link</a>
        <div id="directive-tabindex" tabindex="-1" pCopyToClipboard="x">x</div>
    `
})
class DirectiveHost {
    copied: CopyButtonCopyEvent[] = [];
    errors: CopyButtonErrorEvent[] = [];
    duration = signal(2000);
    disabled = signal(false);
    fn: CopyButtonValue = () => Promise.resolve('async link');
    readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
}

describe('CopyButton', () => {
    let fixture: ComponentFixture<CopyButton>;
    let component: CopyButton;
    let host: HTMLElement;
    let clipboard: ClipboardMock;
    let copied: CopyButtonCopyEvent[];
    let errors: CopyButtonErrorEvent[];

    const button = () => host.querySelector('button') as HTMLButtonElement;
    const label = () => host.querySelector('.p-button-label') as HTMLElement | null;
    const iconPath = () => host.querySelector('svg.p-copybutton-icon path')!.getAttribute('d');
    const liveRegion = () => host.querySelector('[aria-live="polite"]') as HTMLElement;
    const click = async () => {
        button().click();
        await wait();
        await wait();
        await fixture.whenStable();
    };

    beforeAll(() => {
        clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    });

    beforeEach(async () => {
        clipboard = mockClipboard();
        await TestBed.configureTestingModule({
            imports: [CopyButton, TargetHost, TemplateHost, DirectiveHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(CopyButton);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        copied = [];
        errors = [];
        component.copied.subscribe((event) => copied.push(event));
        component.copyError.subscribe((event) => errors.push(event));
        fixture.componentRef.setInput('value', 'hello');
        document.body.appendChild(host);
        await fixture.whenStable();
    });

    afterEach(() => {
        host.remove();
        restoreClipboard();
        vi.restoreAllMocks();
    });

    describe('Rendering', () => {
        it('renders a secondary button with the copy icon and the Copy text', () => {
            expect(host.classList).toContain('p-copybutton');
            expect(button().classList).toContain('p-button');
            expect(button().classList).toContain('p-copybutton-button');
            expect(button().classList).toContain('p-button-secondary');
            expect(button().getAttribute('type')).toBe('button');
            expect(label()!.textContent!.trim()).toBe('Copy');
            expect(host.querySelector('svg.p-copybutton-icon')!.getAttribute('aria-hidden')).toBe('true');
            expect(iconPath()).not.toBe(CHECK_PATH);
            expect(host.getAttribute('data-p-state')).toBe('idle');
        });

        it('has no aria-label when the text is visible', () => {
            expect(button().hasAttribute('aria-label')).toBe(false);
        });

        it('shows only the icon with the text as accessible name', async () => {
            fixture.componentRef.setInput('iconOnly', true);
            await fixture.whenStable();

            expect(label()).toBeNull();
            expect(button().classList).toContain('p-button-icon-only');
            expect(button().getAttribute('aria-label')).toBe('Copy');
        });

        it('uses ariaLabel as the name of an icon only button', async () => {
            fixture.componentRef.setInput('iconOnly', true);
            fixture.componentRef.setInput('ariaLabel', 'Copy the API key');
            await fixture.whenStable();

            expect(button().getAttribute('aria-label')).toBe('Copy the API key');
        });

        it('applies the Button styles', async () => {
            fixture.componentRef.setInput('severity', 'danger');
            fixture.componentRef.setInput('variant', 'outlined');
            fixture.componentRef.setInput('size', 'small');
            fixture.componentRef.setInput('rounded', true);
            fixture.componentRef.setInput('raised', true);
            await fixture.whenStable();

            const classes = button().classList;
            expect(classes).toContain('p-button-danger');
            expect(classes).toContain('p-button-outlined');
            expect(classes).toContain('p-button-sm');
            expect(classes).toContain('p-button-rounded');
            expect(classes).toContain('p-button-raised');
        });

        it('applies the text variant', async () => {
            fixture.componentRef.setInput('variant', 'text');
            await fixture.whenStable();

            expect(button().classList).toContain('p-button-text');
        });

        it('disables the button', async () => {
            fixture.componentRef.setInput('disabled', true);
            await fixture.whenStable();

            expect(button().disabled).toBe(true);
            expect(await component.copy()).toBe(false);
            expect(clipboard.writeText).not.toHaveBeenCalled();
        });

        it('sets the tabindex of the button', async () => {
            fixture.componentRef.setInput('tabindex', -1);
            await fixture.whenStable();

            expect(button().getAttribute('tabindex')).toBe('-1');
        });

        it('supports the legacy selector and an icon template', async () => {
            const templateFixture = TestBed.createComponent(TemplateHost);
            await templateFixture.whenStable();
            const element: HTMLElement = templateFixture.nativeElement;

            expect(element.querySelector('p-copybutton.p-copybutton')).not.toBeNull();
            const icon = element.querySelector('.custom-icon') as HTMLElement;
            expect(icon.getAttribute('data-state')).toBe('idle');
            expect(icon.classList).toContain('p-copybutton-icon');
            expect(element.querySelector('svg.p-copybutton-icon')).toBeNull();
        });
    });

    describe('Copy', () => {
        it('copies the value with writeText and emits copied', async () => {
            await click();

            expect(clipboard.writeText).toHaveBeenCalledWith('hello');
            expect(copied.length).toBe(1);
            expect(copied[0].text).toBe('hello');
            expect(copied[0].html).toBeUndefined();
            expect(copied[0].originalEvent).toBeInstanceOf(MouseEvent);
        });

        it('copies the result of a function, called on each copy', async () => {
            let count = 0;
            fixture.componentRef.setInput('value', () => `call ${++count}`);
            await fixture.whenStable();
            await click();
            await component.copy();

            expect(clipboard.writeText).toHaveBeenNthCalledWith(1, 'call 1');
            expect(clipboard.writeText).toHaveBeenNthCalledWith(2, 'call 2');
        });

        it('copies an async value through a ClipboardItem that holds the promise', async () => {
            fixture.componentRef.setInput('value', () => new Promise<string>((resolve) => setTimeout(() => resolve('token-123'), 10)));
            await fixture.whenStable();

            expect(await component.copy()).toBe(true);
            expect(clipboard.write).toHaveBeenCalledTimes(1);
            expect(clipboard.writeText).not.toHaveBeenCalled();
            expect(clipboard.written[0]).toEqual({ types: ['text/plain'], text: 'token-123' });
            expect(copied[0].text).toBe('token-123');
        });

        it('falls back to writeText when the ClipboardItem write is refused', async () => {
            clipboard.write.mockImplementation(() => Promise.reject(new Error('NotAllowedError')));
            fixture.componentRef.setInput('value', () => Promise.resolve('later'));
            await fixture.whenStable();

            expect(await component.copy()).toBe(true);
            expect(clipboard.writeText).toHaveBeenCalledWith('later');
        });

        it('writes text and HTML for a rich copy', async () => {
            fixture.componentRef.setInput('html', '<strong>hello</strong>');
            await fixture.whenStable();
            button().click();
            await wait(20);

            expect(clipboard.write).toHaveBeenCalledTimes(1);
            expect(clipboard.written[0]).toEqual({ types: ['text/plain', 'text/html'], text: 'hello', html: '<strong>hello</strong>' });
            expect(copied[0]).toEqual(expect.objectContaining({ text: 'hello', html: '<strong>hello</strong>' }));
        });

        it('copies an empty string when there is no value', async () => {
            fixture.componentRef.setInput('value', undefined);
            await fixture.whenStable();

            expect(await component.copy()).toBe(true);
            expect(clipboard.writeText).toHaveBeenCalledWith('');
        });

        it('ignores a click while a copy is in progress', async () => {
            let resolve!: (value: string) => void;
            fixture.componentRef.setInput('value', () => new Promise<string>((r) => (resolve = r)));
            await fixture.whenStable();

            const first = component.copy();
            expect(await component.copy()).toBe(false);
            resolve('done');
            expect(await first).toBe(true);
            expect(clipboard.write).toHaveBeenCalledTimes(1);
        });
    });

    describe('Targets', () => {
        it('copies the value of an input, the text of a code block and an element found by selector', async () => {
            const targetFixture = TestBed.createComponent(TargetHost);
            document.body.appendChild(targetFixture.nativeElement);
            await targetFixture.whenStable();
            const element: HTMLElement = targetFixture.nativeElement;
            const buttons = element.querySelectorAll('button');

            (element.querySelector('input') as HTMLInputElement).value = 'edited';
            buttons[0].click();
            await wait(10);
            buttons[1].click();
            await wait(10);
            buttons[2].click();
            await wait(10);

            expect(clipboard.writeText.mock.calls.map((call) => call[0])).toEqual(['edited', 'npm install', 'from selector']);
            expect(targetFixture.componentInstance.events[0].text).toBe('edited');
            targetFixture.nativeElement.remove();
        });

        it('takes the target over the value', async () => {
            const input = document.createElement('textarea');
            input.value = 'from textarea';
            fixture.componentRef.setInput('target', new ElementRef(input));
            await fixture.whenStable();
            await component.copy();

            expect(clipboard.writeText).toHaveBeenCalledWith('from textarea');
        });
    });

    describe('Fallback', () => {
        it('uses execCommand when the Clipboard API is missing, and keeps the focus', async () => {
            restoreClipboard();
            mockClipboard(null);
            const execCommand = vi.spyOn(document, 'execCommand').mockImplementation((command) => {
                const textarea = document.activeElement as HTMLTextAreaElement;
                expect(command).toBe('copy');
                expect(textarea.tagName).toBe('TEXTAREA');
                expect(textarea.value).toBe('hello');
                return true;
            });
            button().focus();
            await click();

            expect(execCommand).toHaveBeenCalledTimes(1);
            expect(document.activeElement).toBe(button());
            expect(document.querySelector('textarea[aria-hidden="true"]')).toBeNull();
            expect(copied[0].text).toBe('hello');
        });

        it('falls back to execCommand when writeText is refused', async () => {
            clipboard.writeText.mockImplementation(() => Promise.reject(new Error('Document is not focused')));
            const execCommand = vi.spyOn(document, 'execCommand').mockReturnValue(true);
            await click();

            expect(execCommand).toHaveBeenCalledWith('copy');
            expect(copied.length).toBe(1);
        });

        it('sets the HTML in the copy event of the fallback', async () => {
            restoreClipboard();
            mockClipboard(null);
            const data: Record<string, string> = {};
            vi.spyOn(document, 'execCommand').mockImplementation(() => {
                const event = new Event('copy', { cancelable: true }) as ClipboardEvent;
                Object.defineProperty(event, 'clipboardData', { value: { setData: (type: string, value: string) => (data[type] = value) } });
                document.dispatchEvent(event);
                return event.defaultPrevented;
            });
            fixture.componentRef.setInput('html', '<em>hello</em>');
            await fixture.whenStable();

            expect(await component.copy()).toBe(true);
            expect(data).toEqual({ 'text/plain': 'hello', 'text/html': '<em>hello</em>' });
        });
    });

    describe('Feedback', () => {
        it('shows the check icon and Copied, then returns to idle after feedbackDuration', async () => {
            fixture.componentRef.setInput('feedbackDuration', 60);
            await fixture.whenStable();
            await click();

            expect(iconPath()).toBe(CHECK_PATH);
            expect(label()!.textContent!.trim()).toBe('Copied');
            expect(host.classList).toContain('p-copybutton-copied');
            expect(host.getAttribute('data-p-state')).toBe('copied');
            expect(host.getAttribute('data-p')).toContain('copied');

            await wait(90);
            await fixture.whenStable();

            expect(iconPath()).not.toBe(CHECK_PATH);
            expect(label()!.textContent!.trim()).toBe('Copy');
            expect(host.classList).not.toContain('p-copybutton-copied');
        });

        it('names an icon only button Copied during the feedback', async () => {
            fixture.componentRef.setInput('iconOnly', true);
            fixture.componentRef.setInput('ariaLabel', 'Copy the token');
            await fixture.whenStable();
            await click();

            expect(button().getAttribute('aria-label')).toBe('Copied');
        });

        it('keeps the idle look when feedbackDuration is 0, and still announces', async () => {
            fixture.componentRef.setInput('feedbackDuration', 0);
            await fixture.whenStable();
            await click();

            expect(component.state()).toBe('idle');
            expect(liveRegion().textContent!.trim()).toBe('Copied');
        });

        it('announces the result in a polite live region, again on a second copy', async () => {
            expect(liveRegion().getAttribute('aria-atomic')).toBe('true');
            expect(liveRegion().textContent!.trim()).toBe('');
            await click();
            const first = liveRegion().textContent;
            await click();

            expect(first!.trim()).toBe('Copied');
            expect(liveRegion().textContent!.trim()).toBe('Copied');
            expect(liveRegion().textContent).not.toBe(first);
        });

        it('does not announce when announceResult is false', async () => {
            fixture.componentRef.setInput('announceResult', false);
            await fixture.whenStable();
            await click();

            expect(liveRegion().textContent!.trim()).toBe('');
        });

        it('keeps the focus on the button', async () => {
            button().focus();
            await click();

            expect(document.activeElement).toBe(button());
        });

        it('resets the state with reset()', async () => {
            await click();
            component.reset();
            await fixture.whenStable();

            expect(component.state()).toBe('idle');
        });
    });

    describe('Errors', () => {
        it('emits copyError, shows the failed state and announces it when nothing could copy', async () => {
            clipboard.writeText.mockImplementation(() => Promise.reject(new Error('denied')));
            vi.spyOn(document, 'execCommand').mockReturnValue(false);
            await click();

            expect(copied.length).toBe(0);
            expect(errors.length).toBe(1);
            expect(errors[0].error).toBeInstanceOf(Error);
            expect(errors[0].originalEvent).toBeInstanceOf(MouseEvent);
            expect(iconPath()).toBe(FAILED_PATH);
            expect(label()!.textContent!.trim()).toBe('Copy failed');
            expect(host.classList).toContain('p-copybutton-failed');
            expect(liveRegion().textContent!.trim()).toBe('Copy failed');
        });

        it('emits the error of a value function that throws', async () => {
            const error = new Error('no token');
            fixture.componentRef.setInput('value', () => {
                throw error;
            });
            await fixture.whenStable();

            expect(await component.copy()).toBe(false);
            expect(errors[0].error).toBe(error);
            expect(clipboard.writeText).not.toHaveBeenCalled();
        });

        it('emits the error of a rejected async value', async () => {
            const error = new Error('request failed');
            fixture.componentRef.setInput('value', () => Promise.reject(error));
            await fixture.whenStable();

            expect(await component.copy()).toBe(false);
            expect(errors[0].error).toBe(error);
            expect(clipboard.writeText).not.toHaveBeenCalled();
        });

        it('falls back to execCommand when writeText is missing and throws when execCommand fails', async () => {
            restoreClipboard();
            mockClipboard(null);
            vi.spyOn(document, 'execCommand').mockImplementation(() => {
                throw new Error('unsupported');
            });

            expect(await component.copy()).toBe(false);
            expect(errors.length).toBe(1);
        });
    });

    describe('Labels', () => {
        it('merges the labels input', async () => {
            fixture.componentRef.setInput('labels', { copy: 'Copier', copied: 'Copié' });
            await fixture.whenStable();

            expect(label()!.textContent!.trim()).toBe('Copier');
            await click();
            expect(label()!.textContent!.trim()).toBe('Copié');
            expect(liveRegion().textContent!.trim()).toBe('Copié');
        });

        it('reads the copy, copied and copyFailed keys of the aria translation', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ aria: { ...config.translation.aria, copy: 'Kopieren', copied: 'Kopiert', copyFailed: 'Fehler' } });
            await fixture.whenStable();

            expect(label()!.textContent!.trim()).toBe('Kopieren');
            clipboard.writeText.mockImplementation(() => Promise.reject(new Error('denied')));
            vi.spyOn(document, 'execCommand').mockReturnValue(false);
            await click();
            expect(label()!.textContent!.trim()).toBe('Fehler');
        });

        it('reads the copyButton section of the translation and follows setTranslation', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ copyButton: { copy: 'Copier', copied: 'Copié', failed: 'Échec' } });
            await fixture.whenStable();
            expect(label()!.textContent!.trim()).toBe('Copier');

            config.setTranslation({ copyButton: { copy: 'Kopieren' } });
            await fixture.whenStable();
            expect(label()!.textContent!.trim()).toBe('Kopieren');

            await click();
            expect(label()!.textContent!.trim()).toBe('Copié');
            expect(liveRegion().textContent!.trim()).toBe('Copié');
        });

        it('prefers the copyButton section to the older aria keys, and the labels input to both', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ aria: { ...config.translation.aria, copy: 'Aria copy', copied: 'Aria copied' }, copyButton: { copy: 'Section copy' } });
            await fixture.whenStable();
            expect(label()!.textContent!.trim()).toBe('Section copy');

            fixture.componentRef.setInput('labels', { copy: 'Own copy', copied: undefined });
            await fixture.whenStable();
            expect(label()!.textContent!.trim()).toBe('Own copy');

            await click();
            expect(label()!.textContent!.trim()).toBe('Aria copied');
        });

        it('lets the failed text be overridden', async () => {
            fixture.componentRef.setInput('labels', { failed: 'Raté' });
            clipboard.writeText.mockImplementation(() => Promise.reject(new Error('denied')));
            vi.spyOn(document, 'execCommand').mockReturnValue(false);
            await click();
            expect(label()!.textContent!.trim()).toBe('Raté');
            expect(liveRegion().textContent!.trim()).toBe('Raté');
        });
    });

    describe('Tooltip', () => {
        it('shows the text in a tooltip on focus', async () => {
            fixture.componentRef.setInput('iconOnly', true);
            fixture.componentRef.setInput('tooltip', true);
            await fixture.whenStable();
            await wait();
            button().dispatchEvent(new FocusEvent('focus'));
            await wait(20);

            const tooltip = document.querySelector('.p-tooltip');
            expect(tooltip).not.toBeNull();
            expect(tooltip!.textContent).toContain('Copy');
            button().dispatchEvent(new FocusEvent('blur'));
            await wait(20);
        });

        it('passes attributes to the tooltip and its target', async () => {
            fixture.componentRef.setInput('tooltip', true);
            fixture.componentRef.setInput('pt', { tooltipTarget: { 'data-test': 'target' } });
            await fixture.whenStable();

            const target = host.querySelector('.p-copybutton-tooltip-target') as HTMLElement;
            expect(target.getAttribute('data-test')).toBe('target');
            expect(target.contains(button())).toBe(true);
        });

        it('has no tooltip by default', async () => {
            button().dispatchEvent(new FocusEvent('focus'));
            await wait(20);

            expect(document.querySelector('.p-tooltip')).toBeNull();
        });
    });

    describe('Pass through and unstyled', () => {
        it('passes attributes to the parts', async () => {
            fixture.componentRef.setInput('pt', {
                root: { 'data-test': 'root' },
                pcButton: { root: { 'data-test': 'button' } },
                icon: { 'data-test': 'icon' },
                liveRegion: { 'data-test': 'live' }
            });
            await fixture.whenStable();
            await wait();

            expect(host.getAttribute('data-test')).toBe('root');
            expect(button().getAttribute('data-test')).toBe('button');
            expect(host.querySelector('svg[data-test="icon"]')).not.toBeNull();
            expect(liveRegion().getAttribute('data-test')).toBe('live');
        });

        it('has no classes when unstyled', async () => {
            fixture.componentRef.setInput('unstyled', true);
            await fixture.whenStable();

            expect(host.classList).not.toContain('p-copybutton');
            expect(button().classList).not.toContain('p-button');
            expect(host.querySelector('.p-copybutton-icon')).toBeNull();
            expect(host.querySelector('svg')).not.toBeNull();
        });
    });
});

describe('CopyToClipboard', () => {
    let fixture: ComponentFixture<DirectiveHost>;
    let element: HTMLElement;
    let clipboard: ClipboardMock;

    const byId = (id: string) => element.querySelector(`#${id}`) as HTMLElement;

    beforeAll(() => {
        clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    });

    beforeEach(async () => {
        clipboard = mockClipboard();
        await TestBed.configureTestingModule({
            imports: [DirectiveHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        fixture = TestBed.createComponent(DirectiveHost);
        element = fixture.nativeElement;
        document.body.appendChild(element);
        await fixture.whenStable();
    });

    afterEach(() => {
        element.remove();
        restoreClipboard();
        vi.restoreAllMocks();
    });

    it('copies its value when a button is clicked, without adding a role', async () => {
        const button = byId('directive-button');
        expect(button.hasAttribute('role')).toBe(false);
        expect(button.hasAttribute('tabindex')).toBe(false);

        button.click();
        await wait();
        await fixture.whenStable();

        expect(clipboard.writeText).toHaveBeenCalledWith('from button');
        expect(fixture.componentInstance.copied[0].text).toBe('from button');
        expect(button.getAttribute('data-p-copy-state')).toBe('copied');
    });

    it('removes the state attribute after the feedback', async () => {
        fixture.componentInstance.duration.set(30);
        await fixture.whenStable();
        const button = byId('directive-button');
        button.click();
        await wait();
        await fixture.whenStable();
        expect(button.getAttribute('data-p-copy-state')).toBe('copied');

        await wait(50);
        await fixture.whenStable();
        expect(button.hasAttribute('data-p-copy-state')).toBe(false);
    });

    it('makes a non interactive host a focusable button that copies its own text with Enter and Space', async () => {
        const code = byId('directive-code');
        expect(code.getAttribute('role')).toBe('button');
        expect(code.getAttribute('tabindex')).toBe('0');

        code.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        await wait();
        const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
        code.dispatchEvent(space);
        await wait();

        expect(space.defaultPrevented).toBe(true);
        expect(clipboard.writeText).toHaveBeenNthCalledWith(1, 'pnpm add @exhaustive-ui/core');
        expect(clipboard.writeText).toHaveBeenCalledTimes(2);
    });

    it('ignores other keys', async () => {
        byId('directive-code').dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
        await wait();

        expect(clipboard.writeText).not.toHaveBeenCalled();
    });

    it('keeps an existing tabindex and role', () => {
        const div = byId('directive-tabindex');
        expect(div.getAttribute('tabindex')).toBe('-1');
        expect(div.hasAttribute('role')).toBe(false);
    });

    it('copies a target and respects copyDisabled', async () => {
        const span = byId('directive-target');
        span.click();
        await wait();
        expect(clipboard.writeText).toHaveBeenCalledWith('secret');

        fixture.componentInstance.disabled.set(true);
        await fixture.whenStable();
        expect(span.getAttribute('aria-disabled')).toBe('true');
        expect(span.getAttribute('tabindex')).toBe('-1');
        span.click();
        await wait();
        expect(clipboard.writeText).toHaveBeenCalledTimes(1);
    });

    it('copies an async value with its HTML version', async () => {
        const link = byId('directive-link');
        link.click();
        // The value resolves asynchronously: wait for the write rather than for a fixed delay
        await vi.waitFor(() => expect(clipboard.written.length).toBe(1), { timeout: 2000 });

        expect(clipboard.written[0]).toEqual({ types: ['text/plain', 'text/html'], text: 'async link', html: '<b>rich</b>' });
        expect(fixture.componentInstance.copied[0]).toEqual(expect.objectContaining({ text: 'async link', html: '<b>rich</b>' }));
    });

    it('announces the result through the live announcer', async () => {
        byId('directive-button').click();
        await wait(150);

        const region = document.querySelector('.cdk-live-announcer-element');
        expect(region).not.toBeNull();
        expect(region!.getAttribute('aria-live')).toBe('polite');
        expect(region!.textContent).toBe('Copied');
    });

    it('emits copyError when the copy fails', async () => {
        clipboard.writeText.mockImplementation(() => Promise.reject(new Error('denied')));
        vi.spyOn(document, 'execCommand').mockReturnValue(false);
        const button = byId('directive-button');
        button.click();
        await wait();
        await fixture.whenStable();

        expect(fixture.componentInstance.errors.length).toBe(1);
        expect(button.getAttribute('data-p-copy-state')).toBe('failed');
    });
});

describe('CopyButton on the server', () => {
    beforeAll(() => {
        clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    });

    afterEach(() => {
        restoreClipboard();
    });

    it('renders without touching the clipboard and does not copy', async () => {
        const clipboard = mockClipboard();
        await TestBed.configureTestingModule({
            imports: [CopyButton],
            providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'server' }]
        }).compileComponents();
        const fixture = TestBed.createComponent(CopyButton);
        fixture.componentRef.setInput('value', 'x');
        await fixture.whenStable();

        expect((fixture.nativeElement as HTMLElement).querySelector('button')).not.toBeNull();
        expect(await fixture.componentInstance.copy()).toBe(false);
        expect(clipboard.writeText).not.toHaveBeenCalled();
    });
});

describe('clipboard helpers', () => {
    afterEach(() => {
        restoreClipboard();
        vi.restoreAllMocks();
    });

    it('resolves values', async () => {
        expect(resolveCopyValue('a')).toBe('a');
        expect(resolveCopyValue(null)).toBe('');
        expect(resolveCopyValue(() => 'b')).toBe('b');
        expect(await resolveCopyValue(() => Promise.resolve('c'))).toBe('c');
    });

    it('resolves targets and reads their text', () => {
        const div = document.createElement('div');
        div.textContent = 'text';
        const select = document.createElement('select');
        select.innerHTML = '<option value="one">One</option>';

        expect(resolveCopyTarget(document, null)).toBeNull();
        expect(resolveCopyTarget(document, div)).toBe(div);
        expect(resolveCopyTarget(document, new ElementRef(div))).toBe(div);
        expect(resolveCopyTarget(document, '#does-not-exist')).toBeNull();
        expect(textOfElement(div)).toBe('text');
        expect(textOfElement(select)).toBe('one');
        expect(textOfElement(null)).toBe('');
    });

    it('uses the fallback outside a secure context', async () => {
        clipboardDescriptor ??= Object.getOwnPropertyDescriptor(navigator, 'clipboard');
        const mock = mockClipboard();
        vi.spyOn(window, 'isSecureContext', 'get').mockReturnValue(false);
        const execCommand = vi.spyOn(document, 'execCommand').mockReturnValue(true);

        await writeToClipboard(document, 'insecure');

        expect(mock.writeText).not.toHaveBeenCalled();
        expect(execCommand).toHaveBeenCalledWith('copy');
    });

    it('restores the selection of the page after the fallback', async () => {
        clipboardDescriptor ??= Object.getOwnPropertyDescriptor(navigator, 'clipboard');
        mockClipboard(null);
        vi.spyOn(document, 'execCommand').mockReturnValue(true);
        const paragraph = document.createElement('p');
        paragraph.textContent = 'selected words';
        document.body.appendChild(paragraph);
        const range = document.createRange();
        range.selectNodeContents(paragraph);
        document.getSelection()!.removeAllRanges();
        document.getSelection()!.addRange(range);

        await writeToClipboard(document, 'x');

        expect(document.getSelection()!.toString()).toBe('selected words');
        document.getSelection()!.removeAllRanges();
        paragraph.remove();
    });
});
