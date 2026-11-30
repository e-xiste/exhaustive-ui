import { ElementRef } from '@angular/core';
import type { CopyButtonTarget, CopyButtonValue } from '@exhaustive-ui/core/types/copybutton';

const isPromise = <T>(value: unknown): value is Promise<T> => !!value && typeof (value as Promise<T>).then === 'function';

const VISUALLY_HIDDEN = 'position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;margin:0;opacity:0;pointer-events:none;';

/**
 * Copies with `document.execCommand('copy')`, the way that works without the Clipboard API or outside a secure context.
 * A hidden textarea holds the text and a copy listener sets the HTML too. The focus and the selection of the page are restored.
 */
function execCommandCopy(document: Document, text: string, html: string | null): boolean {
    if (!document.body || typeof document.execCommand !== 'function') {
        return false;
    }

    const active = document.activeElement as HTMLElement | null;
    const selection = document.getSelection();
    const ranges: Range[] = [];
    for (let index = 0; selection && index < selection.rangeCount; index++) {
        ranges.push(selection.getRangeAt(index));
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.setAttribute('aria-hidden', 'true');
    textarea.tabIndex = -1;
    textarea.style.cssText = VISUALLY_HIDDEN;

    const onCopy = (event: ClipboardEvent) => {
        if (event.clipboardData) {
            event.clipboardData.setData('text/plain', text);
            html !== null && event.clipboardData.setData('text/html', html);
            event.preventDefault();
        }
    };

    document.addEventListener('copy', onCopy, true);
    document.body.appendChild(textarea);
    let copied = false;
    try {
        textarea.focus({ preventScroll: true });
        textarea.select();
        textarea.setSelectionRange(0, text.length);
        copied = document.execCommand('copy');
    } catch {
        copied = false;
    } finally {
        document.removeEventListener('copy', onCopy, true);
        textarea.remove();
        if (active && typeof active.focus === 'function' && active !== document.body) {
            active.focus({ preventScroll: true });
        }
        if (selection) {
            selection.removeAllRanges();
            ranges.forEach((range) => selection.addRange(range));
        }
    }
    return copied;
}

/**
 * Writes a text, and optionally its HTML version, to the clipboard.
 *
 * - the Clipboard API is used in a secure context: `writeText`, or `write` with a ClipboardItem for HTML and for values that are still promises
 *   (a promise inside the ClipboardItem keeps the user activation in Safari while the text is fetched);
 * - otherwise, or when the API refuses, a hidden textarea and `document.execCommand('copy')`.
 *
 * Rejects when nothing could be copied, or with the error of the text promise.
 * @group Functions
 */
export async function writeToClipboard(document: Document, text: string | Promise<string>, html?: string | Promise<string> | null): Promise<void> {
    const win = document.defaultView as (Window & typeof globalThis) | null;
    const clipboard: Clipboard | undefined = win?.isSecureContext ? win.navigator?.clipboard : undefined;
    const ClipboardItemCtor: typeof ClipboardItem | undefined = (win as { ClipboardItem?: typeof ClipboardItem } | null)?.ClipboardItem;
    const rich = html !== undefined && html !== null;

    if (clipboard && typeof clipboard.write === 'function' && ClipboardItemCtor && (rich || isPromise(text))) {
        try {
            const blob = (value: string | Promise<string>, type: string) => {
                const promise = Promise.resolve(value).then((content) => new Blob([content], { type }));
                // handled here so that a rejected value is not reported as unhandled: it is awaited again below
                promise.catch(() => {});
                return promise;
            };
            const items: Record<string, Promise<Blob>> = { 'text/plain': blob(text, 'text/plain') };
            if (rich) {
                items['text/html'] = blob(html as string | Promise<string>, 'text/html');
            }
            await clipboard.write([new ClipboardItemCtor(items)]);
            return;
        } catch {
            // the text promise may have rejected: awaited below, which rethrows its error
        }
    }

    const plain = await text;
    const markup = rich ? await html : null;

    if (clipboard && typeof clipboard.writeText === 'function' && markup === null) {
        try {
            await clipboard.writeText(plain);
            return;
        } catch {
            // refused, for example when the document has no focus: try the fallback
        }
    }

    if (!execCommandCopy(document, plain, markup ?? null)) {
        throw new Error('The text could not be copied to the clipboard.');
    }
}

/**
 * Resolves a value: a string, or a function that returns a string or a promise. Null and undefined give an empty string.
 * @group Functions
 */
export function resolveCopyValue(value: CopyButtonValue): string | Promise<string> {
    const result = typeof value === 'function' ? value() : value;
    return isPromise<string>(result) ? result.then((text) => text ?? '') : (result ?? '');
}

/**
 * Element of a target: an element, an ElementRef or a CSS selector searched in the document.
 * @group Functions
 */
export function resolveCopyTarget(document: Document, target: CopyButtonTarget): HTMLElement | null {
    if (!target) {
        return null;
    }
    if (typeof target === 'string') {
        return document.querySelector<HTMLElement>(target);
    }
    if (target instanceof ElementRef) {
        return target.nativeElement ?? null;
    }
    return target;
}

/**
 * Text of an element: the value of a form field, the text content of any other element.
 * @group Functions
 */
export function textOfElement(element: HTMLElement | null): string {
    if (!element) {
        return '';
    }
    const tag = element.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return (element as HTMLInputElement).value ?? '';
    }
    return element.textContent ?? '';
}
