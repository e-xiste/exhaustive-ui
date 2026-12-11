/**
 * Whether the browser can show a component in the top layer: a modal `<dialog>` and the Popover API, Baseline since
 * January 2025. Always false on the server.
 */
export function supportsTopLayer(): boolean {
    return typeof HTMLDialogElement === 'function' && typeof HTMLElement.prototype.showPopover === 'function';
}

/**
 * Shows an element in the browser top layer, in place: it is wrapped in a `<dialog>` inserted where it is, opened with
 * `showModal()` when modal, which makes the rest of the page inert, or as a manual popover otherwise. The component keeps
 * its own escape key handling: the `cancel` of the dialog is prevented, and `onClose` is only called when the browser
 * closes it anyway.
 *
 * @returns the `<dialog>`, to give to {@link closeTopLayer}.
 */
export function openInTopLayer(element: HTMLElement, modal: boolean, onClose: () => void): HTMLDialogElement {
    const dialog = element.ownerDocument.createElement('dialog');

    dialog.className = 'p-top-layer';
    dialog.setAttribute('data-pc-section', 'toplayer');
    !modal && dialog.setAttribute('popover', 'manual');
    dialog.addEventListener('cancel', (event) => event.preventDefault());
    dialog.addEventListener('close', () => dialog.isConnected && onClose());
    element.before(dialog);
    dialog.append(element);
    modal ? dialog.showModal() : dialog.showPopover();

    return dialog;
}

/**
 * Takes an element shown with {@link openInTopLayer} out of the top layer and puts it back where it was, with anything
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
 * Structural style of the `<dialog>` of {@link openInTopLayer}, to add to the `css` of a component that uses it: the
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
