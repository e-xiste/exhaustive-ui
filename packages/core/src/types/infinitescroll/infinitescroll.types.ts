/**
 *
 * InfiniteScroll asks for more content when the end of a list comes close to the edge of its scroll container or of the viewport.
 *
 * [Live Demo](https://exhaustive-ui.com/infinitescroll/)
 *
 * @module infinitescrolltypes
 *
 */

/**
 * Side of the list where the content is loaded.
 * - `down`: the next page is appended at the end, the default.
 * - `up`: older items are prepended at the start, like the history of a chat. The scroll position is kept when they are inserted.
 * @group Types
 */
export type InfiniteScrollDirection = 'down' | 'up';

/**
 * Scroll container of the list: an element, or a CSS selector looked up first among the ancestors of the host, then inside it, then in the document.
 * @group Types
 */
export type InfiniteScrollContainer = HTMLElement | string | null | undefined;

/**
 * Custom load event.
 * @see {@link InfiniteScroll.scrolled}
 * @see {@link InfiniteScroll.scrolledUp}
 * @group Events
 */
export interface InfiniteScrollEvent {
    /**
     * Side of the list that needs more content.
     */
    direction: InfiniteScrollDirection;
    /**
     * Number of items in the list when the event is emitted.
     */
    itemCount: number;
    /**
     * Whether the load was asked with a load more button or the loadMore() method instead of by scrolling.
     */
    manual: boolean;
}

/**
 * Texts announced to screen readers through a polite live region. `{count}` is replaced with the number of new items.
 * @group Interface
 */
export interface InfiniteScrollLabels {
    /**
     * Announced when more items are requested.
     */
    loading: string;
    /**
     * Announced when the new items are in the list. `{count}` number of new items, as an ICU plural message:
     * `{count, plural, one {# item loaded} other {# items loaded}}`.
     */
    loaded: string;
    /**
     * Announced when a single new item is in the list, instead of loaded.
     * @deprecated Use the `one` branch of the plural message of loaded.
     */
    loadedOne?: string;
    /**
     * Announced once when hasMore becomes false.
     */
    end: string;
}
