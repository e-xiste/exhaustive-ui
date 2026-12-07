import type { TreemapDesignTokens, TreemapTokenSections } from '@exhaustive-ui/themes/types/treemap';

export const root: TreemapTokenSections.Root = {
    height: '24rem',
    gap: '0.5rem',
    background: '{content.background}',
    borderRadius: '{content.border.radius}',
    color: '{text.color}',
    transitionDuration: '0.45s'
};

export const breadcrumb: TreemapTokenSections.Breadcrumb = {
    gap: '0.375rem',
    fontSize: '0.875rem',
    color: '{text.muted.color}',
    hoverColor: '{text.color}',
    currentColor: '{text.color}',
    currentFontWeight: '600',
    separatorColor: '{text.muted.color}',
    padding: '0.125rem 0.25rem',
    borderRadius: '{border.radius.xs}',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: '{focus.ring.shadow}'
    }
};

export const tile: TreemapTokenSections.Tile = {
    borderColor: '{content.background}',
    borderWidth: '1px',
    padding: '0.25rem 0.375rem',
    fontSize: '0.8125rem',
    fontWeight: '600',
    valueFontSize: '0.75rem',
    valueFontWeight: '400',
    color: '{surface.950}',
    invertedColor: '#ffffff',
    focusWidth: '2px',
    selectedWidth: '3px'
};

export const header: TreemapTokenSections.Header = {
    padding: '0 0.375rem',
    fontSize: '0.75rem',
    fontWeight: '600'
};

export const tooltip: TreemapTokenSections.Tooltip = {
    padding: '0.375rem 0.625rem',
    borderRadius: '{overlay.popover.border.radius}',
    shadow: '{overlay.popover.shadow}',
    fontSize: '0.75rem',
    maxWidth: '16rem'
};

export const empty: TreemapTokenSections.Empty = {
    color: '{text.muted.color}'
};

/* Every tile color comes with its own text color, chosen for a 4.5:1 contrast: white on the dark steps of the primary palette, a dark surface on the light ones. Steps 500 and 600 are skipped, as neither text reaches 4.5:1 on some palettes. */
export const colorScheme: TreemapTokenSections.ColorScheme = {
    light: {
        neutral: {
            background: '{surface.100}',
            color: '{text.color}'
        },
        palette: {
            color1: {
                background: '{primary.700}',
                color: '#ffffff'
            },
            color2: {
                background: '{primary.300}',
                color: '{surface.950}'
            },
            color3: {
                background: '{primary.900}',
                color: '#ffffff'
            },
            color4: {
                background: '{primary.400}',
                color: '{surface.950}'
            },
            color5: {
                background: '{primary.800}',
                color: '#ffffff'
            },
            color6: {
                background: '{primary.200}',
                color: '{surface.950}'
            }
        },
        scale: {
            step1: {
                background: '{primary.100}',
                color: '{surface.950}'
            },
            step2: {
                background: '{primary.200}',
                color: '{surface.950}'
            },
            step3: {
                background: '{primary.300}',
                color: '{surface.950}'
            },
            step4: {
                background: '{primary.400}',
                color: '{surface.950}'
            },
            step5: {
                background: '{primary.700}',
                color: '#ffffff'
            },
            step6: {
                background: '{primary.800}',
                color: '#ffffff'
            },
            step7: {
                background: '{primary.900}',
                color: '#ffffff'
            }
        },
        tooltip: {
            background: '{surface.900}',
            color: '{surface.0}'
        }
    },
    dark: {
        neutral: {
            background: '{surface.800}',
            color: '{text.color}'
        },
        palette: {
            color1: {
                background: '{primary.700}',
                color: '#ffffff'
            },
            color2: {
                background: '{primary.300}',
                color: '{surface.950}'
            },
            color3: {
                background: '{primary.900}',
                color: '#ffffff'
            },
            color4: {
                background: '{primary.400}',
                color: '{surface.950}'
            },
            color5: {
                background: '{primary.800}',
                color: '#ffffff'
            },
            color6: {
                background: '{primary.200}',
                color: '{surface.950}'
            }
        },
        scale: {
            step1: {
                background: '{primary.100}',
                color: '{surface.950}'
            },
            step2: {
                background: '{primary.200}',
                color: '{surface.950}'
            },
            step3: {
                background: '{primary.300}',
                color: '{surface.950}'
            },
            step4: {
                background: '{primary.400}',
                color: '{surface.950}'
            },
            step5: {
                background: '{primary.700}',
                color: '#ffffff'
            },
            step6: {
                background: '{primary.800}',
                color: '#ffffff'
            },
            step7: {
                background: '{primary.900}',
                color: '#ffffff'
            }
        },
        tooltip: {
            background: '{surface.700}',
            color: '{surface.0}'
        }
    }
};

export default {
    root,
    breadcrumb,
    tile,
    header,
    tooltip,
    empty,
    colorScheme
} satisfies TreemapDesignTokens;
