import type { FileManagerDetail, FileManagerItem, FileManagerMemoryNode, FileManagerMemoryOptions, FileManagerProvider, FileManagerUploadOptions } from '@exhaustive-ui/core/types/filemanager';
import { fileManagerJoinPath, fileManagerMimeType, fileManagerNormalizePath, fileManagerParentPath, fileManagerUniqueName } from './filemanager.utils';

interface MemoryEntry {
    name: string;
    type: 'file' | 'folder';
    size?: number;
    modified: Date;
    mimeType?: string;
    thumbnail?: string;
    content?: string | Blob;
    readonly?: boolean;
    details?: FileManagerDetail[];
    children?: MemoryEntry[];
}

const abortError = () => {
    const error = new Error('The upload was aborted.');
    error.name = 'AbortError';
    return error;
};

const sizeOf = (content: string | Blob | undefined) => (content === undefined ? undefined : typeof content === 'string' ? new Blob([content]).size : content.size);

const toEntry = (node: FileManagerMemoryNode): MemoryEntry => {
    const type = node.type ?? (node.children ? 'folder' : 'file');
    const modified = node.modified !== undefined ? new Date(node.modified) : new Date();
    return {
        name: node.name,
        type,
        size: type === 'file' ? (node.size ?? sizeOf(node.content) ?? 0) : undefined,
        modified: isNaN(modified.getTime()) ? new Date() : modified,
        mimeType: type === 'file' ? node.mimeType || fileManagerMimeType(node.name) || undefined : undefined,
        thumbnail: node.thumbnail,
        content: node.content,
        readonly: node.readonly,
        details: node.details,
        children: type === 'folder' ? (node.children ?? []).map(toEntry) : undefined
    };
};

const cloneEntry = (entry: MemoryEntry): MemoryEntry => ({ ...entry, modified: new Date(), children: entry.children?.map(cloneEntry) });

/**
 * A FileManagerProvider that keeps a tree of files and folders in memory, for demos, prototypes and tests. Every method is implemented; `options.disable` leaves some out.
 * The tree is changed in place by the operations and lost on reload.
 *
 * @example
 * provider = createMemoryFileProvider([
 *     { name: 'Documents', children: [{ name: 'report.pdf', size: 120_000 }] },
 *     { name: 'notes.txt', content: 'Hello' }
 * ]);
 * @group Utils
 */
export function createMemoryFileProvider(tree: FileManagerMemoryNode[] = [], options: FileManagerMemoryOptions = {}): FileManagerProvider {
    const root: MemoryEntry = { name: '', type: 'folder', modified: new Date(), children: tree.map(toEntry) };
    const latency = Math.max(0, options.latency ?? 0);

    const wait = <T>(value: () => T): Promise<T> =>
        new Promise<T>((resolve, reject) => {
            const run = () => {
                try {
                    resolve(value());
                } catch (error) {
                    reject(error);
                }
            };
            if (latency) setTimeout(run, latency);
            else queueMicrotask(run);
        });

    const find = (path: string): MemoryEntry | null => {
        let entry: MemoryEntry | undefined = root;
        for (const segment of fileManagerNormalizePath(path).split('/').filter(Boolean)) {
            entry = entry?.children?.find((child) => child.name === segment);
            if (!entry) return null;
        }
        return entry ?? null;
    };

    const folder = (path: string): MemoryEntry => {
        const entry = find(path);
        if (!entry || entry.type !== 'folder') throw new Error(`Folder not found: ${path}`);
        return entry;
    };

    const toItem = (entry: MemoryEntry, path: string): FileManagerItem => ({
        path,
        name: entry.name,
        type: entry.type,
        size: entry.size,
        modified: entry.modified,
        mimeType: entry.mimeType,
        thumbnail: entry.thumbnail,
        readonly: entry.readonly,
        hasChildren: entry.type === 'folder' ? (entry.children ?? []).some((child) => child.type === 'folder') : undefined
    });

    const detach = (item: FileManagerItem): MemoryEntry => {
        const parent = folder(fileManagerParentPath(item.path));
        const index = parent.children!.findIndex((child) => child.name === item.name);
        if (index < 0) throw new Error(`Not found: ${item.path}`);
        const [entry] = parent.children!.splice(index, 1);
        parent.modified = new Date();
        return entry;
    };

    const assertWritable = (item: FileManagerItem) => {
        const entry = find(item.path);
        if (!entry) throw new Error(`Not found: ${item.path}`);
        if (entry.readonly) throw new Error(`Read-only: ${item.path}`);
        return entry;
    };

    const assertNotInside = (items: FileManagerItem[], target: string) => {
        const normalized = fileManagerNormalizePath(target);
        for (const item of items) {
            if (item.type === 'folder' && (normalized === item.path || normalized.startsWith(item.path + '/'))) throw new Error(`Cannot put ${item.path} into itself`);
        }
    };

    const provider: FileManagerProvider = {
        list: (path) =>
            wait(() => {
                const base = fileManagerNormalizePath(path);
                return (folder(base).children ?? []).map((child) => toItem(child, fileManagerJoinPath(base, child.name)));
            }),
        createFolder: (parentPath, name) =>
            wait(() => {
                const parent = folder(parentPath);
                if (parent.children!.some((child) => child.name.toLowerCase() === name.toLowerCase())) throw new Error(`An item named ${name} already exists`);
                const entry: MemoryEntry = { name, type: 'folder', modified: new Date(), children: [] };
                parent.children!.push(entry);
                parent.modified = new Date();
                return toItem(entry, fileManagerJoinPath(parentPath, name));
            }),
        rename: (item, newName) =>
            wait(() => {
                const entry = assertWritable(item);
                const parentPath = fileManagerParentPath(item.path);
                const parent = folder(parentPath);
                if (parent.children!.some((child) => child !== entry && child.name.toLowerCase() === newName.toLowerCase())) throw new Error(`An item named ${newName} already exists`);
                entry.name = newName;
                entry.modified = new Date();
                if (entry.type === 'file') entry.mimeType = fileManagerMimeType(newName) || entry.mimeType;
                return toItem(entry, fileManagerJoinPath(parentPath, newName));
            }),
        delete: (items) =>
            wait(() => {
                items.forEach(assertWritable);
                items.forEach(detach);
            }),
        move: (items, targetPath) =>
            wait(() => {
                assertNotInside(items, targetPath);
                const target = folder(targetPath);
                items.forEach(assertWritable);
                for (const item of items) {
                    if (fileManagerParentPath(item.path) === fileManagerNormalizePath(targetPath)) continue;
                    const entry = detach(item);
                    entry.name = fileManagerUniqueName(entry.name, target.children!);
                    target.children!.push(entry);
                }
                target.modified = new Date();
            }),
        copy: (items, targetPath) =>
            wait(() => {
                assertNotInside(items, targetPath);
                const target = folder(targetPath);
                for (const item of items) {
                    const entry = find(item.path);
                    if (!entry) throw new Error(`Not found: ${item.path}`);
                    const copy = cloneEntry(entry);
                    copy.readonly = false;
                    copy.name = fileManagerUniqueName(copy.name, target.children!);
                    target.children!.push(copy);
                }
                target.modified = new Date();
            }),
        upload: (file: File, targetPath: string, uploadOptions: FileManagerUploadOptions) =>
            new Promise<FileManagerItem>((resolve, reject) => {
                const { signal, onProgress } = uploadOptions;
                if (signal.aborted) return reject(abortError());
                const total = file.size;
                const steps = latency ? 4 : 1;
                let step = 0;
                let timer: ReturnType<typeof setTimeout> | undefined;
                const onAbort = () => {
                    clearTimeout(timer);
                    reject(abortError());
                };
                signal.addEventListener('abort', onAbort, { once: true });
                const tick = () => {
                    step++;
                    onProgress({ loaded: Math.round((total * step) / steps), total });
                    if (step < steps) {
                        timer = setTimeout(tick, latency / steps);
                        return;
                    }
                    signal.removeEventListener('abort', onAbort);
                    try {
                        const target = folder(targetPath);
                        const existing = target.children!.findIndex((child) => child.name === file.name && child.type === 'file');
                        const entry: MemoryEntry = { name: file.name, type: 'file', size: file.size, modified: new Date(), mimeType: file.type || fileManagerMimeType(file.name) || undefined, content: file };
                        if (existing >= 0) target.children!.splice(existing, 1, entry);
                        else target.children!.push(entry);
                        target.modified = new Date();
                        resolve(toItem(entry, fileManagerJoinPath(targetPath, file.name)));
                    } catch (error) {
                        reject(error);
                    }
                };
                timer = setTimeout(tick, latency / steps);
            }),
        download: (item) =>
            wait(() => {
                const entry = find(item.path);
                if (!entry || entry.type !== 'file') throw new Error(`File not found: ${item.path}`);
                const content = entry.content;
                if (content instanceof Blob) return content;
                return new Blob([content ?? ''], { type: entry.mimeType || 'application/octet-stream' });
            }),
        getThumbnail: (item) => wait(() => find(item.path)?.thumbnail ?? null),
        search: (query, path) =>
            wait(() => {
                const needle = query.trim().toLocaleLowerCase();
                const results: FileManagerItem[] = [];
                if (!needle) return results;
                const visit = (entry: MemoryEntry, base: string) => {
                    for (const child of entry.children ?? []) {
                        const childPath = fileManagerJoinPath(base, child.name);
                        if (child.name.toLocaleLowerCase().includes(needle)) results.push(toItem(child, childPath));
                        if (child.type === 'folder') visit(child, childPath);
                    }
                };
                const base = fileManagerNormalizePath(path);
                visit(folder(base), base);
                return results;
            }),
        getDetails: (item) => wait(() => find(item.path)?.details ?? [])
    };

    for (const name of options.disable ?? []) {
        if (name !== 'list') delete (provider as any)[name];
    }
    return provider;
}
