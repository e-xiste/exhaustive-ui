export const style = /*css*/ `
    .p-imagecropper {
        display: block;
        position: relative;
        width: 100%;
        height: dt('imagecropper.height');
        min-width: 0;
    }

    .p-imagecropper-viewport {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
        border-radius: dt('imagecropper.border.radius');
        background: dt('imagecropper.background');
        /* the pointer drags and pinches the image instead of scrolling the page */
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-tap-highlight-color: transparent;
    }

    .p-imagecropper-loaded .p-imagecropper-viewport {
        cursor: grab;
    }

    .p-imagecropper-dragging .p-imagecropper-viewport {
        cursor: grabbing;
    }

    .p-imagecropper-disabled .p-imagecropper-viewport {
        cursor: default;
    }

    .p-imagecropper-image {
        position: absolute;
        top: 50%;
        left: 50%; /* rtl-physical: image geometry does not mirror */
        max-width: none;
        max-height: none;
        transform-origin: center;
        will-change: transform;
        pointer-events: none;
        -webkit-user-drag: none;
    }

    .p-imagecropper-image-animated {
        transition: transform dt('imagecropper.transition.duration') ease-out;
    }

    .p-imagecropper-crop-area {
        position: absolute;
        top: 50%;
        left: 50%; /* rtl-physical: centred with translate(-50%) */
        transform: translate(-50%, -50%);
        box-sizing: border-box;
        border: dt('imagecropper.crop.area.border.width') solid dt('imagecropper.crop.area.border.color');
        /* everything around the crop area is dimmed */
        box-shadow: 0 0 0 100vmax dt('imagecropper.overlay.background');
        outline-color: transparent;
    }

    .p-imagecropper-round .p-imagecropper-crop-area {
        border-radius: 50%;
    }

    .p-imagecropper-crop-area:focus-visible {
        outline: dt('imagecropper.crop.area.focus.ring.width') dt('imagecropper.crop.area.focus.ring.style') dt('imagecropper.crop.area.focus.ring.color');
        outline-offset: dt('imagecropper.crop.area.focus.ring.offset');
        box-shadow:
            dt('imagecropper.crop.area.focus.ring.shadow'),
            0 0 0 100vmax dt('imagecropper.overlay.background');
    }

    .p-imagecropper-grid {
        position: absolute;
        inset: 0;
        pointer-events: none;
        border-radius: inherit;
        overflow: hidden;
    }

    .p-imagecropper-grid-line {
        position: absolute;
        background: dt('imagecropper.grid.color');
    }

    .p-imagecropper-grid-line[data-p-line='v1'],
    .p-imagecropper-grid-line[data-p-line='v2'] {
        top: 0;
        bottom: 0;
        width: dt('imagecropper.grid.width');
    }

    .p-imagecropper-grid-line[data-p-line='h1'],
    .p-imagecropper-grid-line[data-p-line='h2'] {
        inset-inline: 0;
        height: dt('imagecropper.grid.width');
    }

    .p-imagecropper-grid-line[data-p-line='v1'] {
        left: 33.333%; /* rtl-physical: rule-of-thirds grid of the image */
    }

    .p-imagecropper-grid-line[data-p-line='v2'] {
        left: 66.667%; /* rtl-physical: rule-of-thirds grid of the image */
    }

    .p-imagecropper-grid-line[data-p-line='h1'] {
        top: 33.333%;
    }

    .p-imagecropper-grid-line[data-p-line='h2'] {
        top: 66.667%;
    }

    .p-imagecropper-handle {
        position: absolute;
        width: dt('imagecropper.handle.size');
        height: dt('imagecropper.handle.size');
        margin: calc(dt('imagecropper.handle.size') / -2);
        box-sizing: border-box;
        background: dt('imagecropper.handle.background');
        border: 1px solid dt('imagecropper.handle.border.color');
        border-radius: dt('imagecropper.handle.border.radius');
        touch-action: none;
    }

    /* a larger invisible area to grab the handle with a finger */
    .p-imagecropper-handle::before {
        content: '';
        position: absolute;
        inset: -0.625rem;
    }

    .p-imagecropper-handle[data-p-handle='n'],
    .p-imagecropper-handle[data-p-handle='s'] {
        left: 50%; /* rtl-physical: compass handles (n, e, s, w) of the image */
        cursor: ns-resize;
    }

    .p-imagecropper-handle[data-p-handle='e'],
    .p-imagecropper-handle[data-p-handle='w'] {
        top: 50%;
        cursor: ew-resize;
    }

    .p-imagecropper-handle[data-p-handle='n'],
    .p-imagecropper-handle[data-p-handle='ne'],
    .p-imagecropper-handle[data-p-handle='nw'] {
        top: 0;
    }

    .p-imagecropper-handle[data-p-handle='s'],
    .p-imagecropper-handle[data-p-handle='se'],
    .p-imagecropper-handle[data-p-handle='sw'] {
        top: 100%;
    }

    .p-imagecropper-handle[data-p-handle='w'],
    .p-imagecropper-handle[data-p-handle='nw'],
    .p-imagecropper-handle[data-p-handle='sw'] {
        left: 0; /* rtl-physical: compass handles (n, e, s, w) of the image */
    }

    .p-imagecropper-handle[data-p-handle='e'],
    .p-imagecropper-handle[data-p-handle='ne'],
    .p-imagecropper-handle[data-p-handle='se'] {
        left: 100%; /* rtl-physical: compass handles (n, e, s, w) of the image */
    }

    .p-imagecropper-handle[data-p-handle='ne'],
    .p-imagecropper-handle[data-p-handle='sw'] {
        cursor: nesw-resize;
    }

    .p-imagecropper-handle[data-p-handle='nw'],
    .p-imagecropper-handle[data-p-handle='se'] {
        cursor: nwse-resize;
    }

    .p-imagecropper-message {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: dt('imagecropper.message.gap');
        padding: dt('imagecropper.message.padding');
        color: dt('imagecropper.message.color');
        font-size: dt('imagecropper.message.font.size');
        text-align: center;
    }

    .p-imagecropper-loading-icon,
    .p-imagecropper-error-icon {
        width: 1.5rem;
        height: 1.5rem;
    }

    .p-imagecropper-error-icon {
        color: dt('imagecropper.error.icon.color');
    }

    @media (prefers-reduced-motion: reduce) {
        .p-imagecropper-image-animated {
            transition: none;
        }

        .p-imagecropper-loading-icon {
            animation-duration: 3s;
        }
    }
`;
