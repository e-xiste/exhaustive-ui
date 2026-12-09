import type { FileManagerItem, FileManagerLabels, FileManagerSortField } from '@exhaustive-ui/core/types/filemanager';
import { createTextMatcher, getSortCollator, TextMatcher } from '@exhaustive-ui/core/utils';

/**
 * English texts of FileManager, used for the keys that the `fileManager` translation and the `labels` input do not set.
 * @group Constants
 */
export const FILEMANAGER_DEFAULT_LABELS: FileManagerLabels = {
    ariaLabel: 'File manager',
    root: 'Home',
    toolbar: 'File actions',
    back: 'Back',
    forward: 'Forward',
    up: 'Up one level',
    refresh: 'Refresh',
    newFolder: 'New folder',
    newFolderName: 'New folder',
    upload: 'Upload',
    open: 'Open',
    cut: 'Cut',
    copy: 'Copy',
    paste: 'Paste',
    rename: 'Rename',
    delete: 'Delete',
    download: 'Download',
    selectAll: 'Select all',
    view: 'View',
    detailsView: 'Details',
    listView: 'List',
    gridView: 'Large icons',
    sortBy: 'Sort by',
    sortAscending: 'Ascending',
    sortDescending: 'Descending',
    name: 'Name',
    size: 'Size',
    type: 'Type',
    modified: 'Modified',
    folder: 'Folder',
    file: 'File',
    fileType: '{0} file',
    search: 'Search',
    searchPlaceholder: 'Search in {0}',
    clearSearch: 'Clear search',
    folders: 'Folders',
    breadcrumbLabel: 'Path in {0}',
    detailsPane: 'Details pane',
    contentLabel: 'Content of {0}',
    searchResultsLabel: 'Search results for {0}',
    emptyFolder: 'This folder is empty',
    emptySearch: 'No file matches "{0}"',
    loading: 'Loading',
    noSelection: 'Select a file to see its details',
    multipleSelection: '{count, plural, one {# item selected} other {# items selected}}',
    itemCount: '{count, plural, one {# item} other {# items}}',
    selectedCount: '{count, plural, other {# selected}} ({size})',
    deleteHeader: 'Delete',
    deleteMessageOne: 'Delete "{0}"? This cannot be undone.',
    deleteMessage: 'Delete {count, plural, one {this item} other {these # items}}? This cannot be undone.',
    cancel: 'Cancel',
    renameLabel: 'New name for {0}',
    nameRequired: 'A name is required',
    nameInvalid: '"{0}" is not a valid name',
    nameExists: 'An item named "{0}" already exists here',
    folderOpened: '{0}, {1}',
    searchResults: '{count, plural, =0 {No result} one {# result} other {# results}} for "{query}"',
    created: 'Folder "{0}" created',
    renamed: '"{0}" renamed to "{1}"',
    deletedOne: '"{0}" deleted',
    deleted: '{count, plural, one {# item deleted} other {# items deleted}}',
    movedOne: '"{0}" moved to {1}',
    moved: '{count, plural, one {# item moved} other {# items moved}} to {folder}',
    copiedOne: '"{0}" copied to {1}',
    copied: '{count, plural, one {# item copied} other {# items copied}} to {folder}',
    cutDone: '{items} cut, paste {count, plural, one {it} other {them}} in a folder',
    copyDone: '{items} copied, paste {count, plural, one {it} other {them}} in a folder',
    uploadStarted: 'Uploading {count, plural, one {# file} other {# files}} to {folder}',
    uploadProgress: '{0}: {1}%',
    uploaded: '"{0}" uploaded',
    uploadFailed: 'Upload of "{0}" failed',
    uploadCanceled: 'Upload of "{0}" canceled',
    cancelUpload: 'Cancel the upload of {0}',
    uploads: 'Uploads',
    operationFailed: '{0} failed',
    dropNotAllowed: 'A folder cannot be moved or copied into itself',
    clipboardStatus: '{action}: {count}'
};

/**
 * Replaces `{0}`, `{1}`... in a text by the values.
 * @group Utils
 */
export const fileManagerFormat = (text: string, ...values: (string | number)[]): string => values.reduce<string>((acc, value, index) => acc.split(`{${index}}`).join(String(value)), text);

/**
 * Normalizes a path: a leading `/`, no trailing `/`, no empty segment; the root is `/`.
 * @group Utils
 */
export function fileManagerNormalizePath(path: string | null | undefined): string {
    const segments = String(path ?? '/')
        .split('/')
        .filter((segment) => segment && segment !== '.');
    return '/' + segments.join('/');
}

/**
 * Joins a folder path and a name.
 * @group Utils
 */
export function fileManagerJoinPath(parent: string, name: string): string {
    const base = fileManagerNormalizePath(parent);
    return base === '/' ? `/${name}` : `${base}/${name}`;
}

/**
 * Path of the parent folder; the root is its own parent.
 * @group Utils
 */
export function fileManagerParentPath(path: string): string {
    const normalized = fileManagerNormalizePath(path);
    const index = normalized.lastIndexOf('/');
    return index <= 0 ? '/' : normalized.slice(0, index);
}

/**
 * Last segment of a path; an empty text for the root.
 * @group Utils
 */
export function fileManagerBaseName(path: string): string {
    const normalized = fileManagerNormalizePath(path);
    return normalized.slice(normalized.lastIndexOf('/') + 1);
}

/**
 * Whether `path` is `ancestor` or inside it.
 * @group Utils
 */
export function fileManagerIsWithin(path: string, ancestor: string): boolean {
    const target = fileManagerNormalizePath(path);
    const base = fileManagerNormalizePath(ancestor);
    return base === '/' || target === base || target.startsWith(base + '/');
}

/**
 * The paths from the root to a folder, such as `['/', '/a', '/a/b']`.
 * @group Utils
 */
export function fileManagerAncestors(path: string): string[] {
    const segments = fileManagerNormalizePath(path).split('/').filter(Boolean);
    const result = ['/'];
    let current = '';
    for (const segment of segments) {
        current += '/' + segment;
        result.push(current);
    }
    return result;
}

/**
 * Whether entries can be moved or copied into a folder: not into themselves or one of their sub-folders, and, for a move, not into the folder they are already in.
 * @group Utils
 */
export function fileManagerCanDrop(items: FileManagerItem[], targetPath: string, mode: 'move' | 'copy'): boolean {
    if (!items.length) return false;
    const target = fileManagerNormalizePath(targetPath);
    return items.every((item) => {
        if (item.type === 'folder' && fileManagerIsWithin(target, item.path)) return false;
        if (mode === 'move' && fileManagerParentPath(item.path) === target) return false;
        if (mode === 'move' && item.readonly) return false;
        return true;
    });
}

/**
 * Checks a new name: returns `'required'`, `'invalid'` or `'exists'`, or null when it can be used.
 * @group Utils
 */
export function fileManagerValidateName(name: string, siblings: FileManagerItem[], current?: FileManagerItem): 'required' | 'invalid' | 'exists' | null {
    const value = name.trim();
    if (!value) return 'required';
    if (value === '.' || value === '..' || /[/\\\u0000]/.test(value)) return 'invalid';
    const lower = value.toLowerCase();
    if (siblings.some((item) => item !== current && item.path !== current?.path && item.name.toLowerCase() === lower)) return 'exists';
    return null;
}

/**
 * A name not used in the folder: `base`, then `base (2)`, `base (3)`...
 * @group Utils
 */
export function fileManagerUniqueName(base: string, siblings: { name: string }[]): string {
    const names = new Set(siblings.map((item) => item.name.toLowerCase()));
    if (!names.has(base.toLowerCase())) return base;
    const dot = base.lastIndexOf('.');
    const stem = dot > 0 ? base.slice(0, dot) : base;
    const extension = dot > 0 ? base.slice(dot) : '';
    let index = 2;
    while (names.has(`${stem} (${index})${extension}`.toLowerCase())) index++;
    return `${stem} (${index})${extension}`;
}

/**
 * Extension of a file name in lower case, without the dot.
 * @group Utils
 */
export function fileManagerExtension(name: string): string {
    const dot = name.lastIndexOf('.');
    return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif', 'bmp', 'ico'];
const AUDIO_EXTENSIONS = ['mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac'];
const VIDEO_EXTENSIONS = ['mp4', 'webm', 'mov', 'avi', 'mkv'];
const ARCHIVE_EXTENSIONS = ['zip', 'rar', '7z', 'tar', 'gz', 'tgz'];
const CODE_EXTENSIONS = ['js', 'ts', 'json', 'html', 'css', 'scss', 'xml', 'yml', 'yaml', 'py', 'java', 'sh', 'md'];
const DOCUMENT_EXTENSIONS = ['pdf', 'doc', 'docx', 'odt', 'rtf', 'txt', 'xls', 'xlsx', 'ods', 'csv', 'ppt', 'pptx', 'odp'];

/**
 * Kind of an entry for its icon.
 * @group Types
 */
export type FileManagerIconKind = 'folder' | 'image' | 'audio' | 'video' | 'archive' | 'code' | 'document' | 'file';

/**
 * Kind of an entry, from its type, MIME type and extension, which picks its icon.
 * @group Utils
 */
export function fileManagerIconKind(item: Pick<FileManagerItem, 'type' | 'name' | 'mimeType'>): FileManagerIconKind {
    if (item.type === 'folder') return 'folder';
    const mime = item.mimeType ?? '';
    const extension = fileManagerExtension(item.name);
    if (mime.startsWith('image/') || IMAGE_EXTENSIONS.includes(extension)) return 'image';
    if (mime.startsWith('audio/') || AUDIO_EXTENSIONS.includes(extension)) return 'audio';
    if (mime.startsWith('video/') || VIDEO_EXTENSIONS.includes(extension)) return 'video';
    if (ARCHIVE_EXTENSIONS.includes(extension) || /zip|compressed|tar/.test(mime)) return 'archive';
    if (CODE_EXTENSIONS.includes(extension)) return 'code';
    if (DOCUMENT_EXTENSIONS.includes(extension) || mime.startsWith('text/') || mime === 'application/pdf') return 'document';
    return 'file';
}

/**
 * MIME type guessed from the extension of a file name, or an empty text.
 * @group Utils
 */
export function fileManagerMimeType(name: string): string {
    const extension = fileManagerExtension(name);
    const known: Record<string, string> = {
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        gif: 'image/gif',
        webp: 'image/webp',
        svg: 'image/svg+xml',
        avif: 'image/avif',
        pdf: 'application/pdf',
        txt: 'text/plain',
        md: 'text/markdown',
        csv: 'text/csv',
        json: 'application/json',
        html: 'text/html',
        zip: 'application/zip',
        mp3: 'audio/mpeg',
        mp4: 'video/mp4'
    };
    return known[extension] ?? '';
}

/**
 * Formats a size in bytes with the units of the locale, such as `1.5 MB`.
 * @group Utils
 */
export function fileManagerFormatSize(bytes: number | null | undefined, units: string[] = ['B', 'KB', 'MB', 'GB', 'TB'], locale?: string): string {
    if (bytes === null || bytes === undefined || isNaN(bytes)) return '';
    let value = Math.max(0, bytes);
    let index = 0;
    while (value >= 1024 && index < units.length - 1) {
        value /= 1024;
        index++;
    }
    const number = new Intl.NumberFormat(locale, { maximumFractionDigits: index === 0 ? 0 : 1 }).format(value);
    return `${number} ${units[index]}`;
}

/**
 * A Date from the `modified` value of an entry, or null.
 * @group Utils
 */
export function fileManagerToDate(value: unknown): Date | null {
    if (value === null || value === undefined || value === '') return null;
    // Other values, such as a Luxon DateTime, are read through their valueOf, the timestamp
    const date = value instanceof Date ? value : new Date(value as string | number);
    return isNaN(date.getTime()) ? null : date;
}

/**
 * Sorts entries by a column, the folders first, names compared as humans do (`file2` before `file10`).
 * @group Utils
 */
export function fileManagerSort(items: FileManagerItem[], field: FileManagerSortField = 'name', order: 1 | -1 = 1, locale?: string): FileManagerItem[] {
    const collator = getSortCollator(locale);
    const typeOf = (item: FileManagerItem) => (item.type === 'folder' ? '' : fileManagerExtension(item.name));
    return [...items].sort((a, b) => {
        if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
        let result = 0;
        switch (field) {
            case 'size':
                result = (a.size ?? 0) - (b.size ?? 0);
                break;
            case 'type':
                result = collator.compare(typeOf(a), typeOf(b));
                break;
            case 'modified':
                result = (fileManagerToDate(a.modified)?.getTime() ?? 0) - (fileManagerToDate(b.modified)?.getTime() ?? 0);
                break;
        }
        if (result === 0) result = collator.compare(a.name, b.name);
        return result * order;
    });
}

/**
 * Index of the next entry whose name starts with the typed text, from the entry after `from`, wrapping around; -1 when none.
 * @param matcher - Compares the names with the text: case insensitive for the default locale of the runtime when not given.
 * @group Utils
 */
export function fileManagerTypeAhead(items: FileManagerItem[], text: string, from: number, matcher: TextMatcher = createTextMatcher(undefined, { sensitivity: 'accent' })): number {
    const query = matcher.fold(text);
    if (!query || !items.length) return -1;
    const count = items.length;
    // A repeated letter cycles through the names starting with it.
    const repeated = query.length > 1 && [...query].every((char) => char === query[0]);
    const search = repeated ? query[0] : query;
    const start = repeated || query.length === 1 ? from + 1 : from;
    for (let step = 0; step < count; step++) {
        const index = (((start + step) % count) + count) % count;
        if (matcher.fold(items[index].name).startsWith(search)) return index;
    }
    return -1;
}
