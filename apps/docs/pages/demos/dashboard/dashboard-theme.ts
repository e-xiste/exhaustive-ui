import AppTheme from '@/themes/app-theme';
import { $t } from '@exhaustive-ui/themes';
import Aura from '@exhaustive-ui/themes/aura';
import Lara from '@exhaustive-ui/themes/lara';
import Material from '@exhaustive-ui/themes/material';
import Nora from '@exhaustive-ui/themes/nora';

export type DashboardPresetName = 'Aura' | 'Lara' | 'Nora' | 'Material';

export const DASHBOARD_PRESETS: Record<DashboardPresetName, any> = { Aura, Lara, Nora, Material };

/** Royal blue, the primary color of the dashboard demo. 700 is the brand color. */
export const ROYAL = {
    50: '#eef0fe',
    100: '#dfe3fd',
    200: '#c3c9fb',
    300: '#9ca5f7',
    400: '#737cf0',
    500: '#5257e4',
    600: '#3d3fd0',
    700: '#2b2bb0',
    800: '#25268f',
    900: '#222472',
    950: '#151545'
};

/** A cool gray with a hint of blue for the surfaces of the demo. */
export const MIST = {
    0: '#ffffff',
    50: '#f6f7fb',
    100: '#eceef6',
    200: '#dde0ec',
    300: '#c3c8da',
    400: '#9298b0',
    500: '#6b7087',
    600: '#545970',
    700: '#3e4257',
    800: '#2b2d42',
    900: '#1c1e2e',
    950: '#12131f'
};

const dashboardSemantic = {
    primary: ROYAL,
    colorScheme: {
        light: {
            surface: MIST,
            primary: { color: '{primary.700}', contrastColor: '#ffffff', hoverColor: '{primary.800}', activeColor: '{primary.900}' },
            highlight: { background: '{primary.50}', focusBackground: '{primary.100}', color: '{primary.700}', focusColor: '{primary.800}' }
        },
        dark: {
            surface: MIST,
            primary: { color: '{primary.300}', contrastColor: '{primary.950}', hoverColor: '{primary.200}', activeColor: '{primary.100}' },
            highlight: {
                background: 'color-mix(in srgb, {primary.400}, transparent 84%)',
                focusBackground: 'color-mix(in srgb, {primary.400}, transparent 76%)',
                color: 'rgba(255,255,255,.87)',
                focusColor: 'rgba(255,255,255,.87)'
            }
        }
    }
};

/** Applies the theme of the demo: the chosen preset with the royal blue primary and the mist surfaces. */
export function applyDashboardTheme(preset: DashboardPresetName = 'Aura') {
    $t().preset(DASHBOARD_PRESETS[preset]).preset({ semantic: dashboardSemantic }).surfacePalette(MIST).use({ useDefaultOptions: true });
}

/** Puts the default theme of the site back. The configurator then applies the choices of the visitor, if any. */
export function restoreSiteTheme() {
    $t().preset(AppTheme.preset).use({ useDefaultOptions: true });
}
