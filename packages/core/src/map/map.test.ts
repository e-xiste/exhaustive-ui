import { Component, PLATFORM_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { MapClickEvent, MapLatLng, MapListMode, MapMarker, MapMarkerClickEvent, MapMoveEndEvent, MapReadyEvent, MapScrollWheelZoom } from '@exhaustive-ui/core/types/map';
import { UIMap, MAP_DEFAULT_LABELS, MAP_LEAFLET_LOADER, MAP_OSM_ATTRIBUTION, MAP_OSM_TILE_URL } from './map';

// A 1x1 transparent GIF: the tests never load a real tile.
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const flush = () => new Promise((resolve) => setTimeout(resolve));

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const waitFor = async (check: () => unknown, timeout = 3000) => {
    const start = Date.now();
    while (!check()) {
        if (Date.now() - start > timeout) {
            throw new Error('waitFor timed out');
        }
        await wait(10);
    }
};

const PLACES: MapMarker[] = [
    { id: 'eiffel', lat: 48.8584, lng: 2.2945, title: 'Eiffel Tower', description: 'Wrought-iron tower on the Champ de Mars' },
    { id: 'louvre', lat: 48.8606, lng: 2.3376, title: 'Louvre Museum', description: 'The most visited museum in the world' },
    { id: 'notre-dame', lat: 48.853, lng: 2.3499, title: 'Notre-Dame de Paris' }
];

let realLeaflet: any;
const tileUrls: string[] = [];
let previousL: unknown;
let hadL = false;

/**
 * Leaflet with tile layers that load a blank image, whatever their URL: the URL asked for is recorded in tileUrls.
 */
const stubLeaflet = () => {
    const L = Object.create(realLeaflet);
    L.tileLayer = (url: string, options: any) => {
        tileUrls.push(url);
        return realLeaflet.tileLayer(BLANK, options);
    };
    return L;
};

@Component({
    standalone: true,
    imports: [UIMap],
    template: `
        <p-map
            [markers]="markers()"
            [(center)]="center"
            [(zoom)]="zoom"
            [fitMarkers]="fitMarkers()"
            [interactive]="interactive()"
            [scrollWheelZoom]="scrollWheelZoom()"
            [tileUrl]="tileUrl()"
            [attribution]="attribution()"
            [list]="list()"
            [(listVisible)]="listVisible"
            [labels]="labels()"
            height="300px"
            (onReady)="ready = $event"
            (onMarkerClick)="markerClicks.push($event)"
            (onMapClick)="mapClicks.push($event)"
            (onMoveEnd)="moves.push($event)"
            (onLoadError)="loadErrors.push($event)"
        />
    `
})
class MapHost {
    markers = signal<MapMarker[]>(PLACES);
    center = signal<MapLatLng | undefined>({ lat: 48.8566, lng: 2.3522 });
    zoom = signal<number | undefined>(12);
    fitMarkers = signal(false);
    interactive = signal(true);
    scrollWheelZoom = signal<MapScrollWheelZoom>('ctrl');
    tileUrl = signal<string | null>(MAP_OSM_TILE_URL);
    attribution = signal<string | null>(null);
    list = signal<MapListMode>('toggle');
    listVisible = signal(false);
    labels = signal<any>(null);
    ready: MapReadyEvent | null = null;
    markerClicks: MapMarkerClickEvent[] = [];
    mapClicks: MapClickEvent[] = [];
    moves: MapMoveEndEvent[] = [];
    loadErrors: unknown[] = [];
}

@Component({
    standalone: true,
    imports: [UIMap],
    template: `
        <p-map [markers]="markers" [center]="{ lat: 48.8566, lng: 2.3522 }" [zoom]="12" height="300px">
            <ng-template #popup let-marker>
                <div class="custom-popup">
                    <h3>{{ marker.title }}</h3>
                    <span class="visits">{{ marker.data.visits }} visits</span>
                    <button type="button" class="popup-action">Directions</button>
                </div>
            </ng-template>
            <ng-template #marker let-marker>
                <span class="custom-marker">{{ marker.data.short }}</span>
            </ng-template>
            <ng-template #item let-marker>
                <span class="custom-item">{{ marker.title }} ({{ marker.data.visits }})</span>
            </ng-template>
        </p-map>
    `
})
class TemplateHost {
    markers: MapMarker[] = [
        { id: 1, lat: 48.8584, lng: 2.2945, title: 'Eiffel Tower', data: { short: 'ET', visits: 7 } },
        { id: 2, lat: 48.8606, lng: 2.3376, title: 'Louvre Museum', data: { short: 'LM', visits: 9 } }
    ];
}

describe('Map', () => {
    let fixture: ComponentFixture<MapHost>;
    let hostComponent: MapHost;
    let map: UIMap;
    let host: HTMLElement;

    beforeAll(async () => {
        const globals = window as any;
        hadL = 'L' in globals;
        previousL = globals.L;
        const module: any = await import('leaflet');
        realLeaflet = typeof module.map === 'function' ? module : module.default;
    });

    afterAll(() => {
        // Leaflet sets window.L when it is first evaluated: restore the global as it was.
        const globals = window as any;
        if (hadL) {
            globals.L = previousL;
        } else {
            delete globals.L;
        }
    });

    const create = async (providers: any[] = [], configure?: (host: MapHost) => void) => {
        tileUrls.length = 0;
        await TestBed.configureTestingModule({
            imports: [MapHost, TemplateHost],
            providers: [provideZonelessChangeDetection(), { provide: MAP_LEAFLET_LOADER, useValue: () => Promise.resolve({ default: stubLeaflet() }) }, ...providers]
        }).compileComponents();
        fixture = TestBed.createComponent(MapHost);
        hostComponent = fixture.componentInstance;
        configure?.(hostComponent);
        host = fixture.nativeElement;
        document.body.appendChild(host);
        fixture.detectChanges();
        map = fixture.debugElement.children[0].componentInstance;
    };

    const render = async () => {
        await fixture.whenStable();
        fixture.detectChanges();
    };

    const ready = async () => {
        await waitFor(() => map.state() !== 'loading');
        await render();
        return map.getMap();
    };

    const markerElements = () => Array.from(host.querySelectorAll<HTMLElement>('.leaflet-marker-icon'));

    const markerElement = (id: string) => host.querySelector<HTMLElement>(`.leaflet-marker-icon[data-marker-id="${id}"]`)!;

    const container = () => host.querySelector<HTMLElement>('.p-map-container')!;

    const popupElement = () => host.querySelector<HTMLElement>('.leaflet-popup');

    const key = (target: HTMLElement, name: string) => {
        const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true });
        target.dispatchEvent(event);
        return event;
    };

    afterEach(() => {
        fixture?.destroy();
        host?.remove();
    });

    describe('Rendering', () => {
        beforeEach(() => create());

        it('renders the root, a labelled map region and a loading placeholder before Leaflet is loaded', () => {
            const root = host.querySelector('p-map')!;
            expect(root.classList).toContain('p-map');
            expect(root.classList).toContain('p-component');
            expect(root.classList).toContain('p-map-loading');
            const region = container();
            expect(region.getAttribute('role')).toBe('region');
            expect(region.getAttribute('aria-roledescription')).toBe('map');
            expect(region.getAttribute('aria-label')).toBe('Map');
            expect(region.getAttribute('aria-busy')).toBe('true');
            const instructions = document.getElementById(region.getAttribute('aria-describedby')!)!;
            expect(instructions.textContent).toContain('arrow keys');
            const loading = host.querySelector('.p-map-loading-placeholder')!;
            expect(loading.getAttribute('role')).toBe('status');
            expect(loading.textContent).toContain('Loading the map');
            expect(host.querySelector<HTMLElement>('.p-map-viewport')!.style.height).toBe('300px');
        });

        it('creates the Leaflet map and emits onReady with the map and the namespace', async () => {
            const leafletMap = await ready();
            expect(map.state()).toBe('ready');
            expect(leafletMap).toBeTruthy();
            expect(hostComponent.ready!.map).toBe(leafletMap);
            expect(typeof hostComponent.ready!.leaflet.marker).toBe('function');
            expect(container().classList).toContain('leaflet-container');
            expect(container().hasAttribute('aria-busy')).toBe(false);
            expect(host.querySelector('.p-map-loading-placeholder')).toBeNull();
            expect(host.querySelector('p-map')!.getAttribute('data-p')).toContain('ready');
        });

        it('renders a marker for each place, reachable with Tab and named by its title', async () => {
            await ready();
            const markers = markerElements();
            expect(markers.length).toBe(3);
            const eiffel = markerElement('eiffel');
            expect(eiffel.getAttribute('role')).toBe('button');
            expect(eiffel.tabIndex).toBe(0);
            expect(eiffel.getAttribute('aria-label')).toBe('Eiffel Tower');
            expect(eiffel.getAttribute('aria-haspopup')).toBe('dialog');
            expect(eiffel.getAttribute('aria-expanded')).toBe('false');
            expect(eiffel.classList).toContain('p-map-marker');
            expect(eiffel.querySelector('.p-map-marker-content .p-map-marker-pin')).toBeTruthy();
        });

        it('keeps the keyboard handler of Leaflet: the map is focusable', async () => {
            await ready();
            expect(container().tabIndex).toBe(0);
            expect(map.getMap().keyboard.enabled()).toBe(true);
        });

        it('names the zoom buttons', async () => {
            await ready();
            expect(host.querySelector('.leaflet-control-zoom-in')!.getAttribute('aria-label')).toBe('Zoom In');
            expect(host.querySelector('.leaflet-control-zoom-out')!.getAttribute('aria-label')).toBe('Zoom Out');
        });
    });

    describe('Markers', () => {
        beforeEach(() => create());

        it('adds, moves and removes markers when the input changes', async () => {
            const leafletMap = await ready();
            const eiffelLayer = () => {
                let found: any = null;
                leafletMap.eachLayer((layer: any) => {
                    if (layer.getElement?.()?.getAttribute('data-marker-id') === 'eiffel') {
                        found = layer;
                    }
                });
                return found;
            };
            hostComponent.markers.set([{ ...PLACES[0], lat: 48.86, lng: 2.29 }, PLACES[1], { id: 'sacre-coeur', lat: 48.8867, lng: 2.3431, title: 'Sacré-Cœur' }]);
            await render();
            expect(markerElements().length).toBe(3);
            expect(markerElement('notre-dame')).toBeNull();
            expect(markerElement('sacre-coeur').getAttribute('aria-label')).toBe('Sacré-Cœur');
            expect(eiffelLayer().getLatLng().lat).toBeCloseTo(48.86);
            hostComponent.markers.set([]);
            await render();
            expect(markerElements().length).toBe(0);
        });

        it('updates the name of a marker whose title changed', async () => {
            await ready();
            hostComponent.markers.set([{ ...PLACES[0], title: 'Tour Eiffel' }]);
            await render();
            expect(markerElement('eiffel').getAttribute('aria-label')).toBe('Tour Eiffel');
            expect(markerElement('eiffel').tabIndex).toBe(0);
        });

        it('emits onMarkerClick and opens the default popup when a marker is clicked', async () => {
            await ready();
            markerElement('eiffel').click();
            await render();
            expect(hostComponent.markerClicks.length).toBe(1);
            expect(hostComponent.markerClicks[0].marker.id).toBe('eiffel');
            const popup = popupElement()!;
            expect(popup).toBeTruthy();
            expect(popup.getAttribute('role')).toBe('dialog');
            expect(popup.getAttribute('aria-label')).toBe('Eiffel Tower');
            expect(popup.querySelector('.p-map-popup-title')!.textContent).toBe('Eiffel Tower');
            expect(popup.querySelector('.p-map-popup-description')!.textContent).toContain('Champ de Mars');
            expect(popup.querySelector('.leaflet-popup-close-button')!.getAttribute('aria-label')).toBe('Close');
            expect(markerElement('eiffel').getAttribute('aria-expanded')).toBe('true');
            expect(markerElement('eiffel').classList).toContain('p-map-marker-active');
            expect(map.activeId()).toBe('eiffel');
            expect(document.activeElement === popup).toBe(false);
        });

        it('leaves out the description of the default popup when the marker has none', async () => {
            await ready();
            markerElement('notre-dame').click();
            await render();
            expect(popupElement()!.querySelector('.p-map-popup-description')).toBeNull();
        });

        it('opens the popup with Enter, moves the focus into it, and returns the focus on Escape', async () => {
            await ready();
            const eiffel = markerElement('eiffel');
            eiffel.focus();
            const event = key(eiffel, 'Enter');
            await render();
            expect(event.defaultPrevented).toBe(true);
            expect(hostComponent.markerClicks.length).toBe(1);
            const popup = popupElement()!;
            expect(document.activeElement).toBe(popup);
            key(popup, 'Escape');
            await render();
            expect(map.activeId()).toBeNull();
            expect(document.activeElement).toBe(eiffel);
            expect(eiffel.getAttribute('aria-expanded')).toBe('false');
        });

        it('opens the popup with Space', async () => {
            await ready();
            const louvre = markerElement('louvre');
            louvre.focus();
            key(louvre, ' ');
            await render();
            expect(map.activeId()).toBe('louvre');
            expect(popupElement()!.textContent).toContain('Louvre Museum');
        });

        it('returns the focus to the marker when the close button closes the popup', async () => {
            await ready();
            const eiffel = markerElement('eiffel');
            eiffel.focus();
            key(eiffel, 'Enter');
            await render();
            popupElement()!.querySelector<HTMLElement>('.leaflet-popup-close-button')!.click();
            await render();
            expect(map.activeId()).toBeNull();
            expect(document.activeElement).toBe(eiffel);
        });

        it('switches the popup from one marker to another', async () => {
            await ready();
            markerElement('eiffel').click();
            await render();
            markerElement('louvre').click();
            await render();
            expect(host.querySelectorAll('.leaflet-popup').length).toBe(1);
            expect(popupElement()!.textContent).toContain('Louvre Museum');
            expect(markerElement('eiffel').getAttribute('aria-expanded')).toBe('false');
            expect(markerElement('louvre').getAttribute('aria-expanded')).toBe('true');
        });

        it('opens and closes popups with openPopup and closePopup', async () => {
            await ready();
            map.openPopup('notre-dame');
            await render();
            expect(popupElement()!.textContent).toContain('Notre-Dame');
            map.closePopup();
            await render();
            expect(map.activeId()).toBeNull();
            await wait(250);
            expect(popupElement()).toBeNull();
        });

        it('closes the popup of a marker that is removed', async () => {
            await ready();
            map.openPopup('eiffel');
            await render();
            hostComponent.markers.set([PLACES[1]]);
            await render();
            expect(map.activeId()).toBeNull();
            await wait(250);
            expect(popupElement()).toBeNull();
        });
    });

    describe('Fit to markers', () => {
        it('fits the markers with fitMarkers', async () => {
            await create([], (h) => h.fitMarkers.set(true));
            const leafletMap = await ready();
            const bounds = leafletMap.getBounds();
            for (const place of PLACES) {
                expect(bounds.contains([place.lat, place.lng])).toBe(true);
            }
            hostComponent.markers.set([...PLACES, { id: 'versailles', lat: 48.8049, lng: 2.1204, title: 'Palace of Versailles' }]);
            await render();
            expect(leafletMap.getBounds().contains([48.8049, 2.1204])).toBe(true);
        });

        it('fits the markers when there is no center, and shows the world without markers', async () => {
            await create([], (h) => {
                h.center.set(undefined);
                h.zoom.set(undefined);
            });
            const leafletMap = await ready();
            expect(leafletMap.getBounds().contains([PLACES[0].lat, PLACES[0].lng])).toBe(true);
            expect(hostComponent.center()).toBeTruthy();
            fixture.destroy();
            host.remove();
            TestBed.resetTestingModule();
            await create([], (h) => {
                h.center.set(undefined);
                h.zoom.set(undefined);
                h.markers.set([]);
            });
            const world = await ready();
            expect(world.getZoom()).toBe(2);
        });
    });

    describe('Center and zoom', () => {
        beforeEach(() => create());

        it('starts at the center and the zoom', async () => {
            const leafletMap = await ready();
            expect(leafletMap.getCenter().lat).toBeCloseTo(48.8566, 3);
            expect(leafletMap.getCenter().lng).toBeCloseTo(2.3522, 3);
            expect(leafletMap.getZoom()).toBe(12);
        });

        it('moves the map when center or zoom change', async () => {
            const leafletMap = await ready();
            hostComponent.center.set({ lat: 45.764, lng: 4.8357 });
            hostComponent.zoom.set(10);
            await render();
            await waitFor(() => Math.abs(leafletMap.getCenter().lat - 45.764) < 1e-4 && leafletMap.getZoom() === 10);
            expect(leafletMap.getCenter().lng).toBeCloseTo(4.8357, 4);
        });

        it('updates the two-way center and zoom and emits onMoveEnd when the map moves', async () => {
            const leafletMap = await ready();
            hostComponent.moves.length = 0;
            leafletMap.setView([43.2965, 5.3698], 11, { animate: false });
            await render();
            expect(hostComponent.center()!.lat).toBeCloseTo(43.2965, 3);
            expect(hostComponent.center()!.lng).toBeCloseTo(5.3698, 3);
            expect(hostComponent.zoom()).toBe(11);
            const move = hostComponent.moves.at(-1)!;
            expect(move.zoom).toBe(11);
            expect(move.bounds.north).toBeGreaterThan(move.bounds.south);
            expect(move.bounds.east).toBeGreaterThan(move.bounds.west);
            expect(move.center.lat).toBeCloseTo(43.2965, 3);
        });

        it('emits onMapClick with the position', async () => {
            const leafletMap = await ready();
            const originalEvent = new MouseEvent('click');
            leafletMap.fire('click', { latlng: realLeaflet.latLng(48.85, 2.35), originalEvent });
            expect(hostComponent.mapClicks.length).toBe(1);
            expect(hostComponent.mapClicks[0].lat).toBe(48.85);
            expect(hostComponent.mapClicks[0].lng).toBe(2.35);
            expect(hostComponent.mapClicks[0].originalEvent).toBe(originalEvent);
        });

        it('announces the zoom level politely', async () => {
            const leafletMap = await ready();
            leafletMap.setZoom(14, { animate: false });
            await wait(450);
            await render();
            const live = host.querySelector('[aria-live="polite"]')!;
            expect(live.textContent!.trim()).toBe('Zoom level 14');
        });

        it('moves with setView', async () => {
            const leafletMap = await ready();
            map.setView({ lat: 47.2184, lng: -1.5536 }, 9);
            await waitFor(() => hostComponent.zoom() === 9);
            expect(leafletMap.getZoom()).toBe(9);
            expect(hostComponent.center()!.lat).toBeCloseTo(47.2184, 2);
        });
    });

    describe('Interaction', () => {
        it('turns off moving and zooming when interactive is false', async () => {
            await create([], (h) => h.interactive.set(false));
            const leafletMap = await ready();
            expect(leafletMap.dragging.enabled()).toBe(false);
            expect(leafletMap.keyboard.enabled()).toBe(false);
            expect(leafletMap.scrollWheelZoom.enabled()).toBe(false);
            expect(leafletMap.doubleClickZoom.enabled()).toBe(false);
            expect(host.querySelector('.leaflet-control-zoom')).toBeNull();
            expect(container().tabIndex).toBe(-1);
            expect(host.querySelector('p-map')!.classList).toContain('p-map-static');
            expect(markerElement('eiffel').tabIndex).toBe(0);
            hostComponent.interactive.set(true);
            await render();
            expect(leafletMap.dragging.enabled()).toBe(true);
            expect(host.querySelector('.leaflet-control-zoom')).toBeTruthy();
            expect(container().tabIndex).toBe(0);
        });

        it('lets the page scroll and shows a hint when the wheel is used without Ctrl', async () => {
            await create();
            const leafletMap = await ready();
            expect(leafletMap.scrollWheelZoom.enabled()).toBe(true);
            const tile = host.querySelector('.leaflet-tile-pane') as HTMLElement;
            const plain = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true });
            tile.dispatchEvent(plain);
            await render();
            expect(plain.defaultPrevented).toBe(false);
            expect(map.scrollHintVisible()).toBe(true);
            const hint = host.querySelector('.p-map-scroll-hint')!;
            expect(hint.classList).toContain('p-map-scroll-hint-visible');
            expect(hint.getAttribute('aria-hidden')).toBe('true');
            expect(hint.textContent).toMatch(/(Ctrl|⌘) \+ scroll/);
            const withCtrl = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true, ctrlKey: true });
            tile.dispatchEvent(withCtrl);
            expect(withCtrl.defaultPrevented).toBe(true);
            await wait(100);
        });

        it('zooms with the wheel without a hint when scrollWheelZoom is true, and never when false', async () => {
            await create([], (h) => h.scrollWheelZoom.set(true));
            const leafletMap = await ready();
            const tile = host.querySelector('.leaflet-tile-pane') as HTMLElement;
            const plain = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true });
            tile.dispatchEvent(plain);
            expect(plain.defaultPrevented).toBe(true);
            expect(map.scrollHintVisible()).toBe(false);
            hostComponent.scrollWheelZoom.set(false);
            await render();
            expect(leafletMap.scrollWheelZoom.enabled()).toBe(false);
        });

        it('turns off the animations when the user prefers reduced motion', async () => {
            const original = window.matchMedia;
            window.matchMedia = ((query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} })) as any;
            try {
                await create();
                const leafletMap = await ready();
                expect(leafletMap.options.zoomAnimation).toBe(false);
                expect(leafletMap.options.fadeAnimation).toBe(false);
                expect(leafletMap.options.inertia).toBe(false);
            } finally {
                window.matchMedia = original;
            }
        });
    });

    describe('Tiles and attribution', () => {
        it('uses the OpenStreetMap tiles with their attribution by default', async () => {
            await create();
            await ready();
            expect(tileUrls).toEqual([MAP_OSM_TILE_URL]);
            const attribution = host.querySelector('.leaflet-control-attribution')!;
            const link = attribution.querySelector<HTMLAnchorElement>('a[href="https://www.openstreetmap.org/copyright"]')!;
            expect(link.textContent).toBe('OpenStreetMap');
            expect(attribution.textContent).toContain('© OpenStreetMap contributors');
            expect(attribution.textContent).toContain('Leaflet');
        });

        it('keeps the OpenStreetMap attribution with the default tiles when another attribution is given', async () => {
            await create([], (h) => h.attribution.set('Data © City of Paris'));
            await ready();
            const text = host.querySelector('.leaflet-control-attribution')!.textContent!;
            expect(text).toContain('© OpenStreetMap contributors');
            expect(text).toContain('Data © City of Paris');
        });

        it('switches to another tile source with its attribution', async () => {
            await create();
            await ready();
            hostComponent.tileUrl.set('https://tiles.example.com/{z}/{x}/{y}.png');
            hostComponent.attribution.set('© Example tiles');
            await render();
            expect(tileUrls.at(-1)).toBe('https://tiles.example.com/{z}/{x}/{y}.png');
            const text = host.querySelector('.leaflet-control-attribution')!.textContent!;
            expect(text).toContain('© Example tiles');
            expect(text).not.toContain('OpenStreetMap');
            expect(host.querySelectorAll('.leaflet-tile-pane .leaflet-layer').length).toBe(1);
        });

        it('shows no tiles when tileUrl is null, and still shows an attribution', async () => {
            await create([], (h) => {
                h.tileUrl.set(null);
                h.attribution.set('My own layer');
            });
            await ready();
            expect(tileUrls).toEqual([]);
            expect(host.querySelectorAll('.leaflet-tile-pane .leaflet-layer').length).toBe(0);
            expect(host.querySelector('.leaflet-control-attribution')!.textContent).toContain('My own layer');
        });

        it('exports the OpenStreetMap attribution', () => {
            expect(MAP_OSM_ATTRIBUTION).toContain('https://www.openstreetmap.org/copyright');
        });
    });

    describe('List of places', () => {
        beforeEach(() => create());

        const toggle = () => host.querySelector<HTMLButtonElement>('.p-map-list-toggle')!;
        const list = () => host.querySelector<HTMLUListElement>('.p-map-list')!;
        const buttons = () => Array.from(host.querySelectorAll<HTMLButtonElement>('.p-map-list-button'));

        it('has a toggle button that shows and hides the list', async () => {
            await render();
            expect(toggle().textContent!.trim()).toBe('List of places (3)');
            expect(toggle().getAttribute('aria-expanded')).toBe('false');
            expect(toggle().getAttribute('aria-controls')).toBe(list().id);
            expect(list().hidden).toBe(true);
            toggle().click();
            await render();
            expect(toggle().getAttribute('aria-expanded')).toBe('true');
            expect(list().hidden).toBe(false);
            expect(hostComponent.listVisible()).toBe(true);
            expect(list().getAttribute('aria-label')).toBe('Places on the map');
            expect(buttons().map((button) => button.querySelector('.p-map-list-title')!.textContent)).toEqual(['Eiffel Tower', 'Louvre Museum', 'Notre-Dame de Paris']);
            expect(buttons()[0].querySelector('.p-map-list-description')!.textContent).toContain('Champ de Mars');
            expect(buttons()[2].querySelector('.p-map-list-description')).toBeNull();
        });

        it('shows a place on the map when it is chosen in the list', async () => {
            const leafletMap = await ready();
            hostComponent.listVisible.set(true);
            await render();
            buttons()[1].dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
            await render();
            expect(hostComponent.markerClicks.at(-1)!.marker.id).toBe('louvre');
            expect(map.activeId()).toBe('louvre');
            expect(popupElement()!.textContent).toContain('Louvre Museum');
            await waitFor(() => leafletMap.getZoom() >= 14);
            expect(buttons()[1].getAttribute('aria-current')).toBe('true');
            expect(buttons()[1].parentElement!.classList).toContain('p-map-list-item-active');
            expect(document.activeElement === popupElement()).toBe(false);
        });

        it('moves the focus into the popup when a place is chosen with the keyboard, and back on Escape', async () => {
            await ready();
            hostComponent.listVisible.set(true);
            await render();
            const button = buttons()[0];
            button.focus();
            button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }));
            await render();
            expect(document.activeElement).toBe(popupElement());
            key(popupElement()!, 'Escape');
            await render();
            expect(document.activeElement).toBe(button);
        });

        it('is always shown with list visible, and absent with list none', async () => {
            hostComponent.list.set('visible');
            await render();
            expect(toggle()).toBeNull();
            expect(list().hidden).toBe(false);
            hostComponent.list.set('none');
            await render();
            expect(list()).toBeNull();
        });

        it('says when there is no place', async () => {
            hostComponent.markers.set([]);
            hostComponent.list.set('visible');
            await render();
            expect(host.querySelector('.p-map-list-empty')!.textContent).toBe('No places');
        });
    });

    describe('Labels', () => {
        it('replaces the texts with labels', async () => {
            await create([], (h) => h.labels.set({ map: 'Carte', zoomIn: 'Zoomer', zoomOut: 'Dézoomer', listToggle: 'Lieux ({0})', closePopup: 'Fermer' }));
            await ready();
            expect(container().getAttribute('aria-label')).toBe('Carte');
            expect(host.querySelector('.leaflet-control-zoom-in')!.getAttribute('aria-label')).toBe('Zoomer');
            expect(host.querySelector('.leaflet-control-zoom-out')!.getAttribute('aria-label')).toBe('Dézoomer');
            expect(host.querySelector('.p-map-list-toggle')!.textContent!.trim()).toBe('Lieux (3)');
            map.openPopup('eiffel');
            expect(popupElement()!.querySelector('.leaflet-popup-close-button')!.getAttribute('aria-label')).toBe('Fermer');
        });

        it('takes the zoom texts from the translation configuration', async () => {
            await create();
            const config = TestBed.inject(Exhaustive);
            const original = config.translation;
            try {
                config.setTranslation({ aria: { ...original.aria, zoomIn: 'Agrandir', zoomOut: 'Réduire' } });
                await ready();
                expect(host.querySelector('.leaflet-control-zoom-in')!.getAttribute('aria-label')).toBe('Agrandir');
                expect(host.querySelector('.leaflet-control-zoom-out')!.getAttribute('aria-label')).toBe('Réduire');
            } finally {
                config.setTranslation(original);
            }
        });

        it('takes the texts from the map section of the translation and follows its changes', async () => {
            await create();
            await ready();
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ map: { map: 'Carte', zoomIn: 'Zoomer', list: 'Lieux sur la carte', listToggle: 'Lieux ({0})' } });
            await render();
            expect(container().getAttribute('aria-label')).toBe('Carte');
            expect(host.querySelector('.p-map-list-toggle')!.textContent!.trim()).toBe('Lieux (3)');
            expect(host.querySelector('.p-map-list')!.getAttribute('aria-label')).toBe('Lieux sur la carte');
            expect(host.querySelector('.leaflet-control-zoom-in')!.getAttribute('aria-label')).toBe('Zoomer');
            config.setTranslation({ map: { map: 'Mapa' } });
            await render();
            expect(container().getAttribute('aria-label')).toBe('Mapa');
        });

        it('prefers the map section over the flat aria texts, and the labels input over both', async () => {
            await create([], (h) => h.labels.set({ zoomOut: 'Dézoomer' }));
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ aria: { ...config.translation.aria, zoomIn: 'Agrandir', zoomOut: 'Réduire' }, map: { zoomIn: 'Zoomer', zoomOut: 'Moins' } });
            await ready();
            await render();
            expect(host.querySelector('.leaflet-control-zoom-in')!.getAttribute('aria-label')).toBe('Zoomer');
            expect(host.querySelector('.leaflet-control-zoom-out')!.getAttribute('aria-label')).toBe('Dézoomer');
        });

        it('exports the default labels', () => {
            expect(MAP_DEFAULT_LABELS.map).toBe('Map');
            expect(MAP_DEFAULT_LABELS.scrollHintMac).toContain('⌘');
        });
    });

    describe('Templates', () => {
        let templateFixture: ComponentFixture<TemplateHost>;
        let templateHost: HTMLElement;
        let templateMap: UIMap;

        beforeEach(async () => {
            await TestBed.configureTestingModule({
                imports: [TemplateHost],
                providers: [provideZonelessChangeDetection(), { provide: MAP_LEAFLET_LOADER, useValue: () => Promise.resolve(stubLeaflet()) }]
            }).compileComponents();
            templateFixture = TestBed.createComponent(TemplateHost);
            templateHost = templateFixture.nativeElement;
            document.body.appendChild(templateHost);
            templateFixture.detectChanges();
            templateMap = templateFixture.debugElement.children[0].componentInstance;
            await waitFor(() => templateMap.state() === 'ready');
            await templateFixture.whenStable();
        });

        afterEach(() => {
            templateFixture.destroy();
            templateHost.remove();
        });

        it('loads a Leaflet module without a default export', () => {
            expect(templateMap.getMap()).toBeTruthy();
        });

        it('renders the markers with the marker template', () => {
            const markers = Array.from(templateHost.querySelectorAll('.leaflet-marker-icon .custom-marker')).map((element) => element.textContent);
            expect(markers).toEqual(['ET', 'LM']);
            expect(templateHost.querySelector('.p-map-marker-pin')).toBeNull();
        });

        it('renders the popup with the popup template, with Angular bindings', async () => {
            templateMap.openPopup(2, true);
            templateFixture.detectChanges();
            const popup = templateHost.querySelector('.leaflet-popup')!;
            expect(popup.querySelector('.custom-popup h3')!.textContent).toBe('Louvre Museum');
            expect(popup.querySelector('.visits')!.textContent).toBe('9 visits');
            expect(popup.querySelector('.popup-action')).toBeTruthy();
            expect(popup.querySelector('.p-map-popup')).toBeNull();
            templateMap.closePopup();
            templateFixture.detectChanges();
            expect(templateHost.querySelector('.custom-popup')).toBeNull();
        });

        it('renders the list with the item template', () => {
            const items = Array.from(templateHost.querySelectorAll('.p-map-list-button .custom-item')).map((element) => element.textContent);
            expect(items).toEqual(['Eiffel Tower (7)', 'Louvre Museum (9)']);
        });
    });

    describe('Loading errors and server rendering', () => {
        it('shows an error and explains how to install Leaflet when it cannot be loaded', async () => {
            const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
            try {
                await create([{ provide: MAP_LEAFLET_LOADER, useValue: () => Promise.reject(new Error("Cannot find module 'leaflet'")) }]);
                await waitFor(() => map.state() === 'error');
                await render();
                const message = host.querySelector('.p-map-error-message')!;
                expect(message.getAttribute('role')).toBe('alert');
                expect(message.textContent).toBe('The map could not be loaded.');
                expect(host.querySelector('p-map')!.classList).toContain('p-map-error');
                expect(errors).toHaveBeenCalled();
                expect(String(errors.mock.calls[0][0])).toContain('npm install leaflet');
                expect(hostComponent.loadErrors.length).toBe(1);
                expect(map.getMap()).toBeNull();
            } finally {
                errors.mockRestore();
            }
        });

        it('shows an error when the module loaded is not Leaflet', async () => {
            const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
            try {
                await create([{ provide: MAP_LEAFLET_LOADER, useValue: () => Promise.resolve({ default: {} }) }]);
                await waitFor(() => map.state() === 'error');
                expect(String(errors.mock.calls[0][0])).toContain('not Leaflet');
            } finally {
                errors.mockRestore();
            }
        });

        it('does not load Leaflet on the server', async () => {
            const loader = vi.fn(() => Promise.resolve({ default: stubLeaflet() }));
            await create(
                [
                    { provide: PLATFORM_ID, useValue: 'server' },
                    { provide: MAP_LEAFLET_LOADER, useValue: loader }
                ],
                (h) => h.listVisible.set(true)
            );
            await flush();
            await render();
            expect(host.querySelectorAll('.p-map-list-button').length).toBe(3);
            expect(loader).not.toHaveBeenCalled();
            expect(map.state()).toBe('loading');
            expect(host.querySelector('.p-map-loading-placeholder')).toBeTruthy();
            expect(container().getAttribute('role')).toBe('region');
        });

        it('removes the Leaflet map when it is destroyed', async () => {
            await create();
            const leafletMap = await ready();
            const remove = vi.spyOn(leafletMap, 'remove');
            fixture.destroy();
            expect(remove).toHaveBeenCalled();
            expect(map.getMap()).toBeNull();
        });

        it('does not create the map when it is destroyed while Leaflet loads', async () => {
            let resolve!: (value: unknown) => void;
            await create([{ provide: MAP_LEAFLET_LOADER, useValue: () => new Promise((r) => (resolve = r)) }]);
            await flush();
            fixture.destroy();
            resolve({ default: stubLeaflet() });
            await flush();
            expect(map.getMap()).toBeNull();
        });
    });

    describe('Pass Through and unstyled', () => {
        const createWithTemplate = async (template: string) => {
            await TestBed.configureTestingModule({
                imports: [MapHost],
                providers: [provideZonelessChangeDetection(), { provide: MAP_LEAFLET_LOADER, useValue: () => Promise.resolve({ default: stubLeaflet() }) }]
            })
                .overrideComponent(MapHost, { set: { template } })
                .compileComponents();
            fixture = TestBed.createComponent(MapHost);
            hostComponent = fixture.componentInstance;
            host = fixture.nativeElement;
            document.body.appendChild(host);
            fixture.detectChanges();
            map = fixture.debugElement.children[0].componentInstance;
        };

        it('passes attributes to the elements', async () => {
            await createWithTemplate(
                `<p-map [markers]="markers()" [center]="center()" [zoom]="12" height="200px" list="visible" [pt]="{ root: { 'data-root': 'yes' }, container: { 'data-container': 'yes' }, viewport: { class: 'my-viewport' }, list: { 'data-list': 'yes' }, listItem: { 'data-item': 'yes' }, listButton: { 'data-button': 'yes' }, marker: { 'data-pin': 'yes' }, popup: { 'data-popup': 'yes' }, popupTitle: { 'data-title': 'yes' } }" />`
            );
            expect(host.querySelector('.p-map-loading-placeholder')).toBeTruthy();
            await ready();
            expect(host.querySelector('p-map')!.getAttribute('data-root')).toBe('yes');
            expect(container().getAttribute('data-container')).toBe('yes');
            expect(host.querySelector('.p-map-viewport')!.classList).toContain('my-viewport');
            expect(host.querySelector('.p-map-list')!.getAttribute('data-list')).toBe('yes');
            expect(host.querySelectorAll('[data-item="yes"]').length).toBe(3);
            expect(host.querySelectorAll('[data-button="yes"]').length).toBe(3);
            expect(host.querySelectorAll('.leaflet-marker-icon [data-pin="yes"]').length).toBe(3);
            map.openPopup('eiffel');
            expect(host.querySelector('.leaflet-popup [data-popup="yes"]')).toBeTruthy();
            expect(host.querySelector('.leaflet-popup [data-title="yes"]')!.textContent).toBe('Eiffel Tower');
        });

        it('renders without its classes when unstyled', async () => {
            await createWithTemplate(`<p-map [markers]="markers()" [center]="center()" [zoom]="12" height="200px" list="visible" [unstyled]="true" />`);
            await ready();
            const root = host.querySelector('p-map')!;
            expect(root.classList).not.toContain('p-map');
            expect(host.querySelector('.p-map-container')).toBeNull();
            expect(host.querySelector('.p-map-list')).toBeNull();
            expect(host.querySelectorAll('.leaflet-marker-icon').length).toBe(3);
            expect(host.querySelector('.p-map-marker')).toBeNull();
            expect(host.querySelector('[role="region"]')!.classList).toContain('leaflet-container');
            map.openPopup('eiffel');
            expect(host.querySelector('.leaflet-popup')!.textContent).toContain('Eiffel Tower');
            expect(host.querySelector('.p-map-popup')).toBeNull();
        });
    });
});
