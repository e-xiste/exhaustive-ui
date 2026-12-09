import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    afterRenderEffect,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    Directive,
    effect,
    ElementRef,
    inject,
    input,
    model,
    NgModule,
    numberAttribute,
    output,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { formatMessage, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import type {
    DashboardGridBreakpoint,
    DashboardGridBreakpointChangeEvent,
    DashboardGridChangeAction,
    DashboardGridCompact,
    DashboardGridItem,
    DashboardGridItemEvent,
    DashboardGridItemPosition,
    DashboardGridItemTemplateContext,
    DashboardGridLabels,
    DashboardGridLayoutChangeEvent,
    DashboardGridNewItem,
    DashboardGridPassThrough,
    DashboardGridResizeHandle
} from '@exhaustive-ui/core/types/dashboardgrid';
import { resolveFieldData, uuid } from '@exhaustive-ui/utils';
import { DashboardGridStyle } from './style/dashboardgridstyle';

/**
 * Default texts of DashboardGrid.
 * @group Constants
 */
export const DASHBOARDGRID_DEFAULT_LABELS: DashboardGridLabels = {
    instructions: 'Press Space or Enter to pick up the tile. While it is picked up, the arrow keys move it, Shift with the arrow keys resizes it, Space or Enter drops it and Escape cancels.',
    pickedUp: 'Picked up {label}, column {column}, row {row}, {width, plural, one {# column} other {# columns}} wide and {height, plural, one {# row} other {# rows}} high',
    moved: 'Moved {0} to column {1}, row {2}',
    resized: 'Resized {label} to {width, plural, one {# column} other {# columns}} wide and {height, plural, one {# row} other {# rows}} high',
    dropped: 'Dropped {label} at column {column}, row {row}, {width, plural, one {# column} other {# columns}} wide and {height, plural, one {# row} other {# rows}} high',
    cancelled: 'Cancelled, {0} returned to column {1}, row {2}',
    blocked: '{0} can not move further in that direction',
    sizeLimit: '{0} can not be resized further',
    added: 'Added {0} at column {1}, row {2}',
    removed: 'Removed {0}'
};

type Item = DashboardGridItem<any>;

type Rect = Pick<DashboardGridItemPosition, 'x' | 'y' | 'w' | 'h'>;

/******************** Layout engine ********************/

const toInt = (value: unknown, fallback: number): number => {
    const number = typeof value === 'number' ? value : Number(value);
    return value != null && Number.isFinite(number) ? Math.round(number) : fallback;
};

const collides = (a: DashboardGridItemPosition, b: DashboardGridItemPosition) => a.id !== b.id && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Reading order: by row, then by column. The preferred tile goes first among the tiles of its row, so that the tile being moved keeps the place it is dropped at.
 */
const byPosition =
    (preferId?: unknown) =>
    (a: DashboardGridItemPosition, b: DashboardGridItemPosition): number =>
        a.y - b.y || (preferId !== undefined && a.id !== b.id ? (a.id === preferId ? -1 : b.id === preferId ? 1 : 0) : 0) || a.x - b.x;

const sameRect = (a: Rect, b: Rect) => a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;

/**
 * Size limits of a tile in a grid of the given columns.
 */
const limits = (item: Item, columns: number) => {
    const minW = Math.min(columns, Math.max(1, toInt(item.minW, 1)));
    const maxW = Math.max(minW, Math.min(columns, toInt(item.maxW, columns)));
    const minH = Math.max(1, toInt(item.minH, 1));
    const maxH = Math.max(minH, toInt(item.maxH, Number.MAX_SAFE_INTEGER));
    return { minW, maxW, minH, maxH };
};

const clampItem = (item: Item, columns: number): Item => {
    const { minW, maxW, minH, maxH } = limits(item, columns);
    const w = Math.min(maxW, Math.max(minW, toInt(item.w, minW)));
    const h = Math.min(maxH, Math.max(minH, toInt(item.h, minH)));
    const x = Math.min(columns - w, Math.max(0, toInt(item.x, 0)));
    const y = Math.max(0, toInt(item.y, 0));
    return x === item.x && y === item.y && w === item.w && h === item.h ? item : { ...item, x, y, w, h };
};

const pushDown = (candidate: Item, placed: Item[]): Item => {
    let hit = placed.find((other) => collides(candidate, other));
    while (hit) {
        candidate = { ...candidate, y: hit.y + hit.h };
        hit = placed.find((other) => collides(candidate, other));
    }
    return candidate;
};

/**
 * Resolves the overlaps: static and pinned tiles stay, the others are pushed down, in reading order.
 */
const settle = (items: Item[], pinned: ReadonlySet<unknown>): Item[] => {
    const placed = items.filter((item) => item.static || pinned.has(item.id));
    const result = new Map<unknown, Item>(placed.map((item) => [item.id, item]));
    for (const item of items.filter((other) => !other.static && !pinned.has(other.id)).sort(byPosition())) {
        const candidate = pushDown(item, placed);
        placed.push(candidate);
        result.set(item.id, candidate);
    }
    return items.map((item) => result.get(item.id)!);
};

/**
 * Moves every tile but the static ones up, as far as it goes.
 */
const compactVertical = (items: Item[], preferId?: unknown): Item[] => {
    const placed = items.filter((item) => item.static);
    const result = new Map<unknown, Item>(placed.map((item) => [item.id, item]));
    for (const item of items.filter((other) => !other.static).sort(byPosition(preferId))) {
        let y = item.y;
        while (y > 0 && !placed.some((other) => collides({ ...item, y: y - 1 }, other))) {
            y--;
        }
        const candidate = pushDown(y === item.y ? item : { ...item, y }, placed);
        placed.push(candidate);
        result.set(item.id, candidate);
    }
    return items.map((item) => result.get(item.id)!);
};

const arrange = (items: Item[], compact: DashboardGridCompact, pinned: ReadonlySet<unknown>, preferId?: unknown) => {
    const settled = settle(items, pinned);
    return compact === 'vertical' ? compactVertical(settled, preferId) : settled;
};

const normalize = (items: Item[], columns: number, compact: DashboardGridCompact) =>
    arrange(
        items.map((item) => clampItem(item, columns)),
        compact,
        new Set()
    );

/**
 * First free place of a w x h tile, row by row from the top.
 */
const freeSpace = (items: DashboardGridItemPosition[], w: number, h: number, columns: number): { x: number; y: number } => {
    w = Math.max(1, Math.min(columns, Math.round(w)));
    h = Math.max(1, Math.round(h));
    const bottom = items.reduce((max, item) => Math.max(max, item.y + item.h), 0);
    const probeId = {};
    for (let y = 0; y <= bottom; y++) {
        for (let x = 0; x + w <= columns; x++) {
            const probe = { id: probeId as any, x, y, w, h };
            if (!items.some((item) => collides(probe, item))) {
                return { x, y };
            }
        }
    }
    return { x: 0, y: bottom };
};

/**
 * Moves a tile: the static tiles refuse it, a tile it lands on goes above it when there is room (so that tiles swap), the others are pushed down.
 */
const moveTile = (items: Item[], id: unknown, x: number, y: number, columns: number, compact: DashboardGridCompact): Item[] | null => {
    const active = items.find((item) => item.id === id);
    if (!active) return null;
    const target = clampItem({ ...active, x, y }, columns);
    if (items.some((other) => other.static && collides(target, other))) {
        return null;
    }
    let next = items.map((item) => (item.id === id ? target : item));
    for (const other of next.filter((item) => !item.static && collides(target, item)).sort(byPosition())) {
        const above = { ...other, y: Math.max(target.y - other.h, 0) };
        if (above.y < other.y && !next.some((item) => item.id !== other.id && collides(above, item))) {
            next = next.map((item) => (item.id === other.id ? above : item));
        }
    }
    return arrange(next, compact, new Set([id]), id);
};

const resizeTile = (items: Item[], id: unknown, rect: Rect, columns: number, compact: DashboardGridCompact): Item[] | null => {
    const active = items.find((item) => item.id === id);
    if (!active) return null;
    const target = clampItem({ ...active, ...rect }, columns);
    if (items.some((other) => other.static && collides(target, other))) {
        return null;
    }
    return arrange(
        items.map((item) => (item.id === id ? target : item)),
        compact,
        new Set([id]),
        id
    );
};

type PointerSession = {
    kind: 'drag' | 'resize';
    id: string | number;
    pointerId: number;
    startX: number;
    startY: number;
    origin: Item;
    base: Item[];
    handle?: DashboardGridResizeHandle;
    started: boolean;
    rtl: boolean;
    colPitch: number;
    rowPitch: number;
    element: HTMLElement;
    target: string;
    unlisten: (() => void)[];
};

/**
 * Types the context of the item template: `<ng-template [pDashboardGridItem]="layout" let-tile>` gives `tile` the type of the tiles of the layout.
 * @group Components
 */
@Directive({
    selector: 'ng-template[pDashboardGridItem]',
    standalone: true
})
export class DashboardGridItemTemplate<T = any> {
    /**
     * The layout of the grid, only used to infer the type of the tiles.
     */
    readonly pDashboardGridItem = input<DashboardGridItem<T>[] | '' | null | undefined>();

    readonly template = inject<TemplateRef<DashboardGridItemTemplateContext<T>>>(TemplateRef);

    static ngTemplateContextGuard<T>(_directive: DashboardGridItemTemplate<T>, context: unknown): context is DashboardGridItemTemplateContext<T> {
        return true;
    }
}

/**
 * DashboardGrid lays out tiles on a grid: the user drags them to move them and resizes them by their edges or with the keyboard, the other tiles make room, and the layout adapts to the width of the screen.
 * @group Components
 */
@Component({
    selector: 'p-dashboard-grid, p-dashboardgrid',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule],
    template: `
        <div
            #grid
            [class]="cx('grid')"
            role="list"
            [style.display]="'grid'"
            [style.position]="'relative'"
            [style.grid-template-columns]="'repeat(' + currentColumns() + ', minmax(0, 1fr))'"
            [style.grid-auto-rows]="rowHeight() + 'px'"
            [style.gap]="gapValue()"
            [pBind]="ptm('grid')"
        >
            @for (item of order(); track item.id) {
                @let position = renderPosition(item);
                <div
                    [class]="cx('item', { item })"
                    role="listitem"
                    [attr.id]="tileId(item)"
                    [attr.tabindex]="isFocusable(item) ? 0 : null"
                    [attr.aria-label]="labelOfItem(item)"
                    [attr.aria-describedby]="isFocusable(item) ? uid + '_instructions' : null"
                    [attr.data-p-static]="!!item.static"
                    [attr.data-p-grabbed]="isGrabbed(item)"
                    [style.grid-column]="position.x + 1 + ' / span ' + position.w"
                    [style.grid-row]="position.y + 1 + ' / span ' + position.h"
                    [style.transform]="isDragged(item) ? dragTransform() : null"
                    (pointerdown)="onTilePointerDown($event, item)"
                    (keydown)="onTileKeydown($event, item)"
                    (blur)="onTileBlur()"
                    [pBind]="ptm('item')"
                >
                    <div [class]="cx('itemContent')" [pBind]="ptm('itemContent')">
                        @if (itemTemplate()) {
                            <ng-container *ngTemplateOutlet="itemTemplate()!; context: itemContext(item, position)" />
                        } @else {
                            {{ labelOfItem(item) }}
                        }
                    </div>
                    @if (canResize(item)) {
                        @for (handle of resizeHandles(); track handle) {
                            <span [class]="cx('resizeHandle', { handle })" aria-hidden="true" [attr.data-p-handle]="handle" (pointerdown)="onResizePointerDown($event, item, handle)" [pBind]="ptm('resizeHandle')"></span>
                        }
                    }
                </div>
            }
            @if (placeholder(); as spot) {
                <div [class]="cx('placeholder')" aria-hidden="true" [style.grid-column]="spot.x + 1 + ' / span ' + spot.w" [style.grid-row]="spot.y + 1 + ' / span ' + spot.h" [pBind]="ptm('placeholder')"></div>
            }
        </div>
        @if (editing()) {
            <span class="p-hidden-accessible" [attr.id]="uid + '_instructions'">{{ labelOf('instructions') }}</span>
        }
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
    `,
    providers: [DashboardGridStyle, { provide: PARENT_INSTANCE, useExisting: DashboardGrid }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        '[attr.role]': "ariaLabel() || ariaLabelledBy() ? 'group' : undefined",
        '[attr.aria-label]': 'ariaLabel()',
        '[attr.aria-labelledby]': 'ariaLabelledBy()'
    },
    hostDirectives: [Bind]
})
export class DashboardGrid<T = any> extends BaseComponent<DashboardGridPassThrough> {
    componentName = 'DashboardGrid';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(DashboardGridStyle);

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // tiles that change place glide to it, unless the user prefers reduced motion (browser only)
        afterRenderEffect({
            mixedReadWrite: () => {
                this.view();
                this.order();
                untracked(() => this.animateTiles());
            }
        });

        // the drag handles of the templates get the grab cursor and keep touch scrolling out of the way
        afterRenderEffect({
            write: () => {
                const selector = this.dragHandle();
                const editing = this.editing();
                this.order();
                untracked(() => this.markHandles(selector, editing));
            }
        });

        effect(() => {
            const width = this.width();
            const event: DashboardGridBreakpointChangeEvent = { breakpoint: this.activeBreakpoint()?.name ?? null, columns: this.currentColumns(), stacked: this.stacked() };
            const key = `${event.breakpoint}|${event.columns}|${event.stacked}`;
            if (width === null || key === this.breakpointKey) {
                return;
            }
            const first = this.breakpointKey === undefined;
            this.breakpointKey = key;
            untracked(() => {
                if (this.mode()) this.cancelInteraction(false);
                if (!first || event.breakpoint !== null || event.stacked) this.onBreakpointChange.emit(event);
            });
        });

        // edit mode turned off during a move: the move is cancelled
        effect(() => {
            if (!this.editing() && untracked(() => this.mode())) {
                untracked(() => this.cancelInteraction(false));
            }
        });
    }

    onAfterViewInit() {
        if (!isPlatformBrowser(this.platformId) || typeof ResizeObserver === 'undefined') {
            return;
        }
        // the grid is measured rather than the host: it is a block even when the host has no style (unstyled)
        const grid = this.gridViewChild()?.nativeElement ?? (this.el.nativeElement as HTMLElement);
        this.resizeObserver = new ResizeObserver((entries) => {
            const width = Math.round(entries[0]?.contentRect.width ?? grid.clientWidth);
            if (width !== this.width()) {
                this.width.set(width);
            }
        });
        this.resizeObserver.observe(grid);
    }

    onDestroy() {
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
        this.endPointer();
    }

    /******************** Inputs ********************/

    /**
     * Tiles of the grid with their positions, in grid cells. The grid updates it with a new array when the user moves or resizes a tile at the base breakpoint, so it can be bound two-way with `[(layout)]`.
     * @defaultValue []
     * @group Props
     */
    readonly layout = model<DashboardGridItem<T>[]>([]);
    /**
     * Positions of the tiles at each breakpoint, by breakpoint name. A breakpoint without a layout is computed from the base layout, scaled to its columns. Edits made at a breakpoint are saved here, so it can be bound two-way with `[(layouts)]`.
     * @defaultValue {}
     * @group Props
     */
    readonly layouts = model<Record<string, DashboardGridItemPosition[]>>({});
    /**
     * Number of columns of the base layout.
     * @defaultValue 12
     * @group Props
     */
    readonly columns = input<number, unknown>(12, { transform: (value: unknown) => Math.max(1, numberAttribute(value, 12)) });
    /**
     * Height of a row, in pixels.
     * @defaultValue 80
     * @group Props
     */
    readonly rowHeight = input<number, unknown>(80, { transform: (value: unknown) => Math.max(1, numberAttribute(value, 80)) });
    /**
     * Space between the tiles, in pixels or as a CSS length. Defaults to the gap design token.
     * @group Props
     */
    readonly gap = input<number | string | undefined>();
    /**
     * Whether the tiles can be moved and resized.
     * @defaultValue false
     * @group Props
     */
    readonly editable = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Vertical compaction moves the tiles up to fill the gaps; none leaves them where they are dropped.
     * @defaultValue 'vertical'
     * @group Props
     */
    readonly compact = input<DashboardGridCompact>('vertical');
    /**
     * CSS selector of the element of a tile that starts a drag, such as `.drag-handle`. Without it, the whole tile drags, except its buttons, links and form fields.
     * @group Props
     */
    readonly dragHandle = input<string | undefined>();
    /**
     * Sides and corners of a tile that resize it.
     * @defaultValue ['se']
     * @group Props
     */
    readonly resizeHandles = input<DashboardGridResizeHandle[]>(['se']);
    /**
     * Breakpoints of the grid: at or below its maxWidth, in pixels of the grid width, a breakpoint gives the number of columns. The smallest matching breakpoint applies.
     * @group Props
     */
    readonly breakpoints = input<DashboardGridBreakpoint[] | undefined>();
    /**
     * Width of the grid, in pixels, below which the tiles are stacked in a single column in reading order, and can not be edited. 0 never stacks.
     * @defaultValue 576
     * @group Props
     */
    readonly stackBelow = input<number, unknown>(576, { transform: (value: unknown) => numberAttribute(value, 576) });
    /**
     * Name of the field, or a function, that gives the name of a tile: shown by the default tile, used as its accessible name and in the announcements.
     * @defaultValue 'label'
     * @group Props
     */
    readonly itemLabel = input<string | ((item: DashboardGridItem<T>) => string)>('label');
    /**
     * Texts of the component. They win over the `dashboardGrid` section of the translation; missing keys keep the translated or default text.
     * @group Props
     */
    readonly labels = input<Partial<DashboardGridLabels> | undefined>();
    /**
     * Accessible name of the grid.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the grid.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when a tile is moved, resized, added or removed, after layout or layouts is updated.
     * @param {DashboardGridLayoutChangeEvent} event - Custom layout change event.
     * @group Emits
     */
    readonly onLayoutChange = output<DashboardGridLayoutChangeEvent<T>>();
    /**
     * Callback to invoke when a tile starts to move, with the pointer or when it is picked up with the keyboard.
     * @param {DashboardGridItemEvent} event - Custom item event.
     * @group Emits
     */
    readonly onDragStart = output<DashboardGridItemEvent<T>>();
    /**
     * Callback to invoke when a moved tile is dropped or its move is cancelled.
     * @param {DashboardGridItemEvent} event - Custom item event.
     * @group Emits
     */
    readonly onDragEnd = output<DashboardGridItemEvent<T>>();
    /**
     * Callback to invoke when a tile starts to be resized with the pointer.
     * @param {DashboardGridItemEvent} event - Custom item event.
     * @group Emits
     */
    readonly onResizeStart = output<DashboardGridItemEvent<T>>();
    /**
     * Callback to invoke when a resize with the pointer ends.
     * @param {DashboardGridItemEvent} event - Custom item event.
     * @group Emits
     */
    readonly onResizeEnd = output<DashboardGridItemEvent<T>>();
    /**
     * Callback to invoke when the grid changes breakpoint, number of columns or stacked mode as its width changes.
     * @param {DashboardGridBreakpointChangeEvent} event - Custom breakpoint change event.
     * @group Emits
     */
    readonly onBreakpointChange = output<DashboardGridBreakpointChangeEvent>();

    /******************** Templates ********************/

    /**
     * Custom content of a tile.
     * @param {DashboardGridItemTemplateContext} context - tile context.
     * @group Templates
     */
    readonly itemTemplateRef = contentChild<TemplateRef<DashboardGridItemTemplateContext<T>>>('item', { descendants: false });

    readonly itemTemplateDirective = contentChild(DashboardGridItemTemplate, { descendants: false });

    readonly itemTemplate = computed(() => this.itemTemplateDirective()?.template ?? this.itemTemplateRef());

    /******************** State ********************/

    /**
     * Width of the grid, measured in the browser; null on the server and before the first measure.
     */
    readonly width = signal<number | null>(null);

    readonly mode = signal<'drag' | 'resize' | 'keyboard' | null>(null);

    readonly activeId = signal<string | number | null>(null);

    /**
     * Layout shown while a tile moves, before it is committed.
     */
    readonly preview = signal<Item[] | null>(null);

    readonly dragOffset = signal<{ x: number; y: number } | null>(null);

    readonly announcement = signal('');

    readonly gridViewChild = viewChild<ElementRef<HTMLElement>>('grid');

    readonly uid = uuid('pn_id_');

    /**
     * The texts in use: the `labels` input, then the `dashboardGrid` section of the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<DashboardGridLabels>('dashboardGrid', DASHBOARDGRID_DEFAULT_LABELS, this.labels);

    /** Locale of the plural forms of the texts: the locale of the configuration, then `LOCALE_ID`. */
    private readonly textLocale = injectLocale();

    readonly activeBreakpoint = computed<DashboardGridBreakpoint | null>(() => {
        const width = this.width();
        const breakpoints = this.breakpoints();
        if (width === null || !breakpoints?.length) return null;
        return [...breakpoints].sort((a, b) => a.maxWidth - b.maxWidth).find((breakpoint) => width <= breakpoint.maxWidth) ?? null;
    });

    readonly stacked = computed(() => {
        const width = this.width();
        const below = this.stackBelow();
        return width !== null && below > 0 && width < below;
    });

    readonly currentColumns = computed(() => (this.stacked() ? 1 : Math.max(1, Math.round(this.activeBreakpoint()?.columns ?? this.columns()))));

    readonly editing = computed(() => this.editable() && !this.stacked());

    /**
     * Layout of the base columns, cleaned: sizes within limits, no overlap, compacted.
     */
    readonly baseLayout = computed<Item[]>(() => normalize(this.layout() ?? [], this.columns(), this.compact()));

    /**
     * Layout of the current width, as committed.
     */
    readonly committed = computed<Item[]>(() => {
        const base = this.baseLayout();
        const compact = this.compact();
        if (this.stacked()) {
            let y = 0;
            return [...base].sort(byPosition()).map((item) => {
                const placed = { ...item, x: 0, y, w: 1 };
                y += item.h;
                return placed;
            });
        }
        const breakpoint = this.activeBreakpoint();
        if (!breakpoint) {
            return base;
        }
        const columns = this.currentColumns();
        const positions = this.layouts()?.[breakpoint.name];
        if (positions?.length) {
            const byId = new Map(positions.map((position) => [position.id, position]));
            const known: Item[] = [];
            const unknown: Item[] = [];
            for (const item of base) {
                const position = byId.get(item.id);
                if (position) known.push(clampItem({ ...item, x: position.x, y: position.y, w: position.w, h: position.h }, columns));
                else unknown.push(item);
            }
            const arranged = arrange(known, compact, new Set());
            for (const item of unknown) {
                const sized = clampItem({ ...item, x: 0, y: 0 }, columns);
                const spot = freeSpace(arranged, sized.w, sized.h, columns);
                arranged.push({ ...sized, ...spot });
            }
            return base.map((item) => arranged.find((other) => other.id === item.id)!);
        }
        const ratio = columns / this.columns();
        return normalize(
            base.map((item) => ({ ...item, x: Math.round(item.x * ratio), w: Math.max(1, Math.round(item.w * ratio)) })),
            columns,
            compact
        );
    });

    /**
     * Layout as displayed: the committed one, or the preview of a move.
     */
    readonly view = computed<Item[]>(() => this.preview() ?? this.committed());

    readonly viewById = computed(() => new Map(this.view().map((item) => [item.id, item])));

    /**
     * Tiles in reading order. It follows the committed layout only, so that a tile being moved keeps its place in the DOM, its focus and its pointer capture.
     */
    readonly order = computed<Item[]>(() => [...this.committed()].sort(byPosition()));

    readonly placeholder = computed<Rect | null>(() => (this.mode() === 'drag' ? (this.viewById().get(this.activeId()!) ?? null) : null));

    readonly dragTransform = computed(() => {
        const offset = this.dragOffset();
        return offset ? `translate3d(${offset.x}px, ${offset.y}px, 0)` : null;
    });

    readonly gapValue = computed(() => {
        const gap = this.gap();
        return gap == null || gap === '' ? null : typeof gap === 'number' || /^\d+(\.\d+)?$/.test(gap) ? `${gap}px` : gap;
    });

    readonly dataP = computed(() =>
        this.cn({
            editable: this.editing(),
            dragging: this.mode() === 'drag',
            resizing: this.mode() === 'resize',
            stacked: this.stacked()
        })
    );

    private resizeObserver?: ResizeObserver;

    private breakpointKey?: string;

    private pointer?: PointerSession;

    private keyboardOrigin: Item[] | null = null;

    private refocusing = false;

    private announceToggle = false;

    private positions = new Map<unknown, { key: string; left: number; top: number }>();

    private domIds = new Map<unknown, string>();

    private idCounter = 0;

    /******************** Template helpers ********************/

    labelOf(key: keyof DashboardGridLabels): string {
        return this.mergedLabels()[key];
    }

    /** Fills a text with named values, also given by position as `{0}`, `{1}`... in their order, with the plural rules of the locale. */
    private message(key: keyof DashboardGridLabels, values: Record<string, string | number>): string {
        return formatMessage(this.labelOf(key), { ...Object.values(values), ...values }, this.textLocale());
    }

    labelOfItem(item: DashboardGridItem<T>): string {
        const field = this.itemLabel();
        const value = typeof field === 'function' ? field(item) : resolveFieldData(item, field);
        return value == null || value === '' ? String(item.id) : String(value);
    }

    tileId(item: DashboardGridItem<T>): string {
        let id = this.domIds.get(item.id);
        if (!id) {
            id = `${this.uid}_tile_${++this.idCounter}`;
            this.domIds.set(item.id, id);
        }
        return id;
    }

    canDrag(item: DashboardGridItem<T>): boolean {
        return this.editing() && !item.static && item.draggable !== false;
    }

    canResize(item: DashboardGridItem<T>): boolean {
        return this.editing() && !item.static && item.resizable !== false;
    }

    isFocusable(item: DashboardGridItem<T>): boolean {
        return this.canDrag(item) || this.canResize(item);
    }

    isGrabbed(item: DashboardGridItem<T>): boolean {
        return this.mode() === 'keyboard' && this.activeId() === item.id;
    }

    isDragged(item: DashboardGridItem<T>): boolean {
        return this.mode() === 'drag' && this.activeId() === item.id;
    }

    isResized(item: DashboardGridItem<T>): boolean {
        return this.mode() === 'resize' && this.activeId() === item.id;
    }

    /**
     * Where a tile is drawn: the dragged tile stays at its origin and follows the pointer with a transform, the others take their place in the view.
     */
    renderPosition(item: DashboardGridItem<T>): Rect {
        if (this.isDragged(item)) {
            return item;
        }
        return this.viewById().get(item.id) ?? item;
    }

    itemContext(item: DashboardGridItem<T>, position: Rect): DashboardGridItemTemplateContext<T> {
        return {
            $implicit: item,
            item,
            position: { id: item.id, x: position.x, y: position.y, w: position.w, h: position.h },
            editable: this.editing(),
            grabbed: this.isGrabbed(item),
            dragging: this.isDragged(item),
            resizing: this.isResized(item)
        };
    }

    /******************** Public API ********************/

    /**
     * First free place, in the layout as displayed, for a tile of w columns and h rows.
     * @param {number} w - width of the tile, in columns.
     * @param {number} h - height of the tile, in rows.
     * @group Method
     */
    findFreeSpace(w: number, h: number): { x: number; y: number } {
        return freeSpace(this.committed(), w, h, this.currentColumns());
    }

    /**
     * Adds a tile. Without a position, or when its place is taken, it goes to the first free space. It is also placed in every layout of layouts.
     * @param {DashboardGridNewItem} item - tile to add.
     * @returns the tile as added, or null when a tile has the same id.
     * @group Method
     */
    addItem(item: DashboardGridNewItem<T>): DashboardGridItem<T> | null {
        const current = this.layout() ?? [];
        if (current.some((other) => other.id === item.id)) {
            return null;
        }
        const columns = this.columns();
        const base = this.baseLayout();
        const sized = clampItem({ ...item, x: item.x ?? 0, y: item.y ?? 0 } as Item, columns);
        const free = item.x != null && item.y != null && !base.some((other) => collides(sized, other));
        const spot = free ? { x: sized.x, y: sized.y } : freeSpace(base, sized.w, sized.h, columns);
        const added: DashboardGridItem<T> = { ...(item as DashboardGridItem<T>), x: spot.x, y: spot.y, w: sized.w, h: sized.h };
        this.layout.set([...current, added]);
        const layouts = this.layouts() ?? {};
        const names = Object.keys(layouts);
        if (names.length) {
            const next: Record<string, DashboardGridItemPosition[]> = {};
            for (const name of names) {
                const breakpointColumns = this.breakpoints()?.find((breakpoint) => breakpoint.name === name)?.columns ?? columns;
                const positions = layouts[name] ?? [];
                const fitted = clampItem({ ...added }, breakpointColumns);
                const place = freeSpace(positions, fitted.w, fitted.h, breakpointColumns);
                next[name] = [...positions, { id: added.id, x: place.x, y: place.y, w: fitted.w, h: fitted.h }];
            }
            this.layouts.set(next);
        }
        const shown = this.viewById().get(added.id) ?? added;
        this.emitChange('add', added);
        this.announce(this.message('added', { label: this.labelOfItem(added), column: shown.x + 1, row: shown.y + 1 }));
        return added;
    }

    /**
     * Removes a tile from layout and from every layout of layouts.
     * @param {string | number} id - identifier of the tile.
     * @returns whether a tile was removed.
     * @group Method
     */
    removeItem(id: string | number): boolean {
        const current = this.layout() ?? [];
        const item = current.find((other) => other.id === id);
        if (!item) {
            return false;
        }
        if (this.activeId() === id && this.mode()) {
            this.cancelInteraction(false);
        }
        this.layout.set(current.filter((other) => other.id !== id));
        const layouts = this.layouts() ?? {};
        if (Object.keys(layouts).length) {
            const next: Record<string, DashboardGridItemPosition[]> = {};
            for (const name of Object.keys(layouts)) {
                next[name] = (layouts[name] ?? []).filter((position) => position.id !== id);
            }
            this.layouts.set(next);
        }
        this.emitChange('remove', item);
        this.announce(this.message('removed', { label: this.labelOfItem(item) }));
        return true;
    }

    /******************** Pointer ********************/

    onTilePointerDown(event: PointerEvent, item: DashboardGridItem<T>) {
        if (!this.canDrag(item) || event.button !== 0 || this.pointer || !event.isPrimary) {
            return;
        }
        const tile = event.currentTarget as HTMLElement;
        const target = event.target as HTMLElement | null;
        if (target?.closest?.('[data-p-handle]')) {
            return;
        }
        const selector = this.dragHandle();
        if (selector) {
            const handle = target?.closest?.(selector);
            if (!handle || !tile.contains(handle)) return;
        } else {
            const interactive = target?.closest?.('button, a[href], input, select, textarea, label, [contenteditable=""], [contenteditable="true"], [role="button"], [role="slider"], [role="link"]');
            if (interactive && interactive !== tile && tile.contains(interactive)) return;
        }
        this.startPointer(event, item, 'drag', tile);
    }

    onResizePointerDown(event: PointerEvent, item: DashboardGridItem<T>, handle: DashboardGridResizeHandle) {
        if (!this.canResize(item) || event.button !== 0 || this.pointer || !event.isPrimary) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        const tile = (event.currentTarget as HTMLElement).parentElement as HTMLElement;
        this.startPointer(event, item, 'resize', tile, handle);
    }

    private startPointer(event: PointerEvent, item: DashboardGridItem<T>, kind: 'drag' | 'resize', element: HTMLElement, handle?: DashboardGridResizeHandle) {
        if (this.mode() === 'keyboard') {
            this.cancelInteraction(false);
        }
        const base = this.committed();
        const origin = base.find((other) => other.id === item.id);
        const grid = this.gridViewChild()?.nativeElement;
        if (!origin || !grid) return;
        const style = getComputedStyle(grid);
        const columns = this.currentColumns();
        const colGap = parseFloat(style.columnGap) || 0;
        const rowGap = parseFloat(style.rowGap) || 0;
        const inner = grid.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);
        const colWidth = (inner - colGap * (columns - 1)) / columns;
        const session: PointerSession = {
            kind,
            id: item.id,
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            origin,
            base,
            handle,
            started: false,
            rtl: style.direction === 'rtl',
            colPitch: Math.max(1, colWidth + colGap),
            rowPitch: Math.max(1, this.rowHeight() + rowGap),
            element,
            target: `${origin.x},${origin.y},${origin.w},${origin.h}`,
            unlisten: []
        };
        this.pointer = session;
        // listened on the document rather than captured, so that a simple click still reaches the content of the tile
        session.unlisten.push(
            this.renderer.listen(this.document, 'pointermove', (e: PointerEvent) => this.onPointerMove(e)),
            this.renderer.listen(this.document, 'pointerup', (e: PointerEvent) => this.onPointerUp(e)),
            this.renderer.listen(this.document, 'pointercancel', (e: PointerEvent) => this.onPointerCancel(e)),
            this.renderer.listen(this.document, 'keydown', (e: KeyboardEvent) => {
                if (e.key === 'Escape' && this.pointer?.started) {
                    e.preventDefault();
                    this.finishPointer(false, e);
                }
            })
        );
        if (kind === 'resize') {
            this.beginPointer(session, event);
        }
    }

    private beginPointer(session: PointerSession, event: Event) {
        session.started = true;
        this.activeId.set(session.id);
        this.mode.set(session.kind);
        this.preview.set(session.base);
        const item = this.publicItem(session.origin);
        if (session.kind === 'drag') {
            this.dragOffset.set({ x: 0, y: 0 });
            this.onDragStart.emit({ item, originalEvent: event });
        } else {
            this.onResizeStart.emit({ item, originalEvent: event });
        }
    }

    onPointerMove(event: PointerEvent) {
        const session = this.pointer;
        if (!session || event.pointerId !== session.pointerId) return;
        const dx = event.clientX - session.startX;
        const dy = event.clientY - session.startY;
        if (!session.started) {
            if (Math.hypot(dx, dy) < 4) return;
            this.beginPointer(session, event);
        }
        event.preventDefault();
        const logicalDx = session.rtl ? -dx : dx;
        const columns = Math.round(logicalDx / session.colPitch);
        const rows = Math.round(dy / session.rowPitch);
        const origin = session.origin;
        const compact = this.compact();
        const gridColumns = this.currentColumns();
        if (session.kind === 'drag') {
            this.dragOffset.set({ x: dx, y: dy });
            const x = Math.max(0, Math.min(gridColumns - origin.w, origin.x + columns));
            const y = Math.max(0, origin.y + rows);
            const key = `${x},${y}`;
            if (key === session.target) return;
            session.target = key;
            const next = moveTile(session.base, session.id, x, y, gridColumns, compact);
            if (next) this.preview.set(next);
            return;
        }
        const rect = this.resizedRect(origin, session.handle!, columns, rows, gridColumns);
        const key = `${rect.x},${rect.y},${rect.w},${rect.h}`;
        if (key === session.target) return;
        session.target = key;
        const next = resizeTile(session.base, session.id, rect, gridColumns, compact);
        if (next) this.preview.set(next);
    }

    onPointerUp(event: PointerEvent) {
        if (!this.pointer || event.pointerId !== this.pointer.pointerId) return;
        this.finishPointer(true, event);
    }

    onPointerCancel(event: PointerEvent) {
        if (!this.pointer || event.pointerId !== this.pointer.pointerId) return;
        this.finishPointer(false, event);
    }

    private finishPointer(commit: boolean, event: Event) {
        const session = this.pointer;
        if (!session) return;
        this.endPointer();
        if (!session.started) return;
        const preview = this.preview();
        const offset = this.dragOffset();
        if (session.kind === 'drag' && offset) {
            // the dropped tile glides from where it was released
            this.positions.set(session.id, { key: 'dropped', left: session.element.offsetLeft + offset.x, top: session.element.offsetTop + offset.y });
        }
        this.preview.set(null);
        this.dragOffset.set(null);
        this.mode.set(null);
        this.activeId.set(null);
        if (commit && preview && this.changed(preview, session.base)) {
            this.commit(preview, session.kind === 'drag' ? 'move' : 'resize', session.id);
        }
        const item = this.publicItem(this.committed().find((other) => other.id === session.id) ?? session.origin);
        if (session.kind === 'drag') this.onDragEnd.emit({ item, originalEvent: event });
        else this.onResizeEnd.emit({ item, originalEvent: event });
    }

    private endPointer() {
        const session = this.pointer;
        if (!session) return;
        this.pointer = undefined;
        session.unlisten.forEach((unlisten) => unlisten());
    }

    /**
     * New position of a tile resized by a handle moved by the given columns and rows, within its limits and the grid.
     */
    private resizedRect(origin: Item, handle: DashboardGridResizeHandle, columns: number, rows: number, gridColumns: number): Rect {
        const { minW, maxW, minH, maxH } = limits(origin, gridColumns);
        let { x, y, w, h } = origin;
        if (handle.includes('e')) {
            w = Math.max(minW, Math.min(maxW, gridColumns - origin.x, origin.w + columns));
        }
        if (handle.includes('w')) {
            w = Math.max(minW, Math.min(maxW, origin.x + origin.w, origin.w - columns));
            x = origin.x + origin.w - w;
        }
        if (handle.includes('s')) {
            h = Math.max(minH, Math.min(maxH, origin.h + rows));
        }
        if (handle.includes('n')) {
            h = Math.max(minH, Math.min(maxH, origin.y + origin.h, origin.h - rows));
            y = origin.y + origin.h - h;
        }
        return { x, y, w, h };
    }

    /******************** Keyboard ********************/

    onTileKeydown(event: KeyboardEvent, item: DashboardGridItem<T>) {
        if (event.target !== event.currentTarget) {
            return;
        }
        const key = event.key;
        if (!this.isGrabbed(item)) {
            if ((key === ' ' || key === 'Enter') && this.isFocusable(item) && !this.mode()) {
                event.preventDefault();
                this.pickUp(item, event);
            }
            return;
        }
        switch (key) {
            case 'ArrowUp':
            case 'ArrowDown':
            case 'ArrowLeft':
            case 'ArrowRight':
                if (event.shiftKey) this.keyboardResize(item, key);
                else this.keyboardMove(item, key);
                break;
            case ' ':
            case 'Enter':
                this.drop(event);
                break;
            case 'Escape':
                this.cancelInteraction(true, event);
                break;
            default:
                return;
        }
        event.preventDefault();
        event.stopPropagation();
    }

    onTileBlur() {
        if (this.mode() === 'keyboard' && !this.refocusing) {
            this.cancelInteraction(true);
        }
    }

    private pickUp(item: DashboardGridItem<T>, event: Event) {
        const origin = this.committed();
        const current = origin.find((other) => other.id === item.id);
        if (!current) return;
        this.keyboardOrigin = origin;
        this.preview.set(origin);
        this.activeId.set(item.id);
        this.mode.set('keyboard');
        this.announce(this.message('pickedUp', { label: this.labelOfItem(item), column: current.x + 1, row: current.y + 1, width: current.w, height: current.h }));
        this.onDragStart.emit({ item: this.publicItem(current), originalEvent: event });
    }

    private keyboardMove(item: DashboardGridItem<T>, key: string) {
        const origin = this.keyboardOrigin!;
        const current = this.viewById().get(item.id)!;
        const columns = this.currentColumns();
        const compact = this.compact();
        let result: Item[] | null = null;
        if (this.canDrag(item)) {
            if (key === 'ArrowLeft' || key === 'ArrowRight') {
                const step = this.horizontalStep(key);
                for (let x = current.x + step; x >= 0 && x + current.w <= columns; x += step) {
                    result = moveTile(origin, item.id, x, current.y, columns, compact);
                    if (result) break;
                }
            } else {
                const step = key === 'ArrowUp' ? -1 : 1;
                const bottom = origin.reduce((max, other) => Math.max(max, other.y + other.h), 0);
                for (let y = current.y + step; y >= 0 && y <= bottom; y += step) {
                    const next = moveTile(origin, item.id, current.x, y, columns, compact);
                    const moved = next?.find((other) => other.id === item.id);
                    if (moved && (step > 0 ? moved.y > current.y : moved.y < current.y)) {
                        result = next;
                        break;
                    }
                }
            }
        }
        const moved = result?.find((other) => other.id === item.id);
        if (!result || !moved || (moved.x === current.x && moved.y === current.y)) {
            this.announce(this.message('blocked', { label: this.labelOfItem(item) }));
            return;
        }
        this.preview.set(result);
        this.announce(this.message('moved', { label: this.labelOfItem(item), column: moved.x + 1, row: moved.y + 1 }));
    }

    private keyboardResize(item: DashboardGridItem<T>, key: string) {
        const origin = this.keyboardOrigin!;
        const current = this.viewById().get(item.id)!;
        const columns = this.currentColumns();
        const rect: Rect = { x: current.x, y: current.y, w: current.w, h: current.h };
        if (key === 'ArrowLeft' || key === 'ArrowRight') rect.w += this.horizontalStep(key);
        else rect.h += key === 'ArrowDown' ? 1 : -1;
        const { minW, maxW, minH, maxH } = limits(current, columns);
        const fits = rect.w >= minW && rect.w <= maxW && rect.h >= minH && rect.h <= maxH && rect.x + rect.w <= columns;
        const result = this.canResize(item) && fits ? resizeTile(origin, item.id, rect, columns, this.compact()) : null;
        const resized = result?.find((other) => other.id === item.id);
        if (!result || !resized || (resized.w === current.w && resized.h === current.h)) {
            this.announce(this.message('sizeLimit', { label: this.labelOfItem(item) }));
            return;
        }
        this.preview.set(result);
        this.announce(this.message('resized', { label: this.labelOfItem(item), width: resized.w, height: resized.h }));
    }

    private drop(event: Event) {
        const id = this.activeId();
        const origin = this.keyboardOrigin;
        const preview = this.preview();
        const before = origin?.find((other) => other.id === id);
        const after = preview?.find((other) => other.id === id);
        this.keyboardOrigin = null;
        this.preview.set(null);
        this.mode.set(null);
        this.activeId.set(null);
        if (!origin || !preview || !before || !after) return;
        if (this.changed(preview, origin)) {
            this.refocusing = true;
            this.commit(preview, before.w !== after.w || before.h !== after.h ? 'resize' : 'move', id);
            this.focusAfterRender(id);
        }
        const item = this.publicItem(this.committed().find((other) => other.id === id) ?? after);
        this.announce(this.message('dropped', { label: this.labelOfItem(item), column: after.x + 1, row: after.y + 1, width: after.w, height: after.h }));
        this.onDragEnd.emit({ item, originalEvent: event });
    }

    private cancelInteraction(announce: boolean, event?: Event) {
        const mode = this.mode();
        const id = this.activeId();
        if (this.pointer) {
            this.finishPointer(false, event ?? new Event('cancel'));
            return;
        }
        if (mode !== 'keyboard') return;
        const origin = this.keyboardOrigin;
        this.keyboardOrigin = null;
        this.preview.set(null);
        this.mode.set(null);
        this.activeId.set(null);
        const before = origin?.find((other) => other.id === id);
        if (!before) return;
        if (announce) {
            this.announce(this.message('cancelled', { label: this.labelOfItem(before), column: before.x + 1, row: before.y + 1 }));
        }
        this.onDragEnd.emit({ item: this.publicItem(before), originalEvent: event });
    }

    private horizontalStep(key: string): number {
        const grid = this.gridViewChild()?.nativeElement ?? (this.el.nativeElement as HTMLElement);
        const rtl = typeof getComputedStyle === 'function' && getComputedStyle(grid).direction === 'rtl';
        const step = key === 'ArrowLeft' ? -1 : 1;
        return rtl ? -step : step;
    }

    private focusAfterRender(id: unknown) {
        afterNextRender(
            () => {
                const domId = this.domIds.get(id);
                if (domId) (this.el.nativeElement as HTMLElement).querySelector<HTMLElement>(`[id="${domId}"]`)?.focus();
                this.refocusing = false;
            },
            { injector: this.injector }
        );
    }

    /******************** Model ********************/

    private changed(next: Item[], previous: Item[]): boolean {
        const byId = new Map(previous.map((item) => [item.id, item]));
        return next.some((item) => {
            const before = byId.get(item.id);
            return !before || !sameRect(before, item);
        });
    }

    /**
     * Tile as the application knows it: its object from layout, with the position it has at the current width.
     */
    private publicItem(item: Item): DashboardGridItem<T> {
        const original = (this.layout() ?? []).find((other) => other.id === item.id) ?? item;
        return sameRect(original, item) ? original : { ...original, x: item.x, y: item.y, w: item.w, h: item.h };
    }

    private commit(next: Item[], action: DashboardGridChangeAction, id: unknown) {
        const breakpoint = this.activeBreakpoint();
        if (breakpoint) {
            this.layouts.set({ ...(this.layouts() ?? {}), [breakpoint.name]: next.map(({ id, x, y, w, h }) => ({ id, x, y, w, h })) });
        } else {
            const byId = new Map(next.map((item) => [item.id, item]));
            this.layout.set(
                (this.layout() ?? []).map((original) => {
                    const placed = byId.get(original.id);
                    return !placed || sameRect(original, placed) ? original : { ...original, x: placed.x, y: placed.y, w: placed.w, h: placed.h };
                })
            );
        }
        const item = this.committed().find((other) => other.id === id);
        if (item) this.emitChange(action, this.publicItem(item));
    }

    private emitChange(action: DashboardGridChangeAction, item: DashboardGridItem<T>) {
        this.onLayoutChange.emit({
            layout: this.committed().map((other) => this.publicItem(other)),
            breakpoint: this.activeBreakpoint()?.name ?? null,
            columns: this.currentColumns(),
            action,
            item
        });
    }

    private announce(message: string) {
        this.announceToggle = !this.announceToggle;
        this.announcement.set(this.announceToggle ? message : message + ' ');
    }

    /******************** Rendering ********************/

    private reducedMotion(): boolean {
        const view = this.document.defaultView;
        return !view?.matchMedia || view.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    private animateTiles() {
        const grid = this.gridViewChild()?.nativeElement;
        if (!grid) return;
        const animate = !this.reducedMotion();
        const draggedId = this.mode() === 'drag' ? this.activeId() : undefined;
        const seen = new Set<unknown>();
        for (const item of this.order()) {
            const element = this.domIds.has(item.id) ? grid.querySelector<HTMLElement>(`[id="${this.domIds.get(item.id)}"]`) : null;
            if (!element) continue;
            seen.add(item.id);
            const position = this.renderPosition(item);
            const key = `${position.x},${position.y},${position.w},${position.h}`;
            const left = element.offsetLeft;
            const top = element.offsetTop;
            const previous = this.positions.get(item.id);
            this.positions.set(item.id, { key, left, top });
            if (!animate || !previous || previous.key === key || item.id === draggedId || typeof element.animate !== 'function') continue;
            const dx = previous.left - left;
            const dy = previous.top - top;
            if (dx || dy) {
                element.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
            }
        }
        for (const id of [...this.positions.keys()]) {
            if (!seen.has(id)) this.positions.delete(id);
        }
    }

    private markHandles(selector: string | undefined, editing: boolean) {
        const grid = this.gridViewChild()?.nativeElement;
        if (!grid) return;
        grid.querySelectorAll('[data-p-drag-handle]').forEach((element) => element.removeAttribute('data-p-drag-handle'));
        if (!selector || !editing) return;
        try {
            grid.querySelectorAll(selector).forEach((element) => element.setAttribute('data-p-drag-handle', ''));
        } catch {
            // an invalid selector marks nothing
        }
    }
}

@NgModule({
    imports: [DashboardGrid, DashboardGridItemTemplate, SharedModule],
    exports: [DashboardGrid, DashboardGridItemTemplate, SharedModule]
})
export class DashboardGridModule {}
