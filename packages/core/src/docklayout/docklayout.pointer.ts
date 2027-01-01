/** Movement, in pixels, before a press becomes a drag. */
const THRESHOLD = 5;

/** With a finger, a drag starts after this time without moving, so that a swipe still scrolls the tabs. */
const HOLD = 350;
const HOLD_TOLERANCE = 8;

export interface PointerGesture {
    /** Starts at once, without a threshold nor a long press: a separator, a handle. */
    immediate?: boolean;
    start?: (event: PointerEvent) => void;
    /** Called once per frame at most, with the last position. */
    move: (event: PointerEvent) => void;
    /** `committed` is false when the gesture was cancelled: Escape, the browser, a window that loses the focus. */
    end: (committed: boolean, event: Event | null) => void;
    /** Called when the pointer is released or lost, before `end`, and also when the press never became a gesture. */
    done?: () => void;
}

/**
 * Follows a pointer from its press to its release, with listeners that only exist in between. Called outside the Angular zone, so that
 * a move does not run change detection. Returns a function that drops everything without a call to `end`.
 */
export function followPointer(down: PointerEvent, element: Element, gesture: PointerGesture): () => void {
    const document = element.ownerDocument;
    const view = document.defaultView!;
    const touch = down.pointerType === 'touch' && !gesture.immediate;
    const cleanups: (() => void)[] = [];
    let started = false;
    let last = down;
    let frame = 0;
    let holdTimer: ReturnType<typeof setTimeout> | undefined;
    let clickTimer: ReturnType<typeof setTimeout> | undefined;

    const listen = <E extends Event>(target: EventTarget, type: string, handler: (event: E) => void, capture = true) => {
        target.addEventListener(type, handler as EventListener, { capture });
        const remove = () => target.removeEventListener(type, handler as EventListener, { capture });
        cleanups.push(remove);
        return remove;
    };

    const clear = () => {
        cleanups.splice(0).forEach((cleanup) => cleanup());
        clearTimeout(holdTimer);
        clearTimeout(clickTimer);
        view.cancelAnimationFrame(frame);
        frame = 0;
    };

    /** The release of a drag is not a click. */
    const swallowClick = () => {
        const remove = listen<Event>(view, 'click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            remove();
        });
        clickTimer = setTimeout(remove);
    };

    const begin = () => {
        started = true;
        try {
            element.setPointerCapture(down.pointerId);
        } catch {
            // the pointer is already gone, or was made by a script
        }
        gesture.start?.(last);
    };

    const finish = (committed: boolean, event: Event | null) => {
        const wasStarted = started;
        clear();
        gesture.done?.();
        if (!wasStarted) {
            return;
        }
        if (committed) {
            gesture.move(event as PointerEvent);
            swallowClick();
        } else if (event?.type === 'keydown') {
            // the button is still down
            const remove = listen(view, 'pointerup', () => {
                remove();
                swallowClick();
            });
        }
        gesture.end(committed, event);
    };

    const mine = (event: PointerEvent) => event.pointerId === down.pointerId;

    listen<PointerEvent>(document, 'pointermove', (event) => {
        if (!mine(event)) {
            return;
        }
        last = event;
        if (!started) {
            const distance = Math.hypot(event.clientX - down.clientX, event.clientY - down.clientY);
            if (touch) {
                distance > HOLD_TOLERANCE && finish(false, event);
                return;
            }
            if (distance < THRESHOLD) {
                return;
            }
            begin();
        }
        frame ||= view.requestAnimationFrame(() => {
            frame = 0;
            gesture.move(last);
        });
    });
    listen<PointerEvent>(document, 'pointerup', (event) => mine(event) && finish(true, event));
    listen<PointerEvent>(document, 'pointercancel', (event) => mine(event) && finish(false, event));
    listen<KeyboardEvent>(document, 'keydown', (event) => {
        if (event.key === 'Escape' && started) {
            event.preventDefault();
            event.stopPropagation();
            finish(false, event);
        }
    });
    listen(view, 'blur', (event: Event) => event.target === view && finish(false, event));
    if (touch) {
        // the menu that a long press opens would end the drag
        listen(element, 'contextmenu', (event) => event.preventDefault());
        holdTimer = setTimeout(begin, HOLD);
    } else if (gesture.immediate) {
        begin();
    }
    return clear;
}
