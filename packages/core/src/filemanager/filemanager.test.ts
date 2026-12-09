import { Component, LOCALE_ID, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import { provideNativeDateAdapter } from '@exhaustive-ui/core/date';
import { DateTime } from 'luxon';
import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';
import type { FileManagerItem, FileManagerMemoryNode, FileManagerProvider, FileManagerUploadProgress } from '@exhaustive-ui/core/types/filemanager';
import { Observable } from 'rxjs';
import { FileManager, FILEMANAGER_PROVIDER, provideFileManagerProvider } from './filemanager';
import { createMemoryFileProvider } from './filemanager.memory';
import {
    fileManagerAncestors,
    fileManagerBaseName,
    fileManagerCanDrop,
    fileManagerFormatSize,
    fileManagerIconKind,
    fileManagerIsWithin,
    fileManagerJoinPath,
    fileManagerNormalizePath,
    fileManagerParentPath,
    fileManagerSort,
    fileManagerTypeAhead,
    fileManagerUniqueName,
    fileManagerValidateName
} from './filemanager.utils';
import { createTextMatcher } from '@exhaustive-ui/core/utils';

const TREE = (): FileManagerMemoryNode[] => [
    {
        name: 'Documents',
        modified: '2026-01-10T10:00:00Z',
        children: [
            { name: 'report.pdf', size: 120_000, modified: '2026-02-01T09:00:00Z' },
            { name: 'notes.txt', content: 'hello', modified: '2026-02-03T09:00:00Z' },
            { name: 'Archive', children: [{ name: 'old.zip', size: 5_000_000 }] }
        ]
    },
    { name: 'Pictures', children: [{ name: 'beach.png', size: 300_000, thumbnail: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' }] },
    { name: 'Empty', children: [] },
    { name: 'readme.md', content: '# Hello', modified: '2026-03-01T09:00:00Z' },
    { name: 'budget.xlsx', size: 42_000, modified: '2025-12-01T09:00:00Z' },
    { name: 'locked.txt', content: 'x', readonly: true }
];

const item = (path: string, type: 'file' | 'folder' = 'file', extra: Partial<FileManagerItem> = {}): FileManagerItem => ({ path, name: fileManagerBaseName(path), type, ...extra });

describe('FileManager utilities', () => {
    it('should normalize, join and split paths', () => {
        expect(fileManagerNormalizePath('')).toBe('/');
        expect(fileManagerNormalizePath('a//b/')).toBe('/a/b');
        expect(fileManagerJoinPath('/', 'a')).toBe('/a');
        expect(fileManagerJoinPath('/a', 'b')).toBe('/a/b');
        expect(fileManagerParentPath('/a/b')).toBe('/a');
        expect(fileManagerParentPath('/a')).toBe('/');
        expect(fileManagerParentPath('/')).toBe('/');
        expect(fileManagerBaseName('/a/b.txt')).toBe('b.txt');
        expect(fileManagerAncestors('/a/b')).toEqual(['/', '/a', '/a/b']);
        expect(fileManagerIsWithin('/a/b', '/a')).toBe(true);
        expect(fileManagerIsWithin('/ab', '/a')).toBe(false);
    });

    it('should tell where entries can be dropped', () => {
        const folder = item('/a', 'folder');
        const file = item('/a/f.txt');
        expect(fileManagerCanDrop([folder], '/a', 'move')).toBe(false);
        expect(fileManagerCanDrop([folder], '/a/b', 'copy')).toBe(false);
        expect(fileManagerCanDrop([folder], '/b', 'move')).toBe(true);
        expect(fileManagerCanDrop([file], '/a', 'move')).toBe(false);
        expect(fileManagerCanDrop([file], '/a', 'copy')).toBe(true);
        expect(fileManagerCanDrop([item('/x', 'file', { readonly: true })], '/a', 'move')).toBe(false);
        expect(fileManagerCanDrop([], '/a', 'copy')).toBe(false);
    });

    it('should validate and generate names', () => {
        const siblings = [item('/a.txt'), item('/B', 'folder')];
        expect(fileManagerValidateName(' ', siblings)).toBe('required');
        expect(fileManagerValidateName('x/y', siblings)).toBe('invalid');
        expect(fileManagerValidateName('..', siblings)).toBe('invalid');
        expect(fileManagerValidateName('b', siblings)).toBe('exists');
        expect(fileManagerValidateName('a.txt', siblings, siblings[0])).toBeNull();
        expect(fileManagerUniqueName('New folder', [])).toBe('New folder');
        expect(fileManagerUniqueName('New folder', [{ name: 'new folder' }, { name: 'New folder (2)' }])).toBe('New folder (3)');
        expect(fileManagerUniqueName('a.txt', [{ name: 'a.txt' }])).toBe('a (2).txt');
    });

    it('should sort with the folders first and natural names', () => {
        const items = [item('/file10.txt', 'file', { size: 1 }), item('/file2.txt', 'file', { size: 5 }), item('/Zeta', 'folder'), item('/alpha', 'folder')];
        expect(fileManagerSort(items).map((entry) => entry.name)).toEqual(['alpha', 'Zeta', 'file2.txt', 'file10.txt']);
        expect(fileManagerSort(items, 'size', -1).map((entry) => entry.name)).toEqual(['Zeta', 'alpha', 'file2.txt', 'file10.txt']);
    });

    it('should find names by type-ahead', () => {
        const items = [item('/apple'), item('/avocado'), item('/banana'), item('/blueberry')];
        expect(fileManagerTypeAhead(items, 'b', -1)).toBe(2);
        expect(fileManagerTypeAhead(items, 'b', 2)).toBe(3);
        expect(fileManagerTypeAhead(items, 'bb', 3)).toBe(2);
        expect(fileManagerTypeAhead(items, 'bl', 2)).toBe(3);
        expect(fileManagerTypeAhead(items, 'z', 0)).toBe(-1);
    });

    it('should format sizes and pick icons', () => {
        expect(fileManagerFormatSize(0, undefined, 'en-US')).toBe('0 B');
        expect(fileManagerFormatSize(1536, undefined, 'en-US')).toBe('1.5 KB');
        expect(fileManagerFormatSize(5 * 1024 * 1024, ['o', 'Ko', 'Mo'], 'fr-FR')).toBe('5 Mo');
        expect(fileManagerIconKind({ type: 'folder', name: 'x' })).toBe('folder');
        expect(fileManagerIconKind({ type: 'file', name: 'a.PNG' })).toBe('image');
        expect(fileManagerIconKind({ type: 'file', name: 'a', mimeType: 'video/mp4' })).toBe('video');
        expect(fileManagerIconKind({ type: 'file', name: 'a.zip' })).toBe('archive');
        expect(fileManagerIconKind({ type: 'file', name: 'a.pdf' })).toBe('document');
        expect(fileManagerIconKind({ type: 'file', name: 'a.bin' })).toBe('file');
    });
});

describe('createMemoryFileProvider', () => {
    let provider: FileManagerProvider;

    beforeEach(() => {
        provider = createMemoryFileProvider(TREE());
    });

    const names = async (path: string) => (await provider.list(path)).map((entry) => entry.name).sort();

    it('should list folders with their entries', async () => {
        const root = await provider.list('/');
        expect(root.map((entry) => entry.name)).toEqual(['Documents', 'Pictures', 'Empty', 'readme.md', 'budget.xlsx', 'locked.txt']);
        const documents = root[0];
        expect(documents).toEqual(expect.objectContaining({ path: '/Documents', type: 'folder', hasChildren: true }));
        expect(root.find((entry) => entry.name === 'Empty')!.hasChildren).toBe(false);
        expect(root.find((entry) => entry.name === 'readme.md')).toEqual(expect.objectContaining({ size: 7, mimeType: 'text/markdown' }));
        await expect(provider.list('/missing')).rejects.toThrow();
    });

    it('should create, rename and delete', async () => {
        await provider.createFolder!('/', 'New');
        expect(await names('/')).toContain('New');
        await expect(provider.createFolder!('/', 'new')).rejects.toThrow();
        const renamed = await provider.rename!(item('/New', 'folder'), 'Renamed');
        expect(renamed).toEqual(expect.objectContaining({ path: '/Renamed' }));
        await provider.delete!([item('/Renamed', 'folder'), item('/readme.md')]);
        expect(await names('/')).not.toContain('Renamed');
        expect(await names('/')).not.toContain('readme.md');
        await expect(provider.delete!([item('/locked.txt')])).rejects.toThrow();
    });

    it('should move and copy, renaming on collisions', async () => {
        await provider.move!([item('/readme.md')], '/Documents');
        expect(await names('/Documents')).toContain('readme.md');
        await provider.copy!([item('/Documents/readme.md')], '/Documents');
        expect(await names('/Documents')).toContain('readme (2).md');
        await provider.copy!([item('/Documents', 'folder')], '/Pictures');
        expect(await names('/Pictures/Documents/Archive')).toEqual(['old.zip']);
        await expect(provider.move!([item('/Documents', 'folder')], '/Documents/Archive')).rejects.toThrow();
    });

    it('should upload with progress and stop when aborted', async () => {
        const file = new File(['abcdef'], 'up.txt', { type: 'text/plain' });
        const progress: FileManagerUploadProgress[] = [];
        const uploaded = await (provider.upload!(file, '/Empty', { signal: new AbortController().signal, onProgress: (p) => progress.push(p) }) as Promise<FileManagerItem>);
        expect(uploaded.path).toBe('/Empty/up.txt');
        expect(progress.at(-1)).toEqual({ loaded: 6, total: 6 });
        const controller = new AbortController();
        const pending = provider.upload!(file, '/', { signal: controller.signal, onProgress: () => {} }) as Promise<FileManagerItem>;
        controller.abort();
        await expect(pending).rejects.toThrow(/aborted/);
        expect(await names('/')).not.toContain('up.txt');
    });

    it('should download, search and give details', async () => {
        const blob = (await provider.download!(item('/readme.md'))) as Blob;
        expect(await blob.text()).toBe('# Hello');
        const results = await provider.search!('ea', '/');
        expect(results.map((entry) => entry.path).sort()).toEqual(['/Pictures/beach.png', '/readme.md']);
        expect(await provider.getDetails!(item('/readme.md'))).toEqual([]);
        expect(await provider.getThumbnail!(item('/Pictures/beach.png'))).toContain('data:image');
    });

    it('should leave out the disabled methods', () => {
        const limited = createMemoryFileProvider([], { disable: ['search', 'copy', 'list'] });
        expect(limited.search).toBeUndefined();
        expect(limited.copy).toBeUndefined();
        expect(typeof limited.list).toBe('function');
    });
});

@Component({
    standalone: true,
    imports: [FileManager],
    template: `
        <div style="width: 960px">
            <p-file-manager
                #fm
                [provider]="provider()"
                [(path)]="path"
                [(selection)]="selection"
                [(view)]="view"
                [confirmDelete]="confirmDelete()"
                [readonly]="readonly()"
                [labels]="labels()"
                [pt]="pt()"
                (onFileOpen)="opened.push($event.item.path)"
                (onNavigate)="navigated.push($event.path)"
                (onBeforeDelete)="beforeDelete($event)"
                (onDelete)="events.push('delete')"
                (onMove)="events.push('move:' + $event.targetPath)"
                (onCopy)="events.push('copy:' + $event.targetPath)"
                (onRename)="events.push('rename:' + $event.newName)"
                (onCreateFolder)="events.push('create:' + $event.name)"
                (onUpload)="events.push('upload:' + $event.file.name)"
                (onDownload)="events.push('download:' + $event.item.name)"
                (onError)="events.push('error:' + $event.operation)"
            />
        </div>
    `
})
class TestHost {
    fm = viewChild.required<FileManager>('fm');
    provider = signal<FileManagerProvider>(createMemoryFileProvider(TREE()));
    path = signal('/');
    selection = signal<FileManagerItem[]>([]);
    view = signal<'details' | 'list' | 'grid' | undefined>('details');
    confirmDelete = signal(false);
    readonly = signal(false);
    labels = signal<any>(undefined);
    pt = signal<any>(undefined);
    opened: string[] = [];
    navigated: string[] = [];
    events: string[] = [];
    preventDelete = false;

    beforeDelete(event: any) {
        if (this.preventDelete) event.preventDefault();
    }
}

describe('FileManager', () => {
    let fixture: ComponentFixture<TestHost>;
    let host: TestHost;
    let el: HTMLElement;

    const settle = async (rounds = 4) => {
        for (let i = 0; i < rounds; i++) {
            await new Promise((resolve) => setTimeout(resolve));
            fixture.detectChanges();
            await fixture.whenStable();
        }
    };

    const fm = () => host.fm();
    const rows = () => Array.from(el.querySelectorAll<HTMLElement>('tr[data-p-path], [role="option"][data-p-path], [data-p-path].p-filemanager-item'));
    const rowNames = () => rows().map((row) => row.getAttribute('data-p-path'));
    const row = (path: string) => el.querySelector<HTMLElement>(`[data-p-path="${path}"]:not(.p-filemanager-tree-label)`)!;
    const content = () => el.querySelector<HTMLElement>('[data-p-focus="content"]')!;
    const key = async (keyName: string, init: KeyboardEventInit = {}, target: HTMLElement = content()) => {
        target.dispatchEvent(new KeyboardEvent('keydown', { key: keyName, bubbles: true, cancelable: true, ...init }));
        await settle(2);
    };
    const button = (action: string) => el.querySelector<HTMLButtonElement>(`[data-p-action="${action}"] button, button[data-p-action="${action}"]`);
    const live = () => el.querySelector('p-file-manager > [aria-live="polite"]')!.textContent!.trim();
    const paths = () => host.selection().map((entry) => entry.path);

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();
        fixture = TestBed.createComponent(TestHost);
        host = fixture.componentInstance;
        el = fixture.nativeElement;
        document.body.appendChild(el);
        fixture.detectChanges();
        await settle();
    });

    afterEach(() => {
        fixture.destroy();
        el.remove();
        document.querySelectorAll('.p-contextmenu, .p-dialog-mask, .p-drawer-mask').forEach((node) => node.remove());
    });

    describe('Rendering', () => {
        it('should list the folder with folders first', () => {
            expect(rowNames()).toEqual(['/Documents', '/Empty', '/Pictures', '/budget.xlsx', '/locked.txt', '/readme.md']);
            const first = row('/readme.md');
            expect(first.textContent).toContain('readme.md');
            expect(first.textContent).toContain('MD file');
            expect(first.textContent).toContain('7 B');
        });

        it('should render the grid, the toolbar, the breadcrumb and the tree', () => {
            const table = el.querySelector('table')!;
            expect(table.getAttribute('role')).toBe('grid');
            expect(table.getAttribute('aria-multiselectable')).toBe('true');
            expect(table.getAttribute('aria-label')).toBe('Content of Home');
            expect(el.querySelector('[role="toolbar"]')!.getAttribute('aria-label')).toBe('File actions');
            expect(el.querySelector('.p-breadcrumb')!.textContent).toContain('Home');
            expect(el.querySelector('[role="tree"]')).toBeTruthy();
            expect(el.querySelectorAll('.p-filemanager-tree-label').length).toBeGreaterThan(1);
            expect(el.querySelector('th[aria-sort="ascending"]')!.textContent).toContain('Name');
            expect(el.querySelector('p-file-manager')!.getAttribute('aria-label')).toBe('File manager');
        });

        it('should render the list and grid views as listboxes', async () => {
            host.view.set('grid');
            await settle();
            const listbox = el.querySelector('[role="listbox"]')!;
            expect(listbox.getAttribute('aria-orientation')).toBe('horizontal');
            expect(listbox.querySelectorAll('[role="option"]').length).toBe(6);
            expect(el.querySelector('[data-p-path="/Documents"] svg')).toBeTruthy();
            button('view:list')!.click();
            await settle();
            expect(host.view()).toBe('list');
            expect(button('view:list')!.getAttribute('aria-pressed')).toBe('true');
            expect(el.querySelector('.p-filemanager-list-list')).toBeTruthy();
        });

        it('should show the empty message', async () => {
            fm().navigate('/Empty');
            await settle();
            expect(el.querySelector('.p-filemanager-empty-message')!.textContent).toContain('This folder is empty');
        });

        it('should sort by a column', async () => {
            el.querySelectorAll<HTMLButtonElement>('th button')[1].click();
            await settle();
            expect(fm().sortField()).toBe('size');
            expect(rowNames().slice(3)).toEqual(['/locked.txt', '/readme.md', '/budget.xlsx']);
            fm().toggleSort('size');
            await settle();
            expect(rowNames().slice(3)).toEqual(['/budget.xlsx', '/readme.md', '/locked.txt']);
        });

        it('should apply pt and labels', async () => {
            host.pt.set({ root: { 'data-test': 'fm' } });
            host.labels.set({ root: 'Drive', newFolder: 'Nouveau dossier' });
            await settle();
            expect(el.querySelector('p-file-manager')!.getAttribute('data-test')).toBe('fm');
            expect(el.querySelector('.p-breadcrumb')!.textContent).toContain('Drive');
            expect(button('newFolder')!.textContent).toContain('Nouveau dossier');
        });
    });

    describe('Navigation', () => {
        it('should open folders and files', async () => {
            row('/Documents').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
            await settle();
            expect(host.path()).toBe('/Documents');
            expect(host.navigated).toEqual(['/Documents']);
            expect(rowNames()).toEqual(['/Documents/Archive', '/Documents/notes.txt', '/Documents/report.pdf']);
            expect(el.querySelector('.p-breadcrumb')!.textContent).toContain('Documents');
            expect(live()).toBe('Documents, 3 items');
            row('/Documents/notes.txt').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
            await settle();
            expect(host.opened).toEqual(['/Documents/notes.txt']);
        });

        it('should go back, forward and up', async () => {
            fm().navigate('/Documents/Archive');
            await settle();
            fm().back();
            await settle();
            expect(host.path()).toBe('/');
            expect(fm().canGoForward()).toBe(true);
            fm().forward();
            await settle();
            expect(host.path()).toBe('/Documents/Archive');
            await key('Backspace');
            expect(host.path()).toBe('/Documents');
            expect(fm().focusedPath()).toBe('/Documents/Archive');
            await key('ArrowLeft', { altKey: true });
            expect(host.path()).toBe('/Documents/Archive');
            await key('ArrowRight', { altKey: true });
            expect(host.path()).toBe('/Documents');
            button('up')!.click();
            await settle();
            expect(host.path()).toBe('/');
        });

        it('should follow the path model and the tree', async () => {
            host.path.set('/Pictures');
            await settle();
            expect(rowNames()).toEqual(['/Pictures/beach.png']);
            const documentsNode = el.querySelector<HTMLElement>('.p-filemanager-tree-label[data-p-path="/Documents"]')!;
            documentsNode.click();
            await settle();
            expect(host.path()).toBe('/Documents');
        });

        it('should open with Enter', async () => {
            content().focus();
            await settle(1);
            expect(fm().focusedPath()).toBe('/Documents');
            await key('Enter');
            expect(host.path()).toBe('/Documents');
        });
    });

    describe('Selection', () => {
        it('should select with click, Ctrl and Shift', async () => {
            row('/Empty').click();
            await settle(1);
            expect(paths()).toEqual(['/Empty']);
            expect(row('/Empty').getAttribute('aria-selected')).toBe('true');
            row('/readme.md').dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: true }));
            await settle(1);
            expect(paths()).toEqual(['/Empty', '/readme.md']);
            row('/budget.xlsx').dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));
            await settle(1);
            expect(paths()).toEqual(['/budget.xlsx', '/locked.txt', '/readme.md']);
            expect(el.querySelector('.p-filemanager-status-bar')!.textContent).toContain('3 selected');
        });

        it('should move and extend the selection with the keyboard', async () => {
            content().focus();
            await settle(1);
            await key('ArrowDown');
            expect(paths()).toEqual(['/Empty']);
            const table = el.querySelector('table')!;
            expect(table.getAttribute('aria-activedescendant')).toBe(row('/Empty').id);
            await key('ArrowDown', { shiftKey: true });
            expect(paths()).toEqual(['/Empty', '/Pictures']);
            await key('End');
            expect(paths()).toEqual(['/readme.md']);
            await key('Home', { ctrlKey: true });
            expect(fm().focusedPath()).toBe('/Documents');
            expect(paths()).toEqual(['/readme.md']);
            await key(' ', { ctrlKey: true });
            expect(paths()).toEqual(['/readme.md', '/Documents']);
            await key('a', { ctrlKey: true });
            expect(paths().length).toBe(6);
            await key('Escape');
            expect(paths()).toEqual([]);
        });

        it('should jump to a name by type-ahead', async () => {
            content().focus();
            await key('r');
            expect(paths()).toEqual(['/readme.md']);
            await key('e');
            expect(paths()).toEqual(['/readme.md']);
            await new Promise((resolve) => setTimeout(resolve, 650));
            await key('p');
            expect(fm().focusedPath()).toBe('/Pictures');
        });

        it('should keep a single selection in single mode', async () => {
            fixture.destroy();
            @Component({ standalone: true, imports: [FileManager], template: `<div style="width: 900px"><p-file-manager [provider]="provider" selectionMode="single" view="list" /></div>` })
            class SingleHost {
                provider = createMemoryFileProvider(TREE());
            }
            const single = TestBed.createComponent(SingleHost);
            single.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 10));
            single.detectChanges();
            await single.whenStable();
            const manager = single.debugElement.children[0].children[0].componentInstance as FileManager;
            manager.selectAll();
            expect(manager.selection()).toEqual([]);
            const options = single.nativeElement.querySelectorAll('[role="option"]');
            options[0].click();
            options[1].dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: true }));
            expect(manager.selection().length).toBe(1);
            expect(single.nativeElement.querySelector('[role="listbox"]').hasAttribute('aria-multiselectable')).toBe(false);
            single.destroy();
        });
    });

    describe('Operations', () => {
        it('should create a folder and rename it inline', async () => {
            button('newFolder')!.click();
            await settle(6);
            expect(host.events).toContain('create:New folder');
            expect(live()).toContain('Folder "New folder" created');
            const input = el.querySelector<HTMLInputElement>('input[data-p-rename]')!;
            expect(input).toBeTruthy();
            expect(document.activeElement).toBe(input);
            input.value = 'Projects';
            input.dispatchEvent(new Event('input'));
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
            await settle(6);
            expect(host.events).toContain('rename:Projects');
            expect(rowNames()).toContain('/Projects');
            expect(live()).toBe('"New folder" renamed to "Projects"');
        });

        it('should rename with F2, refuse a used name and cancel with Escape', async () => {
            row('/readme.md').click();
            await settle(1);
            await key('F2');
            const input = el.querySelector<HTMLInputElement>('input[data-p-rename]')!;
            expect(input.selectionStart).toBe(0);
            expect(input.selectionEnd).toBe(6);
            input.value = 'Budget.xlsx';
            input.dispatchEvent(new Event('input'));
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
            await settle(2);
            expect(input.getAttribute('aria-invalid')).toBe('true');
            expect(el.querySelector('.p-filemanager-rename-error')!.textContent).toContain('already exists');
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            await settle(2);
            expect(el.querySelector('input[data-p-rename]')).toBeNull();
            expect(host.events).toEqual([]);
        });

        it('should not rename a read-only entry', async () => {
            row('/locked.txt').click();
            await settle(1);
            await key('F2');
            expect(el.querySelector('input[data-p-rename]')).toBeNull();
            expect(button('rename')!.disabled).toBe(true);
        });

        it('should delete with the Delete key and move the focus', async () => {
            row('/budget.xlsx').click();
            await settle(1);
            await key('Delete');
            await settle(4);
            expect(host.events).toEqual(['delete']);
            expect(rowNames()).not.toContain('/budget.xlsx');
            expect(live()).toBe('"budget.xlsx" deleted');
            expect(fm().focusedPath()).toBe('/locked.txt');
        });

        it('should cancel a deletion from onBeforeDelete', async () => {
            host.preventDelete = true;
            row('/budget.xlsx').click();
            await settle(1);
            await key('Delete');
            await settle(3);
            expect(host.events).toEqual([]);
            expect(rowNames()).toContain('/budget.xlsx');
        });

        it('should ask before deleting', async () => {
            host.confirmDelete.set(true);
            await settle(1);
            row('/readme.md').click();
            await settle(1);
            button('delete')!.click();
            await settle(3);
            const dialog = document.querySelector('.p-confirmdialog') as HTMLElement;
            expect(dialog.textContent).toContain('Delete "readme.md"?');
            const accept = Array.from(dialog.querySelectorAll('button')).find((b) => b.textContent!.trim() === 'Delete')!;
            accept.click();
            await settle(4);
            expect(host.events).toEqual(['delete']);
        });

        it('should cut and paste with the keyboard', async () => {
            row('/readme.md').click();
            await settle(1);
            await key('x', { ctrlKey: true });
            expect(live()).toContain('1 item cut');
            expect(row('/readme.md').classList).toContain('p-filemanager-item-cut');
            fm().navigate('/Documents');
            await settle();
            await key('v', { ctrlKey: true });
            await settle(4);
            expect(host.events).toEqual(['move:/Documents']);
            expect(rowNames()).toContain('/Documents/readme.md');
            expect(live()).toBe('"readme.md" moved to Documents');
            expect(fm().clipboard()).toBeNull();
        });

        it('should copy and paste in the same folder', async () => {
            row('/readme.md').click();
            await settle(1);
            await key('c', { ctrlKey: true });
            await key('v', { ctrlKey: true });
            await settle(4);
            expect(host.events).toEqual(['copy:/']);
            expect(rowNames()).toContain('/readme (2).md');
        });

        it('should refuse to paste a folder into itself', async () => {
            row('/Documents').click();
            await settle(1);
            await key('x', { ctrlKey: true });
            fm().navigate('/Documents/Archive');
            await settle();
            expect(fm().canPaste()).toBe(false);
            await fm().paste();
            await settle(1);
            expect(live()).toBe('A folder cannot be moved or copied into itself');
            expect(host.events).toEqual([]);
        });

        it('should download a file', async () => {
            const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
            row('/readme.md').click();
            await settle(1);
            button('download')!.click();
            await settle(3);
            expect(click).toHaveBeenCalled();
            expect(host.events).toEqual(['download:readme.md']);
        });

        it('should upload files with their progress', async () => {
            await fm().upload([new File(['12345'], 'new.txt')]);
            await settle(3);
            expect(host.events).toEqual(['upload:new.txt']);
            expect(rowNames()).toContain('/new.txt');
            expect(live()).toBe('"new.txt" uploaded');
            expect(fm().uploads()[0].status).toBe('done');
        });

        it('should upload through an Observable and cancel', async () => {
            let subscriber: any;
            const provider: FileManagerProvider = {
                list: async () => [],
                upload: () =>
                    new Observable<FileManagerUploadProgress>((observer) => {
                        subscriber = observer;
                        observer.next({ loaded: 30, total: 100 });
                    })
            };
            host.provider.set(provider);
            await settle();
            const pending = fm().upload([new File(['x'], 'big.bin')]);
            await settle(1);
            expect(fm().uploads()[0].percent).toBe(30);
            expect(el.querySelector('[role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('30');
            expect(live()).toBe('big.bin: 30%');
            el.querySelector<HTMLButtonElement>('.p-filemanager-upload-cancel')!.click();
            await pending;
            await settle(1);
            expect(fm().uploads()[0].status).toBe('canceled');
            expect(live()).toBe('Upload of "big.bin" canceled');
            expect(subscriber.closed).toBe(true);
        });

        it('should search with the provider', async () => {
            fm().search('ea');
            await settle(3);
            expect(rowNames()).toEqual(['/Pictures/beach.png', '/readme.md']);
            expect(live()).toBe('2 results for "ea"');
            expect(row('/Pictures/beach.png').textContent).toContain('/Pictures');
            fm().clearSearch();
            await settle();
            expect(rowNames().length).toBe(6);
        });

        it('should emit onError when the provider fails', async () => {
            host.provider.set({ list: async () => Promise.reject(new Error('offline')) });
            await settle();
            expect(host.events).toEqual(['error:list']);
            expect(live()).toBe('Loading failed');
        });
    });

    describe('Drag and drop', () => {
        const drag = (type: string, target: HTMLElement, init: DragEventInit = {}, dataTransfer = new DataTransfer()) => {
            const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer, ...init });
            target.dispatchEvent(event);
            return event;
        };

        it('should move entries into a folder, or copy them with Ctrl', async () => {
            const transfer = new DataTransfer();
            drag('dragstart', row('/readme.md'), {}, transfer);
            expect(paths()).toEqual(['/readme.md']);
            const over = drag('dragover', row('/Documents'), {}, transfer);
            expect(over.defaultPrevented).toBe(true);
            await settle(1);
            expect(row('/Documents').classList).toContain('p-filemanager-drop-target');
            drag('drop', row('/Documents'), {}, transfer);
            await settle(4);
            expect(host.events).toEqual(['move:/Documents']);
            expect(rowNames()).not.toContain('/readme.md');

            drag('dragstart', row('/budget.xlsx'), {}, transfer);
            drag('drop', row('/Pictures'), { ctrlKey: true }, transfer);
            await settle(4);
            expect(host.events).toEqual(['move:/Documents', 'copy:/Pictures']);
            expect(rowNames()).toContain('/budget.xlsx');
        });

        it('should not drop a folder into itself nor a file on a file', async () => {
            const transfer = new DataTransfer();
            drag('dragstart', row('/Documents'), {}, transfer);
            expect(drag('dragover', row('/Documents'), {}, transfer).defaultPrevented).toBe(false);
            expect(drag('dragover', row('/readme.md'), {}, transfer).defaultPrevented).toBe(false);
            drag('dragend', row('/Documents'), {}, transfer);
        });

        it('should upload files dropped from the desktop', async () => {
            const transfer = new DataTransfer();
            transfer.items.add(new File(['img'], 'photo.png', { type: 'image/png' }));
            expect(drag('dragover', row('/Pictures'), {}, transfer).defaultPrevented).toBe(true);
            drag('drop', row('/Pictures'), {}, transfer);
            await settle(4);
            expect(host.events).toEqual(['upload:photo.png']);
            fm().navigate('/Pictures');
            await settle();
            expect(rowNames()).toContain('/Pictures/photo.png');
        });
    });

    describe('Capabilities', () => {
        it('should hide what the provider does not implement', async () => {
            const memory = createMemoryFileProvider(TREE());
            host.provider.set({ list: (path) => memory.list(path) });
            await settle();
            for (const action of ['newFolder', 'upload', 'cut', 'copy', 'paste', 'rename', 'delete', 'download']) {
                expect(button(action)).toBeNull();
            }
            expect(el.querySelector('input[type="search"]')).toBeNull();
            expect(button('refresh')).toBeTruthy();
            row('/readme.md').click();
            await settle(1);
            await key('Delete');
            await key('F2');
            expect(el.querySelector('input[data-p-rename]')).toBeNull();
            expect(row('/readme.md').getAttribute('draggable')).toBeNull();
            expect(
                fm()
                    .buildMenuItems([fm().viewItems()[5]])
                    .map((menuItem) => menuItem.id)
            ).toEqual(['open']);
        });

        it('should hide the changes when readonly', async () => {
            host.readonly.set(true);
            await settle();
            expect(button('newFolder')).toBeNull();
            expect(button('delete')).toBeNull();
            expect(button('download')).toBeTruthy();
            expect(el.querySelector('input[type="search"]')).toBeTruthy();
        });

        it('should build the context menu items', async () => {
            const file = fm()
                .viewItems()
                .find((entry) => entry.path === '/readme.md')!;
            expect(
                fm()
                    .buildMenuItems([file])
                    .map((menuItem) => menuItem.id ?? '-')
            ).toEqual(['open', 'download', '-', 'cut', 'copy', '-', 'rename', 'delete']);
            expect(
                fm()
                    .buildMenuItems([])
                    .map((menuItem) => menuItem.id ?? '-')
            ).toEqual(['newFolder', 'upload', 'paste', '-', 'refresh', 'selectAll']);
        });

        it('should take the provider from the injector', async () => {
            fixture.destroy();
            TestBed.resetTestingModule();
            @Component({ standalone: true, imports: [FileManager], template: `<div style="width: 900px"><p-file-manager /></div>`, providers: [provideFileManagerProvider(() => createMemoryFileProvider([{ name: 'injected.txt' }]))] })
            class InjectedHost {}
            TestBed.configureTestingModule({ imports: [InjectedHost], providers: [provideZonelessChangeDetection()] });
            const injected = TestBed.createComponent(InjectedHost);
            injected.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 10));
            injected.detectChanges();
            await injected.whenStable();
            expect(injected.nativeElement.querySelector('[data-p-path="/injected.txt"]')).toBeTruthy();
            expect(FILEMANAGER_PROVIDER).toBeTruthy();
            injected.destroy();
        });
    });

    describe('Context menu', () => {
        it('should open on an entry and let the items be customized', async () => {
            fixture.componentRef.instance.fm();
            row('/readme.md').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 20, clientY: 20 }));
            await settle(2);
            expect(paths()).toEqual(['/readme.md']);
            expect(
                fm()
                    .menuItems()
                    .map((menuItem) => menuItem.id ?? '-')
            ).toContain('rename');
            const menu = document.querySelector('.p-contextmenu');
            expect(menu).toBeTruthy();
            expect(menu!.textContent).toContain('Rename');
        });

        it('should open from the keyboard on the background', async () => {
            content().focus();
            await settle(1);
            fm().clearSelection();
            fm().focusedPath.set(null);
            await key('F10', { shiftKey: true });
            expect(
                fm()
                    .menuItems()
                    .map((menuItem) => menuItem.id ?? '-')
            ).toEqual(['newFolder', 'upload', 'paste', '-', 'refresh', 'selectAll']);
        });
    });

    describe('Keyboard', () => {
        it('should move in two dimensions in the grid view', async () => {
            host.view.set('grid');
            await settle();
            // The tests load no theme: three columns stand for the auto-fill of the design tokens.
            Object.assign(el.querySelector<HTMLElement>('[role="listbox"]')!.style, { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' });
            const columns = fm()['gridColumns']();
            expect(columns).toBe(3);
            content().focus();
            await settle(1);
            await key('ArrowRight');
            expect(fm().focusedPath()).toBe('/Empty');
            await key('ArrowDown');
            expect(fm().focusedPath()).toBe(fm().viewItems()[Math.min(1 + columns, 5)].path);
            await key('ArrowLeft');
            await key('Home');
            expect(fm().focusedPath()).toBe('/Documents');
        });

        it('should move between the toolbar buttons with the arrow keys', async () => {
            const back = button('back')!;
            const enabled = Array.from(el.querySelectorAll<HTMLButtonElement>('[role="toolbar"] button:not([disabled])'));
            enabled[0].focus();
            enabled[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
            expect(document.activeElement).toBe(enabled[1]);
            enabled[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
            expect(document.activeElement).toBe(enabled[0]);
            expect(back.disabled).toBe(true);
        });
    });

    describe('Layout and templates', () => {
        it('should show the details pane with the facts of the provider', async () => {
            const memory = createMemoryFileProvider([{ name: 'photo.jpg', size: 2048, details: [{ label: 'Camera', value: 'X-T5' }] }]);
            host.provider.set(memory);
            await settle();
            button('preview')!.click();
            await settle();
            expect(el.querySelector('.p-filemanager-preview')!.textContent).toContain('Select a file');
            row('/photo.jpg').click();
            await settle(3);
            const pane = el.querySelector('.p-filemanager-preview')!;
            expect(pane.getAttribute('aria-label')).toBe('Details pane');
            expect(pane.textContent).toContain('photo.jpg');
            expect(pane.textContent).toContain('2 KB');
            expect(pane.textContent).toContain('Camera');
            expect(pane.textContent).toContain('X-T5');
        });

        it('should put the tree in a drawer on small screens', async () => {
            (el.firstElementChild as HTMLElement).style.width = '360px';
            host.view.set(undefined);
            await new Promise((resolve) => setTimeout(resolve, 50));
            await settle();
            expect(fm().compact()).toBe(true);
            expect(fm().currentView()).toBe('list');
            expect(el.querySelector('.p-splitter')).toBeNull();
            const folders = button('folders')!;
            expect(folders.getAttribute('aria-expanded')).toBe('false');
            folders.click();
            await settle(3);
            expect(fm().drawerVisible()).toBe(true);
            expect(document.querySelector('.p-drawer [role="tree"]')).toBeTruthy();
        });

        it('should take the texts from the translation', async () => {
            const config = TestBed.inject(Exhaustive);
            const previous = config.translation;
            config.setTranslation({ fileManager: { root: 'Racine', itemCount: '{0} éléments' } } as any);
            try {
                await settle();
                expect(el.querySelector('.p-breadcrumb')!.textContent).toContain('Racine');
                expect(el.querySelector('.p-filemanager-status-bar')!.textContent).toContain('6 éléments');
            } finally {
                config.setTranslation({ ...previous, fileManager: undefined } as any);
            }
        });

        it('should update the texts live from the fileManager section, under the labels input', async () => {
            const config = TestBed.inject(Exhaustive);
            expect(el.querySelector('.p-filemanager-status-bar')!.textContent).toContain('6 items');
            config.setTranslation({ fileManager: { root: 'Racine', toolbar: 'Actions', itemCount: '{count, plural, one {# élément} other {# éléments}}' } });
            await settle();
            expect(el.querySelector('.p-breadcrumb')!.textContent).toContain('Racine');
            expect(el.querySelector('[role="toolbar"]')!.getAttribute('aria-label')).toBe('Actions');
            expect(el.querySelector('.p-filemanager-status-bar')!.textContent).toContain('6 éléments');
            host.labels.set({ root: 'Drive' });
            await settle();
            expect(el.querySelector('.p-breadcrumb')!.textContent).toContain('Drive');
            expect(el.querySelector('[role="toolbar"]')!.getAttribute('aria-label')).toBe('Actions');
        });

        it('should write the counts with ICU plurals', async () => {
            const config = TestBed.inject(Exhaustive);
            expect(fm().countText(1)).toBe('1 item');
            expect(fm().countText(2)).toBe('2 items');
            expect(fm().countMessage('multipleSelection', 1)).toBe('1 item selected');
            expect(fm().countMessage('multipleSelection', 2)).toBe('2 items selected');
            expect(fm().countMessage('deleteMessage', 1)).toBe('Delete this item? This cannot be undone.');
            expect(fm().countMessage('deleteMessage', 3)).toBe('Delete these 3 items? This cannot be undone.');
            expect(fm().countMessage('deleted', 1)).toBe('1 item deleted');
            expect(fm().countMessage('moved', 2, { 1: 'Docs', folder: 'Docs' })).toBe('2 items moved to Docs');
            expect(fm().countMessage('copied', 1, { 1: 'Docs', folder: 'Docs' })).toBe('1 item copied to Docs');
            expect(fm().countMessage('uploadStarted', 1, { 1: 'Docs', folder: 'Docs' })).toBe('Uploading 1 file to Docs');
            expect(fm().countMessage('uploadStarted', 4, { 1: 'Docs', folder: 'Docs' })).toBe('Uploading 4 files to Docs');
            expect(fm().countMessage('searchResults', 0, { 1: 'x', query: 'x' })).toBe('No result for "x"');
            expect(fm().countMessage('searchResults', 1, { 1: 'x', query: 'x' })).toBe('1 result for "x"');
            expect(fm().countMessage('selectedCount', 2, { 1: '3 KB', size: '3 KB' })).toBe('2 selected (3 KB)');

            // French: 0 and 1 are singular; Polish: few and many
            config.locale.set('fr');
            host.labels.set({ deleted: '{count, plural, one {# élément supprimé} other {# éléments supprimés}}' });
            await settle(1);
            expect(fm().countMessage('deleted', 0)).toBe('0 élément supprimé');
            expect(fm().countMessage('deleted', 2)).toBe('2 éléments supprimés');
            config.locale.set('pl');
            host.labels.set({ itemCount: '{count, plural, one {# element} few {# elementy} many {# elementów} other {# elementu}}' });
            await settle(1);
            expect(fm().countText(1)).toBe('1 element');
            expect(fm().countText(3)).toBe('3 elementy');
            expect(fm().countText(5)).toBe('5 elementów');
        });

        it('should keep the texts written with {0} before the plural messages', async () => {
            host.labels.set({ itemCount: '{0} éléments', itemCountOne: '1 élément', moved: '{0} éléments déplacés vers {1}', searchResults: '{0} résultats pour « {1} »' });
            await settle(1);
            expect(fm().countText(1)).toBe('1 élément');
            expect(fm().countText(4)).toBe('4 éléments');
            expect(fm().countMessage('moved', 2, { 1: 'Docs', folder: 'Docs' })).toBe('2 éléments déplacés vers Docs');
            expect(fm().countMessage('searchResults', 2, { 1: 'ea', query: 'ea' })).toBe('2 résultats pour « ea »');
        });

        it('should take the clipboard status from the labels', async () => {
            row('/readme.md').click();
            await settle(1);
            await key('x', { ctrlKey: true });
            expect(el.querySelector('.p-filemanager-status-bar')!.textContent).toContain('Cut: 1');
            expect(live()).toBe('1 item cut, paste it in a folder');
            host.labels.set({ clipboardStatus: '{count} × {action}', cut: 'Couper' });
            await settle(1);
            expect(el.querySelector('.p-filemanager-status-bar')!.textContent).toContain('1 × Couper');
        });

        it('should render the templates', async () => {
            fixture.destroy();
            @Component({
                standalone: true,
                imports: [FileManager],
                template: `<div style="width: 900px">
                    <p-file-manager [provider]="provider" path="/Empty">
                        <ng-template #itemicon let-item
                            ><b class="custom-icon">{{ item.type }}</b></ng-template
                        >
                        <ng-template #empty let-path
                            ><span class="custom-empty">Nothing in {{ path }}</span></ng-template
                        >
                        <ng-template #toolbar let-selection
                            ><button type="button" class="custom-tool">Share {{ selection.length }}</button></ng-template
                        >
                    </p-file-manager>
                </div>`
            })
            class TemplateHost {
                provider = createMemoryFileProvider(TREE());
            }
            const templated = TestBed.createComponent(TemplateHost);
            templated.detectChanges();
            await new Promise((resolve) => setTimeout(resolve, 10));
            templated.detectChanges();
            await templated.whenStable();
            const root: HTMLElement = templated.nativeElement;
            expect(root.querySelector('.custom-empty')!.textContent).toBe('Nothing in /Empty');
            expect(root.querySelector('.custom-tool')!.textContent).toBe('Share 0');
            const manager = templated.debugElement.children[0].children[0].componentInstance as FileManager;
            manager.navigate('/');
            await new Promise((resolve) => setTimeout(resolve, 10));
            templated.detectChanges();
            await templated.whenStable();
            expect(root.querySelectorAll('.custom-icon').length).toBe(6);
            templated.destroy();
        });

        it('should cancel an upload from onBeforeUpload', async () => {
            const spy = vi.fn((event: any) => event.preventDefault());
            const subscription = fm().onBeforeUpload.subscribe(spy);
            await fm().upload([new File(['x'], 'no.txt')]);
            subscription.unsubscribe();
            expect(spy).toHaveBeenCalled();
            expect(fm().uploads()).toEqual([]);
            expect(host.events).toEqual([]);
        });

        it('should name the breadcrumb and the tree items by their visible text', async () => {
            expect(el.querySelector('nav.p-breadcrumb')!.getAttribute('aria-label')).toBe('Path in File manager');
            const item = el.querySelector<HTMLElement>('[role="treeitem"]')!;
            expect(item.hasAttribute('aria-label')).toBe(false);
            expect(item.querySelector('.p-filemanager-tree-label')!.textContent!.trim()).toBe('Home');
        });
    });
});

describe('FileManager dates and time zones', () => {
    function create(providers: any[]) {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [FileManager], providers: [provideZonelessChangeDetection(), ...providers] });
        const fixture = TestBed.createComponent(FileManager);
        fixture.componentRef.setInput('locale', 'en-US');
        return fixture.componentInstance;
    }
    const item = (modified: unknown) => ({ name: 'a.txt', path: '/a.txt', type: 'file', modified }) as any;

    it('formats the dates in the zone of the device with the default adapter', () => {
        const manager = create([]);
        const date = new Date(2026, 11, 9, 23, 0);
        const expected = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
        expect(manager.dateOf(item(date))).toBe(expected);
        expect(manager.detailValue({ label: 'Created', value: date })).toBe(expected);
        expect(manager.dateOf(item(undefined))).toBe('');
    });

    it('formats the dates in Paris with the Luxon adapter', () => {
        const manager = create([provideLuxonDateAdapter({ zone: 'Europe/Paris' })]);
        expect(manager.dateOf(item('2026-12-09T23:00:00Z'))).toBe('Dec 10, 2026, 12:00 AM');
        expect(manager.dateOf(item(Date.UTC(2026, 2, 29, 1, 30)))).toBe('Mar 29, 2026, 3:30 AM');
        expect(manager.detailValue({ label: 'Created', value: DateTime.fromISO('2026-12-09T23:00:00Z') })).toBe('Dec 10, 2026, 12:00 AM');
    });

    it('formats the dates in UTC with the native adapter in UTC', () => {
        const manager = create([provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' })]);
        expect(manager.dateOf(item('2026-12-09T23:00:00Z'))).toBe('Dec 9, 2026, 11:00 PM');
    });
});

describe('FileManager - locale (i18n)', () => {
    const create = (providers: unknown[] = [], inputs: Record<string, unknown> = {}) => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [FileManager], providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
        const fixture = TestBed.createComponent(FileManager);
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        return fixture;
    };

    const item = (name: string): FileManagerItem => ({ name, path: '/' + name, type: 'file' });

    it('formats the sizes with the units of the locale outside English', () => {
        const manager = create([provideExhaustive({ locale: 'fr-FR' })]).componentInstance;
        expect(manager.formatSize(1536 * 1024)).toMatch(/^1,5[\s\u00a0\u202f]?Mo$/);
        expect(create([], { locale: 'en-GB' }).componentInstance.formatSize(1536 * 1024)).toBe('1.5 MB');
        const units = create([provideExhaustive({ locale: 'fr-FR', translation: { fileSizeTypes: ['o', 'Ko', 'Mo', 'Go', 'To'] } })]).componentInstance;
        expect(units.formatSize(1536 * 1024)).toBe('1,5 Mo');
    });

    it('formats the numbers with the locale of the browser when none is configured, whatever the LOCALE_ID', () => {
        const manager = create([{ provide: LOCALE_ID, useValue: 'de' }]).componentInstance;
        expect((manager as any).numberLocale()).toBeUndefined();
        expect(manager.detailValue({ label: 'Count', value: 1234.5 } as never)).toBe(new Intl.NumberFormat(undefined).format(1234.5));
    });

    it('sorts the names with the collation of the locale', () => {
        const names = (locale: string) => fileManagerSort([item('äb.txt'), item('z.txt'), item('aa.txt')], 'name', 1, locale).map((entry) => entry.name);
        expect(names('sv')).toEqual(['aa.txt', 'z.txt', 'äb.txt']);
        expect(names('de')).toEqual(['aa.txt', 'äb.txt', 'z.txt']);
    });

    it('finds the next entry by its first letters with the matcher of the locale', () => {
        const items = [item('Zèbre'), item('Élan'), item('eau'), item('Irmak')];
        expect(fileManagerTypeAhead(items, 'e', 0, createTextMatcher('fr', { sensitivity: 'accent' }))).toBe(2);
        expect(fileManagerTypeAhead(items, 'e', 0, createTextMatcher('fr'))).toBe(1);
        expect(fileManagerTypeAhead(items, 'ı', 0, createTextMatcher('tr', { sensitivity: 'accent' }))).toBe(3);
        expect(fileManagerTypeAhead(items, 'i', 0, createTextMatcher('tr', { sensitivity: 'accent' }))).toBe(-1);
    });

    it('joins the names of the uploaded files the way the locale does', async () => {
        const fixture = create([provideExhaustive({ locale: 'fr-FR' })], { provider: createMemoryFileProvider([]) });
        await fixture.whenStable();
        await fixture.componentInstance.upload([new File(['a'], 'a.txt'), new File(['b'], 'b.txt'), new File(['c'], 'c.txt')]);
        expect(fixture.componentInstance.announcement().trim()).toBe('"a.txt, b.txt et c.txt" uploaded');

        const english = create([], { provider: createMemoryFileProvider([]) });
        await english.whenStable();
        await english.componentInstance.upload([new File(['a'], 'a.txt'), new File(['b'], 'b.txt')]);
        expect(english.componentInstance.announcement().trim()).toBe('"a.txt, b.txt" uploaded');
    });
});
