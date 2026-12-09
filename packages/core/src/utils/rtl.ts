/**
 * Whether an element is laid out right-to-left: its computed `direction` (set by `dir="rtl"` on it or on an
 * ancestor such as `<html>`). False on the server and for a missing element.
 */
export function isRtl(element: Element | null | undefined): boolean {
    const view = element?.ownerDocument?.defaultView;

    return !!element && !!view && typeof view.getComputedStyle === 'function' && view.getComputedStyle(element).direction === 'rtl';
}

/**
 * The horizontal arrow key in the reading direction of an element. In a right-to-left context the layout is mirrored,
 * so ArrowLeft moves forward (what ArrowRight does left-to-right) and ArrowRight backward: this returns the
 * left-to-right key that has the same meaning. Any other key is returned as is. Pass `event.code` or `event.key`.
 *
 * ```ts
 * switch (logicalArrowKey(event.code, this.el.nativeElement)) {
 *     case 'ArrowRight': // next, in either direction
 * ```
 */
export function logicalArrowKey(key: string, element: Element | null | undefined): string {
    if (key !== 'ArrowLeft' && key !== 'ArrowRight') return key;
    if (!isRtl(element)) return key;

    return key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
}
