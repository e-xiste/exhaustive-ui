/*
 * The panels never move in the document: moving an iframe reloads it. Their order for the keyboard and for screen readers has to follow
 * the layout all the same, so the area that holds them has a shadow root made of slots only, one per child, and the slots are what gets
 * sorted. Browsers follow the slots for the Tab key and for the accessibility tree, and the children stay where they are.
 */

/** Positions of the longest run already in order: those can stay, the others move around them. */
function longestRun(positions: readonly number[]): Set<number> {
    const best: number[] = [];
    const previous: number[] = [];
    let last = -1;
    positions.forEach((position, index) => {
        best[index] = 1;
        previous[index] = -1;
        for (let other = 0; position >= 0 && other < index; other++) {
            if (positions[other] >= 0 && positions[other] < position && best[other] + 1 > best[index]) {
                best[index] = best[other] + 1;
                previous[index] = other;
            }
        }
        if (position >= 0 && (last < 0 || best[index] > best[last])) {
            last = index;
        }
    });
    const kept = new Set<number>();
    for (let index = last; index >= 0; index = previous[index]) {
        kept.add(index);
    }
    return kept;
}

export class SlotOrder {
    private root: ShadowRoot | null = null;

    /** The elements that were scrolled, by child of the area: some browsers forget the scroll of what a moved slot shows. */
    private readonly scrolled = new WeakMap<Element, Set<Element>>();

    constructor(private readonly area: HTMLElement) {}

    /** The child of the area that holds an element. */
    childOf(element: Element | null): HTMLElement | null {
        let current = element;
        while (current && current.parentElement !== this.area) {
            current = current.parentElement;
        }
        return current as HTMLElement | null;
    }

    onScroll(target: EventTarget | null) {
        const child = target instanceof Element ? this.childOf(target) : null;
        if (!child) {
            return;
        }
        let elements = this.scrolled.get(child);
        if (!elements) {
            this.scrolled.set(child, (elements = new Set()));
        }
        if (elements.size > 50) {
            elements.forEach((element) => !element.isConnected && elements!.delete(element));
        }
        elements.add(target as Element);
    }

    sort(names: readonly string[]) {
        this.root ??= this.area.shadowRoot ?? this.area.attachShadow({ mode: 'open' });
        const root = this.root;
        if (!root.lastElementChild) {
            // for the children without a name, last
            root.append(this.area.ownerDocument.createElement('slot'));
        }
        const rest = root.lastElementChild!;
        const slots = new Map<string, HTMLSlotElement>();
        for (const slot of Array.from(root.children) as HTMLSlotElement[]) {
            if (slot !== rest) {
                slots.set(slot.name, slot);
            }
        }
        const wanted = new Set(names);
        slots.forEach((slot, name) => {
            if (!wanted.has(name)) {
                slot.remove();
                slots.delete(name);
            }
        });
        const current = [...slots.keys()];
        const kept = longestRun(names.map((name) => current.indexOf(name)));
        if (kept.size === names.length) {
            return;
        }
        const moved = names.filter((name, index) => !kept.has(index) && slots.has(name));
        const restore = this.scrollOf(moved);
        let next: Element = rest;
        for (let index = names.length - 1; index >= 0; index--) {
            const name = names[index];
            let slot = slots.get(name);
            if (!slot) {
                slot = this.area.ownerDocument.createElement('slot');
                slot.name = name;
            }
            if (!kept.has(index)) {
                root.insertBefore(slot, next);
            }
            next = slot;
        }
        restore();
    }

    private scrollOf(names: readonly string[]): () => void {
        if (!names.length) {
            return () => {};
        }
        const moved = new Set(names);
        const positions: { element: Element; top: number; left: number }[] = [];
        for (const child of Array.from(this.area.children)) {
            if (moved.has(child.slot)) {
                this.scrolled.get(child)?.forEach((element) => element.isConnected && positions.push({ element, top: element.scrollTop, left: element.scrollLeft }));
            }
        }
        return () =>
            positions.forEach(({ element, top, left }) => {
                if (element.scrollTop !== top) {
                    element.scrollTop = top;
                }
                if (element.scrollLeft !== left) {
                    element.scrollLeft = left;
                }
            });
    }
}
