import { isPlatformBrowser } from '@angular/common';
import { afterNextRender, booleanAttribute, Directive, effect, inject, input, NgModule, NgZone, numberAttribute, output, untracked } from '@angular/core';
import { getFocusableElements } from '@exhaustive-ui/utils';
import { BaseComponent } from '@exhaustive-ui/core/basecomponent';
import { formatMessage, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import type { InfiniteScrollContainer, InfiniteScrollDirection, InfiniteScrollEvent, InfiniteScrollLabels } from '@exhaustive-ui/core/types/infinitescroll';

/**
 * Default texts of InfiniteScroll.
 * @group Constants
 */
export const INFINITESCROLL_DEFAULT_LABELS: InfiniteScrollLabels = {
    loading: 'Loading more items',
    loaded: '{count, plural, one {# item loaded} other {# items loaded}}',
    end: 'End of the list'
};

const INTERNAL_ATTRIBUTE = 'data-p-infinitescroll-internal';

const VISUALLY_HIDDEN = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);clip-path:inset(50%);white-space:nowrap;border:0';

/**
 * InfiniteScroll asks for more content when the end of a list comes within a distance of the edge of its scroll container or of the viewport. It is based on IntersectionObserver and has no dependency.
 * @group Components
 */
@Directive({
    selector: '[pInfiniteScroll]',
    exportAs: 'pInfiniteScroll',
    host: {
        '[class.p-infinitescroll]': 'true',
        '[attr.aria-busy]': "loading() ? 'true' : null",
        '(keydown)': 'onKeydown($event)'
    }
})
export class InfiniteScroll extends BaseComponent {
    /**
     * Distance from the end of the list at which more content is asked for: a number of pixels, or a string with a px or % unit (a percentage of the height of the scroll container).
     * @defaultValue 200
     * @group Props
     */
    readonly distance = input<number | string>(200);
    /**
     * Side of the list where the content is loaded: `down` appends pages at the end and emits scrolled, `up` prepends older items at the start, like the history of a chat, emits scrolledUp and keeps the scroll position stable.
     * @defaultValue 'down'
     * @group Props
     */
    readonly direction = input<InfiniteScrollDirection>('down');
    /**
     * Whether the page itself scrolls instead of a container.
     * @defaultValue false
     * @group Props
     */
    readonly scrollWindow = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Scroll container of the list, an element or a CSS selector. By default the host when it scrolls, otherwise its nearest scrolling ancestor, otherwise the page.
     * @group Props
     */
    readonly scrollContainer = input<InfiniteScrollContainer>();
    /**
     * When present, no content is asked for.
     * @defaultValue false
     * @group Props
     */
    readonly disabled = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether a page is loading. Nothing is emitted while it is true, aria-busy is set on the host, and the end of the list is checked again when it goes back to false.
     * @defaultValue false
     * @group Props
     */
    readonly loading = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether there is more content to load. Set it to false at the end of the list to stop asking.
     * @defaultValue true
     * @group Props
     */
    readonly hasMore = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * When present, scrolling does not load anything: the content is loaded with a load more button that calls loadMore().
     * @defaultValue false
     * @group Props
     */
    readonly manual = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Minimum time in milliseconds between two loads asked by scrolling.
     * @defaultValue 150
     * @group Props
     */
    readonly throttle = input<number, unknown>(150, { transform: numberAttribute });
    /**
     * CSS selector of the items of the list, used to count them, keep the scroll position and move the focus. By default the direct children of the host.
     * @group Props
     */
    readonly itemSelector = input<string | undefined>();
    /**
     * Whether Page Down, Page Up, Ctrl+Home and Ctrl+End move the focus between the items, as in the WAI-ARIA feed pattern. Page Down on the last item loads more.
     * @defaultValue true
     * @group Props
     */
    readonly keyboardNavigation = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether loads are announced to screen readers through a polite live region.
     * @defaultValue true
     * @group Props
     */
    readonly announce = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Texts announced to screen readers, merged with the `infiniteScroll` section of the translation and the defaults. `{count}` is replaced with the number of new items.
     * @group Props
     */
    readonly labels = input<Partial<InfiniteScrollLabels> | undefined>();

    /**
     * Texts of the directive: the labels input, then the `infiniteScroll` section of the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<InfiniteScrollLabels>('infiniteScroll', INFINITESCROLL_DEFAULT_LABELS, this.labels);

    private readonly locale = injectLocale();
    /**
     * Emitted when the end of the list comes within distance and more items are needed, in the down direction.
     * @param {InfiniteScrollEvent} event - Load event.
     * @group Emits
     */
    readonly scrolled = output<InfiniteScrollEvent>();
    /**
     * Emitted when the start of the list comes within distance and older items are needed, in the up direction.
     * @param {InfiniteScrollEvent} event - Load event.
     * @group Emits
     */
    readonly scrolledUp = output<InfiniteScrollEvent>();

    private readonly zone = inject(NgZone);

    private observer: IntersectionObserver | null = null;

    private mutationObserver: MutationObserver | null = null;

    private sentinel: HTMLElement | null = null;

    private liveRegion: HTMLElement | null = null;

    private root: HTMLElement | null = null;

    private ready = false;

    private intersecting = false;

    private lastLoad = Number.NEGATIVE_INFINITY;

    private throttleTimer: ReturnType<typeof setTimeout> | null = null;

    private announceTimer: ReturnType<typeof setTimeout> | null = null;

    private pending: { count: number } | null = null;

    private filling = true;

    private anchor: { element: Element; top: number; atEnd: boolean } | null = null;

    private scrollCleanup: VoidFunction | null = null;

    private overflowAnchorTarget: HTMLElement | null = null;

    private overflowAnchorValue = '';

    private previous = { loading: false, disabled: false, hasMore: true, manual: false };

    constructor() {
        super();

        effect(() => {
            this.distance();
            this.direction();
            this.scrollWindow();
            this.scrollContainer();
            untracked(() => {
                if (this.ready) {
                    this.teardown();
                    this.setup();
                }
            });
        });

        effect(() => {
            const state = { loading: this.loading(), disabled: this.disabled(), hasMore: this.hasMore(), manual: this.manual() };
            untracked(() => this.onStateChange(state));
        });

        afterNextRender(() => {
            if (isPlatformBrowser(this.platformId)) {
                this.setup();
                this.ready = true;
            }
        });
    }

    /**
     * Asks for more content now, whatever the scroll position: call it from a load more button. Nothing is emitted while disabled, loading or without more content.
     * @returns Whether a load event was emitted.
     * @group Method
     */
    loadMore(): boolean {
        if (!this.canLoad()) {
            return false;
        }
        this.emitLoad(true);
        return true;
    }

    /**
     * Checks again whether the end of the list is within distance, after a change the directive cannot see, like a container resized by the application.
     * @group Method
     */
    check() {
        this.pending = null;
        this.recheck();
    }

    /**
     * Scrolls the container to the end of the list, the newest message of a chat for example.
     * @group Method
     */
    scrollToEnd() {
        const scroller = this.scrollingElement();
        if (scroller) {
            scroller.scrollTop = scroller.scrollHeight;
        }
    }

    /**
     * Items of the list.
     * @group Method
     */
    getItems(): HTMLElement[] {
        const host = this.el.nativeElement as HTMLElement;
        const selector = this.itemSelector();
        const items = selector ? Array.from(host.querySelectorAll<HTMLElement>(selector)) : (Array.from(host.children) as HTMLElement[]);
        return items.filter((item) => !item.hasAttribute(INTERNAL_ATTRIBUTE));
    }

    onKeydown(event: KeyboardEvent) {
        if (!this.keyboardNavigation()) {
            return;
        }
        const { key } = event;
        const modifier = event.ctrlKey || event.metaKey;
        if (key !== 'PageDown' && key !== 'PageUp' && !(modifier && (key === 'Home' || key === 'End'))) {
            return;
        }
        const target = event.target as HTMLElement;
        if (this.isTextField(target)) {
            return;
        }
        const items = this.getItems();
        const index = items.findIndex((item) => item === target || item.contains(target));
        if (index === -1) {
            return;
        }
        const host = this.el.nativeElement as HTMLElement;
        let handled = false;
        if (key === 'PageDown') {
            handled = index < items.length - 1 ? this.focusItem(items[index + 1]) : this.direction() === 'down' && this.loadMore();
        } else if (key === 'PageUp') {
            handled = index > 0 ? this.focusItem(items[index - 1]) : this.direction() === 'up' && this.loadMore();
        } else {
            const focusables = (getFocusableElements(this.document.body) as HTMLElement[]).filter((element) => !host.contains(element));
            const candidates =
                key === 'End'
                    ? focusables.filter((element) => host.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
                    : focusables.filter((element) => host.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_PRECEDING).reverse();
            // some focusable candidates may be hidden: keep the first one that really takes the focus
            handled = candidates.some((element) => {
                element.focus();
                return this.document.activeElement === element;
            });
        }
        if (handled) {
            event.preventDefault();
        }
    }

    private setup() {
        const host = this.el.nativeElement as HTMLElement;
        const up = this.direction() === 'up';
        this.root = this.resolveRoot();
        this.filling = up;
        this.intersecting = false;

        const parent = this.root && this.root !== host && host.contains(this.root) ? this.root : host;
        const sentinel = this.document.createElement('div');
        sentinel.setAttribute(INTERNAL_ATTRIBUTE, 'sentinel');
        sentinel.setAttribute('aria-hidden', 'true');
        sentinel.setAttribute('data-pc-section', 'sentinel');
        sentinel.style.cssText = 'height:1px;width:100%;margin:0;padding:0;pointer-events:none;flex:none;grid-column:1/-1;overflow-anchor:none';
        parent.insertBefore(sentinel, up ? parent.firstChild : null);
        this.sentinel = sentinel;

        if (!this.liveRegion) {
            const region = this.document.createElement('div');
            region.setAttribute(INTERNAL_ATTRIBUTE, 'liveregion');
            region.setAttribute('aria-live', 'polite');
            region.setAttribute('aria-atomic', 'true');
            region.setAttribute('data-pc-section', 'liveregion');
            region.className = 'p-hidden-accessible';
            region.style.cssText = VISUALLY_HIDDEN;
            const container = host.parentNode ?? this.document.body;
            container.insertBefore(region, host.parentNode ? host.nextSibling : null);
            this.liveRegion = region;
        }

        this.zone.runOutsideAngular(() => {
            this.observer = new IntersectionObserver((entries) => this.onIntersection(entries[entries.length - 1]), {
                root: this.root,
                rootMargin: this.rootMargin(),
                threshold: 0
            });
            this.observer.observe(sentinel);

            this.mutationObserver = new MutationObserver(() => this.onMutation());
            this.mutationObserver.observe(host, { childList: true, subtree: true });

            if (up) {
                const scroller = this.scrollingElement();
                if (scroller) {
                    this.overflowAnchorTarget = scroller;
                    this.overflowAnchorValue = scroller.style.overflowAnchor;
                    scroller.style.overflowAnchor = 'none';
                }
                const target: EventTarget = this.root ?? this.document.defaultView ?? this.document;
                const listener = () => this.recordAnchor();
                target.addEventListener('scroll', listener, { passive: true });
                this.scrollCleanup = () => target.removeEventListener('scroll', listener);
                this.scrollToEnd();
                this.recordAnchor();
            }
        });
    }

    private teardown() {
        this.observer?.disconnect();
        this.observer = null;
        this.mutationObserver?.disconnect();
        this.mutationObserver = null;
        this.scrollCleanup?.();
        this.scrollCleanup = null;
        if (this.overflowAnchorTarget) {
            this.overflowAnchorTarget.style.overflowAnchor = this.overflowAnchorValue;
            this.overflowAnchorTarget = null;
        }
        this.sentinel?.remove();
        this.sentinel = null;
        this.anchor = null;
        this.pending = null;
        if (this.throttleTimer) {
            clearTimeout(this.throttleTimer);
            this.throttleTimer = null;
        }
    }

    private resolveRoot(): HTMLElement | null {
        if (this.scrollWindow()) {
            return null;
        }
        const host = this.el.nativeElement as HTMLElement;
        const container = this.scrollContainer();
        if (typeof container === 'string' && container) {
            return host.closest<HTMLElement>(container) ?? host.querySelector<HTMLElement>(container) ?? this.document.querySelector<HTMLElement>(container) ?? null;
        }
        if (container && typeof container === 'object') {
            return container;
        }
        let element: HTMLElement | null = host;
        while (element && element !== this.document.body && element !== this.document.documentElement) {
            const overflowY = getComputedStyle(element).overflowY;
            if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') {
                return element;
            }
            element = element.parentElement;
        }
        return null;
    }

    private rootMargin(): string {
        const distance = this.distance();
        const value = typeof distance === 'number' || /^\d+(\.\d+)?$/.test(String(distance).trim()) ? `${distance}px` : String(distance).trim();
        return this.direction() === 'up' ? `${value} 0px 0px 0px` : `0px 0px ${value} 0px`;
    }

    private scrollingElement(): HTMLElement | null {
        return this.root ?? (this.document.scrollingElement as HTMLElement | null) ?? this.document.documentElement;
    }

    private onIntersection(entry: IntersectionObserverEntry | undefined) {
        if (!entry) {
            return;
        }
        const { width, height } = entry.boundingClientRect;
        if (!width && !height) {
            // the list is hidden (display: none, a closed panel): nothing to decide until it is shown
            return;
        }
        const wasIntersecting = this.intersecting;
        this.intersecting = entry.isIntersecting;
        if (!entry.isIntersecting) {
            this.filling = false;
            return;
        }
        if (!wasIntersecting && !this.loading()) {
            // the user came back to the end of the list: ask again even if the last load added nothing
            this.pending = null;
        }
        this.tryLoad();
    }

    private onMutation() {
        const count = this.getItems().length;
        if (this.pending && !this.loading() && count !== this.pending.count) {
            this.announceLoaded(count - this.pending.count);
            this.pending = null;
        }
        if (this.direction() === 'up') {
            this.keepPosition();
        }
        this.recheck();
    }

    private onStateChange(state: { loading: boolean; disabled: boolean; hasMore: boolean; manual: boolean }) {
        const previous = this.previous;
        this.previous = state;
        if (!this.ready) {
            return;
        }
        if (previous.hasMore && !state.hasMore && !this.pending) {
            // with a load in progress, the end is announced with the new items
            this.say(this.label('end'));
        }
        if (previous.loading && !state.loading) {
            afterNextRender(
                () => {
                    if (this.pending) {
                        this.announceLoaded(this.getItems().length - this.pending.count);
                        this.pending = null;
                    }
                    this.recheck();
                },
                { injector: this.injector }
            );
        } else if ((previous.disabled && !state.disabled) || (!previous.hasMore && state.hasMore) || (previous.manual && !state.manual)) {
            this.pending = null;
            this.recheck();
        }
    }

    private canLoad(): boolean {
        return this.ready && !this.disabled() && !this.loading() && this.hasMore();
    }

    private tryLoad() {
        if (!this.canLoad() || this.manual() || !this.intersecting || this.pending) {
            return;
        }
        const wait = this.throttle() - (Date.now() - this.lastLoad);
        if (wait > 0) {
            if (!this.throttleTimer) {
                this.throttleTimer = setTimeout(() => {
                    this.throttleTimer = null;
                    this.tryLoad();
                }, wait);
            }
            return;
        }
        this.emitLoad(false);
    }

    private emitLoad(manual: boolean) {
        const direction = this.direction();
        const itemCount = this.getItems().length;
        this.pending = { count: itemCount };
        this.lastLoad = Date.now();
        if (direction === 'up') {
            this.recordAnchor();
        }
        this.say(this.label('loading'));
        const event: InfiniteScrollEvent = { direction, itemCount, manual };
        this.zone.run(() => (direction === 'up' ? this.scrolledUp.emit(event) : this.scrolled.emit(event)));
    }

    /**
     * Observing the sentinel again delivers a fresh entry: IntersectionObserver does not call back when the sentinel stays in view after new content, so a first page that does not fill the container keeps asking.
     */
    private recheck() {
        if (this.observer && this.sentinel) {
            this.observer.unobserve(this.sentinel);
            this.observer.observe(this.sentinel);
        }
    }

    private recordAnchor() {
        const scroller = this.scrollingElement();
        if (!scroller) {
            return;
        }
        const rootTop = this.rootTop();
        const element = this.getItems().find((item) => item.getBoundingClientRect().bottom > rootTop);
        const atEnd = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 2;
        // relative to the container, so that the page scrolling around it does not count
        this.anchor = element ? { element, top: element.getBoundingClientRect().top - rootTop, atEnd } : { element: scroller, top: 0, atEnd };
    }

    private rootTop(): number {
        return this.root ? this.root.getBoundingClientRect().top : 0;
    }

    /**
     * Scroll anchoring for the up direction: items inserted above the visible ones would push them down, so the container is scrolled by the same amount.
     */
    private keepPosition() {
        const scroller = this.scrollingElement();
        if (!scroller) {
            return;
        }
        // the first pages fill the container from its end: without more to load, only the reader at the end is kept there
        const filling = this.filling && this.hasMore() && !this.disabled();
        if (filling || this.anchor?.atEnd) {
            this.scrollToEnd();
        } else if (this.anchor && this.anchor.element !== scroller && this.anchor.element.isConnected) {
            const delta = this.anchor.element.getBoundingClientRect().top - this.rootTop() - this.anchor.top;
            if (delta) {
                scroller.scrollTop += delta;
            }
        }
        this.recordAnchor();
    }

    private announceLoaded(count: number) {
        const added = Math.abs(count);
        const labels = this.mergedLabels();
        const messages = added > 0 ? [added === 1 && labels.loadedOne ? labels.loadedOne : formatMessage(labels.loaded, { count: added }, this.locale())] : [];
        if (!this.hasMore()) {
            messages.push(labels.end);
        }
        if (messages.length) {
            this.say(messages.join('. '));
        }
    }

    private label(key: 'loading' | 'loaded' | 'end'): string {
        return this.mergedLabels()[key];
    }

    private say(message: string) {
        const region = this.liveRegion;
        if (!region || !this.announce()) {
            return;
        }
        // emptied first so that the same text is announced again
        region.textContent = '';
        if (this.announceTimer) {
            clearTimeout(this.announceTimer);
        }
        this.announceTimer = setTimeout(() => {
            this.announceTimer = null;
            region.textContent = message;
        }, 50);
    }

    private focusItem(item: HTMLElement): boolean {
        const target = item.hasAttribute('tabindex') ? item : (getFocusableElements(item)[0] as HTMLElement | undefined);
        if (!target) {
            return false;
        }
        target.focus();
        return true;
    }

    private isTextField(element: HTMLElement): boolean {
        return element.isContentEditable || element.tagName === 'TEXTAREA' || (element.tagName === 'INPUT' && !['button', 'checkbox', 'radio', 'submit', 'reset'].includes((element as HTMLInputElement).type));
    }

    onDestroy() {
        this.ready = false;
        this.teardown();
        if (this.announceTimer) {
            clearTimeout(this.announceTimer);
            this.announceTimer = null;
        }
        this.liveRegion?.remove();
        this.liveRegion = null;
    }
}

@NgModule({
    imports: [InfiniteScroll],
    exports: [InfiniteScroll]
})
export class InfiniteScrollModule {}
