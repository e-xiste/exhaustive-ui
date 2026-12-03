/**
 *
 * FileManager Design Tokens
 *
 * @module filemanager
 *
 */

import type { ColorScheme as CS, DesignTokens, ExtendedCSS, ExtendedTokens } from '..';

/**
 * Design Token Sections
 */
export declare namespace FileManagerTokenSections {
    interface Root {
        /**
         * Background of root
         *
         * @designToken filemanager.root.background
         */
        background?: string;
        /**
         * Border color of root
         *
         * @designToken filemanager.root.border.color
         */
        borderColor?: string;
        /**
         * Border radius of root
         *
         * @designToken filemanager.root.border.radius
         */
        borderRadius?: string;
        /**
         * Text color of root
         *
         * @designToken filemanager.root.color
         */
        color?: string;
        /**
         * Height of root
         *
         * @designToken filemanager.root.height
         */
        height?: string;
        /**
         * Transition duration of root
         *
         * @designToken filemanager.root.transition.duration
         */
        transitionDuration?: string;
    }

    interface Toolbar {
        /**
         * Background of toolbar
         *
         * @designToken filemanager.toolbar.background
         */
        background?: string;
        /**
         * Border color of toolbar
         *
         * @designToken filemanager.toolbar.border.color
         */
        borderColor?: string;
        /**
         * Padding of toolbar
         *
         * @designToken filemanager.toolbar.padding
         */
        padding?: string;
        /**
         * Gap between the groups of toolbar
         *
         * @designToken filemanager.toolbar.gap
         */
        gap?: string;
    }

    interface Search {
        /**
         * Width of search
         *
         * @designToken filemanager.search.width
         */
        width?: string;
        /**
         * Background of search
         *
         * @designToken filemanager.search.background
         */
        background?: string;
        /**
         * Border color of search
         *
         * @designToken filemanager.search.border.color
         */
        borderColor?: string;
        /**
         * Focus border color of search
         *
         * @designToken filemanager.search.focus.border.color
         */
        focusBorderColor?: string;
        /**
         * Text color of search
         *
         * @designToken filemanager.search.color
         */
        color?: string;
        /**
         * Placeholder color of search
         *
         * @designToken filemanager.search.placeholder.color
         */
        placeholderColor?: string;
        /**
         * Border radius of search
         *
         * @designToken filemanager.search.border.radius
         */
        borderRadius?: string;
        /**
         * Padding of search
         *
         * @designToken filemanager.search.padding
         */
        padding?: string;
    }

    interface Breadcrumb {
        /**
         * Padding of breadcrumb
         *
         * @designToken filemanager.breadcrumb.padding
         */
        padding?: string;
        /**
         * Border color of breadcrumb
         *
         * @designToken filemanager.breadcrumb.border.color
         */
        borderColor?: string;
    }

    interface Tree {
        /**
         * Background of tree
         *
         * @designToken filemanager.tree.background
         */
        background?: string;
        /**
         * Padding of tree
         *
         * @designToken filemanager.tree.padding
         */
        padding?: string;
    }

    interface Content {
        /**
         * Background of content
         *
         * @designToken filemanager.content.background
         */
        background?: string;
        /**
         * Padding of content
         *
         * @designToken filemanager.content.padding
         */
        padding?: string;
    }

    interface Item {
        /**
         * Padding of item
         *
         * @designToken filemanager.item.padding
         */
        padding?: string;
        /**
         * Gap between the icon and the name of item
         *
         * @designToken filemanager.item.gap
         */
        gap?: string;
        /**
         * Border radius of item
         *
         * @designToken filemanager.item.border.radius
         */
        borderRadius?: string;
        /**
         * Hover background of item
         *
         * @designToken filemanager.item.hover.background
         */
        hoverBackground?: string;
        /**
         * Selected background of item
         *
         * @designToken filemanager.item.selected.background
         */
        selectedBackground?: string;
        /**
         * Selected text color of item
         *
         * @designToken filemanager.item.selected.color
         */
        selectedColor?: string;
        /**
         * Opacity of a cut item
         *
         * @designToken filemanager.item.cut.opacity
         */
        cutOpacity?: string;
        /**
         * Focus ring of item
         *
         * @designToken filemanager.item.focus.ring
         */
        focusRing?: {
            /**
             * Width of the focus ring of item
             *
             * @designToken filemanager.item.focus.ring.width
             */
            width?: string;
            /**
             * Style of the focus ring of item
             *
             * @designToken filemanager.item.focus.ring.style
             */
            style?: string;
            /**
             * Color of the focus ring of item
             *
             * @designToken filemanager.item.focus.ring.color
             */
            color?: string;
            /**
             * Offset of the focus ring of item
             *
             * @designToken filemanager.item.focus.ring.offset
             */
            offset?: string;
            /**
             * Shadow of the focus ring of item
             *
             * @designToken filemanager.item.focus.ring.shadow
             */
            shadow?: string;
        };
    }

    interface ItemIcon {
        /**
         * Color of item icon
         *
         * @designToken filemanager.item.icon.color
         */
        color?: string;
        /**
         * Color of the icon of a folder
         *
         * @designToken filemanager.item.icon.folder.color
         */
        folderColor?: string;
        /**
         * Color of the icon of an image
         *
         * @designToken filemanager.item.icon.image.color
         */
        imageColor?: string;
    }

    interface Grid {
        /**
         * Width of an item in the grid view
         *
         * @designToken filemanager.grid.item.width
         */
        itemWidth?: string;
        /**
         * Gap between the items in the grid view
         *
         * @designToken filemanager.grid.gap
         */
        gap?: string;
        /**
         * Size of the thumbnails in the grid view
         *
         * @designToken filemanager.grid.thumbnail.size
         */
        thumbnailSize?: string;
    }

    interface DropTarget {
        /**
         * Background of drop target
         *
         * @designToken filemanager.drop.target.background
         */
        background?: string;
        /**
         * Border color of drop target
         *
         * @designToken filemanager.drop.target.border.color
         */
        borderColor?: string;
    }

    interface Preview {
        /**
         * Width of preview
         *
         * @designToken filemanager.preview.width
         */
        width?: string;
        /**
         * Background of preview
         *
         * @designToken filemanager.preview.background
         */
        background?: string;
        /**
         * Border color of preview
         *
         * @designToken filemanager.preview.border.color
         */
        borderColor?: string;
        /**
         * Padding of preview
         *
         * @designToken filemanager.preview.padding
         */
        padding?: string;
        /**
         * Gap of preview
         *
         * @designToken filemanager.preview.gap
         */
        gap?: string;
    }

    interface EmptyMessage {
        /**
         * Text color of empty message
         *
         * @designToken filemanager.empty.message.color
         */
        color?: string;
        /**
         * Padding of empty message
         *
         * @designToken filemanager.empty.message.padding
         */
        padding?: string;
        /**
         * Gap of empty message
         *
         * @designToken filemanager.empty.message.gap
         */
        gap?: string;
    }

    interface StatusBar {
        /**
         * Background of status bar
         *
         * @designToken filemanager.status.bar.background
         */
        background?: string;
        /**
         * Border color of status bar
         *
         * @designToken filemanager.status.bar.border.color
         */
        borderColor?: string;
        /**
         * Text color of status bar
         *
         * @designToken filemanager.status.bar.color
         */
        color?: string;
        /**
         * Padding of status bar
         *
         * @designToken filemanager.status.bar.padding
         */
        padding?: string;
        /**
         * Font size of status bar
         *
         * @designToken filemanager.status.bar.font.size
         */
        fontSize?: string;
        /**
         * Gap of status bar
         *
         * @designToken filemanager.status.bar.gap
         */
        gap?: string;
    }

    interface Upload {
        /**
         * Height of the progress bar of upload
         *
         * @designToken filemanager.upload.bar.height
         */
        barHeight?: string;
        /**
         * Background of the progress bar of upload
         *
         * @designToken filemanager.upload.bar.background
         */
        barBackground?: string;
        /**
         * Background of the value of the progress bar of upload
         *
         * @designToken filemanager.upload.bar.value.background
         */
        barValueBackground?: string;
    }

    interface Error {
        /**
         * Text color of the errors
         *
         * @designToken filemanager.error.color
         */
        color?: string;
    }

    /* Static Sections */
    type ColorScheme = CS<FileManagerDesignTokens>;
    type CSS = ExtendedCSS;
    type Extend = ExtendedTokens;
}

/**
 *
 * _FileManager Design Tokens_
 *
 * @group components
 * @module filemanager
 * @see
 * --- ---
 * **Compatible Libraries**
 *
 * [ExhaustiveUI](https://exhaustive-ui.com/theming/styled)
 *
 */
export interface FileManagerDesignTokens extends DesignTokens<FileManagerDesignTokens> {
    /**
     * Used to pass tokens of the root section
     */
    root?: FileManagerTokenSections.Root;
    /**
     * Used to pass tokens of the toolbar section
     */
    toolbar?: FileManagerTokenSections.Toolbar;
    /**
     * Used to pass tokens of the search section
     */
    search?: FileManagerTokenSections.Search;
    /**
     * Used to pass tokens of the breadcrumb section
     */
    breadcrumb?: FileManagerTokenSections.Breadcrumb;
    /**
     * Used to pass tokens of the tree section
     */
    tree?: FileManagerTokenSections.Tree;
    /**
     * Used to pass tokens of the content section
     */
    content?: FileManagerTokenSections.Content;
    /**
     * Used to pass tokens of the item section
     */
    item?: FileManagerTokenSections.Item;
    /**
     * Used to pass tokens of the item icon section
     */
    itemIcon?: FileManagerTokenSections.ItemIcon;
    /**
     * Used to pass tokens of the grid section
     */
    grid?: FileManagerTokenSections.Grid;
    /**
     * Used to pass tokens of the drop target section
     */
    dropTarget?: FileManagerTokenSections.DropTarget;
    /**
     * Used to pass tokens of the preview section
     */
    preview?: FileManagerTokenSections.Preview;
    /**
     * Used to pass tokens of the empty message section
     */
    emptyMessage?: FileManagerTokenSections.EmptyMessage;
    /**
     * Used to pass tokens of the status bar section
     */
    statusBar?: FileManagerTokenSections.StatusBar;
    /**
     * Used to pass tokens of the upload section
     */
    upload?: FileManagerTokenSections.Upload;
    /**
     * Used to pass tokens of the error section
     */
    error?: FileManagerTokenSections.Error;
}
