import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    effect,
    ElementRef,
    EmbeddedViewRef,
    inject,
    InjectionToken,
    input,
    model,
    NgModule,
    numberAttribute,
    output,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewContainerRef,
    ViewEncapsulation
} from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { injectLabels, injectTranslation } from '@exhaustive-ui/core/config';
import type {
    MapBounds,
    MapClickEvent,
    MapLabels,
    MapLatLng,
    MapLeafletLoader,
    MapListMode,
    MapMarker,
    MapMarkerClickEvent,
    MapMarkerTemplateContext,
    MapMoveEndEvent,
    MapPassThrough,
    MapReadyEvent,
    MapScrollWheelZoom,
    MapState
} from '@exhaustive-ui/core/types/map';
import { uuid } from '@exhaustive-ui/utils';
import { MapStyle } from './style/mapstyle';

/**
 * Loads Leaflet, an optional peer dependency (BSD-2-Clause) of `@exhaustive-ui/core`, in the browser only. Provide another loader to load it from elsewhere.
 * @group Constants
 */
export const MAP_LEAFLET_LOADER = new InjectionToken<MapLeafletLoader>('MAP_LEAFLET_LOADER', {
    providedIn: 'root',
    factory: () => () => import('leaflet')
});

/**
 * URL of the standard OpenStreetMap tiles, the default tile source: no key and no account, but a usage policy that forbids heavy traffic.
 * @group Constants
 */
export const MAP_OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

/**
 * Attribution required by the OpenStreetMap license, always shown with the default tiles.
 * @group Constants
 */
export const MAP_OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/**
 * Default texts of Map.
 * @group Constants
 */
export const MAP_DEFAULT_LABELS: MapLabels = {
    map: 'Map',
    roleDescription: 'map',
    instructions: 'Use the arrow keys to move the map and the plus and minus keys to zoom. Press Tab to reach the places, then Enter to open one.',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    closePopup: 'Close',
    zoomLevel: 'Zoom level {0}',
    scrollHint: 'Use Ctrl + scroll to zoom the map',
    scrollHintMac: 'Use ⌘ + scroll to zoom the map',
    loading: 'Loading the map',
    loadError: 'The map could not be loaded.',
    listToggle: 'List of places ({0})',
    list: 'Places on the map',
    emptyList: 'No places'
};

const LEAFLET_PREFIX = '<a href="https://leafletjs.com">Leaflet</a>';

const WORLD: MapLatLng = { lat: 20, lng: 0 };

const format = (text: string, ...values: (string | number)[]) => values.reduce<string>((acc, value, index) => acc.split(`{${index}}`).join(String(value)), text);

interface MarkerEntry {
    marker: MapMarker;
    layer: any;
    view: EmbeddedViewRef<MapMarkerTemplateContext> | null;
    content: HTMLElement;
    onKeyDown: (event: KeyboardEvent) => void;
}

/**
 * Map shows places on an interactive map, OpenStreetMap by default, with popups rendered by Angular and a list of the places as its text alternative.
 * It uses Leaflet, an optional peer dependency loaded in the browser only: no API key, no account and no stylesheet to add.
 * @group Components
 */
@Component({
    selector: 'p-map',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule],
    template: `
        <div [class]="cx('viewport')" [style.height]="height()" [pBind]="ptm('viewport')">
            <div
                #container
                [attr.id]="containerId"
                [class]="cx('container')"
                role="region"
                [attr.aria-roledescription]="labelOf('roleDescription')"
                [attr.aria-label]="ariaLabelledBy() ? null : ariaLabel() || labelOf('map')"
                [attr.aria-labelledby]="ariaLabelledBy() || null"
                [attr.aria-describedby]="instructionsId"
                [attr.aria-busy]="state() === 'loading' ? 'true' : null"
                [pBind]="ptm('container')"
            ></div>
            @if (state() === 'loading') {
                <div [class]="cx('loading')" role="status" [pBind]="ptm('loading')">
                    <svg [class]="cx('loadingIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                        <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" />
                        <path d="M9 4v14M15 6v14" />
                    </svg>
                    <span [class]="cx('loadingText')">{{ labelOf('loading') }}</span>
                </div>
            } @else if (state() === 'error') {
                <div [class]="cx('error')" role="alert" [pBind]="ptm('error')">{{ labelOf('loadError') }}</div>
            }
            <div [class]="cx('scrollHint')" aria-hidden="true" [pBind]="ptm('scrollHint')">{{ scrollHintText }}</div>
        </div>
        <span [attr.id]="instructionsId" class="p-hidden-accessible">{{ labelOf('instructions') }}</span>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
        @if (list() !== 'none') {
            @if (list() === 'toggle') {
                <button type="button" [class]="cx('listToggle')" [attr.aria-expanded]="listShown()" [attr.aria-controls]="listId" (click)="toggleList()" [pBind]="ptm('listToggle')">
                    <svg [class]="cx('listToggleIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                        <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
                    </svg>
                    {{ listToggleText() }}
                </button>
            }
            <ul [attr.id]="listId" [class]="cx('list')" [hidden]="!listShown()" [attr.aria-label]="labelOf('list')" [pBind]="ptm('list')">
                @for (marker of markers(); track marker.id) {
                    <li [class]="cx('listItem', { active: activeId() === marker.id })" [pBind]="ptm('listItem')">
                        <button type="button" [class]="cx('listButton')" [attr.aria-current]="activeId() === marker.id ? 'true' : null" (click)="onListItemClick($event, marker)" [pBind]="ptm('listButton')">
                            @if (itemTemplate(); as template) {
                                <ng-container *ngTemplateOutlet="template; context: { $implicit: marker }" />
                            } @else {
                                <span [class]="cx('listTitle')">{{ marker.title }}</span>
                                @if (marker.description) {
                                    <span [class]="cx('listDescription')">{{ marker.description }}</span>
                                }
                            }
                        </button>
                    </li>
                } @empty {
                    <li [class]="cx('emptyList')">{{ labelOf('emptyList') }}</li>
                }
            </ul>
        }
        <ng-template #defaultMarker>
            <svg [class]="cx('markerPin')" viewBox="0 0 28 40" width="28" height="40" aria-hidden="true" focusable="false" [pBind]="ptm('marker')">
                <path class="p-map-marker-pin-shape" d="M14 1C6.82 1 1 6.82 1 14c0 9.75 13 25 13 25s13-15.25 13-25C27 6.82 21.18 1 14 1z" />
                <circle class="p-map-marker-pin-dot" cx="14" cy="14" r="5" />
            </svg>
        </ng-template>
        <ng-template #defaultPopup let-marker>
            <div [class]="cx('popup')" [pBind]="ptm('popup')">
                <div [class]="cx('popupTitle')" [pBind]="ptm('popupTitle')">{{ marker.title }}</div>
                @if (marker.description) {
                    <div [class]="cx('popupDescription')" [pBind]="ptm('popupDescription')">{{ marker.description }}</div>
                }
            </div>
        </ng-template>
        <ng-container #viewHost />
    `,
    providers: [MapStyle, { provide: PARENT_INSTANCE, useExisting: UIMap }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class UIMap extends BaseComponent<MapPassThrough> {
    componentName = 'Map';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(MapStyle);

    private loader = inject(MAP_LEAFLET_LOADER);

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
        afterNextRender(() => this.load());

        effect(() => {
            const L = this.leaflet();
            const url = this.tileUrl();
            const attribution = this.attribution();
            const minZoom = this.minZoom();
            const maxZoom = this.maxZoom();
            if (L) {
                untracked(() => this.applyTiles(L, url, attribution, minZoom, maxZoom));
            }
        });

        effect(() => {
            const L = this.leaflet();
            const markers = this.markers();
            const template = this.markerTemplate();
            const fit = this.fitMarkers();
            if (L) {
                untracked(() => this.syncMarkers(L, markers ?? [], template, fit));
            }
        });

        effect(() => {
            const L = this.leaflet();
            const center = this.center();
            const zoom = this.zoom();
            if (L) {
                untracked(() => this.applyView(center, zoom));
            }
        });

        effect(() => {
            const L = this.leaflet();
            const interactive = this.interactive();
            const scrollWheelZoom = this.scrollWheelZoom();
            this.mergedLabels();
            if (L) {
                untracked(() => this.applyInteraction(L, interactive, scrollWheelZoom));
            }
        });
    }

    onDestroy() {
        this.isDestroyed = true;
        clearTimeout(this.hintTimer);
        clearTimeout(this.announceTimer);
        this.resizeObserver?.disconnect();
        this.containerElement()?.nativeElement.removeEventListener('wheel', this.onWheelCapture, { capture: true } as any);
        this.destroyPopupView();
        for (const key of Object.keys(this.entries)) {
            this.removeEntry(key);
        }
        if (this.map) {
            // Leaflet keeps timers of a zoom animation and of the wheel zoom that would run on the removed map
            clearTimeout(this.map.scrollWheelZoom?._timer);
            this.map._animatingZoom = false;
            this.map.stop();
            this.map.remove();
        }
        this.map = null;
        this.L = null;
    }

    /******************** Inputs ********************/

    /**
     * Center of the map. Without it, the map fits the markers, or shows the world when there is none. Updated when the map is moved.
     * @group Props
     */
    readonly center = model<MapLatLng | undefined>();
    /**
     * Zoom level, from minZoom to maxZoom. Defaults to 13 with a center and 2 without. Updated when the map is zoomed.
     * @group Props
     */
    readonly zoom = model<number | undefined>();
    /**
     * Places to show as markers and in the list of places.
     * @group Props
     */
    readonly markers = input<MapMarker[] | null | undefined>([]);
    /**
     * Whether the map fits the markers each time they change, instead of using center and zoom.
     * @defaultValue false
     * @group Props
     */
    readonly fitMarkers = input(false, { transform: booleanAttribute });
    /**
     * Height of the map, any CSS length. Defaults to the map.height design token.
     * @group Props
     */
    readonly height = input<string | undefined>();
    /**
     * Whether the map can be moved and zoomed. When false, the map is a static view whose markers can still be opened.
     * @defaultValue true
     * @group Props
     */
    readonly interactive = input(true, { transform: booleanAttribute });
    /**
     * When the scroll wheel zooms the map: always (true), never (false), or only with Ctrl or ⌘ held ('ctrl'), with a hint so that the page keeps scrolling.
     * @defaultValue 'ctrl'
     * @group Props
     */
    readonly scrollWheelZoom = input<MapScrollWheelZoom>('ctrl');
    /**
     * URL template of the raster tiles, with {z}, {x}, {y} and optionally {s} and {r}. Defaults to the standard OpenStreetMap tiles. Set null to show no tiles.
     * @defaultValue 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
     * @group Props
     */
    readonly tileUrl = input<string | null | undefined>(MAP_OSM_TILE_URL);
    /**
     * Attribution of the tiles, as trusted HTML. With the default OpenStreetMap tiles, the OpenStreetMap attribution is always shown and this text is added to it.
     * @group Props
     */
    readonly attribution = input<string | null | undefined>();
    /**
     * Lowest zoom level.
     * @defaultValue 1
     * @group Props
     */
    readonly minZoom = input(1, { transform: numberAttribute });
    /**
     * Highest zoom level. The standard OpenStreetMap tiles go up to 19.
     * @defaultValue 19
     * @group Props
     */
    readonly maxZoom = input(19, { transform: numberAttribute });
    /**
     * How the list of places, the text alternative of the map, is shown: a button that shows and hides it, always visible, or none.
     * @defaultValue 'toggle'
     * @group Props
     */
    readonly list = input<MapListMode>('toggle');
    /**
     * Whether the list of places is shown when list is 'toggle'.
     * @defaultValue false
     * @group Props
     */
    readonly listVisible = model<boolean>(false);
    /**
     * Accessible name of the map. Defaults to the map label.
     * @group Props
     */
    readonly ariaLabel = input<string | null | undefined>();
    /**
     * Identifier of the element that labels the map.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | null | undefined>();
    /**
     * Texts of the component, merged with the `map` section of the translation, the zoomIn, zoomOut and close aria texts and the defaults.
     * @group Props
     */
    readonly labels = input<Partial<MapLabels> | null | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when a marker is clicked, activated with Enter or Space, or chosen in the list of places.
     * @param {MapMarkerClickEvent} event - Custom marker click event.
     * @group Emits
     */
    readonly onMarkerClick = output<MapMarkerClickEvent>();
    /**
     * Callback to invoke when the map is clicked outside of the markers.
     * @param {MapClickEvent} event - Custom map click event.
     * @group Emits
     */
    readonly onMapClick = output<MapClickEvent>();
    /**
     * Callback to invoke when the map has been moved or zoomed.
     * @param {MapMoveEndEvent} event - Custom move end event.
     * @group Emits
     */
    readonly onMoveEnd = output<MapMoveEndEvent>();
    /**
     * Callback to invoke when the map is ready, with the Leaflet map and namespace for advanced use.
     * @param {MapReadyEvent} event - Custom ready event.
     * @group Emits
     */
    readonly onReady = output<MapReadyEvent>();
    /**
     * Callback to invoke when Leaflet could not be loaded, with the error.
     * @param {unknown} error - Error of the loader.
     * @group Emits
     */
    readonly onLoadError = output<unknown>();

    /******************** Templates ********************/

    /**
     * Custom content of the popup of a marker, rendered by Angular when the popup opens.
     * @param {MapMarkerTemplateContext} context - marker data.
     * @group Templates
     */
    readonly popupTemplate = contentChild<TemplateRef<MapMarkerTemplateContext>>('popup', { descendants: false });
    /**
     * Custom content of a marker, anchored by its bottom center on the position of the marker.
     * @param {MapMarkerTemplateContext} context - marker data.
     * @group Templates
     */
    readonly markerTemplate = contentChild<TemplateRef<MapMarkerTemplateContext>>('marker', { descendants: false });
    /**
     * Custom content of an item of the list of places.
     * @param {MapMarkerTemplateContext} context - marker data.
     * @group Templates
     */
    readonly itemTemplate = contentChild<TemplateRef<MapMarkerTemplateContext>>('item', { descendants: false });

    /******************** State ********************/

    readonly containerElement = viewChild<ElementRef<HTMLDivElement>>('container');

    readonly viewHost = viewChild('viewHost', { read: ViewContainerRef });

    readonly defaultMarkerTemplate = viewChild<TemplateRef<MapMarkerTemplateContext>>('defaultMarker');

    readonly defaultPopupTemplate = viewChild<TemplateRef<MapMarkerTemplateContext>>('defaultPopup');

    /**
     * State of the map: Leaflet is loading, the map is ready, or Leaflet could not be loaded.
     */
    readonly state = signal<MapState>('loading');

    /**
     * Identifier of the marker whose popup is open.
     */
    readonly activeId = signal<string | number | null>(null);

    readonly announcement = signal('');

    readonly scrollHintVisible = signal(false);

    readonly leaflet = signal<any>(null);

    readonly uid = uuid('pn_id_');

    readonly containerId = `${this.uid}_map`;

    readonly instructionsId = `${this.uid}_instructions`;

    readonly listId = `${this.uid}_list`;

    /** The labels input over the `map` section of the translation, without defaults. */
    private readonly ownLabels = injectLabels('map', {} as Partial<MapLabels>, this.labels);

    readonly translation = injectTranslation();

    /** The texts of the map: labels input, then the `map` section of the translation, then the legacy flat aria texts, then English. */
    readonly mergedLabels = computed<MapLabels>(() => {
        const aria = (this.translation()?.aria ?? {}) as Record<string, string | undefined>;
        return {
            ...MAP_DEFAULT_LABELS,
            ...(aria['zoomIn'] ? { zoomIn: aria['zoomIn'] } : {}),
            ...(aria['zoomOut'] ? { zoomOut: aria['zoomOut'] } : {}),
            ...(aria['close'] ? { closePopup: aria['close'] } : {}),
            ...this.ownLabels()
        };
    });

    readonly listShown = computed(() => this.list() === 'visible' || (this.list() === 'toggle' && this.listVisible()));

    readonly listToggleText = computed(() => format(this.labelOf('listToggle'), (this.markers() ?? []).length));

    readonly dataP = computed(() => this.cn({ [this.state()]: true, static: !this.interactive() }));

    private map: any = null;

    private L: any = null;

    private isDestroyed = false;

    private tileLayer: any = null;

    private extraAttribution: string | null = null;

    private zoomControl: any = null;

    private popup: any = null;

    private popupView: EmbeddedViewRef<MapMarkerTemplateContext> | null = null;

    private returnFocus: HTMLElement | null = null;

    private entries: Record<string, MarkerEntry> = Object.create(null);

    private resizeObserver: ResizeObserver | null = null;

    private lastSize = { width: 0, height: 0 };

    private hintTimer: any;

    private announceTimer: any;

    private announceZoom = false;

    private announceToggle = false;

    private reducedMotion = false;

    get scrollHintText(): string {
        const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test((navigator as any).userAgentData?.platform ?? navigator.platform ?? navigator.userAgent ?? '');
        return this.labelOf(mac ? 'scrollHintMac' : 'scrollHint');
    }

    labelOf(key: keyof MapLabels): string {
        return this.mergedLabels()[key];
    }

    /******************** Public API ********************/

    /**
     * The Leaflet map, an `L.Map`, once the map is ready.
     */
    getMap(): any {
        return this.map;
    }

    /**
     * Moves the map to a position, and a zoom level when given.
     */
    setView(center: MapLatLng, zoom?: number) {
        this.map?.setView([center.lat, center.lng], zoom ?? this.map.getZoom(), { animate: !this.reducedMotion });
    }

    /**
     * Fits the map to the markers.
     */
    fitToMarkers() {
        const L = this.L;
        const markers = this.markers() ?? [];
        if (!L || !this.map || !markers.length) {
            return;
        }
        if (markers.length === 1) {
            this.map.setView([markers[0].lat, markers[0].lng], Math.min(this.maxZoom(), 15), { animate: false });
        } else {
            this.map.fitBounds(L.latLngBounds(markers.map((marker) => [marker.lat, marker.lng])), { padding: [40, 40], maxZoom: Math.min(this.maxZoom(), 16), animate: false });
        }
    }

    /**
     * Opens the popup of a marker.
     * @param id Identifier of the marker.
     * @param focus Whether the focus moves into the popup.
     */
    openPopup(id: string | number, focus = false) {
        const entry = this.entries[String(id)];
        if (entry) {
            this.showPopup(entry, focus, focus ? (this.document.activeElement as HTMLElement | null) : null);
        }
    }

    /**
     * Closes the open popup.
     */
    closePopup() {
        this.map?.closePopup();
    }

    /**
     * Updates the size of the map after its container was resized while hidden. Called automatically when the map is resized.
     */
    invalidateSize() {
        this.map?.invalidateSize({ animate: false });
    }

    /**
     * Shows or hides the list of places.
     */
    toggleList() {
        this.listVisible.update((visible) => !visible);
    }

    /******************** Loading ********************/

    private async load() {
        if (!isPlatformBrowser(this.platformId) || this.map) {
            return;
        }
        let L: any;
        try {
            const module: any = await this.loader();
            L = typeof module?.map === 'function' ? module : typeof module?.default?.map === 'function' ? module.default : null;
            if (!L) {
                throw new Error('the module loaded is not Leaflet');
            }
        } catch (error: any) {
            if (this.destroyed) {
                return;
            }
            console.error(`Map could not load Leaflet. Install its optional peer dependency, BSD-2-Clause licensed, with no key or account needed: npm install leaflet (${error?.message ?? error})`);
            this.state.set('error');
            this.onLoadError.emit(error);
            return;
        }
        if (this.destroyed) {
            return;
        }
        this.createMap(L);
    }

    private get destroyed(): boolean {
        return this.isDestroyed || !this.containerElement();
    }

    private createMap(L: any) {
        const container = this.containerElement()!.nativeElement;
        this.reducedMotion = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const rtl = getComputedStyle(this.el.nativeElement).direction === 'rtl';
        const animate = !this.reducedMotion;
        const map = L.map(container, {
            zoomControl: false,
            attributionControl: false,
            zoomAnimation: animate,
            fadeAnimation: animate,
            markerZoomAnimation: animate,
            inertia: animate,
            minZoom: this.minZoom(),
            maxZoom: this.maxZoom(),
            closePopupOnClick: true
        });
        this.map = map;
        this.L = L;
        L.control.attribution({ prefix: LEAFLET_PREFIX, position: rtl ? 'bottomleft' : 'bottomright' }).addTo(map);
        this.popup = L.popup({ className: this.cx('popupContainer') ?? '', closeButton: true, autoPan: true, autoPanPadding: [16, 16], maxWidth: 320, minWidth: 120, closeOnEscapeKey: true });

        map.on('moveend', () => this.onMapMoveEnd());
        map.on('zoomend', () => this.onMapZoomEnd());
        map.on('click', (event: any) => this.onMapClick.emit({ originalEvent: event.originalEvent, lat: event.latlng.lat, lng: event.latlng.lng }));
        map.on('popupclose', (event: any) => {
            if (event.popup === this.popup) {
                this.onPopupClose();
            }
        });
        container.addEventListener('wheel', this.onWheelCapture, { capture: true });

        this.initialView();

        if (typeof ResizeObserver !== 'undefined') {
            this.lastSize = { width: container.clientWidth, height: container.clientHeight };
            this.resizeObserver = new ResizeObserver(() => this.onResize());
            this.resizeObserver.observe(container);
        }

        this.state.set('ready');
        this.leaflet.set(L);
        this.announceZoom = true;
        this.onReady.emit({ map, leaflet: L });
    }

    private initialView() {
        const center = this.center();
        const markers = this.markers() ?? [];
        if ((this.fitMarkers() || !center) && markers.length) {
            this.fitToMarkers();
        } else {
            const target = center ?? WORLD;
            this.map.setView([target.lat, target.lng], this.zoom() ?? (center ? 13 : 2), { animate: false });
        }
    }

    /******************** Synchronisation ********************/

    private applyTiles(L: any, url: string | null | undefined, attribution: string | null | undefined, minZoom: number, maxZoom: number) {
        const map = this.map;
        if (!map) {
            return;
        }
        if (this.tileLayer) {
            map.removeLayer(this.tileLayer);
            this.tileLayer = null;
        }
        if (this.extraAttribution) {
            map.attributionControl?.removeAttribution(this.extraAttribution);
            this.extraAttribution = null;
        }
        map.setMinZoom(minZoom);
        map.setMaxZoom(maxZoom);
        const osm = url === MAP_OSM_TILE_URL;
        const text = osm ? [MAP_OSM_ATTRIBUTION, attribution && attribution !== MAP_OSM_ATTRIBUTION ? attribution : null].filter(Boolean).join(' | ') : attribution || '';
        if (url) {
            this.tileLayer = L.tileLayer(url, { attribution: text, minZoom, maxZoom }).addTo(map);
        } else if (text) {
            this.extraAttribution = text;
            map.attributionControl?.addAttribution(text);
        }
    }

    private applyView(center: MapLatLng | undefined, zoom: number | undefined) {
        const map = this.map;
        if (!map || (!center && zoom === undefined)) {
            return;
        }
        const current = map.getCenter();
        const target = center ?? { lat: current.lat, lng: current.lng };
        const targetZoom = zoom ?? map.getZoom();
        if (Math.abs(current.lat - target.lat) > 1e-7 || Math.abs(current.lng - target.lng) > 1e-7 || map.getZoom() !== targetZoom) {
            map.setView([target.lat, target.lng], targetZoom, { animate: !this.reducedMotion });
        }
    }

    private applyInteraction(L: any, interactive: boolean, scrollWheelZoom: MapScrollWheelZoom) {
        const map = this.map;
        if (!map) {
            return;
        }
        for (const name of ['dragging', 'touchZoom', 'doubleClickZoom', 'boxZoom', 'keyboard']) {
            interactive ? map[name]?.enable() : map[name]?.disable();
        }
        interactive && scrollWheelZoom !== false ? map.scrollWheelZoom.enable() : map.scrollWheelZoom.disable();
        const container: HTMLElement = map.getContainer();
        container.tabIndex = interactive ? 0 : -1;
        if (this.zoomControl) {
            this.zoomControl.remove();
            this.zoomControl = null;
        }
        if (interactive) {
            const rtl = getComputedStyle(this.el.nativeElement).direction === 'rtl';
            this.zoomControl = L.control.zoom({ position: rtl ? 'topright' : 'topleft', zoomInTitle: this.labelOf('zoomIn'), zoomOutTitle: this.labelOf('zoomOut') }).addTo(map);
        }
    }

    private syncMarkers(L: any, markers: MapMarker[], template: TemplateRef<MapMarkerTemplateContext> | undefined, fit: boolean) {
        const map = this.map;
        if (!map) {
            return;
        }
        const keep: Record<string, true> = Object.create(null);
        const templateChanged = template !== this.renderedMarkerTemplate;
        this.renderedMarkerTemplate = template;
        for (const marker of markers) {
            const key = String(marker.id);
            keep[key] = true;
            const entry = this.entries[key];
            if (!entry) {
                this.addEntry(L, marker);
            } else if (entry.marker !== marker || templateChanged) {
                this.updateEntry(L, entry, marker, templateChanged || entry.marker.title !== marker.title || entry.marker.data !== marker.data);
            }
        }
        for (const key of Object.keys(this.entries)) {
            if (!keep[key]) {
                this.removeEntry(key);
            }
        }
        if (fit && markers.length) {
            this.fitToMarkers();
        }
    }

    private renderedMarkerTemplate: TemplateRef<MapMarkerTemplateContext> | undefined;

    private createIcon(L: any, marker: MapMarker): { icon: any; view: EmbeddedViewRef<MapMarkerTemplateContext> | null; content: HTMLElement } {
        const content = this.document.createElement('span');
        content.className = this.cx('markerContent') ?? '';
        const template = this.markerTemplate() ?? this.defaultMarkerTemplate();
        let view: EmbeddedViewRef<MapMarkerTemplateContext> | null = null;
        if (template && this.viewHost()) {
            view = this.viewHost()!.createEmbeddedView(template, { $implicit: marker });
            view.detectChanges();
            view.rootNodes.forEach((node) => content.appendChild(node));
        }
        // No size: the icon takes the size of its content, anchored by its bottom center with CSS
        const icon = L.divIcon({ html: content, className: this.cx('markerIcon') ?? '', iconSize: null });
        return { icon, view, content };
    }

    private addEntry(L: any, marker: MapMarker) {
        const { icon, view, content } = this.createIcon(L, marker);
        const layer = L.marker([marker.lat, marker.lng], { icon, keyboard: false, title: marker.title, riseOnHover: true });
        const entry: MarkerEntry = {
            marker,
            layer,
            view,
            content,
            onKeyDown: (event: KeyboardEvent) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    event.stopPropagation();
                    this.activate(entry, event, true, event.currentTarget as HTMLElement);
                }
            }
        };
        layer.on('click', (event: any) => this.activate(entry, event.originalEvent, false, null));
        layer.addTo(this.map);
        this.entries[String(marker.id)] = entry;
        this.decorate(entry);
    }

    private updateEntry(L: any, entry: MarkerEntry, marker: MapMarker, rebuildIcon: boolean) {
        entry.marker = marker;
        entry.layer.setLatLng([marker.lat, marker.lng]);
        if (rebuildIcon) {
            const element = entry.layer.getElement();
            element?.removeEventListener('keydown', entry.onKeyDown);
            entry.view?.destroy();
            const { icon, view, content } = this.createIcon(L, marker);
            entry.view = view;
            entry.content = content;
            entry.layer.options.title = marker.title;
            entry.layer.setIcon(icon);
            this.decorate(entry);
        }
    }

    private removeEntry(key: string) {
        const entry = this.entries[key];
        if (!entry) {
            return;
        }
        if (this.activeId() !== null && String(this.activeId()) === key) {
            this.map?.closePopup();
        }
        entry.layer.getElement()?.removeEventListener('keydown', entry.onKeyDown);
        entry.layer.remove();
        entry.view?.destroy();
        delete this.entries[key];
    }

    /**
     * Makes the marker a button reachable with Tab, named by its title.
     */
    private decorate(entry: MarkerEntry) {
        const element: HTMLElement | undefined = entry.layer.getElement();
        if (!element) {
            return;
        }
        element.tabIndex = 0;
        element.setAttribute('role', 'button');
        element.setAttribute('aria-label', entry.marker.title);
        element.setAttribute('aria-haspopup', 'dialog');
        element.setAttribute('aria-expanded', String(this.activeId() !== null && String(this.activeId()) === String(entry.marker.id)));
        element.setAttribute('data-marker-id', String(entry.marker.id));
        element.addEventListener('keydown', entry.onKeyDown);
    }

    /******************** Popup ********************/

    private activate(entry: MarkerEntry, originalEvent: Event, focus: boolean, returnFocus: HTMLElement | null) {
        this.showPopup(entry, focus, returnFocus);
        this.onMarkerClick.emit({ originalEvent, marker: entry.marker });
    }

    onListItemClick(event: MouseEvent, marker: MapMarker) {
        const entry = this.entries[String(marker.id)];
        if (!entry || !this.map) {
            return;
        }
        const keyboard = event.detail === 0;
        this.map.setView([marker.lat, marker.lng], Math.max(this.map.getZoom(), Math.min(this.maxZoom(), 14)), { animate: !this.reducedMotion });
        this.activate(entry, event, keyboard, event.currentTarget as HTMLElement);
    }

    private showPopup(entry: MarkerEntry, focus: boolean, returnFocus: HTMLElement | null) {
        const map = this.map;
        const template = this.popupTemplate() ?? this.defaultPopupTemplate();
        if (!map || !template || !this.viewHost()) {
            return;
        }
        if (map.hasLayer(this.popup)) {
            this.closingForReopen = true;
            map.closePopup(this.popup);
            this.closingForReopen = false;
        }
        this.destroyPopupView();
        const view = this.viewHost()!.createEmbeddedView(template, { $implicit: entry.marker });
        view.detectChanges();
        this.popupView = view;
        const wrapper = this.document.createElement('div');
        view.rootNodes.forEach((node) => wrapper.appendChild(node));
        const height = entry.content.offsetHeight || 40;
        this.popup.options.offset = [0, 11 - height];
        this.popup.setLatLng(entry.layer.getLatLng()).setContent(wrapper);
        this.returnFocus = returnFocus;
        this.activeId.set(entry.marker.id);
        map.openPopup(this.popup);
        this.markActive(entry.marker.id, true);

        const element: HTMLElement | undefined = this.popup.getElement();
        if (element) {
            element.setAttribute('role', 'dialog');
            element.setAttribute('aria-label', entry.marker.title);
            element.tabIndex = -1;
            element.removeEventListener('keydown', this.onPopupKeyDown);
            element.addEventListener('keydown', this.onPopupKeyDown);
            const close = element.querySelector<HTMLElement>('.leaflet-popup-close-button');
            close?.setAttribute('aria-label', this.labelOf('closePopup'));
            close?.removeAttribute('title');
            if (focus) {
                element.focus({ preventScroll: true });
            }
        }
    }

    private closingForReopen = false;

    private readonly onPopupKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            this.map?.closePopup();
        }
    };

    private onPopupClose() {
        const element: HTMLElement | undefined = this.popup?.getElement();
        const active = this.document.activeElement;
        const focusInside = !!element && !!active && (element.contains(active) || active === this.document.body);
        const id = this.activeId();
        if (id !== null) {
            this.markActive(id, false);
        }
        this.activeId.set(null);
        this.destroyPopupView();
        const target = this.returnFocus ?? (id !== null ? this.entries[String(id)]?.layer.getElement() : null);
        this.returnFocus = null;
        if (!this.closingForReopen && (focusInside || active === this.document.body) && target?.isConnected) {
            target.focus({ preventScroll: true });
        }
    }

    private markActive(id: string | number, active: boolean) {
        const element: HTMLElement | undefined = this.entries[String(id)]?.layer.getElement();
        if (element) {
            element.classList.toggle('p-map-marker-active', active && !this.$unstyled());
            element.setAttribute('aria-expanded', String(active));
        }
    }

    private destroyPopupView() {
        this.popupView?.destroy();
        this.popupView = null;
    }

    /******************** Map events ********************/

    private onMapMoveEnd() {
        const map = this.map;
        if (!map) {
            return;
        }
        const point = map.getCenter();
        const center = { lat: point.lat, lng: point.lng };
        const zoom = map.getZoom();
        const current = this.center();
        if (!current || current.lat !== center.lat || current.lng !== center.lng) {
            this.center.set(center);
        }
        if (this.zoom() !== zoom) {
            this.zoom.set(zoom);
        }
        const bounds = map.getBounds();
        const area: MapBounds = { north: bounds.getNorth(), south: bounds.getSouth(), east: bounds.getEast(), west: bounds.getWest() };
        this.onMoveEnd.emit({ center, zoom, bounds: area });
    }

    private onMapZoomEnd() {
        if (!this.announceZoom || !this.map) {
            return;
        }
        const zoom = this.map.getZoom();
        clearTimeout(this.announceTimer);
        this.announceTimer = setTimeout(() => this.announce(format(this.labelOf('zoomLevel'), zoom)), 400);
    }

    private readonly onWheelCapture = (event: WheelEvent) => {
        if (this.scrollWheelZoom() !== 'ctrl' || !this.interactive() || event.ctrlKey || event.metaKey) {
            return;
        }
        // Leaflet listens on the container: stop the event before it, and keep its default action, the page scroll.
        event.stopPropagation();
        this.scrollHintVisible.set(true);
        clearTimeout(this.hintTimer);
        this.hintTimer = setTimeout(() => this.scrollHintVisible.set(false), 1500);
    };

    private onResize() {
        const container = this.containerElement()?.nativeElement;
        if (!container || !this.map) {
            return;
        }
        const size = { width: container.clientWidth, height: container.clientHeight };
        const wasHidden = !this.lastSize.width || !this.lastSize.height;
        this.lastSize = size;
        this.map.invalidateSize({ animate: false });
        if (wasHidden && size.width && size.height) {
            this.initialView();
        }
    }

    private announce(message: string) {
        this.announceToggle = !this.announceToggle;
        this.announcement.set(message + (this.announceToggle ? '' : ' '));
    }
}

@NgModule({
    imports: [UIMap, SharedModule],
    exports: [UIMap, SharedModule]
})
export class MapModule {}
