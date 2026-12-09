import type { TemplateRef } from '@angular/core';
import { PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link Map.pt}
 * @group Interface
 */
export interface MapPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the frame around the map, its loading placeholder and its error.
     */
    viewport?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the element that holds the Leaflet map.
     */
    container?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the placeholder shown while Leaflet loads.
     */
    loading?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the message shown when Leaflet could not be loaded.
     */
    error?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the hint shown when the page is scrolled over the map.
     */
    scrollHint?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the content of a default marker.
     */
    marker?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the content of the default popup.
     */
    popup?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the title of the default popup.
     */
    popupTitle?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the description of the default popup.
     */
    popupDescription?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the button that shows and hides the list of places.
     */
    listToggle?: PassThroughOption<HTMLButtonElement, I>;
    /**
     * Used to pass attributes to the list of places.
     */
    list?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to the items of the list of places.
     */
    listItem?: PassThroughOption<HTMLLIElement, I>;
    /**
     * Used to pass attributes to the buttons of the list of places.
     */
    listButton?: PassThroughOption<HTMLButtonElement, I>;
}

/**
 * Defines valid pass-through options in Map component.
 * @see {@link MapPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type MapPassThrough<I = unknown> = PassThrough<I, MapPassThroughOptions<I>>;

/**
 * A geographic position, in degrees.
 * @group Interface
 */
export interface MapLatLng {
    /**
     * Latitude, from -90 to 90.
     */
    lat: number;
    /**
     * Longitude, from -180 to 180.
     */
    lng: number;
}

/**
 * The area shown by the map, in degrees.
 * @group Interface
 */
export interface MapBounds {
    /**
     * Latitude of the northern edge.
     */
    north: number;
    /**
     * Latitude of the southern edge.
     */
    south: number;
    /**
     * Longitude of the eastern edge.
     */
    east: number;
    /**
     * Longitude of the western edge.
     */
    west: number;
}

/**
 * A place shown as a marker on the map and as an item of the list of places.
 * @template T Type of the custom data.
 * @group Interface
 */
export interface MapMarker<T = any> extends MapLatLng {
    /**
     * Unique identifier of the marker.
     */
    id: string | number;
    /**
     * Name of the place: the accessible name of the marker, its tooltip, the title of the default popup and the text of its item in the list.
     */
    title: string;
    /**
     * Description of the place, shown in the default popup and in the list.
     */
    description?: string;
    /**
     * Any data of your own, available in the templates and the events.
     */
    data?: T;
}

/**
 * When the scroll wheel zooms the map. `ctrl` zooms only with Ctrl or ⌘ held and shows a hint otherwise, so that the page keeps scrolling.
 * @group Types
 */
export type MapScrollWheelZoom = boolean | 'ctrl';

/**
 * How the list of places, the text alternative of the map, is shown. `toggle` adds a button that shows and hides it, `visible` always shows it, `none` hides it.
 * @group Types
 */
export type MapListMode = 'toggle' | 'visible' | 'none';

/**
 * State of the map: Leaflet is loading, the map is ready, or Leaflet could not be loaded.
 * @group Types
 */
export type MapState = 'loading' | 'ready' | 'error';

/**
 * Loads Leaflet. The default is `() => import('leaflet')`.
 * @group Types
 */
export type MapLeafletLoader = () => Promise<unknown>;

/**
 * Texts of the component. `{0}` is replaced by a value.
 * Also read from the `map` section of the translation configuration.
 * @group Interface
 */
export interface MapLabels {
    /**
     * Accessible name of the map when ariaLabel and ariaLabelledBy are not set.
     */
    map: string;
    /**
     * Role description of the map announced by screen readers.
     */
    roleDescription: string;
    /**
     * Keyboard instructions, the accessible description of the map.
     */
    instructions: string;
    /**
     * Accessible name of the zoom in button. Defaults to the zoomIn aria text of the translation configuration.
     */
    zoomIn: string;
    /**
     * Accessible name of the zoom out button. Defaults to the zoomOut aria text of the translation configuration.
     */
    zoomOut: string;
    /**
     * Accessible name of the close button of a popup. Defaults to the close aria text of the translation configuration.
     */
    closePopup: string;
    /**
     * Announced when the zoom level changes. {0} zoom level.
     */
    zoomLevel: string;
    /**
     * Hint shown when the page is scrolled over the map with scrollWheelZoom set to ctrl.
     */
    scrollHint: string;
    /**
     * Hint shown on Apple devices when the page is scrolled over the map with scrollWheelZoom set to ctrl.
     */
    scrollHintMac: string;
    /**
     * Shown while Leaflet loads.
     */
    loading: string;
    /**
     * Shown when Leaflet could not be loaded.
     */
    loadError: string;
    /**
     * Text of the button that shows and hides the list of places. {0} number of places.
     */
    listToggle: string;
    /**
     * Accessible name of the list of places.
     */
    list: string;
    /**
     * Shown in the list when there is no place.
     */
    emptyList: string;
}

/**
 * Custom marker click event.
 * @see {@link Map.onMarkerClick}
 * @group Events
 */
export interface MapMarkerClickEvent<T = any> {
    /**
     * Browser event: a click, or the key down of Enter or Space on a marker or a list item.
     */
    originalEvent: Event;
    /**
     * Clicked marker.
     */
    marker: MapMarker<T>;
}

/**
 * Custom map click event.
 * @see {@link Map.onMapClick}
 * @group Events
 */
export interface MapClickEvent extends MapLatLng {
    /**
     * Browser event.
     */
    originalEvent: Event;
}

/**
 * Custom move end event.
 * @see {@link Map.onMoveEnd}
 * @group Events
 */
export interface MapMoveEndEvent {
    /**
     * Center of the map.
     */
    center: MapLatLng;
    /**
     * Zoom level.
     */
    zoom: number;
    /**
     * Area shown by the map.
     */
    bounds: MapBounds;
}

/**
 * Custom ready event, for advanced use of Leaflet.
 * @see {@link Map.onReady}
 * @group Events
 */
export interface MapReadyEvent {
    /**
     * The Leaflet map, an `L.Map` from the `leaflet` package (types in `@types/leaflet`).
     */
    map: any;
    /**
     * The Leaflet namespace, `L`, to create layers, controls and shapes.
     */
    leaflet: any;
}

/**
 * Custom marker and popup template context.
 * @group Interface
 */
export interface MapMarkerTemplateContext<T = any> {
    /**
     * The marker.
     */
    $implicit: MapMarker<T>;
}

/**
 * Defines valid templates in Map.
 * @group Templates
 */
export interface MapTemplates {
    /**
     * Custom content of the popup of a marker, rendered by Angular when the popup opens.
     * @param {Object} context - marker data.
     */
    popup(context: MapMarkerTemplateContext): TemplateRef<MapMarkerTemplateContext>;
    /**
     * Custom content of a marker on the map, anchored by its bottom center on the position of the marker.
     * @param {Object} context - marker data.
     */
    marker(context: MapMarkerTemplateContext): TemplateRef<MapMarkerTemplateContext>;
    /**
     * Custom content of an item of the list of places.
     * @param {Object} context - marker data.
     */
    item(context: MapMarkerTemplateContext): TemplateRef<MapMarkerTemplateContext>;
}
