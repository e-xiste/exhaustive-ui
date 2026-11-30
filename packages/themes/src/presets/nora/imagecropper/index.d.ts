import type { ImageCropperTokenSections } from '@exhaustive-ui/themes/types/imagecropper';

export * from '@exhaustive-ui/themes/types/imagecropper';

declare const root: ImageCropperTokenSections.Root;
declare const overlay: ImageCropperTokenSections.Overlay;
declare const cropArea: ImageCropperTokenSections.CropArea;
declare const grid: ImageCropperTokenSections.Grid;
declare const handle: ImageCropperTokenSections.Handle;
declare const message: ImageCropperTokenSections.Message;
declare const colorScheme: ImageCropperTokenSections.ColorScheme;
declare const _default: {
    root: ImageCropperTokenSections.Root;
    overlay: ImageCropperTokenSections.Overlay;
    cropArea: ImageCropperTokenSections.CropArea;
    grid: ImageCropperTokenSections.Grid;
    handle: ImageCropperTokenSections.Handle;
    message: ImageCropperTokenSections.Message;
    colorScheme: ImageCropperTokenSections.ColorScheme;
};

export { colorScheme, cropArea, grid, handle, message, overlay, root, _default as default };
