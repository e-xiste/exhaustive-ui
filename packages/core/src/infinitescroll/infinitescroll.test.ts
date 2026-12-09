import { ChangeDetectionStrategy, Component, PLATFORM_ID, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { InfiniteScrollEvent, InfiniteScrollLabels } from '@exhaustive-ui/core/types/infinitescroll';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { INFINITESCROLL_DEFAULT_LABELS, InfiniteScroll, InfiniteScrollModule } from './infinitescroll';

// generous: the whole suite shares one browser, where frames, and so the IntersectionObserver callbacks, can come late
const waitFor = async (condition: () => boolean, timeout = 5000) => {
    const start = Date.now();
    while (!condition()) {
        if (Date.now() - start > timeout) {
            throw new Error('waitFor timed out');
        }
        await new Promise((resolve) => setTimeout(resolve, 16));
    }
};

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
    standalone: true,
    imports: [InfiniteScroll],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <div style="height: 120px">
            <div style="height: 30px"><button id="before">Before</button></div>
            <ul
                #feed
                pInfiniteScroll
                #infinite="pInfiniteScroll"
                id="feed"
                role="feed"
                style="height: 300px; overflow: auto; margin: 0; padding: 0; list-style: none"
                [distance]="distance()"
                [direction]="direction()"
                [disabled]="disabled()"
                [loading]="loading()"
                [hasMore]="hasMore()"
                [manual]="manual()"
                [throttle]="throttle()"
                [labels]="labels()"
                [announce]="announce()"
                [keyboardNavigation]="keyboard()"
                (scrolled)="onScrolled($event)"
                (scrolledUp)="onScrolledUp($event)"
            >
                @for (item of items(); track item) {
                    <li role="article" tabindex="0" [attr.data-item]="item" style="height: 40px; margin: 0">Item {{ item }}</li>
                }
            </ul>
            <button id="invisible" style="visibility: hidden">Hidden</button>
            <button id="after">After</button>
        </div>
    `
})
class TestListComponent {
    readonly infinite = viewChild.required<InfiniteScroll>('infinite');
    readonly items = signal<number[]>([]);
    readonly distance = signal<number | string>(0);
    readonly direction = signal<'down' | 'up'>('down');
    readonly disabled = signal(false);
    readonly loading = signal(false);
    readonly hasMore = signal(true);
    readonly manual = signal(false);
    readonly throttle = signal(0);
    readonly labels = signal<Partial<InfiniteScrollLabels> | undefined>(undefined);
    readonly announce = signal(true);
    readonly keyboard = signal(true);
    readonly pageSize = signal(5);
    readonly max = signal(Number.POSITIVE_INFINITY);
    readonly auto = signal(true);
    events: InfiniteScrollEvent[] = [];
    upEvents: InfiniteScrollEvent[] = [];

    onScrolled(event: InfiniteScrollEvent) {
        this.events.push(event);
        if (this.auto()) this.append();
    }

    onScrolledUp(event: InfiniteScrollEvent) {
        this.upEvents.push(event);
        if (this.auto()) this.prepend();
    }

    append(size = this.pageSize()) {
        const current = this.items();
        const start = current.length ? current[current.length - 1] + 1 : 0;
        const next = Array.from({ length: size }, (_, i) => start + i).filter((n) => n < this.max());
        this.items.set([...current, ...next]);
        if (this.items().length >= this.max()) this.hasMore.set(false);
    }

    prepend(size = this.pageSize()) {
        const current = this.items();
        const first = current.length ? current[0] : 0;
        this.items.set([...Array.from({ length: size }, (_, i) => first - size + i), ...current]);
    }
}

describe('InfiniteScroll', () => {
    let fixture: ComponentFixture<TestListComponent>;
    let component: TestListComponent;
    let feed: HTMLElement;

    const create = async (configure?: (c: TestListComponent) => void) => {
        fixture = TestBed.createComponent(TestListComponent);
        component = fixture.componentInstance;
        configure?.(component);
        fixture.detectChanges();
        await fixture.whenStable();
        feed = fixture.nativeElement.querySelector('#feed');
    };

    const liveRegion = () => document.querySelector('[data-p-infinitescroll-internal="liveregion"]') as HTMLElement;
    const sentinel = () => feed.querySelector('[data-p-infinitescroll-internal="sentinel"]') as HTMLElement;
    // in the up direction, the list is kept at its end until the observer reports the start out of view
    const filling = () => (component.infinite() as any).filling as boolean;

    beforeAll(() => {
        // every test file runs in the same document: a file that replaced the observer and left it would make these tests time out
        expect(String(window.IntersectionObserver)).toContain('[native code]');
        expect(String(window.MutationObserver)).toContain('[native code]');
    });

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestListComponent],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
    });

    afterEach(() => {
        fixture?.destroy();
    });

    describe('rendering', () => {
        it('should create the directive and the module', async () => {
            await create();
            expect(component.infinite()).toBeTruthy();
            expect(InfiniteScrollModule).toBeTruthy();
            expect(feed.classList.contains('p-infinitescroll')).toBe(true);
        });

        it('should add a hidden sentinel at the end of the host', async () => {
            await create();
            await waitFor(() => !!sentinel());
            expect(feed.lastElementChild).toBe(sentinel());
            expect(sentinel().getAttribute('aria-hidden')).toBe('true');
        });

        it('should add a polite live region next to the host, outside the feed', async () => {
            await create();
            await waitFor(() => !!liveRegion());
            expect(liveRegion().getAttribute('aria-live')).toBe('polite');
            expect(liveRegion().getAttribute('aria-atomic')).toBe('true');
            expect(feed.contains(liveRegion())).toBe(false);
            expect(feed.nextElementSibling).toBe(liveRegion());
        });

        it('should not count the sentinel as an item', async () => {
            await create();
            await waitFor(() => component.items().length > 0 && !!sentinel());
            // read the DOM once: more pages may load meanwhile, and the items signal changes before they are rendered
            const items = component.infinite().getItems();
            expect(items).not.toContain(sentinel());
            expect(items.length).toBe(feed.children.length - 1);
        });
    });

    describe('loading by scrolling', () => {
        it('should keep asking until the first pages fill the container', async () => {
            await create();
            await waitFor(() => component.items().length * 40 > 300);
            expect(component.events.length).toBeGreaterThanOrEqual(2);
            expect(component.items().length * 40).toBeGreaterThan(300);
            expect(component.events[0]).toEqual({ direction: 'down', itemCount: 0, manual: false });
        });

        it('should stop asking once the container is filled', async () => {
            await create();
            await waitFor(() => feed.scrollHeight > feed.clientHeight);
            await pause(150);
            const count = component.events.length;
            await pause(150);
            expect(component.events.length).toBe(count);
        });

        it('should load the next page when the end is scrolled into view', async () => {
            await create();
            await waitFor(() => component.items().length * 40 > 300);
            await pause(200);
            const count = component.events.length;
            feed.scrollTop = feed.scrollHeight;
            await waitFor(() => component.events.length > count);
            expect(component.events[count].itemCount).toBe(component.items().length - 5);
        });

        it('should ask earlier with a larger distance', async () => {
            await create((c) => c.distance.set(400));
            await waitFor(() => component.items().length * 40 > 700);
            expect(component.items().length * 40).toBeGreaterThan(700);
        });

        it('should accept a distance in percent', async () => {
            await create((c) => c.distance.set('100%'));
            await waitFor(() => component.items().length * 40 > 600);
            expect(component.items().length * 40).toBeGreaterThan(600);
        });

        it('should stop when hasMore is false', async () => {
            await create((c) => c.max.set(3));
            await waitFor(() => !component.hasMore());
            await pause(150);
            expect(component.items().length).toBe(3);
            expect(component.events.length).toBe(1);
        });

        it('should not emit while disabled and check again when enabled', async () => {
            await create((c) => c.disabled.set(true));
            await pause(150);
            expect(component.events.length).toBe(0);
            component.disabled.set(false);
            fixture.detectChanges();
            await waitFor(() => component.events.length > 0);
        });

        it('should not emit while loading and check again when loading ends', async () => {
            await create((c) => {
                c.auto.set(false);
                c.loading.set(true);
            });
            await pause(150);
            expect(component.events.length).toBe(0);
            component.loading.set(false);
            fixture.detectChanges();
            await waitFor(() => component.events.length === 1);
        });

        it('should wait for the content to change before asking again', async () => {
            await create((c) => c.auto.set(false));
            await waitFor(() => component.events.length === 1);
            await pause(150);
            expect(component.events.length).toBe(1);
            component.append();
            fixture.detectChanges();
            await waitFor(() => component.events.length === 2);
        });

        it('should ask again after a load that ends without new items', async () => {
            await create((c) => c.auto.set(false));
            await waitFor(() => component.events.length === 1);
            component.loading.set(true);
            fixture.detectChanges();
            await pause(30);
            component.loading.set(false);
            fixture.detectChanges();
            await waitFor(() => component.events.length === 2);
        });

        it('should throttle the loads', async () => {
            await create((c) => c.throttle.set(200));
            await waitFor(() => component.events.length >= 2, 3000);
            expect(component.events.length).toBeLessThan(4);
        });

        it('should not emit by scrolling in manual mode', async () => {
            await create((c) => c.manual.set(true));
            await pause(150);
            expect(component.events.length).toBe(0);
        });

        it('should check again with the check() method', async () => {
            await create((c) => c.auto.set(false));
            await waitFor(() => component.events.length === 1);
            component.infinite().check();
            await waitFor(() => component.events.length === 2);
        });
    });

    describe('loadMore', () => {
        it('should emit a manual event', async () => {
            await create((c) => c.manual.set(true));
            await pause(50);
            expect(component.infinite().loadMore()).toBe(true);
            expect(component.events).toEqual([{ direction: 'down', itemCount: 0, manual: true }]);
        });

        it('should not emit while loading, disabled or at the end', async () => {
            await create((c) => c.manual.set(true));
            await pause(50);
            component.loading.set(true);
            fixture.detectChanges();
            expect(component.infinite().loadMore()).toBe(false);
            component.loading.set(false);
            component.disabled.set(true);
            fixture.detectChanges();
            expect(component.infinite().loadMore()).toBe(false);
            component.disabled.set(false);
            component.hasMore.set(false);
            fixture.detectChanges();
            expect(component.infinite().loadMore()).toBe(false);
            expect(component.events.length).toBe(0);
        });

        it('should emit scrolledUp in the up direction', async () => {
            await create((c) => {
                c.manual.set(true);
                c.direction.set('up');
            });
            await pause(50);
            component.infinite().loadMore();
            expect(component.upEvents).toEqual([{ direction: 'up', itemCount: 0, manual: true }]);
            expect(component.events.length).toBe(0);
        });
    });

    describe('up direction', () => {
        it('should put the sentinel first and emit scrolledUp', async () => {
            await create((c) => c.direction.set('up'));
            await waitFor(() => component.upEvents.length > 0);
            expect(feed.firstElementChild).toBe(sentinel());
            expect(component.events.length).toBe(0);
            expect(component.upEvents[0].direction).toBe('up');
        });

        it('should start at the end of the list', async () => {
            await create((c) => c.direction.set('up'));
            await waitFor(() => feed.scrollHeight > feed.clientHeight && !filling());
            expect(feed.scrollHeight - feed.scrollTop - feed.clientHeight).toBeLessThanOrEqual(2);
        });

        it('should keep the visible items in place when older items are prepended', async () => {
            await create((c) => {
                c.direction.set('up');
                c.items.set(Array.from({ length: 20 }, (_, i) => i));
                c.auto.set(false);
            });
            await waitFor(() => !filling());
            feed.scrollTop = 200;
            // the scroll event comes with the next frame: dispatch it now so that the position is recorded
            feed.dispatchEvent(new Event('scroll'));
            const anchor = feed.querySelector('[data-item="5"]') as HTMLElement;
            const before = anchor.getBoundingClientRect().top;
            component.prepend(10);
            fixture.detectChanges();
            await pause(50);
            expect(Math.abs(anchor.getBoundingClientRect().top - before)).toBeLessThanOrEqual(1);
            expect(feed.scrollTop).toBeGreaterThan(500);
        });

        it('should load older items when scrolled to the top and keep the position', async () => {
            await create((c) => {
                c.direction.set('up');
                c.items.set(Array.from({ length: 20 }, (_, i) => i));
            });
            await waitFor(() => !filling());
            const count = component.upEvents.length;
            feed.scrollTop = 0;
            await waitFor(() => component.upEvents.length > count);
            await pause(50);
            expect(feed.scrollTop).toBeGreaterThan(0);
        });

        it('should not keep a short list without more to load at its end once the reader scrolled up', async () => {
            await create((c) => {
                c.direction.set('up');
                c.distance.set(200);
                c.hasMore.set(false);
                c.items.set(Array.from({ length: 9 }, (_, i) => i));
            });
            await pause(50);
            expect(feed.scrollTop).toBeGreaterThan(0);
            feed.scrollTop = 0;
            feed.dispatchEvent(new Event('scroll'));
            component.append(1);
            fixture.detectChanges();
            await pause(50);
            expect(feed.scrollTop).toBe(0);
        });

        it('should restore overflow-anchor on destroy', async () => {
            await create((c) => c.direction.set('up'));
            await pause(50);
            expect(feed.style.overflowAnchor).toBe('none');
            fixture.destroy();
            expect(feed.style.overflowAnchor).toBe('');
        });
    });

    describe('accessibility', () => {
        it('should set aria-busy while loading', async () => {
            await create();
            expect(feed.hasAttribute('aria-busy')).toBe(false);
            component.loading.set(true);
            fixture.detectChanges();
            expect(feed.getAttribute('aria-busy')).toBe('true');
            component.loading.set(false);
            fixture.detectChanges();
            expect(feed.hasAttribute('aria-busy')).toBe(false);
        });

        it('should announce the load and the number of new items', async () => {
            await create((c) => {
                c.auto.set(false);
                c.manual.set(true);
            });
            await pause(50);
            component.infinite().loadMore();
            await waitFor(() => liveRegion().textContent === INFINITESCROLL_DEFAULT_LABELS.loading);
            component.append(5);
            fixture.detectChanges();
            await waitFor(() => liveRegion().textContent === '5 items loaded');
        });

        it('should announce the items once loading ends', async () => {
            await create((c) => {
                c.auto.set(false);
                c.manual.set(true);
            });
            await pause(50);
            component.infinite().loadMore();
            component.loading.set(true);
            fixture.detectChanges();
            component.append(1);
            fixture.detectChanges();
            await pause(100);
            expect(liveRegion().textContent).toBe(INFINITESCROLL_DEFAULT_LABELS.loading);
            component.loading.set(false);
            fixture.detectChanges();
            await waitFor(() => liveRegion().textContent === '1 item loaded');
        });

        it('should announce the end of the list', async () => {
            await create((c) => c.max.set(3));
            await waitFor(() => liveRegion()?.textContent === `3 items loaded. ${INFINITESCROLL_DEFAULT_LABELS.end}`);
        });

        it('should announce the end alone when hasMore changes without a load', async () => {
            await create((c) => c.manual.set(true));
            await pause(50);
            component.hasMore.set(false);
            fixture.detectChanges();
            await waitFor(() => liveRegion().textContent === INFINITESCROLL_DEFAULT_LABELS.end);
        });

        it('should use custom labels', async () => {
            await create((c) => {
                c.labels.set({ loading: 'Chargement', loaded: '{count} éléments chargés' });
                c.manual.set(true);
                c.auto.set(false);
            });
            await pause(50);
            component.infinite().loadMore();
            await waitFor(() => liveRegion().textContent === 'Chargement');
            component.append(3);
            fixture.detectChanges();
            await waitFor(() => liveRegion().textContent === '3 éléments chargés');
        });

        describe('translation', () => {
            const loadAndAppend = async (count: number) => {
                component.infinite().loadMore();
                component.append(count);
                fixture.detectChanges();
            };

            const manualList = () =>
                create((c) => {
                    c.manual.set(true);
                    c.auto.set(false);
                });

            it('should use the infiniteScroll section of the translation and follow its changes', async () => {
                const config = TestBed.inject(Exhaustive);
                config.setTranslation({ infiniteScroll: { loading: 'Chargement de la suite' } });
                await manualList();
                await pause(50);
                config.setTranslation({ infiniteScroll: { loading: 'Chargement en cours' } });
                component.infinite().loadMore();
                await waitFor(() => liveRegion().textContent === 'Chargement en cours');
            });

            it('should prefer the labels input to the translation', async () => {
                TestBed.inject(Exhaustive).setTranslation({ infiniteScroll: { loading: 'Chargement de la suite' } });
                await create((c) => {
                    c.labels.set({ loading: 'Chargement' });
                    c.manual.set(true);
                    c.auto.set(false);
                });
                await pause(50);
                component.infinite().loadMore();
                await waitFor(() => liveRegion().textContent === 'Chargement');
            });

            it('should pick the plural form of the number of new items in English', async () => {
                await manualList();
                await pause(50);
                await loadAndAppend(1);
                await waitFor(() => liveRegion().textContent === '1 item loaded');
                await loadAndAppend(2);
                await waitFor(() => liveRegion().textContent === '2 items loaded');
            });

            it('should pick the plural form of the locale', async () => {
                const config = TestBed.inject(Exhaustive);
                config.locale.set('pl');
                config.setTranslation({ infiniteScroll: { loaded: '{count, plural, one {Wczytano # element} few {Wczytano # elementy} many {Wczytano # elementów} other {Wczytano # elementu}}' } });
                await manualList();
                await pause(50);
                await loadAndAppend(1);
                await waitFor(() => liveRegion().textContent === 'Wczytano 1 element');
                await loadAndAppend(2);
                await waitFor(() => liveRegion().textContent === 'Wczytano 2 elementy');
                await loadAndAppend(5);
                await waitFor(() => liveRegion().textContent === 'Wczytano 5 elementów');
            });

            it('should keep the loadedOne text when it is given', async () => {
                await create((c) => {
                    c.labels.set({ loadedOne: 'Un élément chargé' });
                    c.manual.set(true);
                    c.auto.set(false);
                });
                await pause(50);
                await loadAndAppend(1);
                await waitFor(() => liveRegion().textContent === 'Un élément chargé');
            });
        });

        it('should not announce when announce is false', async () => {
            await create((c) => {
                c.announce.set(false);
                c.manual.set(true);
            });
            await pause(50);
            component.infinite().loadMore();
            await pause(100);
            expect(liveRegion().textContent).toBe('');
        });
    });

    describe('keyboard', () => {
        const press = (target: HTMLElement, key: string, init: KeyboardEventInit = {}) => {
            const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
            target.dispatchEvent(event);
            return event;
        };

        beforeEach(async () => {
            await create((c) => {
                c.items.set([0, 1, 2]);
                c.manual.set(true);
                c.auto.set(false);
            });
            await pause(50);
        });

        it('should move the focus to the next and previous items with Page Down and Page Up', () => {
            const items = feed.querySelectorAll<HTMLElement>('li');
            items[0].focus();
            const event = press(items[0], 'PageDown');
            expect(document.activeElement).toBe(items[1]);
            expect(event.defaultPrevented).toBe(true);
            press(items[1], 'PageUp');
            expect(document.activeElement).toBe(items[0]);
        });

        it('should load more with Page Down on the last item', () => {
            const items = feed.querySelectorAll<HTMLElement>('li');
            items[2].focus();
            press(items[2], 'PageDown');
            expect(component.events).toEqual([{ direction: 'down', itemCount: 3, manual: true }]);
        });

        it('should leave Page Up on the first item to the browser in the down direction', () => {
            const items = feed.querySelectorAll<HTMLElement>('li');
            items[0].focus();
            const event = press(items[0], 'PageUp');
            expect(event.defaultPrevented).toBe(false);
        });

        it('should move the focus after and before the feed with Ctrl+End and Ctrl+Home', () => {
            const items = feed.querySelectorAll<HTMLElement>('li');
            items[1].focus();
            press(items[1], 'End', { ctrlKey: true });
            expect(document.activeElement?.id).toBe('after');
            items[1].focus();
            press(items[1], 'Home', { ctrlKey: true });
            expect(document.activeElement?.id).toBe('before');
        });

        it('should ignore Home and End without a modifier', () => {
            const items = feed.querySelectorAll<HTMLElement>('li');
            items[1].focus();
            const event = press(items[1], 'End');
            expect(event.defaultPrevented).toBe(false);
            expect(document.activeElement).toBe(items[1]);
        });

        it('should do nothing when keyboardNavigation is false', () => {
            component.keyboard.set(false);
            fixture.detectChanges();
            const items = feed.querySelectorAll<HTMLElement>('li');
            items[0].focus();
            press(items[0], 'PageDown');
            expect(document.activeElement).toBe(items[0]);
        });
    });

    describe('cleanup', () => {
        it('should remove the sentinel and the live region on destroy', async () => {
            await create();
            await waitFor(() => !!liveRegion());
            const region = liveRegion();
            const node = sentinel();
            fixture.destroy();
            expect(region.isConnected).toBe(false);
            expect(node.isConnected).toBe(false);
        });

        it('should rebuild the observer when the direction changes', async () => {
            await create((c) => c.manual.set(true));
            await waitFor(() => !!sentinel());
            component.direction.set('up');
            fixture.detectChanges();
            await fixture.whenStable();
            expect(feed.querySelectorAll('[data-p-infinitescroll-internal="sentinel"]').length).toBe(1);
            expect(feed.firstElementChild).toBe(sentinel());
        });
    });
});

@Component({
    standalone: true,
    imports: [InfiniteScroll],
    template: `
        <div id="wrapper" pInfiniteScroll scrollContainer=".scroller" [hasMore]="false">
            <div class="scroller" style="height: 100px; overflow: auto"><table></table></div>
        </div>
        <div id="outer" style="height: 100px; overflow: auto">
            <div id="inner" pInfiniteScroll [hasMore]="false"><p>One</p></div>
        </div>
    `
})
class TestContainerComponent {}

describe('InfiniteScroll containers', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [TestContainerComponent], providers: [provideZonelessChangeDetection()] }).compileComponents();
    });

    it('should put the sentinel inside a scroll container found inside the host', async () => {
        const fixture = TestBed.createComponent(TestContainerComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        await pause(20);
        const scroller = fixture.nativeElement.querySelector('.scroller') as HTMLElement;
        expect(scroller.lastElementChild?.getAttribute('data-p-infinitescroll-internal')).toBe('sentinel');
        fixture.destroy();
    });

    it('should find the nearest scrolling ancestor', async () => {
        const fixture = TestBed.createComponent(TestContainerComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        await pause(20);
        const inner = fixture.debugElement.query(By.css('#inner')).injector.get(InfiniteScroll);
        expect((inner as any).root).toBe(fixture.nativeElement.querySelector('#outer'));
        fixture.destroy();
    });
});

describe('InfiniteScroll on the server', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestContainerComponent],
            providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'server' }]
        }).compileComponents();
    });

    it('should not create observers, sentinel or live region', async () => {
        const fixture = TestBed.createComponent(TestContainerComponent);
        fixture.detectChanges();
        await fixture.whenStable();
        await pause(20);
        expect(fixture.nativeElement.querySelector('[data-p-infinitescroll-internal]')).toBeNull();
        expect(() => fixture.destroy()).not.toThrow();
    });
});
