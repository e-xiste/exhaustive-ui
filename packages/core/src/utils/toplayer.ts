/**
 * @internal Whether the browser can show a component in the top layer: a modal `<dialog>` and the Popover API, Baseline since
 * January 2025. Always false on the server.
 */
export function supportsTopLayer(): boolean {
    return typeof HTMLDialogElement === 'function' && typeof HTMLElement.prototype.showPopover === 'function';
}

/**
 * @internal Shows an element in the browser top layer, in place: it is wrapped in a `<dialog>` inserted where it is,
 * opened with `showModal()` when modal, which makes the rest of the page inert, or as a manual popover otherwise.
 *
 * The component keeps its own escape key and focus handling. A modal `<dialog>` takes the focus itself rather than its
 * first focusable element, and its `cancel` is prevented. The browser still closes it after a few Escape presses in a row
 * (or on a close request without a key, such as the back gesture of Android): it is then opened again at once, with the
 * focus back where it was, and `onClose` is called to let the component close itself if it allows it.
 *
 * @returns the `<dialog>`, to give to {@link closeTopLayer}.
 */
export function openInTopLayer(element: HTMLElement, modal: boolean, onClose: () => void): HTMLDialogElement {
    const dialog = element.ownerDocument.createElement('dialog');

    dialog.className = 'p-top-layer';
    dialog.setAttribute('data-pc-section', 'toplayer');
    if (modal) {
        dialog.tabIndex = -1;
    } else {
        dialog.setAttribute('popover', 'manual');
    }

    let focused: Element | null = null;

    dialog.addEventListener('cancel', (event) => {
        focused = dialog.ownerDocument.activeElement;
        event.preventDefault();
    });
    dialog.addEventListener('close', () => {
        // still connected: closed by the browser, not by closeTopLayer
        if (dialog.isConnected) {
            dialog.showModal();
            // opened again last, it covers what was shown from it: put these back above it
            dialog.querySelectorAll<HTMLElement>(':popover-open').forEach((popover) => {
                popover.hidePopover();
                popover.showPopover();
            });
            dialog.focus({ preventScroll: true });
            focused instanceof HTMLElement && dialog.contains(focused) && focused.focus();
            onClose();
        }
    });
    element.before(dialog);
    dialog.append(element);
    if (modal) {
        dialog.showModal();
        dialog.focus({ preventScroll: true });
    } else {
        dialog.showPopover();
    }

    return dialog;
}

/**
 * @internal Takes an element shown with {@link openInTopLayer} out of the top layer and puts it back where it was, with anything
 * the component added next to it in the `<dialog>`, such as a mask still fading out.
 */
export function closeTopLayer(dialog: HTMLDialogElement | null | undefined) {
    if (!dialog) {
        return;
    }

    dialog.after(...Array.from(dialog.childNodes));
    dialog.open && dialog.close();
    dialog.matches(':popover-open') && dialog.hidePopover();
    dialog.remove();
}

/**
 * @internal Structural style of the `<dialog>` of {@link openInTopLayer}, to add to the `css` of a component that uses it: the
 * dialog covers the viewport without the box and backdrop of the browser, as the component draws its own mask. Zero
 * specificity, so a pass-through or application class still wins; a non-modal one lets the clicks through, except on
 * its content.
 */
export const topLayerStyle = /*css*/ `
:where(dialog.p-top-layer) {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    border: 0;
    padding: 0;
    overflow: visible;
    color: inherit;
    background: transparent;
}

:where(dialog.p-top-layer):focus {
    outline: none;
}

:where(dialog.p-top-layer)::backdrop {
    display: none;
}

:where(dialog.p-top-layer[popover]) {
    pointer-events: none;
}

:where(dialog.p-top-layer[popover]) > * {
    pointer-events: auto;
}
`;
