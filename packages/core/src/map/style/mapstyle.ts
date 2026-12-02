import { Injectable } from '@angular/core';
import { style as map_style } from '@exhaustive-ui/styles/map';
import { BaseStyle } from '@exhaustive-ui/core/base';

const classes = {
    root: ({ instance }) => [
        'p-map p-component',
        {
            'p-map-ready': instance.state() === 'ready',
            'p-map-loading': instance.state() === 'loading',
            'p-map-error': instance.state() === 'error',
            'p-map-static': !instance.interactive()
        }
    ],
    viewport: 'p-map-viewport',
    container: 'p-map-container',
    loading: 'p-map-loading-placeholder',
    loadingIcon: 'p-map-loading-icon',
    loadingText: 'p-map-loading-text',
    error: 'p-map-error-message',
    scrollHint: ({ instance }) => ['p-map-scroll-hint', { 'p-map-scroll-hint-visible': instance.scrollHintVisible() }],
    markerIcon: 'p-map-marker',
    markerContent: 'p-map-marker-content',
    markerPin: 'p-map-marker-pin',
    popupContainer: 'p-map-popup-container',
    popup: 'p-map-popup',
    popupTitle: 'p-map-popup-title',
    popupDescription: 'p-map-popup-description',
    listToggle: 'p-map-list-toggle',
    listToggleIcon: 'p-map-list-toggle-icon',
    list: 'p-map-list',
    listItem: ({ active }) => ['p-map-list-item', { 'p-map-list-item-active': active }],
    listButton: 'p-map-list-button',
    listTitle: 'p-map-list-title',
    listDescription: 'p-map-list-description',
    emptyList: 'p-map-list-empty'
};

@Injectable()
export class MapStyle extends BaseStyle {
    name = 'map';

    style = map_style;

    classes = classes;
}

/**
 *
 * Map shows places on an interactive OpenStreetMap map, with popups rendered by Angular and a list of the places as its text alternative. It uses Leaflet, an optional peer dependency loaded in the browser only, and needs no API key.
 *
 * [Live Demo](https://exhaustive-ui.com/map/)
 *
 * @module mapstyle
 *
 */
export enum MapClasses {
    /**
     * Class name of the root element
     */
    root = 'p-map',
    /**
     * Class name of the root element once the map is ready
     */
    ready = 'p-map-ready',
    /**
     * Class name of the root element while Leaflet loads
     */
    loading = 'p-map-loading',
    /**
     * Class name of the root element when Leaflet could not be loaded
     */
    error = 'p-map-error',
    /**
     * Class name of the root element of a map that cannot be moved or zoomed
     */
    static = 'p-map-static',
    /**
     * Class name of the frame around the map
     */
    viewport = 'p-map-viewport',
    /**
     * Class name of the element that holds the Leaflet map
     */
    container = 'p-map-container',
    /**
     * Class name of the placeholder shown while Leaflet loads
     */
    loadingPlaceholder = 'p-map-loading-placeholder',
    /**
     * Class name of the message shown when Leaflet could not be loaded
     */
    errorMessage = 'p-map-error-message',
    /**
     * Class name of the hint shown when the page is scrolled over the map
     */
    scrollHint = 'p-map-scroll-hint',
    /**
     * Class name of a marker
     */
    marker = 'p-map-marker',
    /**
     * Class name of the content of a marker
     */
    markerContent = 'p-map-marker-content',
    /**
     * Class name of the pin of a default marker
     */
    markerPin = 'p-map-marker-pin',
    /**
     * Class name of the marker whose popup is open
     */
    markerActive = 'p-map-marker-active',
    /**
     * Class name of the popup
     */
    popupContainer = 'p-map-popup-container',
    /**
     * Class name of the content of the default popup
     */
    popup = 'p-map-popup',
    /**
     * Class name of the title of the default popup
     */
    popupTitle = 'p-map-popup-title',
    /**
     * Class name of the description of the default popup
     */
    popupDescription = 'p-map-popup-description',
    /**
     * Class name of the button that shows and hides the list of places
     */
    listToggle = 'p-map-list-toggle',
    /**
     * Class name of the list of places
     */
    list = 'p-map-list',
    /**
     * Class name of an item of the list of places
     */
    listItem = 'p-map-list-item',
    /**
     * Class name of the button of an item of the list of places
     */
    listButton = 'p-map-list-button'
}
