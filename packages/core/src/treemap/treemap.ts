import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    DestroyRef,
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
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { formatMessage, injectLabels, injectLocale, injectTextMatcher } from '@exhaustive-ui/core/config';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import type { TreemapColorMode, TreemapDrillEvent, TreemapLabels, TreemapNode, TreemapNodeEvent, TreemapPassThrough, TreemapTextTone, TreemapTileTemplateContext } from '@exhaustive-ui/core/types/treemap';
import { buildTreemapHierarchy, fillTreemapText, findTreemapItem, layoutTreemap, mirrorRect, parseTreemapColor, TreemapItem, treemapPath, TreemapRect, treemapScaleStep, treemapTextTone } from './treemap.utils';
import { TreemapStyle } from './style/treemapstyle';

/**
 * Default texts of Treemap. `{name}` placeholders are replaced by the values, and ICU plural messages choose the form for the count.
 * @group Constants
 */
export const TREEMAP_DEFAULT_LABELS: TreemapLabels = {
    treemap: 'Treemap',
    root: 'All',
    breadcrumb: 'Levels of {label}',
    share: '{percent} of {parent}',
    view: '{label}, {count, plural, one {# item} other {# items}}',
    list: 'Treemap data',
    empty: 'No data'
};

/** Number of steps of the group palette and of the value scale; the theme defines their colors. */
const PALETTE_SIZE = 6;
const SCALE_STEPS = 7;

/** Size of the drawing before it is measured, on the server for example. */
const DEFAULT_SIZE = { width: 640, height: 384 };

/** Smallest tile, in pixels, that displays its label, and its value under it. */
const LABEL_MIN_WIDTH = 32;
const LABEL_MIN_HEIGHT = 18;
const VALUE_MIN_HEIGHT = 36;
const HEADER_VALUE_MIN_WIDTH = 96;

/** Duration of the drill transitions, a bit longer than the default `treemap.transition.duration` token. */
const TRANSITION_TIME = 600;

/** A tile as the template draws it. */
export interface TreemapTile {
    key: string;
    item: TreemapItem;
    rect: TreemapRect;
    left: number;
    top: number;
    width: number;
    height: number;
    level: number;
    posinset: number;
    setsize: number;
    parentKey: string | null;
    expanded: boolean | null;
    group: boolean;
    palette: number | null;
    scale: number | null;
    neutral: boolean;
    /** How many steps the tile moves away from its text color, 0 to 3, to stand apart from its larger siblings. */
    shade: number;
    background: string | null;
    tone: TreemapTextTone | null;
    selected: boolean;
    entering: boolean;
    showLabel: boolean;
    showValue: boolean;
    ariaLabel: string;
    context: TreemapTileTemplateContext;
}

interface TreemapCrumb {
    key: string;
    item: TreemapItem | null;
    label: string;
}

interface TreemapTooltipState {
    key: string;
    x: number;
    y: number;
}

/**
 * Treemap displays a hierarchy as nested rectangles whose areas are proportional to their values, with drill down, a breadcrumb, colors by group or by value and a tooltip. It is a tree for assistive technologies and the keyboard.
 * @group Components
 */
@Component({
    selector: 'p-treemap',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule],
    template: `
        @if (breadcrumbVisible()) {
            <nav [class]="cx('breadcrumb')" [attr.aria-label]="breadcrumbLabel()" [pBind]="ptm('breadcrumb')">
                <ol [class]="cx('breadcrumbList')" [pBind]="ptm('breadcrumbList')">
                    @for (crumb of crumbs(); track crumb.key; let last = $last) {
                        <li [class]="cx('breadcrumbItem')" [pBind]="ptm('breadcrumbItem')">
                            @if (last) {
                                <span [class]="cx('breadcrumbCurrent')" aria-current="location" [pBind]="ptm('breadcrumbCurrent')">{{ crumb.label }}</span>
                            } @else {
                                <button type="button" [class]="cx('breadcrumbButton')" (click)="onCrumbClick(crumb)" [pBind]="ptm('breadcrumbButton')">{{ crumb.label }}</button>
                            }
                        </li>
                    }
                </ol>
            </nav>
        }
        <div #body [class]="cx('body')" [style.position]="'relative'" [pBind]="ptm('body')">
            <div
                #container
                [class]="cx('container')"
                [style.position]="'relative'"
                [style.height]="cssHeight()"
                [attr.role]="tiles().length ? 'tree' : null"
                [attr.aria-label]="tiles().length ? accessibleLabel() : null"
                [attr.aria-labelledby]="tiles().length ? ariaLabelledBy() : null"
                [attr.aria-multiselectable]="tiles().length && selectionMode() ? false : null"
                (keydown)="onKeyDown($event)"
                (pointerleave)="hideTooltip()"
                [pBind]="ptm('container')"
            >
                @for (tile of tiles(); track tile.key) {
                    <div
                        role="treeitem"
                        [attr.data-key]="tile.key"
                        [class]="cx('tile', { tile })"
                        [style.position]="'absolute'"
                        [style.box-sizing]="'border-box'"
                        [style.left.%]="tile.left"
                        [style.top.%]="tile.top"
                        [style.width.%]="tile.width"
                        [style.height.%]="tile.height"
                        [style.--p-treemap-tile-fill]="tile.background"
                        [style.--p-treemap-tile-shade]="tile.shade || null"
                        [attr.tabindex]="tile.key === activeKey() ? 0 : -1"
                        [attr.aria-level]="tile.level"
                        [attr.aria-setsize]="tile.setsize"
                        [attr.aria-posinset]="tile.posinset"
                        [attr.aria-expanded]="tile.expanded"
                        [attr.aria-selected]="selectionMode() ? tile.selected : null"
                        [attr.aria-label]="tile.ariaLabel"
                        [attr.data-p-group]="tile.group"
                        (click)="onTileClick($event, tile)"
                        (focus)="onTileFocus($event, tile)"
                        (blur)="onTileBlur()"
                        (pointermove)="onTilePointer($event, tile)"
                        [pBind]="ptm('tile', { context: { tile: tile.context } })"
                    >
                        @if (tile.expanded) {
                            <div [class]="cx('header')" [style.height.px]="headerHeight()" [pBind]="ptm('header')">
                                @if (tile.showLabel) {
                                    <span [class]="cx('label')" [pBind]="ptm('label')">{{ tile.item.node.label }}</span>
                                    @if (tile.showValue) {
                                        <span [class]="cx('value')" [pBind]="ptm('value')">{{ ' ' + tile.context.formattedValue }}</span>
                                    }
                                }
                            </div>
                        } @else if (tile.showLabel) {
                            <div [class]="cx('content')" [pBind]="ptm('content')">
                                @if (tileTemplate()) {
                                    <ng-container *ngTemplateOutlet="tileTemplate()!; context: tile.context" />
                                } @else {
                                    <span [class]="cx('label')" [pBind]="ptm('label')">{{ tile.item.node.label }}</span>
                                    @if (tile.showValue) {
                                        <span [class]="cx('value')" [pBind]="ptm('value')">{{ ' ' + tile.context.formattedValue }}</span>
                                    }
                                }
                            </div>
                        }
                    </div>
                }
            </div>
            @if (!tiles().length) {
                <div [class]="cx('empty')" [pBind]="ptm('empty')">{{ mergedLabels().empty }}</div>
            }
            @if (tooltipTile(); as tip) {
                <div
                    [class]="cx('tooltip')"
                    aria-hidden="true"
                    [style.position]="'absolute'"
                    [style.pointer-events]="'none'"
                    [style.left.px]="tooltip()!.x"
                    [style.top.px]="tooltip()!.y"
                    [style.transform]="tooltipTransform()"
                    [pBind]="ptm('tooltip')"
                >
                    @if (tooltipTemplate()) {
                        <ng-container *ngTemplateOutlet="tooltipTemplate()!; context: tip.context" />
                    } @else {
                        <div [class]="cx('tooltipLabel')">{{ tip.context.path.join(' / ') }}</div>
                        <div>{{ tip.context.formattedValue }} · {{ tip.context.formattedShare }}</div>
                    }
                </div>
            }
        </div>
        @if (listItems().length) {
            <ul class="p-hidden-accessible" [attr.aria-label]="mergedLabels().list" [pBind]="ptm('list')">
                <ng-container *ngTemplateOutlet="listTemplate; context: { $implicit: listItems() }" />
            </ul>
        }
        <ng-template #listTemplate let-items>
            @for (item of items; track item.key) {
                <li>
                    {{ listText(item) }}
                    @if (drawnChildren(item).length) {
                        <ul>
                            <ng-container *ngTemplateOutlet="listTemplate; context: { $implicit: drawnChildren(item) }" />
                        </ul>
                    }
                </li>
            }
        </ng-template>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>
    `,
    providers: [TreemapStyle, { provide: PARENT_INSTANCE, useExisting: Treemap }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class Treemap<T = any> extends BaseComponent<TreemapPassThrough> {
    componentName = 'Treemap';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(TreemapStyle);

    private readonly destroyRef = inject(DestroyRef);

    private transitionTimer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        if (isPlatformBrowser(this.platformId)) {
            afterNextRender(() => {
                const view = this.document.defaultView;

                this.rtl.set(!!view && view.getComputedStyle(this.el.nativeElement).direction === 'rtl');
                this.observeContainer();
            });
            effect(() => this.probeColors(this.tiles()));
        }
        this.destroyRef.onDestroy(() => clearTimeout(this.transitionTimer));
    }

    /** Measures the drawing area, so that the tiles keep the shape of the component at any size. */
    private observeContainer() {
        const container = this.containerViewChild()?.nativeElement;
        const Observer = this.document.defaultView?.ResizeObserver;

        if (!container) return;
        const measure = () => {
            const width = Math.round(container.clientWidth);
            const height = Math.round(container.clientHeight);
            const current = this.size();

            if (width > 0 && height > 0 && (current.width !== width || current.height !== height)) this.size.set({ width, height });
        };

        measure();
        if (!Observer) return;
        const observer = new Observer(measure);

        observer.observe(container);
        this.destroyRef.onDestroy(() => observer.disconnect());
    }

    /******************** Inputs ********************/

    /**
     * Nodes of the hierarchy: the top nodes, or a single root node. The size of a leaf is its `value`, the size of a node with children the sum of its children.
     * @group Props
     */
    readonly value = input<TreemapNode<T>[] | TreemapNode<T> | null | undefined>();
    /**
     * Number of levels displayed at once under the current node. Deeper levels are reached by drilling down.
     * @defaultValue 2
     * @group Props
     */
    readonly maxDepth = input<number, unknown>(2, { transform: (value: unknown) => Math.max(1, Math.floor(numberAttribute(value, 2)) || 1) });
    /**
     * How the tiles are colored: by top group with the steps of the primary palette, or by value on a primary scale. A node with a `color` keeps it.
     * @defaultValue 'group'
     * @group Props
     */
    readonly colorMode = input<TreemapColorMode>('group');
    /**
     * Formats the sizes displayed and read, for example `(value) => value + ' GB'`. Takes precedence over `valueFormat`.
     * @group Props
     */
    readonly valueFormatter = input<((value: number, node: TreemapNode<T>) => string) | undefined>();
    /**
     * Options of the `Intl.NumberFormat` that formats the sizes in the locale of the application, for example `{ style: 'currency', currency: 'EUR', notation: 'compact' }`.
     * @group Props
     */
    readonly valueFormat = input<Intl.NumberFormatOptions | undefined>();
    /**
     * Whether the tiles display their size under their label when they are tall enough.
     * @defaultValue true
     * @group Props
     */
    readonly showValue = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether a tooltip with the path, the size and the share of the tile follows the pointer and the keyboard focus.
     * @defaultValue true
     * @group Props
     */
    readonly showTooltip = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the breadcrumb of the current level is displayed above the tiles, when the data has more than one level.
     * @defaultValue true
     * @group Props
     */
    readonly showBreadcrumb = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether a click or Enter on a node with children displays that node at the top of the treemap.
     * @defaultValue true
     * @group Props
     */
    readonly drillable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether a node can be selected, by a click or Enter on a leaf and Space on any tile.
     * @group Props
     */
    readonly selectionMode = input<'single' | null | undefined>();
    /**
     * The selected node, with two-way binding.
     * @group Props
     */
    readonly selection = model<TreemapNode<T> | null>(null);
    /**
     * Height of the tiles area: a number of pixels or any CSS length. Defaults to the `treemap.height` design token.
     * @group Props
     */
    readonly height = input<number | string | undefined>();
    /**
     * Height of the header of a group whose children are displayed, in pixels.
     * @defaultValue 24
     * @group Props
     */
    readonly headerHeight = input<number, unknown>(24, { transform: (value: unknown) => Math.max(0, numberAttribute(value, 24)) });
    /**
     * Space between a group and its children, in pixels.
     * @defaultValue 2
     * @group Props
     */
    readonly padding = input<number, unknown>(2, { transform: (value: unknown) => Math.max(0, numberAttribute(value, 2)) });
    /**
     * Whether the tiles move to their new place when drilling down or up. The transition is disabled when the user prefers reduced motion.
     * @defaultValue true
     * @group Props
     */
    readonly animate = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Accessible name of a tile. Defaults to its label, its formatted size and its share of its parent, for example "Photos, 120 GB, 40 % of Home". It must include the text displayed in the tile.
     * @group Props
     */
    readonly tileAriaLabel = input<((context: TreemapTileTemplateContext<T>) => string) | undefined>();
    /**
     * Accessible name of the treemap. Defaults to the `treemap` text of `labels`.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Id of the element that labels the treemap.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Texts of the component. They win over the `treemap` section of the translation; missing keys keep the translated or default text.
     * @group Props
     */
    readonly labels = input<Partial<TreemapLabels> | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when a tile is clicked or activated with Enter.
     * @param {TreemapNodeEvent} event - node event.
     * @group Emits
     */
    readonly nodeClick = output<TreemapNodeEvent<T>>();
    /**
     * Callback to invoke when a node is selected.
     * @param {TreemapNodeEvent} event - node event.
     * @group Emits
     */
    readonly nodeSelect = output<TreemapNodeEvent<T>>();
    /**
     * Callback to invoke when the node displayed at the top changes, by a drill down, the breadcrumb or the keyboard.
     * @param {TreemapDrillEvent} event - drill event.
     * @group Emits
     */
    readonly drill = output<TreemapDrillEvent<T>>();

    /******************** Templates ********************/

    /**
     * Custom content of a tile without displayed children.
     * @param {TreemapTileTemplateContext} context - tile context.
     * @group Templates
     */
    readonly tileTemplate = contentChild<TemplateRef<TreemapTileTemplateContext<T>>>('tile', { descendants: false });
    /**
     * Custom content of the tooltip.
     * @param {TreemapTileTemplateContext} context - tile context.
     * @group Templates
     */
    readonly tooltipTemplate = contentChild<TemplateRef<TreemapTileTemplateContext<T>>>('tooltip', { descendants: false });

    /******************** State ********************/

    readonly containerViewChild = viewChild<ElementRef<HTMLDivElement>>('container');

    readonly bodyViewChild = viewChild<ElementRef<HTMLDivElement>>('body');

    /** Whether the page is right to left: the tiles are then mirrored. */
    readonly rtl = signal(false);

    /** Size of the tiles area in pixels, measured in the browser. */
    readonly size = signal(DEFAULT_SIZE);

    /** Key of the node displayed at the top, null for the whole hierarchy. */
    readonly viewKey = signal<string | null>(null);

    readonly focusedKey = signal<string | null>(null);

    readonly tooltip = signal<TreemapTooltipState | null>(null);

    readonly announcement = signal('');

    /** Keys of the tiles before a drill, while its transition runs. */
    readonly transitionFrom = signal<Set<string> | null>(null);

    /** Text tones of custom colors that only the browser can parse, such as var() or oklch(). */
    readonly probedTones = signal<Record<string, TreemapTextTone>>({});

    /**
     * The texts in use: the `labels` input, then the `treemap` section of the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<TreemapLabels>('treemap', TREEMAP_DEFAULT_LABELS, this.labels);

    /** Locale of the numbers and of the plural forms of the texts: the locale of the configuration, then `LOCALE_ID`. */
    private readonly textLocale = injectLocale();

    /** Matcher of the typeahead, for the locale of the application. */
    private readonly textMatcher = injectTextMatcher();

    readonly items = computed<TreemapItem<T>[]>(() => {
        const value = this.value();

        return buildTreemapHierarchy<T>(Array.isArray(value) ? value : value ? [value] : []);
    });

    /** The node displayed at the top, null for the whole hierarchy. */
    readonly viewItem = computed(() => findTreemapItem(this.items(), this.viewKey()));

    readonly viewItems = computed(() => this.viewItem()?.children ?? this.items());

    readonly hasLevels = computed(() => this.items().some((item) => item.children.length > 0));

    readonly breadcrumbVisible = computed(() => this.showBreadcrumb() && this.hasLevels());

    readonly crumbs = computed<TreemapCrumb[]>(() => [{ key: '', item: null, label: this.mergedLabels().root }, ...treemapPath(this.viewItem()).map((item) => ({ key: item.key, item, label: item.node.label }))]);

    readonly cssHeight = computed(() => {
        const height = this.height();

        if (height == null || height === '') return null;

        return typeof height === 'number' || /^\d+(\.\d+)?$/.test(height) ? `${height}px` : height;
    });

    readonly accessibleLabel = computed(() => (this.ariaLabelledBy() ? null : this.ariaLabel() || this.mergedLabels().treemap));

    /** Name of the breadcrumb, with the name of the treemap so that two treemaps of a page have distinct landmarks. */
    readonly breadcrumbLabel = computed(() => fillTreemapText(this.mergedLabels().breadcrumb, { label: this.ariaLabel() || this.mergedLabels().treemap }));

    private readonly numberFormat = computed(() => {
        const options = this.valueFormat() ?? { maximumFractionDigits: 2 };

        try {
            return new Intl.NumberFormat(this.textLocale(), options);
        } catch {
            return new Intl.NumberFormat('en-US', options);
        }
    });

    private readonly percentFormat = computed(() => {
        try {
            return new Intl.NumberFormat(this.textLocale(), { style: 'percent', maximumFractionDigits: 1 });
        } catch {
            return new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });
        }
    });

    formatValue(value: number, node: TreemapNode<T>): string {
        const formatter = this.valueFormatter();

        return formatter ? formatter(value, node) : this.numberFormat().format(value);
    }

    /** Share of an item in its parent, from 0 to 1. */
    share(item: TreemapItem<T>): number {
        const total = item.parent ? item.parent.value : this.items().reduce((sum, top) => sum + top.value, 0);

        return total > 0 ? item.value / total : 0;
    }

    readonly tiles = computed<TreemapTile[]>(() => {
        const { width, height } = this.size();
        const layout = layoutTreemap<T>(this.viewItems(), { x: 0, y: 0, width, height }, { maxDepth: this.maxDepth(), headerHeight: this.headerHeight(), padding: this.padding() });
        const rtl = this.rtl();
        const labels = this.mergedLabels();
        const showValue = this.showValue();
        const byValue = this.colorMode() === 'value';
        const selected = this.selection();
        const previous = this.transitionFrom();
        const probed = this.probedTones();
        const ariaLabel = this.tileAriaLabel();
        const colorValues = byValue ? layout.filter((tile) => !tile.expanded).map((tile) => this.colorValueOf(tile.item)) : [];
        const min = Math.min(...colorValues);
        const max = Math.max(...colorValues);

        return layout.map((tile) => {
            const rect = rtl ? mirrorRect(tile.rect, width) : tile.rect;
            const item = tile.item;
            const node = item.node;
            const group = tile.expanded !== null;
            const background = this.colorOf(item);
            const tone = background ? (treemapTextTone(background) ?? probed[background] ?? 'dark') : null;
            const share = this.share(item);
            const formattedValue = this.formatValue(item.value, node);
            const formattedShare = this.percentFormat().format(share);
            const context: TreemapTileTemplateContext<T> = {
                $implicit: node,
                node,
                value: item.value,
                formattedValue,
                share,
                formattedShare,
                parent: item.parent?.node ?? null,
                path: treemapPath(item).map((ancestor) => ancestor.node.label),
                depth: item.depth,
                group,
                width: rect.width,
                height: rect.height,
                tone
            };
            const header = tile.expanded === true;
            const showLabel = rect.width >= LABEL_MIN_WIDTH && (header ? this.headerHeight() >= 16 : rect.height >= LABEL_MIN_HEIGHT);
            const shareText = fillTreemapText(labels.share, { percent: formattedShare, parent: item.parent?.node.label ?? labels.root });

            return {
                key: item.key,
                item,
                rect,
                left: (rect.x / width) * 100,
                top: (rect.y / height) * 100,
                width: (rect.width / width) * 100,
                height: (rect.height / height) * 100,
                level: tile.level,
                posinset: tile.posinset,
                setsize: tile.setsize,
                parentKey: tile.parentKey,
                expanded: tile.expanded,
                group,
                palette: !background && !byValue ? (tile.branch % PALETTE_SIZE) + 1 : null,
                scale: !background && byValue && !header ? treemapScaleStep(this.colorValueOf(item), min, max, SCALE_STEPS) + 1 : null,
                neutral: !background && byValue && header,
                // The smaller leaves of a group move a step each away from their text color, up to three steps
                shade: !background && !byValue && !header && tile.level > 1 ? Math.min(tile.posinset - 1, 3) : 0,
                background,
                tone,
                selected: !!selected && selected === node,
                entering: !!previous && !previous.has(item.key),
                showLabel,
                showValue: showValue && showLabel && (header ? rect.width >= HEADER_VALUE_MIN_WIDTH : rect.height >= VALUE_MIN_HEIGHT),
                ariaLabel: ariaLabel ? ariaLabel(context) : `${node.label}, ${formattedValue}, ${shareText}`,
                context
            };
        });
    });

    private colorValueOf(item: TreemapItem<T>): number {
        const value = item.node.colorValue;

        return typeof value === 'number' && Number.isFinite(value) ? value : item.value;
    }

    /** Custom color of a node, inherited from its ancestors. */
    private colorOf(item: TreemapItem<T>): string | null {
        for (let current: TreemapItem<T> | null = item; current; current = current.parent) {
            if (current.node.color) return current.node.color;
        }

        return null;
    }

    readonly tileByKey = computed(() => new Map(this.tiles().map((tile) => [tile.key, tile])));

    /** Key of the tile in the tab sequence: the focused tile, else the selected one, else the first one. */
    readonly activeKey = computed(() => {
        const tiles = this.tileByKey();
        const focused = this.focusedKey();

        if (focused && tiles.has(focused)) return focused;
        const selected = this.tiles().find((tile) => tile.selected);

        return selected?.key ?? this.tiles()[0]?.key ?? null;
    });

    readonly tooltipTile = computed(() => {
        const state = this.tooltip();

        return state && this.showTooltip() ? (this.tileByKey().get(state.key) ?? null) : null;
    });

    /** Keeps the tooltip inside the treemap: it goes to the left of the pointer in the right part, and above it in the lower part. */
    readonly tooltipTransform = computed(() => {
        const state = this.tooltip();

        if (!state) return null;
        const { width, height } = this.size();
        const x = state.x > width * 0.6 ? 'calc(-100% - 12px)' : '12px';
        const y = state.y > height * 0.6 ? 'calc(-100% - 12px)' : '12px';

        return `translate(${x}, ${y})`;
    });

    /** Nodes of the visually hidden list: the whole hierarchy under the current node. */
    readonly listItems = computed(() => this.viewItems().filter((item) => item.value > 0));

    drawnChildren(item: TreemapItem<T>): TreemapItem<T>[] {
        return item.children.filter((child) => child.value > 0);
    }

    listText(item: TreemapItem<T>): string {
        return `${item.node.label}: ${this.formatValue(item.value, item.node)}, ${this.percentFormat().format(this.share(item))}`;
    }

    readonly dataP = computed(() =>
        this.cn({
            [this.colorMode()]: true,
            animated: this.animate(),
            drilled: this.viewItem() != null
        })
    );

    /******************** Drill ********************/

    /**
     * Displays a node with children at the top of the treemap.
     * @param {TreemapNode} node - a node of `value`.
     * @group Method
     */
    drillDown(node: TreemapNode<T>) {
        const item = this.findByNode(this.items(), node);

        if (item) this.changeView(item, null);
    }

    /**
     * Displays the parent of the current node at the top of the treemap.
     * @group Method
     */
    drillUp() {
        const current = this.viewItem();

        if (current) this.changeView(current.parent, null);
    }

    /**
     * Displays the whole hierarchy.
     * @group Method
     */
    resetView() {
        if (this.viewItem()) this.changeView(null, null);
    }

    private findByNode(items: TreemapItem<T>[], node: TreemapNode<T>): TreemapItem<T> | null {
        for (const item of items) {
            if (item.node === node) return item;
            const found = this.findByNode(item.children, node);

            if (found) return found;
        }

        return null;
    }

    /** Changes the node at the top, then focuses `focusKey`, or the first tile, when `focusKey` is not null. */
    private changeView(item: TreemapItem<T> | null, focusKey: string | '' | null) {
        if (item && !item.children.some((child) => child.value > 0)) return;
        if ((item?.key ?? null) === (this.viewItem()?.key ?? null)) return;
        this.startTransition();
        this.tooltip.set(null);
        this.viewKey.set(item?.key ?? null);
        const children = (item?.children ?? this.items()).filter((child) => child.value > 0);

        this.announcement.set(formatMessage(this.mergedLabels().view, { label: item?.node.label ?? this.mergedLabels().root, count: children.length }, this.textLocale()));
        this.drill.emit({ node: item?.node ?? null, path: treemapPath(item).map((ancestor) => ancestor.node) });
        if (focusKey !== null) {
            this.focusedKey.set(focusKey || null);
            afterNextRender(() => this.focusTile(this.activeKey()), { injector: this.injector });
        }
    }

    private startTransition() {
        if (!this.animate() || !isPlatformBrowser(this.platformId)) return;
        clearTimeout(this.transitionTimer);
        this.transitionFrom.set(new Set(this.tiles().map((tile) => tile.key)));
        this.transitionTimer = setTimeout(() => this.transitionFrom.set(null), TRANSITION_TIME);
    }

    private focusTile(key: string | null) {
        if (!key) return;
        const element = this.containerViewChild()?.nativeElement.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`);

        element?.focus();
    }

    /******************** Events ********************/

    onCrumbClick(crumb: TreemapCrumb) {
        const current = this.viewItem();
        const target = crumb.item;
        // Focus the tile of the node the user comes from.
        const from = treemapPath(current).find((ancestor) => (ancestor.parent?.key ?? null) === (target?.key ?? null));

        this.changeView(target, from?.key ?? '');
    }

    onTileClick(event: MouseEvent, tile: TreemapTile) {
        this.focusedKey.set(tile.key);
        this.activate(event, tile);
    }

    private activate(event: Event, tile: TreemapTile) {
        this.nodeClick.emit({ originalEvent: event, node: tile.item.node });
        if (tile.group && this.drillable()) this.changeView(tile.item, '');
        else this.select(event, tile);
    }

    private select(event: Event, tile: TreemapTile) {
        if (!this.selectionMode()) return;
        this.selection.set(tile.item.node);
        this.nodeSelect.emit({ originalEvent: event, node: tile.item.node });
    }

    onTileFocus(event: FocusEvent, tile: TreemapTile) {
        this.focusedKey.set(tile.key);
        const target = event.target as HTMLElement;

        if (this.showTooltip() && target.matches?.(':focus-visible')) {
            const { x, y, width, height } = tile.rect;

            this.tooltip.set({ key: tile.key, x: x + width / 2, y: y + Math.min(height / 2, 24) });
        }
    }

    onTileBlur() {
        this.tooltip.set(null);
    }

    onTilePointer(event: PointerEvent, tile: TreemapTile) {
        if (!this.showTooltip() || event.pointerType === 'touch') return;
        const body = this.containerViewChild()?.nativeElement.getBoundingClientRect();

        if (!body) return;
        const state = this.tooltip();
        const x = event.clientX - body.left;
        const y = event.clientY - body.top;

        if (!state || state.key !== tile.key || state.x !== x || state.y !== y) this.tooltip.set({ key: tile.key, x, y });
    }

    hideTooltip() {
        this.tooltip.set(null);
    }

    onKeyDown(event: KeyboardEvent) {
        const element = (event.target as HTMLElement).closest?.('[role="treeitem"]') as HTMLElement | null;
        const tile = element ? this.tileByKey().get(element.dataset['key'] ?? '') : undefined;

        if (!tile) return;
        const tiles = this.tiles();
        const siblings = tiles.filter((other) => other.parentKey === tile.parentKey);
        const index = siblings.indexOf(tile);
        const forward = this.rtl() ? 'ArrowLeft' : 'ArrowRight';
        const backward = this.rtl() ? 'ArrowRight' : 'ArrowLeft';
        let target: TreemapTile | undefined;

        switch (event.key) {
            case 'ArrowDown':
                target = siblings[index + 1];
                break;
            case 'ArrowUp':
                target = siblings[index - 1];
                break;
            case 'Home':
                target = siblings[0];
                break;
            case 'End':
                target = siblings[siblings.length - 1];
                break;
            case forward:
                if (tile.expanded) target = tiles.find((other) => other.parentKey === tile.key);
                else if (tile.expanded === false && this.drillable()) this.changeView(tile.item, '');
                break;
            case backward:
                if (tile.parentKey) target = this.tileByKey().get(tile.parentKey);
                else if (this.viewItem()) this.changeView(this.viewItem()!.parent, this.viewItem()!.key);
                break;
            case 'Enter':
                this.activate(event, tile);
                break;
            case ' ':
                this.select(event, tile);
                break;
            case 'Escape':
                if (this.tooltip()) this.tooltip.set(null);
                else if (this.viewItem()) this.changeView(this.viewItem()!.parent, this.viewItem()!.key);
                else return;
                break;
            case 'Backspace':
                if (!this.viewItem()) return;
                this.changeView(this.viewItem()!.parent, this.viewItem()!.key);
                break;
            default:
                if (event.key.length === 1 && /\S/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
                    target = this.typeahead(tile, event.key);
                    if (!target) return;
                    break;
                }

                return;
        }
        event.preventDefault();
        if (target) {
            this.focusedKey.set(target.key);
            this.focusTile(target.key);
        }
    }

    /** Next tile, in the order of the tree, whose label starts with a character. */
    private typeahead(from: TreemapTile, character: string): TreemapTile | undefined {
        const tiles = this.tiles();
        const start = tiles.indexOf(from);
        const matcher = this.textMatcher();

        for (let offset = 1; offset <= tiles.length; offset++) {
            const tile = tiles[(start + offset) % tiles.length];

            if (tile.item.node.label && matcher.startsWith(tile.item.node.label, character)) return tile;
        }

        return undefined;
    }

    /** Finds the text tone of custom colors the parser does not know, with the color computed by the browser. */
    private probeColors(tiles: TreemapTile[]) {
        const container = this.containerViewChild()?.nativeElement;
        const view = this.document.defaultView;
        const known = this.probedTones();
        const unknown = [...new Set(tiles.map((tile) => tile.background).filter((color): color is string => !!color && !parseTreemapColor(color) && !(color in known)))];

        if (!container || !view || !unknown.length) return;
        const probe = this.document.createElement('span');
        const tones: Record<string, TreemapTextTone> = { ...known };

        probe.style.display = 'none';
        container.appendChild(probe);
        for (const color of unknown) {
            probe.style.color = '';
            probe.style.color = color;
            tones[color] = treemapTextTone(view.getComputedStyle(probe).color) ?? 'dark';
        }
        probe.remove();
        this.probedTones.set(tones);
    }
}

@NgModule({
    imports: [Treemap, SharedModule],
    exports: [Treemap, SharedModule]
})
export class TreemapModule {}
