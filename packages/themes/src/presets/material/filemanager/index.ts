import type { FileManagerDesignTokens, FileManagerTokenSections } from '@exhaustive-ui/themes/types/filemanager';

export const root: FileManagerTokenSections.Root = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    color: '{text.color}',
    height: '32rem',
    transitionDuration: '{transition.duration}'
};

export const toolbar: FileManagerTokenSections.Toolbar = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    padding: '0.375rem 0.5rem',
    gap: '0.25rem'
};

export const search: FileManagerTokenSections.Search = {
    width: '14rem',
    background: '{form.field.background}',
    borderColor: '{form.field.border.color}',
    focusBorderColor: '{form.field.focus.border.color}',
    color: '{form.field.color}',
    placeholderColor: '{form.field.placeholder.color}',
    borderRadius: '{form.field.border.radius}',
    padding: '0.375rem 0.625rem'
};

export const breadcrumb: FileManagerTokenSections.Breadcrumb = {
    padding: '0.5rem 0.75rem',
    borderColor: '{content.border.color}'
};

export const tree: FileManagerTokenSections.Tree = {
    background: '{content.background}',
    padding: '0.25rem'
};

export const content: FileManagerTokenSections.Content = {
    background: '{content.background}',
    padding: '0.5rem'
};

export const item: FileManagerTokenSections.Item = {
    padding: '0.375rem 0.5rem',
    gap: '0.5rem',
    borderRadius: '{content.border.radius}',
    hoverBackground: '{content.hover.background}',
    selectedBackground: '{highlight.background}',
    selectedColor: '{highlight.color}',
    cutOpacity: '0.55',
    focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '-2px',
        shadow: '{focus.ring.shadow}'
    }
};

export const itemIcon: FileManagerTokenSections.ItemIcon = {
    color: '{text.muted.color}'
};

export const grid: FileManagerTokenSections.Grid = {
    itemWidth: '7.5rem',
    gap: '0.5rem',
    thumbnailSize: '4rem'
};

export const dropTarget: FileManagerTokenSections.DropTarget = {
    background: '{highlight.background}',
    borderColor: '{primary.color}'
};

export const preview: FileManagerTokenSections.Preview = {
    width: '16rem',
    background: '{content.background}',
    borderColor: '{content.border.color}',
    padding: '1rem',
    gap: '0.75rem'
};

export const emptyMessage: FileManagerTokenSections.EmptyMessage = {
    color: '{text.muted.color}',
    padding: '2rem 1rem',
    gap: '0.5rem'
};

export const statusBar: FileManagerTokenSections.StatusBar = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    color: '{text.muted.color}',
    padding: '0.375rem 0.75rem',
    fontSize: '0.875rem',
    gap: '1rem'
};

export const upload: FileManagerTokenSections.Upload = {
    barHeight: '0.375rem',
    barBackground: '{content.border.color}',
    barValueBackground: '{primary.color}'
};

/* The folder and image icons are decorative; the error color meets WCAG AA on the content background in both schemes. */
export const colorScheme: FileManagerTokenSections.ColorScheme = {
    light: {
        itemIcon: {
            folderColor: '{yellow.600}',
            imageColor: '{sky.600}'
        },
        error: {
            color: '{red.700}'
        }
    },
    dark: {
        itemIcon: {
            folderColor: '{yellow.400}',
            imageColor: '{sky.400}'
        },
        error: {
            color: '{red.400}'
        }
    }
};

export default {
    root,
    toolbar,
    search,
    breadcrumb,
    tree,
    content,
    item,
    itemIcon,
    grid,
    dropTarget,
    preview,
    emptyMessage,
    statusBar,
    upload,
    colorScheme
} satisfies FileManagerDesignTokens;
