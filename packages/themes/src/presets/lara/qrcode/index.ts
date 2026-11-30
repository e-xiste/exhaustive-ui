import type { QRCodeDesignTokens, QRCodeTokenSections } from '@exhaustive-ui/themes/types/qrcode';

export const root: QRCodeTokenSections.Root = {
    borderRadius: '{content.border.radius}',
    transitionDuration: '{transition.duration}'
};

export const icon: QRCodeTokenSections.Icon = {
    borderRadius: '{border.radius.sm}'
};

export const overlay: QRCodeTokenSections.Overlay = {
    gap: '0.5rem',
    padding: '0.75rem',
    fontSize: '0.875rem',
    fontWeight: '600'
};

export const statusIcon: QRCodeTokenSections.StatusIcon = {
    size: '1.5rem'
};

/* The code keeps dark modules on a light background in both schemes: many scanners do not read inverted codes. */
export const colorScheme: QRCodeTokenSections.ColorScheme = {
    light: {
        root: {
            foreground: '{surface.950}',
            background: '#ffffff'
        },
        overlay: {
            background: 'color-mix(in srgb, #ffffff, transparent 4%)',
            color: '{surface.900}'
        },
        statusIcon: {
            color: '{surface.900}',
            scannedColor: '{green.700}'
        }
    },
    dark: {
        root: {
            foreground: '{surface.950}',
            background: '#ffffff'
        },
        overlay: {
            background: 'color-mix(in srgb, {surface.900}, transparent 4%)',
            color: '{surface.0}'
        },
        statusIcon: {
            color: '{surface.0}',
            scannedColor: '{green.400}'
        }
    }
};

export default {
    root,
    icon,
    overlay,
    statusIcon,
    colorScheme
} satisfies QRCodeDesignTokens;
