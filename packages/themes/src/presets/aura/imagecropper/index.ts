import type { ImageCropperDesignTokens, ImageCropperTokenSections } from '@exhaustive-ui/themes/types/imagecropper';

export const root: ImageCropperTokenSections.Root = {
    height: '22rem',
    borderRadius: '{content.border.radius}',
    transitionDuration: '{transition.duration}'
};

export const overlay: ImageCropperTokenSections.Overlay = {
    background: 'rgba(0, 0, 0, 0.55)'
};

export const cropArea: ImageCropperTokenSections.CropArea = {
    borderWidth: '1px',
    borderColor: 'rgba(255, 255, 255, 0.9)',
    focusRing: {
        width: '2px',
        style: 'solid',
        color: '#ffffff',
        offset: '2px',
        shadow: '0 0 0 1px rgba(0, 0, 0, 0.6)'
    }
};

export const grid: ImageCropperTokenSections.Grid = {
    color: 'rgba(255, 255, 255, 0.5)',
    width: '1px'
};

export const handle: ImageCropperTokenSections.Handle = {
    size: '0.75rem',
    background: '#ffffff',
    borderColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: '2px'
};

export const message: ImageCropperTokenSections.Message = {
    gap: '0.5rem',
    padding: '1rem',
    color: '{text.muted.color}',
    fontSize: '0.875rem'
};

export const colorScheme: ImageCropperTokenSections.ColorScheme = {
    light: {
        root: {
            background: '{surface.100}'
        },
        errorIcon: {
            color: '{red.600}'
        }
    },
    dark: {
        root: {
            background: '{surface.800}'
        },
        errorIcon: {
            color: '{red.400}'
        }
    }
};

export default {
    root,
    overlay,
    cropArea,
    grid,
    handle,
    message,
    colorScheme
} satisfies ImageCropperDesignTokens;
