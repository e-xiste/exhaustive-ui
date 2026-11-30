import type { QRCodeTokenSections } from '@exhaustive-ui/themes/types/qrcode';

export * from '@exhaustive-ui/themes/types/qrcode';

declare const root: QRCodeTokenSections.Root;
declare const icon: QRCodeTokenSections.Icon;
declare const overlay: QRCodeTokenSections.Overlay;
declare const statusIcon: QRCodeTokenSections.StatusIcon;
declare const colorScheme: QRCodeTokenSections.ColorScheme;
declare const _default: {
    root: QRCodeTokenSections.Root;
    icon: QRCodeTokenSections.Icon;
    overlay: QRCodeTokenSections.Overlay;
    statusIcon: QRCodeTokenSections.StatusIcon;
    colorScheme: QRCodeTokenSections.ColorScheme;
};

export { colorScheme, icon, overlay, root, statusIcon, _default as default };
