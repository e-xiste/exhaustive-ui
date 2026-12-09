import { MenuItem, PassThrough, PassThroughOption } from '@exhaustive-ui/core/api';
import type { BreadcrumbPassThrough } from '@exhaustive-ui/core/types/breadcrumb';
import type { ButtonPassThrough } from '@exhaustive-ui/core/types/button';
import type { ContextMenuPassThrough } from '@exhaustive-ui/core/types/contextmenu';
import type { DrawerPassThrough } from '@exhaustive-ui/core/types/drawer';
import type { SplitterPassThrough } from '@exhaustive-ui/core/types/splitter';
import type { TablePassThrough } from '@exhaustive-ui/core/types/table';
import type { TreePassThrough } from '@exhaustive-ui/core/types/tree';
import type { Observable } from 'rxjs';

/**
 * Custom passthrough(pt) options.
 * @template I Type of instance.
 *
 * @see {@link FileManager.pt}
 * @group Interface
 */
export interface FileManagerPassThroughOptions<I = unknown> {
    /**
     * Used to pass attributes to the host's DOM element.
     */
    host?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the root's DOM element.
     */
    root?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the toolbar.
     */
    toolbar?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to each group of buttons of the toolbar.
     */
    toolbarGroup?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the Button components of the toolbar.
     * @see {@link ButtonPassThrough}
     */
    pcToolbarButton?: ButtonPassThrough;
    /**
     * Used to pass attributes to the search field.
     */
    search?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the search input.
     */
    searchInput?: PassThroughOption<HTMLInputElement, I>;
    /**
     * Used to pass attributes to the sort select.
     */
    sortSelect?: PassThroughOption<HTMLSelectElement, I>;
    /**
     * Used to pass attributes to the Breadcrumb component.
     * @see {@link BreadcrumbPassThrough}
     */
    pcBreadcrumb?: BreadcrumbPassThrough;
    /**
     * Used to pass attributes to the body, around the folders and the content.
     */
    body?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the Splitter component.
     * @see {@link SplitterPassThrough}
     */
    pcSplitter?: SplitterPassThrough;
    /**
     * Used to pass attributes to the Tree component of the folders.
     * @see {@link TreePassThrough}
     */
    pcTree?: TreePassThrough;
    /**
     * Used to pass attributes to the Drawer component holding the folders on small screens.
     * @see {@link DrawerPassThrough}
     */
    pcDrawer?: DrawerPassThrough;
    /**
     * Used to pass attributes to the content area.
     */
    content?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the Table component of the details view.
     * @see {@link TablePassThrough}
     */
    pcTable?: TablePassThrough;
    /**
     * Used to pass attributes to the listbox of the list and grid views.
     */
    list?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to each item of the list and grid views.
     */
    item?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the icon or thumbnail of each item.
     */
    itemIcon?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the name of each item.
     */
    itemName?: PassThroughOption<HTMLSpanElement, I>;
    /**
     * Used to pass attributes to the input of the inline rename.
     */
    renameInput?: PassThroughOption<HTMLInputElement, I>;
    /**
     * Used to pass attributes to the message of an empty folder.
     */
    emptyMessage?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the details pane.
     */
    preview?: PassThroughOption<HTMLElement, I>;
    /**
     * Used to pass attributes to the status bar.
     */
    statusBar?: PassThroughOption<HTMLDivElement, I>;
    /**
     * Used to pass attributes to the list of the uploads in progress.
     */
    uploads?: PassThroughOption<HTMLUListElement, I>;
    /**
     * Used to pass attributes to the ContextMenu component.
     * @see {@link ContextMenuPassThrough}
     */
    pcContextMenu?: ContextMenuPassThrough;
    /**
     * Used to pass attributes to the live region of the announcements.
     */
    liveRegion?: PassThroughOption<HTMLSpanElement, I>;
}

/**
 * Defines valid pass-through options in FileManager component.
 * @see {@link FileManagerPassThroughOptions}
 *
 * @template I Type of instance.
 */
export type FileManagerPassThrough<I = unknown> = PassThrough<I, FileManagerPassThroughOptions<I>>;

/**
 * Kind of an entry: a file or a folder.
 * @group Types
 */
export type FileManagerItemType = 'file' | 'folder';

/**
 * Layout of the content: `details` is a sortable table, `list` a compact list, `grid` large icons with the thumbnails of the images.
 * @group Types
 */
export type FileManagerView = 'details' | 'list' | 'grid';

/**
 * Column the entries are sorted by; the folders always come first.
 * @group Types
 */
export type FileManagerSortField = 'name' | 'size' | 'type' | 'modified';

/**
 * An entry of the file system, as the provider returns it.
 * @group Interface
 */
export interface FileManagerItem {
    /**
     * Full path, unique, starting with `/`, such as `/Documents/report.pdf`. The root folder is `/`.
     */
    path: string;
    /**
     * Name shown, the last segment of the path.
     */
    name: string;
    /**
     * Whether the entry is a file or a folder.
     */
    type: FileManagerItemType;
    /**
     * Size in bytes, for files.
     */
    size?: number;
    /**
     * Date of the last change: a Date, an ISO 8601 text, a timestamp or the value type of the DateAdapter. It is shown in the display zone of the adapter.
     */
    modified?: Date | string | number | unknown;
    /**
     * MIME type of a file, such as `image/png`; guessed from the extension when missing.
     */
    mimeType?: string;
    /**
     * URL of a small image shown in the grid view and the details pane.
     */
    thumbnail?: string;
    /**
     * For a folder, whether it has sub-folders: `false` shows it without an expand arrow in the tree.
     */
    hasChildren?: boolean;
    /**
     * Whether the entry cannot be renamed, moved or deleted.
     */
    readonly?: boolean;
    /**
     * Any data of the backend, kept as is.
     */
    data?: any;
}

/**
 * Progress of an upload.
 * @group Interface
 */
export interface FileManagerUploadProgress {
    /**
     * Bytes sent.
     */
    loaded: number;
    /**
     * Total bytes to send.
     */
    total: number;
}

/**
 * Options given to `FileManagerProvider.upload`.
 * @group Interface
 */
export interface FileManagerUploadOptions {
    /**
     * Aborted when the user cancels the upload: pass it to `fetch` or listen to its `abort` event.
     */
    signal: AbortSignal;
    /**
     * Reports the progress, such as from the `progress` event of an `XMLHttpRequest`.
     */
    onProgress: (progress: FileManagerUploadProgress) => void;
}

/**
 * Additional facts about an entry shown in the details pane, such as `{ label: 'Owner', value: 'Ada' }`.
 * @group Interface
 */
export interface FileManagerDetail {
    /**
     * Name of the fact.
     */
    label: string;
    /**
     * Its value; dates (a Date or a value of the DateAdapter) and numbers are formatted with the locale, the dates in the display zone of the adapter.
     */
    value: string | number | Date | null | undefined | unknown;
}

/**
 * The adapter between FileManager and a backend. Only `list` is required: each other method enables its feature, and the buttons, menu items, shortcuts and drops of a missing method are hidden or ignored.
 * Paths always start with `/`; the root folder is `/`.
 * @group Interface
 */
export interface FileManagerProvider {
    /**
     * Lists the entries of a folder.
     */
    list(path: string): Promise<FileManagerItem[]>;
    /**
     * Creates a folder named `name` in the folder `parentPath`.
     */
    createFolder?(parentPath: string, name: string): Promise<FileManagerItem | void>;
    /**
     * Renames an entry in its folder.
     */
    rename?(item: FileManagerItem, newName: string): Promise<FileManagerItem | void>;
    /**
     * Deletes entries, folders with their content.
     */
    delete?(items: FileManagerItem[]): Promise<void>;
    /**
     * Moves entries into the folder `targetPath`.
     */
    move?(items: FileManagerItem[], targetPath: string): Promise<void>;
    /**
     * Copies entries into the folder `targetPath`.
     */
    copy?(items: FileManagerItem[], targetPath: string): Promise<void>;
    /**
     * Uploads a file into the folder `targetPath`. Report the progress with `options.onProgress` and resolve the promise, or return an Observable of the progress that completes when the file is stored. Stop when `options.signal` is aborted.
     */
    upload?(file: File, targetPath: string, options: FileManagerUploadOptions): Promise<FileManagerItem | void> | Observable<FileManagerUploadProgress>;
    /**
     * Gives the content of a file to download, as a URL or a Blob.
     */
    download?(item: FileManagerItem): Promise<string | Blob>;
    /**
     * Gives the URL of a thumbnail of a file, or null; used for the entries that have no `thumbnail`.
     */
    getThumbnail?(item: FileManagerItem): Promise<string | null | undefined>;
    /**
     * Searches the entries whose name matches `query` in the folder `path` and its sub-folders. Enables the search field.
     */
    search?(query: string, path: string): Promise<FileManagerItem[]>;
    /**
     * Gives additional facts about an entry, shown in the details pane.
     */
    getDetails?(item: FileManagerItem): Promise<FileManagerDetail[]>;
}

/**
 * An entry of `createMemoryFileProvider`: a folder when it has `children` or `type: 'folder'`, a file otherwise.
 * @group Interface
 */
export interface FileManagerMemoryNode {
    /**
     * Name of the entry.
     */
    name: string;
    /**
     * Kind of the entry; a folder when `children` is set.
     */
    type?: FileManagerItemType;
    /**
     * Size in bytes; the size of `content` when missing.
     */
    size?: number;
    /**
     * Date of the last change: a Date, an ISO 8601 text, a timestamp or the value type of the DateAdapter. It is shown in the display zone of the adapter.
     */
    modified?: Date | string | number | unknown;
    /**
     * MIME type of the file.
     */
    mimeType?: string;
    /**
     * URL of a thumbnail.
     */
    thumbnail?: string;
    /**
     * Content of the file, given by `download`.
     */
    content?: string | Blob;
    /**
     * Entries of a folder.
     */
    children?: FileManagerMemoryNode[];
    /**
     * Whether the entry cannot be renamed, moved or deleted.
     */
    readonly?: boolean;
    /**
     * Facts shown in the details pane.
     */
    details?: FileManagerDetail[];
}

/**
 * Options of `createMemoryFileProvider`.
 * @group Interface
 */
export interface FileManagerMemoryOptions {
    /**
     * Delay of each call in milliseconds, to see the loading states; uploads report their progress in steps over this delay.
     * @defaultValue 0
     */
    latency?: number;
    /**
     * The methods to leave out, to try a backend with fewer features, such as `['search', 'copy']`.
     */
    disable?: (keyof FileManagerProvider)[];
}

/**
 * Operations of FileManager, in the events and the errors.
 * @group Types
 */
export type FileManagerOperation = 'list' | 'createFolder' | 'rename' | 'delete' | 'move' | 'copy' | 'upload' | 'download' | 'search' | 'details';

/**
 * Event emitted before an operation: call `preventDefault()` to cancel it.
 * @group Events
 */
export interface FileManagerBeforeEvent {
    /**
     * Cancels the operation.
     */
    preventDefault: () => void;
    /**
     * Whether a listener called `preventDefault()`.
     */
    defaultPrevented: boolean;
}

/**
 * Event of a navigation to a folder.
 * @see {@link FileManager.onNavigate}
 * @group Events
 */
export interface FileManagerNavigateEvent {
    /**
     * The folder opened.
     */
    path: string;
    /**
     * The folder left.
     */
    previousPath: string;
}

/**
 * Event emitted when a file is opened with a double click or Enter.
 * @see {@link FileManager.onFileOpen}
 * @group Events
 */
export interface FileManagerFileOpenEvent {
    /**
     * The file opened.
     */
    item: FileManagerItem;
    /**
     * Browser event.
     */
    originalEvent?: Event;
}

/**
 * Event of the creation of a folder.
 * @see {@link FileManager.onBeforeCreateFolder}
 * @group Events
 */
export interface FileManagerCreateFolderEvent {
    /**
     * Folder the new folder is created in.
     */
    parentPath: string;
    /**
     * Name of the new folder.
     */
    name: string;
}

/**
 * Event of a rename.
 * @see {@link FileManager.onBeforeRename}
 * @group Events
 */
export interface FileManagerRenameEvent {
    /**
     * The entry renamed.
     */
    item: FileManagerItem;
    /**
     * Its new name.
     */
    newName: string;
}

/**
 * Event of a deletion.
 * @see {@link FileManager.onBeforeDelete}
 * @group Events
 */
export interface FileManagerDeleteEvent {
    /**
     * The entries deleted.
     */
    items: FileManagerItem[];
}

/**
 * Event of a move or a copy.
 * @see {@link FileManager.onBeforeMove}
 * @group Events
 */
export interface FileManagerTransferEvent {
    /**
     * The entries moved or copied.
     */
    items: FileManagerItem[];
    /**
     * Folder they go to.
     */
    targetPath: string;
}

/**
 * Event of an upload.
 * @see {@link FileManager.onBeforeUpload}
 * @group Events
 */
export interface FileManagerUploadEvent {
    /**
     * The files uploaded.
     */
    files: File[];
    /**
     * Folder they go to.
     */
    targetPath: string;
}

/**
 * Event of the end of the upload of a file.
 * @see {@link FileManager.onUpload}
 * @group Events
 */
export interface FileManagerUploadCompleteEvent {
    /**
     * The file uploaded.
     */
    file: File;
    /**
     * Folder it went to.
     */
    targetPath: string;
    /**
     * The entry the provider returned, if any.
     */
    item?: FileManagerItem;
}

/**
 * Event of a download.
 * @see {@link FileManager.onBeforeDownload}
 * @group Events
 */
export interface FileManagerDownloadEvent {
    /**
     * The file downloaded.
     */
    item: FileManagerItem;
}

/**
 * Event of a failed operation.
 * @see {@link FileManager.onError}
 * @group Events
 */
export interface FileManagerErrorEvent {
    /**
     * The operation that failed.
     */
    operation: FileManagerOperation;
    /**
     * The error thrown or rejected by the provider.
     */
    error: unknown;
}

/**
 * An upload shown in the status bar.
 * @group Interface
 */
export interface FileManagerUploadState {
    /**
     * Unique key.
     */
    id: string;
    /**
     * The file.
     */
    file: File;
    /**
     * Folder it goes to.
     */
    targetPath: string;
    /**
     * Bytes sent.
     */
    loaded: number;
    /**
     * Total bytes.
     */
    total: number;
    /**
     * Progress from 0 to 100.
     */
    percent: number;
    /**
     * State of the upload.
     */
    status: 'uploading' | 'done' | 'error' | 'canceled';
}

/**
 * Context given to `contextMenuItems` to build the items of the context menu.
 * @group Interface
 */
export interface FileManagerContextMenuContext {
    /**
     * The entries the menu acts on; empty when it opened on the background of the folder.
     */
    items: FileManagerItem[];
    /**
     * The folder shown.
     */
    path: string;
}

/**
 * Context of the item icon template.
 * @group Interface
 */
export interface FileManagerItemIconTemplateContext {
    /**
     * The entry.
     */
    $implicit: FileManagerItem;
    /**
     * The entry.
     */
    item: FileManagerItem;
    /**
     * The view, `details`, `list` or `grid`.
     */
    view: FileManagerView;
    /**
     * URL of the thumbnail, from the entry or the provider, if any.
     */
    thumbnail: string | null;
}

/**
 * Context of the empty folder template.
 * @group Interface
 */
export interface FileManagerEmptyTemplateContext {
    /**
     * The folder shown.
     */
    $implicit: string;
    /**
     * The search query, when the empty content is a search without results.
     */
    query: string;
}

/**
 * Context of the toolbar template.
 * @group Interface
 */
export interface FileManagerToolbarTemplateContext {
    /**
     * The selected entries.
     */
    $implicit: FileManagerItem[];
    /**
     * The folder shown.
     */
    path: string;
}

/**
 * Context of the details pane template.
 * @group Interface
 */
export interface FileManagerPreviewTemplateContext {
    /**
     * The entry shown, the single selected entry, or null.
     */
    $implicit: FileManagerItem | null;
    /**
     * The selected entries.
     */
    selection: FileManagerItem[];
}

/**
 * Builds the items of the context menu from the default ones.
 * @group Types
 */
export type FileManagerContextMenuItems = (defaultItems: MenuItem[], context: FileManagerContextMenuContext) => MenuItem[];

/**
 * Texts of FileManager. In the messages, `{0}` and `{1}` are replaced by the values given in the description.
 * They can also be set for a whole application with the `fileManager` key of the translation.
 * @group Interface
 */
export interface FileManagerLabels {
    /** Accessible name of the component. */
    ariaLabel: string;
    /** Name of the root folder, in the breadcrumb and the tree. */
    root: string;
    /** Accessible name of the toolbar. */
    toolbar: string;
    /** Text of the back button. */
    back: string;
    /** Text of the forward button. */
    forward: string;
    /** Text of the button that opens the parent folder. */
    up: string;
    /** Text of the refresh button. */
    refresh: string;
    /** Text of the new folder button. */
    newFolder: string;
    /** Name given to a new folder; a number is added when it exists. */
    newFolderName: string;
    /** Text of the upload button. */
    upload: string;
    /** Text of the open item of the context menu. */
    open: string;
    /** Text of the cut action. */
    cut: string;
    /** Text of the copy action. */
    copy: string;
    /** Text of the paste action. */
    paste: string;
    /** Text of the rename action. */
    rename: string;
    /** Text of the delete action. */
    delete: string;
    /** Text of the download action. */
    download: string;
    /** Text of the select all action. */
    selectAll: string;
    /** Accessible name of the group of the view buttons. */
    view: string;
    /** Text of the details view button. */
    detailsView: string;
    /** Text of the list view button. */
    listView: string;
    /** Text of the grid view button. */
    gridView: string;
    /** Accessible name of the sort select. */
    sortBy: string;
    /** Text of the button that sorts in ascending order. */
    sortAscending: string;
    /** Text of the button that sorts in descending order. */
    sortDescending: string;
    /** Header of the name column. */
    name: string;
    /** Header of the size column. */
    size: string;
    /** Header of the type column. */
    type: string;
    /** Header of the modified column. */
    modified: string;
    /** Type of a folder. */
    folder: string;
    /** Type of a file without extension. */
    file: string;
    /** Type of a file; {0} is its extension in capitals. */
    fileType: string;
    /** Accessible name of the search field. */
    search: string;
    /** Placeholder of the search field; {0} is the name of the folder. */
    searchPlaceholder: string;
    /** Text of the button that clears the search. */
    clearSearch: string;
    /** Text of the button that shows the folders on small screens, and accessible name of the tree. */
    folders: string;
    /** Accessible name of the breadcrumb, where `{0}` is the name of the FileManager. */
    breadcrumbLabel: string;
    /** Text of the button that shows the details pane. */
    detailsPane: string;
    /** Accessible name of the content; {0} is the name of the folder. */
    contentLabel: string;
    /** Accessible name of the search results; {0} is the query. */
    searchResultsLabel: string;
    /** Shown in an empty folder. */
    emptyFolder: string;
    /** Shown when a search finds nothing; {0} is the query. */
    emptySearch: string;
    /** Shown while a folder loads. */
    loading: string;
    /** Shown in the details pane with no selection. */
    noSelection: string;
    /** Shown in the details pane with several selected entries, an ICU plural message; `{count}` (or `{0}`) is their number. */
    multipleSelection: string;
    /**
     * Number of entries in the status bar, for one entry. Only read when `itemCount` is not a plural message.
     * @deprecated Write `itemCount` as an ICU plural message.
     */
    itemCountOne?: string;
    /** Number of entries in the status bar, an ICU plural message such as `{count, plural, one {# item} other {# items}}`; `{count}` (or `{0}`) is their number. */
    itemCount: string;
    /** Number of selected entries in the status bar, an ICU plural message; `{count}` (or `{0}`) is their number, `{size}` (or `{1}`) their total size. */
    selectedCount: string;
    /** Header of the delete confirmation. */
    deleteHeader: string;
    /** Message of the delete confirmation for one entry; {0} is its name. */
    deleteMessageOne: string;
    /** Message of the delete confirmation for several entries, an ICU plural message; `{count}` (or `{0}`) is their number. */
    deleteMessage: string;
    /** Text of the button that cancels a confirmation. */
    cancel: string;
    /** Accessible name of the rename input; {0} is the current name. */
    renameLabel: string;
    /** Error of an empty name. */
    nameRequired: string;
    /** Error of a name with a slash or a reserved name; {0} is the name. */
    nameInvalid: string;
    /** Error of a name used by another entry of the folder; {0} is the name. */
    nameExists: string;
    /** Announced when a folder is opened; {0} is its name, {1} the number of entries as written by itemCount. */
    folderOpened: string;
    /** Announced when search results are shown, an ICU plural message; `{count}` (or `{0}`) is their number, `{query}` (or `{1}`) the query. */
    searchResults: string;
    /** Announced when a folder is created; {0} is its name. */
    created: string;
    /** Announced after a rename; {0} is the old name, {1} the new one. */
    renamed: string;
    /** Announced after deleting one entry; {0} is its name. */
    deletedOne: string;
    /** Announced after deleting entries, an ICU plural message; `{count}` (or `{0}`) is their number. */
    deleted: string;
    /** Announced after moving one entry; {0} is its name, {1} the folder. */
    movedOne: string;
    /** Announced after moving entries, an ICU plural message; `{count}` (or `{0}`) is their number, `{folder}` (or `{1}`) the folder. */
    moved: string;
    /** Announced after copying one entry; {0} is its name, {1} the folder. */
    copiedOne: string;
    /** Announced after copying entries, an ICU plural message; `{count}` (or `{0}`) is their number, `{folder}` (or `{1}`) the folder. */
    copied: string;
    /** Announced after a cut; `{items}` (or `{0}`) is the number of entries as written by itemCount, `{count}` the number, for an ICU plural. */
    cutDone: string;
    /** Announced after a copy to the clipboard; `{items}` (or `{0}`) is the number of entries as written by itemCount, `{count}` the number, for an ICU plural. */
    copyDone: string;
    /** Announced when uploads start, an ICU plural message; `{count}` (or `{0}`) is the number of files, `{folder}` (or `{1}`) the folder. */
    uploadStarted: string;
    /** Announced at each quarter of an upload; {0} is the file name, {1} the percentage. */
    uploadProgress: string;
    /** Announced when a file is uploaded; {0} is its name. */
    uploaded: string;
    /** Announced when an upload fails; {0} is the file name. */
    uploadFailed: string;
    /** Announced when an upload is canceled; {0} is the file name. */
    uploadCanceled: string;
    /** Accessible name of the button that cancels an upload; {0} is the file name. */
    cancelUpload: string;
    /** Accessible name of the list of the uploads. */
    uploads: string;
    /** Announced when an operation fails; {0} is the text of the operation. */
    operationFailed: string;
    /** Announced when a drop or a paste is not possible, such as a folder into itself. */
    dropNotAllowed: string;
    /** Status of the clipboard in the status bar; `{action}` (or `{0}`) is the `cut` or `copy` text, `{count}` (or `{1}`) the number of entries. */
    clipboardStatus: string;
}
