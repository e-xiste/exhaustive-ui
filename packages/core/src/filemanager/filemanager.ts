import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    effect,
    ElementRef,
    EnvironmentProviders,
    inject,
    InjectionToken,
    input,
    makeEnvironmentProviders,
    model,
    NgModule,
    numberAttribute,
    output,
    OutputEmitterRef,
    Provider,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { ConfirmationService, MenuItem, SharedModule, TreeNode } from '@exhaustive-ui/core/api';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { BaseComponent } from '@exhaustive-ui/core/basecomponent';
import { formatMessage, injectFileSizeLocale, injectFormatLocale, injectLabels, injectLocale, injectTextMatcher, injectTranslation } from '@exhaustive-ui/core/config';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { Breadcrumb } from '@exhaustive-ui/core/breadcrumb';
import { Button } from '@exhaustive-ui/core/button';
import { ConfirmDialog } from '@exhaustive-ui/core/confirmdialog';
import { ContextMenu } from '@exhaustive-ui/core/contextmenu';
import { DateAdapter } from '@exhaustive-ui/core/date';
import { Drawer } from '@exhaustive-ui/core/drawer';
import { Splitter } from '@exhaustive-ui/core/splitter';
import { Table, TableModule } from '@exhaustive-ui/core/table';
import { Tree } from '@exhaustive-ui/core/tree';
import type {
    FileManagerBeforeEvent,
    FileManagerContextMenuItems,
    FileManagerCreateFolderEvent,
    FileManagerDeleteEvent,
    FileManagerDetail,
    FileManagerDownloadEvent,
    FileManagerEmptyTemplateContext,
    FileManagerErrorEvent,
    FileManagerFileOpenEvent,
    FileManagerItem,
    FileManagerItemIconTemplateContext,
    FileManagerLabels,
    FileManagerNavigateEvent,
    FileManagerOperation,
    FileManagerPassThrough,
    FileManagerPreviewTemplateContext,
    FileManagerProvider,
    FileManagerRenameEvent,
    FileManagerSortField,
    FileManagerToolbarTemplateContext,
    FileManagerTransferEvent,
    FileManagerUploadCompleteEvent,
    FileManagerUploadEvent,
    FileManagerUploadProgress,
    FileManagerUploadState,
    FileManagerView
} from '@exhaustive-ui/core/types/filemanager';
import { uuid } from '@exhaustive-ui/utils';
import {
    FILEMANAGER_DEFAULT_LABELS,
    fileManagerAncestors,
    fileManagerBaseName,
    fileManagerCanDrop,
    fileManagerExtension,
    fileManagerFormat,
    fileManagerFormatSize,
    fileManagerIconKind,
    fileManagerIsWithin,
    fileManagerNormalizePath,
    fileManagerParentPath,
    fileManagerSort,
    fileManagerToDate,
    fileManagerTypeAhead,
    fileManagerUniqueName,
    fileManagerValidateName
} from './filemanager.utils';
import { FileManagerStyle } from './style/filemanagerstyle';
import { formatFileSize, formatList, isEnglishLocale } from '@exhaustive-ui/core/utils';

/**
 * Injection token of the provider used by the FileManager components that have no `provider` input.
 * @group Constants
 */
export const FILEMANAGER_PROVIDER = new InjectionToken<FileManagerProvider>('FILEMANAGER_PROVIDER');

/**
 * Gives the FileManager components below an injector their provider, built by a factory that can `inject()` services such as HttpClient.
 *
 * @example
 * providers: [provideFileManagerProvider(() => new RestFileProvider(inject(HttpClient)))]
 * @group Utils
 */
export function provideFileManagerProvider(factory: () => FileManagerProvider): Provider[] {
    return [{ provide: FILEMANAGER_PROVIDER, useFactory: factory }];
}

/**
 * Same as `provideFileManagerProvider`, for `bootstrapApplication` and route providers.
 * @group Utils
 */
export function provideFileManagerProviderEnvironment(factory: () => FileManagerProvider): EnvironmentProviders {
    return makeEnvironmentProviders(provideFileManagerProvider(factory));
}

/** Path data of the icons, drawn on a 24 x 24 grid with a 2px stroke. */
export const FILEMANAGER_ICONS: Record<string, string> = {
    back: 'M19 12H5M12 19l-7-7 7-7',
    forward: 'M5 12h14M12 5l7 7-7 7',
    up: 'M12 19V5M5 12l7-7 7 7',
    down: 'M12 5v14M19 12l-7 7-7-7',
    refresh: 'M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5',
    folder: 'M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z',
    newFolder: 'M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5zM12 11v6M9 14h6',
    upload: 'M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3',
    download: 'M12 4v12M7 11l5 5 5-5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3',
    cut: 'M9 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM8.2 8.2 20 20M8.2 15.8 20 4',
    copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
    paste: 'M9 3h6v3H9zM8 4.5H6a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5.5a1 1 0 0 0-1-1h-2',
    rename: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
    delete: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    open: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
    search: 'M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM21 21l-5-5',
    close: 'M6 6l12 12M18 6 6 18',
    details: 'M3 4h18v16H3zM3 9h18M9 9v11',
    list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    pane: 'M3 4h18v16H3zM15 4v16',
    folders: 'M3 4h18v16H3zM9 4v16',
    sortAsc: 'M7 4v16M3 8l4-4 4 4M14 6h3M14 12h5M14 18h7',
    sortDesc: 'M7 4v16M3 16l4 4 4-4M14 6h7M14 12h5M14 18h3',
    selectAll: 'M4 4h16v16H4zM8 12l3 3 5-6',
    file: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5',
    image: 'M4 4h16v16H4zM9 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM20 16l-5-5-9 9',
    audio: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
    video: 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
    archive: 'M4 4h16v4H4zM5 8v12h14V8M10 12h4',
    code: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M10 12l-2 2.5 2 2.5M14 12l2 2.5-2 2.5',
    document: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8.5 13h7M8.5 17h5'
};

const ROW_HEIGHT = 40;

const isObservable = (value: any): value is { subscribe: (observer: any) => { unsubscribe(): void } } => !!value && typeof value.subscribe === 'function' && typeof value.then !== 'function';

const isAbort = (error: any) => error?.name === 'AbortError';

interface ClipboardState {
    mode: 'cut' | 'copy';
    items: FileManagerItem[];
}

type Capabilities = Record<'createFolder' | 'rename' | 'delete' | 'move' | 'copy' | 'upload' | 'download' | 'thumbnail' | 'search' | 'details', boolean>;

/**
 * FileManager is a file explorer bound to your own backend through a provider: a toolbar, a breadcrumb, a tree of the folders, the content in a details, list or grid view, a details pane and a status bar.
 * It lists, creates, renames, deletes, moves, copies, uploads and downloads files with the mouse, drag and drop, a context menu and the keyboard, and hides what the provider does not implement.
 * @group Components
 */
@Component({
    selector: 'p-file-manager, p-filemanager',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule, Breadcrumb, Button, ConfirmDialog, ContextMenu, Drawer, Splitter, TableModule, Tree],
    template: `
        <div [class]="cx('toolbar')" role="toolbar" [attr.aria-label]="labelOf('toolbar')" (keydown)="onToolbarKeydown($event)" [pBind]="ptm('toolbar')">
            <div [class]="cx('toolbarGroup')" [pBind]="ptm('toolbarGroup')">
                @if (compact() && showTree()) {
                    <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'folders', label: labelOf('folders'), action: 'folders', disabled: false, iconOnly: true, expanded: drawerVisible() }" />
                }
                <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'back', label: labelOf('back'), action: 'back', disabled: !canGoBack(), iconOnly: true }" />
                <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'forward', label: labelOf('forward'), action: 'forward', disabled: !canGoForward(), iconOnly: true }" />
                <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'up', label: labelOf('up'), action: 'up', disabled: currentPath() === '/' && !searching(), iconOnly: true }" />
                <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'refresh', label: labelOf('refresh'), action: 'refresh', disabled: false, iconOnly: true }" />
            </div>
            @if (can().createFolder || can().upload) {
                <div [class]="cx('toolbarGroup')" [pBind]="ptm('toolbarGroup')">
                    @if (can().createFolder) {
                        <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'newFolder', label: labelOf('newFolder'), action: 'newFolder', disabled: searching(), iconOnly: compact() }" />
                    }
                    @if (can().upload) {
                        <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'upload', label: labelOf('upload'), action: 'upload', disabled: searching(), iconOnly: compact() }" />
                    }
                </div>
            }
            @if (can().move || can().copy) {
                <div [class]="cx('toolbarGroup')" [pBind]="ptm('toolbarGroup')">
                    @if (can().move) {
                        <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'cut', label: labelOf('cut'), action: 'cut', disabled: !writableSelection().length, iconOnly: true }" />
                    }
                    @if (can().copy) {
                        <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'copy', label: labelOf('copy'), action: 'copy', disabled: !selection().length, iconOnly: true }" />
                    }
                    <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'paste', label: labelOf('paste'), action: 'paste', disabled: !canPaste(), iconOnly: true }" />
                </div>
            }
            @if (can().rename || can().delete || can().download) {
                <div [class]="cx('toolbarGroup')" [pBind]="ptm('toolbarGroup')">
                    @if (can().rename) {
                        <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'rename', label: labelOf('rename'), action: 'rename', disabled: selection().length !== 1 || !!selection()[0]?.readonly, iconOnly: true }" />
                    }
                    @if (can().delete) {
                        <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'delete', label: labelOf('delete'), action: 'delete', disabled: !writableSelection().length, iconOnly: true }" />
                    }
                    @if (can().download) {
                        <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'download', label: labelOf('download'), action: 'download', disabled: !downloadable(), iconOnly: true }" />
                    }
                </div>
            }
            @if (toolbarTemplate()) {
                <div [class]="cx('toolbarGroup')" [pBind]="ptm('toolbarGroup')">
                    <ng-container *ngTemplateOutlet="toolbarTemplate()!; context: toolbarContext()" />
                </div>
            }
            <span [class]="cx('toolbarSpacer')" aria-hidden="true"></span>
            @if (can().search) {
                <div [class]="cx('search')" [pBind]="ptm('search')">
                    <svg [class]="cx('searchIcon')" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                        <path [attr.d]="icons['search']" />
                    </svg>
                    <input
                        #searchInput
                        type="search"
                        [class]="cx('searchInput')"
                        [value]="query()"
                        [attr.aria-label]="labelOf('search')"
                        [attr.placeholder]="searchPlaceholder()"
                        (input)="onSearchInput($any($event.target).value)"
                        (keydown)="onSearchKeydown($event)"
                        [pBind]="ptm('searchInput')"
                    />
                    @if (query()) {
                        <button type="button" [class]="cx('searchClear')" [attr.aria-label]="labelOf('clearSearch')" (click)="clearSearch(true)">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path [attr.d]="icons['close']" /></svg>
                        </button>
                    }
                </div>
            }
            <div [class]="cx('toolbarGroup')" [pBind]="ptm('toolbarGroup')">
                <select [class]="cx('sortSelect')" [attr.aria-label]="labelOf('sortBy')" [value]="sortField()" (change)="setSort($any($event.target).value, sortOrder())" [pBind]="ptm('sortSelect')">
                    @for (field of sortFields; track field) {
                        <option [value]="field" [selected]="field === sortField()">{{ labelOf(field) }}</option>
                    }
                </select>
                <ng-container
                    *ngTemplateOutlet="
                        toolButton;
                        context: { $implicit: sortOrder() === 1 ? 'sortAsc' : 'sortDesc', label: sortOrder() === 1 ? labelOf('sortAscending') : labelOf('sortDescending'), action: 'sortOrder', disabled: false, iconOnly: true }
                    "
                />
            </div>
            <div [class]="cx('toolbarGroup')" role="group" [attr.aria-label]="labelOf('view')" [pBind]="ptm('toolbarGroup')">
                <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'details', label: labelOf('detailsView'), action: 'view:details', disabled: false, iconOnly: true, pressed: currentView() === 'details' }" />
                <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'list', label: labelOf('listView'), action: 'view:list', disabled: false, iconOnly: true, pressed: currentView() === 'list' }" />
                <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'grid', label: labelOf('gridView'), action: 'view:grid', disabled: false, iconOnly: true, pressed: currentView() === 'grid' }" />
                @if (!compact()) {
                    <ng-container *ngTemplateOutlet="toolButton; context: { $implicit: 'pane', label: labelOf('detailsPane'), action: 'preview', disabled: false, iconOnly: true, pressed: preview() }" />
                }
            </div>
        </div>

        <p-breadcrumb [class]="cx('breadcrumb')" [model]="crumbs()" [home]="homeCrumb()" [ariaLabel]="breadcrumbLabel()" [pt]="ptm('pcBreadcrumb')" [unstyled]="unstyled()" />

        <div [class]="cx('body')" [pBind]="ptm('body')">
            @if (showTree() && !compact()) {
                <p-splitter [class]="cx('splitter')" [panelSizes]="panelSizes()" [minSizes]="[12, 30]" [pt]="ptm('pcSplitter')" [unstyled]="unstyled()">
                    <ng-template #panel>
                        <ng-container *ngTemplateOutlet="treeTemplate" />
                    </ng-template>
                    <ng-template #panel>
                        <ng-container *ngTemplateOutlet="mainTemplate" />
                    </ng-template>
                </p-splitter>
            } @else {
                <ng-container *ngTemplateOutlet="mainTemplate" />
            }
        </div>

        <div [class]="cx('statusBar')" [pBind]="ptm('statusBar')">
            <span [class]="cx('status')">{{ statusText() }}</span>
            @if (clipboard(); as clip) {
                <span [class]="cx('status')">{{ clipboardText(clip.mode, clip.items.length) }}</span>
            }
            @if (uploads().length) {
                <ul [class]="cx('uploads')" [attr.aria-label]="labelOf('uploads')" [pBind]="ptm('uploads')">
                    @for (upload of uploads(); track upload.id) {
                        <li [class]="cx('upload', { status: upload.status })" [attr.data-p-status]="upload.status">
                            <span [class]="cx('uploadName')">{{ upload.file.name }}</span>
                            <span [class]="cx('uploadBar')" role="progressbar" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="upload.percent" [attr.aria-label]="upload.file.name">
                                <span [class]="cx('uploadValue')" [style.width.%]="upload.percent"></span>
                            </span>
                            @if (upload.status === 'uploading') {
                                <button type="button" [class]="cx('uploadCancel')" [attr.aria-label]="format(labelOf('cancelUpload'), upload.file.name)" (click)="cancelUpload(upload.id)">
                                    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path [attr.d]="icons['close']" /></svg>
                                </button>
                            }
                        </li>
                    }
                </ul>
            }
        </div>

        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true" [pBind]="ptm('liveRegion')">{{ announcement() }}</span>
        <input #fileInput type="file" multiple hidden tabindex="-1" aria-hidden="true" [attr.accept]="accept() || null" (change)="onFileInputChange($event)" />

        @if (showTree() && compact()) {
            <p-drawer [(visible)]="drawerVisible" [header]="labelOf('folders')" position="left" [appendTo]="'body'" [pt]="ptm('pcDrawer')" [unstyled]="unstyled()" (onHide)="onDrawerHide()">
                <ng-container *ngTemplateOutlet="treeTemplate" />
            </p-drawer>
        }

        <p-context-menu #contextMenu [model]="menuItems()" appendTo="body" [ariaLabel]="labelOf('ariaLabel')" (onHide)="onContextMenuHide()" [pt]="ptm('pcContextMenu')" [unstyled]="unstyled()" />
        <p-confirm-dialog [key]="confirmKey" [style]="{ width: '24rem', maxWidth: 'calc(100vw - 2rem)' }" />

        <ng-template #toolButton let-icon let-label="label" let-action="action" let-disabled="disabled" let-iconOnly="iconOnly" let-pressed="pressed" let-expanded="expanded">
            <p-button
                [label]="iconOnly ? undefined : label"
                [ariaLabel]="label"
                [ariaPressed]="pressed"
                [ariaExpanded]="expanded"
                [text]="true"
                severity="secondary"
                size="small"
                [disabled]="disabled"
                [styleClass]="cx('toolbarButton')"
                [attr.data-p-action]="action"
                [attr.title]="iconOnly ? label : null"
                [pt]="ptm('pcToolbarButton')"
                [unstyled]="unstyled()"
                (onClick)="runToolbarAction(action)"
            >
                <ng-template #icon>
                    <svg [class]="cx('icon')" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                        <path [attr.d]="icons[icon]" />
                    </svg>
                </ng-template>
            </p-button>
        </ng-template>

        <ng-template #treeTemplate>
            <p-tree
                [class]="cx('tree')"
                [value]="treeNodes()"
                [trackBy]="treeTrackBy"
                selectionMode="single"
                [selection]="treeSelection()"
                [ariaLabel]="labelOf('folders')"
                loadingMode="icon"
                (onNodeExpand)="onTreeExpand($event.node)"
                (onNodeSelect)="onTreeSelect($event.node)"
                [pt]="treePt()"
                [unstyled]="unstyled()"
            >
                <ng-template pTemplate="default" let-node>
                    <span
                        [class]="cx('treeLabel', { dropTarget: dropTarget() === 'tree:' + node.key })"
                        [attr.data-p-path]="node.key"
                        (dragover)="onTargetDragOver($event, node.key, 'tree:' + node.key)"
                        (dragleave)="onTargetDragLeave($event, 'tree:' + node.key)"
                        (drop)="onTargetDrop($event, node.key)"
                    >
                        <svg [class]="cx('icon', { kind: 'folder' })" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true" focusable="false">
                            <path [attr.d]="icons['folder']" />
                        </svg>
                        <span>{{ node.label }}</span>
                    </span>
                </ng-template>
            </p-tree>
        </ng-template>

        <ng-template #mainTemplate>
            <div [class]="cx('main')">
                <div
                    [class]="cx('content', { dropTarget: dropTarget() === 'content' })"
                    [attr.aria-busy]="loading() || null"
                    (keydown)="onContentKeydown($event)"
                    (focusin)="onContentFocusIn($event)"
                    (contextmenu)="onBackgroundContextMenu($event)"
                    (click)="onBackgroundClick($event)"
                    (dragover)="onTargetDragOver($event, currentPath(), 'content')"
                    (dragleave)="onTargetDragLeave($event, 'content')"
                    (drop)="onTargetDrop($event, currentPath())"
                    [pBind]="ptm('content')"
                >
                    @if (loading() && !viewItems().length) {
                        <div [class]="cx('loading')" role="status">{{ labelOf('loading') }}</div>
                    } @else if (!viewItems().length) {
                        <div [class]="cx('emptyMessage')" tabindex="0" [attr.data-p-focus]="'content'" [pBind]="ptm('emptyMessage')">
                            @if (emptyTemplate()) {
                                <ng-container *ngTemplateOutlet="emptyTemplate()!; context: emptyContext()" />
                            } @else {
                                <svg [class]="cx('emptyIcon')" viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true" focusable="false">
                                    <path [attr.d]="icons['folder']" />
                                </svg>
                                <span>{{ searching() ? format(labelOf('emptySearch'), query()) : labelOf('emptyFolder') }}</span>
                            }
                        </div>
                    } @else if (currentView() === 'details') {
                        <p-table #table [class]="cx('table')" [value]="viewItems()" dataKey="path" [scrollable]="true" scrollHeight="flex" [virtualScroll]="virtual()" [virtualScrollItemSize]="rowHeight" [pt]="tablePt()" [unstyled]="unstyled()">
                            <ng-template #header>
                                <tr role="row">
                                    @for (field of sortFields; track field) {
                                        <th scope="col" role="columnheader" [class]="cx('headerCell', { field })" [attr.aria-sort]="ariaSort(field)">
                                            <button type="button" [class]="cx('sortButton')" tabindex="-1" (click)="toggleSort(field)">
                                                <span>{{ labelOf(field) }}</span>
                                                @if (sortField() === field) {
                                                    <svg [class]="cx('icon')" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">
                                                        <path [attr.d]="sortOrder() === 1 ? icons['up'] : icons['down']" />
                                                    </svg>
                                                }
                                            </button>
                                        </th>
                                    }
                                </tr>
                            </ng-template>
                            <ng-template #body let-item>
                                @let index = indexOf(item);
                                <tr
                                    role="row"
                                    [id]="itemId(index)"
                                    [class]="cx('row', { selected: isSelected(item), focused: isFocused(item), cut: isCut(item), dropTarget: dropTarget() === 'item:' + item.path })"
                                    [style.height.px]="rowHeight"
                                    [attr.aria-selected]="isSelected(item)"
                                    [attr.aria-rowindex]="index + 2"
                                    [attr.data-p-path]="item.path"
                                    [attr.draggable]="canDrag(item) ? 'true' : null"
                                    (click)="onItemClick($event, item)"
                                    (dblclick)="openItem(item, $event)"
                                    (contextmenu)="onItemContextMenu($event, item)"
                                    (dragstart)="onItemDragStart($event, item)"
                                    (dragend)="onDragEnd()"
                                    (dragover)="onItemDragOver($event, item)"
                                    (dragleave)="onTargetDragLeave($event, 'item:' + item.path)"
                                    (drop)="onItemDrop($event, item)"
                                >
                                    <td role="gridcell">
                                        <span [class]="cx('nameCell')">
                                            <ng-container *ngTemplateOutlet="nameTemplate; context: { $implicit: item, view: 'details' }" />
                                        </span>
                                    </td>
                                    <td role="gridcell" [class]="cx('cell')">{{ sizeOf(item) }}</td>
                                    <td role="gridcell" [class]="cx('cell')">{{ typeOf(item) }}</td>
                                    <td role="gridcell" [class]="cx('cell')">{{ dateOf(item) }}</td>
                                </tr>
                            </ng-template>
                        </p-table>
                    } @else {
                        <div
                            #listElement
                            [class]="cx('list', { view: currentView() })"
                            role="listbox"
                            tabindex="0"
                            [attr.aria-label]="contentLabel()"
                            [attr.aria-multiselectable]="selectionMode() === 'multiple' || null"
                            [attr.aria-orientation]="currentView() === 'grid' ? 'horizontal' : 'vertical'"
                            [attr.aria-activedescendant]="activeDescendant()"
                            [attr.data-p-focus]="'content'"
                            [pBind]="ptm('list')"
                        >
                            @for (item of viewItems(); track item.path; let index = $index) {
                                <div
                                    [id]="itemId(index)"
                                    [attr.role]="renamingPath() === item.path ? 'none' : 'option'"
                                    [class]="cx('item', { selected: isSelected(item), focused: isFocused(item), cut: isCut(item), dropTarget: dropTarget() === 'item:' + item.path })"
                                    [attr.aria-selected]="renamingPath() === item.path ? null : isSelected(item)"
                                    [attr.data-p-path]="item.path"
                                    [attr.draggable]="canDrag(item) ? 'true' : null"
                                    (click)="onItemClick($event, item)"
                                    (dblclick)="openItem(item, $event)"
                                    (contextmenu)="onItemContextMenu($event, item)"
                                    (dragstart)="onItemDragStart($event, item)"
                                    (dragend)="onDragEnd()"
                                    (dragover)="onItemDragOver($event, item)"
                                    (dragleave)="onTargetDragLeave($event, 'item:' + item.path)"
                                    (drop)="onItemDrop($event, item)"
                                    [pBind]="ptm('item')"
                                >
                                    <ng-container *ngTemplateOutlet="nameTemplate; context: { $implicit: item, view: currentView() }" />
                                    @if (currentView() === 'list') {
                                        <span [class]="cx('itemMeta')">{{ metaOf(item) }}</span>
                                    } @else if (renamingPath() !== item.path) {
                                        <span class="p-hidden-accessible">, {{ itemDescription(item) }}</span>
                                    }
                                </div>
                            }
                        </div>
                    }
                </div>
                @if (preview() && !compact()) {
                    <aside [class]="cx('preview')" [attr.aria-label]="labelOf('detailsPane')" [pBind]="ptm('preview')">
                        @if (previewTemplate()) {
                            <ng-container *ngTemplateOutlet="previewTemplate()!; context: previewContext()" />
                        } @else if (previewItem(); as item) {
                            <div [class]="cx('previewMedia')">
                                @if (thumbnailOf(item); as src) {
                                    <img [src]="src" alt="" [class]="cx('previewImage')" />
                                } @else {
                                    <svg
                                        [class]="cx('icon', { kind: kindOf(item) })"
                                        viewBox="0 0 24 24"
                                        width="56"
                                        height="56"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="1.25"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        aria-hidden="true"
                                        focusable="false"
                                    >
                                        <path [attr.d]="icons[kindOf(item)]" />
                                    </svg>
                                }
                            </div>
                            <h3 [class]="cx('previewTitle')">{{ item.name }}</h3>
                            <dl [class]="cx('previewDetails')">
                                <dt>{{ labelOf('type') }}</dt>
                                <dd>{{ typeOf(item) }}</dd>
                                @if (item.type === 'file') {
                                    <dt>{{ labelOf('size') }}</dt>
                                    <dd>{{ sizeOf(item) }}</dd>
                                }
                                @if (dateOf(item)) {
                                    <dt>{{ labelOf('modified') }}</dt>
                                    <dd>{{ dateOf(item) }}</dd>
                                }
                                @for (detail of previewDetails(); track $index) {
                                    <dt>{{ detail.label }}</dt>
                                    <dd>{{ detailValue(detail) }}</dd>
                                }
                            </dl>
                        } @else {
                            <p [class]="cx('previewEmpty')">{{ selection().length > 1 ? countMessage('multipleSelection', selection().length) : labelOf('noSelection') }}</p>
                        }
                    </aside>
                }
            </div>
        </ng-template>

        <ng-template #nameTemplate let-item let-view="view">
            <span [class]="cx('itemIcon', { kind: kindOf(item) })" [pBind]="ptm('itemIcon')">
                @if (itemIconTemplate()) {
                    <ng-container *ngTemplateOutlet="itemIconTemplate()!; context: iconContext(item, view)" />
                } @else if (view === 'grid' && thumbnailOf(item); as src) {
                    <img [src]="src" alt="" loading="lazy" [class]="cx('thumbnail')" draggable="false" />
                } @else {
                    <svg
                        [class]="cx('icon', { kind: kindOf(item) })"
                        viewBox="0 0 24 24"
                        [attr.width]="view === 'grid' ? 40 : 18"
                        [attr.height]="view === 'grid' ? 40 : 18"
                        fill="none"
                        stroke="currentColor"
                        [attr.stroke-width]="view === 'grid' ? 1.25 : 2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                        focusable="false"
                    >
                        <path [attr.d]="icons[kindOf(item)]" />
                    </svg>
                }
            </span>
            @if (renamingPath() === item.path) {
                <span [class]="cx('rename')">
                    <input
                        #renameInput
                        type="text"
                        data-p-rename="true"
                        [class]="cx('renameInput')"
                        [value]="renameValue()"
                        [attr.aria-label]="format(labelOf('renameLabel'), item.name)"
                        [attr.aria-invalid]="renameError() ? true : null"
                        [attr.aria-describedby]="renameError() ? renameErrorId : null"
                        (input)="onRenameInput($any($event.target).value)"
                        (keydown)="onRenameKeydown($event)"
                        (blur)="onRenameBlur()"
                        (click)="$event.stopPropagation()"
                        (dblclick)="$event.stopPropagation()"
                        [pBind]="ptm('renameInput')"
                    />
                    @if (renameError()) {
                        <span [id]="renameErrorId" [class]="cx('renameError')" role="alert">{{ renameError() }}</span>
                    }
                </span>
            } @else {
                <span [class]="cx('itemName')" [attr.title]="item.name" [pBind]="ptm('itemName')">
                    {{ item.name }}
                    @if (searching() && view !== 'grid') {
                        <span [class]="cx('itemLocation')">{{ parentOf(item) }}</span>
                    }
                </span>
            }
        </ng-template>
    `,
    providers: [FileManagerStyle, ConfirmationService, { provide: PARENT_INSTANCE, useExisting: FileManager }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        role: 'region',
        '[attr.aria-label]': 'ariaLabelledBy() ? null : ariaLabel() || labelOf("ariaLabel")',
        '[attr.aria-labelledby]': 'ariaLabelledBy() || null',
        '[attr.data-p-view]': 'currentView()',
        '[attr.data-p-compact]': 'compact()',
        '(keydown)': 'onHostKeydown($event)'
    },
    hostDirectives: [Bind]
})
export class FileManager extends BaseComponent<FileManagerPassThrough> {
    componentName = 'FileManager';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(FileManagerStyle);

    private confirmationService = inject(ConfirmationService);

    private injectedProvider = inject(FILEMANAGER_PROVIDER, { optional: true });

    /******************** Inputs ********************/

    /**
     * The adapter to the backend. Only `list` is required; each other method enables its feature. The `FILEMANAGER_PROVIDER` token, set with `provideFileManagerProvider()`, is used when not set.
     * @group Props
     */
    readonly provider = input<FileManagerProvider | null | undefined>();
    /**
     * Folder shown, two-way bound with `[(path)]`.
     * @defaultValue '/'
     * @group Props
     */
    readonly path = model<string>('/');
    /**
     * Selected entries, two-way bound with `[(selection)]`.
     * @group Props
     */
    readonly selection = model<FileManagerItem[]>([]);
    /**
     * Layout of the content, two-way bound with `[(view)]`: `details` on wide screens and `list` on small ones when not set.
     * @group Props
     */
    readonly view = model<FileManagerView | undefined>(undefined);
    /**
     * Column the entries are sorted by, two-way bound; the folders always come first.
     * @defaultValue 'name'
     * @group Props
     */
    readonly sortField = model<FileManagerSortField>('name');
    /**
     * Sort order, 1 ascending or -1 descending, two-way bound.
     * @defaultValue 1
     * @group Props
     */
    readonly sortOrder = model<1 | -1>(1);
    /**
     * Whether the details pane is shown, two-way bound.
     * @defaultValue false
     * @group Props
     */
    readonly preview = model<boolean>(false);
    /**
     * Whether one or several entries can be selected.
     * @defaultValue 'multiple'
     * @group Props
     */
    readonly selectionMode = input<'single' | 'multiple'>('multiple');
    /**
     * Whether the tree of the folders is shown, next to the content or in a drawer on small screens.
     * @defaultValue true
     * @group Props
     */
    readonly showTree = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether nothing can be changed: the actions that change files are hidden whatever the provider implements.
     * @defaultValue false
     * @group Props
     */
    readonly readonly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether a deletion asks for a confirmation.
     * @defaultValue true
     * @group Props
     */
    readonly confirmDelete = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Width of the component in pixels under which the tree goes into a drawer, the details pane is hidden and the default view is `list`.
     * @defaultValue 640
     * @group Props
     */
    readonly breakpoint = input<number, unknown>(640, { transform: (value: unknown) => numberAttribute(value, 640) });
    /**
     * Sizes in percent of the tree and the content.
     * @defaultValue [25, 75]
     * @group Props
     */
    readonly panelSizes = input<number[]>([25, 75]);
    /**
     * Number of entries from which the details view renders only the visible rows.
     * @defaultValue 200
     * @group Props
     */
    readonly virtualScrollThreshold = input<number, unknown>(200, { transform: (value: unknown) => numberAttribute(value, 200) });
    /**
     * File types the upload dialog offers, such as `image/*,.pdf`.
     * @group Props
     */
    readonly accept = input<string | undefined>();
    /**
     * Locale of the dates and the numbers; the locale of the browser when not set.
     * @group Props
     */
    readonly locale = input<string | undefined>();
    /**
     * Builds the items of the context menu from the default ones, to add, remove or change items. The default items have the ids `open`, `download`, `cut`, `copy`, `paste`, `rename`, `delete`, `newFolder`, `upload`, `refresh` and `selectAll`.
     * @group Props
     */
    readonly contextMenuItems = input<FileManagerContextMenuItems | undefined>();
    /**
     * Accessible name of the component; the ariaLabel text when not set.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the component.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Texts of the component, merged with the `fileManager` translation and the English defaults.
     * @group Props
     */
    readonly labels = input<Partial<FileManagerLabels> | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when another folder is shown.
     * @param {FileManagerNavigateEvent} event - Custom navigate event.
     * @group Emits
     */
    readonly onNavigate = output<FileManagerNavigateEvent>();
    /**
     * Callback to invoke when a file is opened with a double click, Enter or the Open menu item.
     * @param {FileManagerFileOpenEvent} event - Custom open event.
     * @group Emits
     */
    readonly onFileOpen = output<FileManagerFileOpenEvent>();
    /**
     * Callback to invoke before a folder is created; `preventDefault()` cancels it.
     * @param {FileManagerCreateFolderEvent & FileManagerBeforeEvent} event - Custom event.
     * @group Emits
     */
    readonly onBeforeCreateFolder = output<FileManagerCreateFolderEvent & FileManagerBeforeEvent>();
    /**
     * Callback to invoke when a folder is created.
     * @param {FileManagerCreateFolderEvent} event - Custom event.
     * @group Emits
     */
    readonly onCreateFolder = output<FileManagerCreateFolderEvent>();
    /**
     * Callback to invoke before a rename; `preventDefault()` cancels it.
     * @param {FileManagerRenameEvent & FileManagerBeforeEvent} event - Custom event.
     * @group Emits
     */
    readonly onBeforeRename = output<FileManagerRenameEvent & FileManagerBeforeEvent>();
    /**
     * Callback to invoke after a rename.
     * @param {FileManagerRenameEvent} event - Custom event.
     * @group Emits
     */
    readonly onRename = output<FileManagerRenameEvent>();
    /**
     * Callback to invoke before a deletion, before the confirmation; `preventDefault()` cancels it, to ask in your own way and call `delete()` later.
     * @param {FileManagerDeleteEvent & FileManagerBeforeEvent} event - Custom event.
     * @group Emits
     */
    readonly onBeforeDelete = output<FileManagerDeleteEvent & FileManagerBeforeEvent>();
    /**
     * Callback to invoke after a deletion.
     * @param {FileManagerDeleteEvent} event - Custom event.
     * @group Emits
     */
    readonly onDelete = output<FileManagerDeleteEvent>();
    /**
     * Callback to invoke before a move; `preventDefault()` cancels it.
     * @param {FileManagerTransferEvent & FileManagerBeforeEvent} event - Custom event.
     * @group Emits
     */
    readonly onBeforeMove = output<FileManagerTransferEvent & FileManagerBeforeEvent>();
    /**
     * Callback to invoke after a move.
     * @param {FileManagerTransferEvent} event - Custom event.
     * @group Emits
     */
    readonly onMove = output<FileManagerTransferEvent>();
    /**
     * Callback to invoke before a copy; `preventDefault()` cancels it.
     * @param {FileManagerTransferEvent & FileManagerBeforeEvent} event - Custom event.
     * @group Emits
     */
    readonly onBeforeCopy = output<FileManagerTransferEvent & FileManagerBeforeEvent>();
    /**
     * Callback to invoke after a copy.
     * @param {FileManagerTransferEvent} event - Custom event.
     * @group Emits
     */
    readonly onCopy = output<FileManagerTransferEvent>();
    /**
     * Callback to invoke before files are uploaded; `preventDefault()` cancels them.
     * @param {FileManagerUploadEvent & FileManagerBeforeEvent} event - Custom event.
     * @group Emits
     */
    readonly onBeforeUpload = output<FileManagerUploadEvent & FileManagerBeforeEvent>();
    /**
     * Callback to invoke when a file is uploaded.
     * @param {FileManagerUploadCompleteEvent} event - Custom event.
     * @group Emits
     */
    readonly onUpload = output<FileManagerUploadCompleteEvent>();
    /**
     * Callback to invoke before a download; `preventDefault()` cancels it.
     * @param {FileManagerDownloadEvent & FileManagerBeforeEvent} event - Custom event.
     * @group Emits
     */
    readonly onBeforeDownload = output<FileManagerDownloadEvent & FileManagerBeforeEvent>();
    /**
     * Callback to invoke after the content of a file is given to the browser.
     * @param {FileManagerDownloadEvent} event - Custom event.
     * @group Emits
     */
    readonly onDownload = output<FileManagerDownloadEvent>();
    /**
     * Callback to invoke when the provider fails.
     * @param {FileManagerErrorEvent} event - Custom error event.
     * @group Emits
     */
    readonly onError = output<FileManagerErrorEvent>();

    /******************** Templates ********************/

    /**
     * Custom icon or thumbnail of the entries.
     * @group Templates
     */
    readonly itemIconTemplate = contentChild<TemplateRef<FileManagerItemIconTemplateContext>>('itemicon', { descendants: false });
    /**
     * Custom content of an empty folder or a search without results.
     * @group Templates
     */
    readonly emptyTemplate = contentChild<TemplateRef<FileManagerEmptyTemplateContext>>('empty', { descendants: false });
    /**
     * Additional buttons of the toolbar, after the built-in ones.
     * @group Templates
     */
    readonly toolbarTemplate = contentChild<TemplateRef<FileManagerToolbarTemplateContext>>('toolbar', { descendants: false });
    /**
     * Custom content of the details pane.
     * @group Templates
     */
    readonly previewTemplate = contentChild<TemplateRef<FileManagerPreviewTemplateContext>>('preview', { descendants: false });

    /******************** Elements ********************/

    private readonly contextMenu = viewChild<ContextMenu>('contextMenu');

    private readonly table = viewChild<Table>('table');

    private readonly listElement = viewChild<ElementRef<HTMLElement>>('listElement');

    private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

    private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

    /******************** State ********************/

    readonly icons = FILEMANAGER_ICONS;

    readonly sortFields: FileManagerSortField[] = ['name', 'size', 'type', 'modified'];

    readonly rowHeight = ROW_HEIGHT;

    private readonly uid = uuid('pn_fm_');

    readonly confirmKey = `${this.uid}_confirm`;

    readonly renameErrorId = `${this.uid}_rename_error`;

    /** Entries of the folder shown. */
    readonly items = signal<FileManagerItem[]>([]);

    readonly loading = signal(false);

    readonly query = signal('');

    readonly searchResults = signal<FileManagerItem[] | null>(null);

    readonly focusedPath = signal<string | null>(null);

    readonly renamingPath = signal<string | null>(null);

    readonly renameValue = signal('');

    readonly renameError = signal<string | null>(null);

    readonly clipboard = signal<ClipboardState | null>(null);

    readonly dropTarget = signal<string | null>(null);

    readonly uploads = signal<FileManagerUploadState[]>([]);

    readonly announcement = signal('');

    readonly compact = signal(false);

    readonly drawerVisible = signal(false);

    readonly backStack = signal<string[]>([]);

    readonly forwardStack = signal<string[]>([]);

    readonly thumbnails = signal<ReadonlyMap<string, string | null>>(new Map());

    readonly previewDetails = signal<FileManagerDetail[]>([]);

    /** Nodes of the tree, changed in place, the signal set again after each change. */
    readonly treeNodes = signal<TreeNode<FileManagerItem>[]>([]);

    readonly menuItems = signal<MenuItem[]>([]);

    readonly translation = injectTranslation();

    /** The texts: `labels`, then the `fileManager` section of the translation, then the English defaults. */
    readonly mergedLabels = injectLabels<FileManagerLabels>('fileManager', FILEMANAGER_DEFAULT_LABELS, this.labels);

    /** Locale of the plural messages: `locale`, then the `locale` of `provideExhaustive`, then the `LOCALE_ID` of the application. */
    readonly pluralLocale = injectLocale(this.locale);

    /** Locale of the numbers and of the sizes in the units of the translation: `locale`, then the `locale` of `provideExhaustive`, then the locale of the browser. */
    private readonly numberLocale = injectFormatLocale(this.locale);

    /** Locale of the file sizes, or null to keep the units of the translation. */
    private readonly fileSizeLocale = injectFileSizeLocale(this.locale);

    readonly activeProvider = computed<FileManagerProvider | null>(() => this.provider() ?? this.injectedProvider ?? null);

    /** What the provider implements, less the changes when `readonly`. */
    readonly can = computed<Capabilities>(() => {
        const provider = this.activeProvider();
        const writable = !this.readonly();
        const has = (name: keyof FileManagerProvider) => !!provider && typeof provider[name] === 'function';
        return {
            createFolder: writable && has('createFolder'),
            rename: writable && has('rename'),
            delete: writable && has('delete'),
            move: writable && has('move'),
            copy: writable && has('copy'),
            upload: writable && has('upload'),
            download: has('download'),
            thumbnail: has('getThumbnail'),
            search: has('search'),
            details: has('getDetails')
        };
    });

    readonly currentPath = computed(() => fileManagerNormalizePath(this.path()));

    readonly currentView = computed<FileManagerView>(() => this.view() ?? (this.compact() ? 'list' : 'details'));

    readonly searching = computed(() => this.searchResults() !== null);

    /** Entries shown, sorted. */
    readonly viewItems = computed(() => fileManagerSort(this.searchResults() ?? this.items(), this.sortField(), this.sortOrder(), this.pluralLocale()));

    private readonly indexByPath = computed(() => new Map(this.viewItems().map((item, index) => [item.path, index])));

    private readonly selectedPaths = computed(() => new Set(this.selection().map((item) => item.path)));

    private readonly cutPaths = computed(() => {
        const clip = this.clipboard();
        return new Set(clip?.mode === 'cut' ? clip.items.map((item) => item.path) : []);
    });

    readonly writableSelection = computed(() => this.selection().filter((item) => !item.readonly));

    readonly downloadable = computed(() => this.selection().length === 1 && this.selection()[0].type === 'file');

    readonly virtual = computed(() => this.viewItems().length >= this.virtualScrollThreshold());

    readonly canGoBack = computed(() => this.backStack().length > 0);

    readonly canGoForward = computed(() => this.forwardStack().length > 0);

    readonly canPaste = computed(() => {
        const clip = this.clipboard();
        if (!clip || this.searching()) return false;
        const mode = clip.mode === 'cut' ? 'move' : 'copy';
        return this.can()[mode] && fileManagerCanDrop(clip.items, this.pasteTarget(), mode);
    });

    readonly folderName = computed(() => (this.currentPath() === '/' ? this.labelOf('root') : fileManagerBaseName(this.currentPath())));

    readonly searchPlaceholder = computed(() => this.format(this.labelOf('searchPlaceholder'), this.folderName()));

    readonly contentLabel = computed(() => (this.searching() ? this.format(this.labelOf('searchResultsLabel'), this.query()) : this.format(this.labelOf('contentLabel'), this.folderName())));

    readonly activeDescendant = computed(() => {
        const path = this.focusedPath();
        const index = path === null ? undefined : this.indexByPath().get(path);
        return index === undefined || this.renamingPath() ? null : this.itemId(index);
    });

    readonly tablePt = computed(() => {
        const own = (this.ptm('pcTable') ?? {}) as Record<string, any>;
        return {
            ...own,
            table: {
                ...(own['table'] ?? {}),
                role: 'grid',
                tabindex: '0',
                'aria-label': this.contentLabel(),
                'aria-multiselectable': this.selectionMode() === 'multiple' ? 'true' : null,
                'aria-rowcount': String(this.viewItems().length + 1),
                'aria-activedescendant': this.activeDescendant(),
                'data-p-focus': 'content'
            }
        };
    });

    readonly crumbs = computed<MenuItem[]>(() =>
        fileManagerAncestors(this.currentPath())
            .slice(1)
            .map((path) => ({ label: fileManagerBaseName(path), command: () => this.navigate(path) }))
    );

    readonly homeCrumb = computed<MenuItem>(() => ({ label: this.labelOf('root'), command: () => this.navigate('/') }));

    readonly treeSelection = computed(() => {
        this.treeNodes();
        return this.findTreeNode(this.currentPath()) ?? null;
    });

    readonly previewItem = computed(() => (this.selection().length === 1 ? this.selection()[0] : null));

    readonly statusText = computed(() => {
        const count = this.viewItems().length;
        const text = this.countText(count);
        const selected = this.selection();
        if (!selected.length) return text;
        const size = selected.reduce((total, item) => total + (item.type === 'file' ? (item.size ?? 0) : 0), 0);
        return `${text} · ${this.countMessage('selectedCount', selected.length, { 1: this.formatSize(size), size: this.formatSize(size) })}`;
    });

    readonly toolbarContext = computed<FileManagerToolbarTemplateContext>(() => ({ $implicit: this.selection(), path: this.currentPath() }));

    readonly emptyContext = computed<FileManagerEmptyTemplateContext>(() => ({ $implicit: this.currentPath(), query: this.searching() ? this.query() : '' }));

    readonly previewContext = computed<FileManagerPreviewTemplateContext>(() => ({ $implicit: this.previewItem(), selection: this.selection() }));

    private readonly dateAdapter = inject(DateAdapter);

    /** A date (a Date, an ISO 8601 text, a timestamp or a value of the DateAdapter) formatted in the display zone of the adapter. */
    private formatDate(value: unknown): string {
        let date = this.dateAdapter.deserialize(value);
        if (date === null && typeof value === 'string') {
            // A text that is not ISO 8601 is read as Date.parse reads it
            const parsed = fileManagerToDate(value);
            date = parsed ? this.dateAdapter.deserialize(parsed) : null;
        }
        return date === null ? '' : this.dateAdapter.format(date, { dateStyle: 'medium', timeStyle: 'short' }, this.locale());
    }

    private loadToken = 0;

    private searchToken = 0;

    private searchTimer: ReturnType<typeof setTimeout> | undefined;

    private typeAheadTimer: ReturnType<typeof setTimeout> | undefined;

    private typeAheadText = '';

    /** Matcher of the typeahead, for `locale`, then the locale of the application. */
    private readonly textMatcher = injectTextMatcher(this.locale);

    private anchorPath: string | null = null;

    private dragItems: FileManagerItem[] | null = null;

    /** The entry to make active once the content is listed; `stay` keeps the focus where it is, such as in the tree. */
    private pendingFocus: { path?: string; index?: number; rename?: boolean; stay?: boolean } | null = null;

    private lastPath: string | null = null;

    private historyMove = false;

    private uploadControllers = new Map<string, AbortController>();

    private uploadTimers = new Set<ReturnType<typeof setTimeout>>();

    private resizeObserver: ResizeObserver | null = null;

    private menuReturnFocus: HTMLElement | null = null;

    private refreshTick = signal(0);

    private destroyed = false;

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // Loads the folder shown when the path, the provider or the refresh tick changes.
        effect(() => {
            const provider = this.activeProvider();
            const path = this.currentPath();
            this.refreshTick();
            untracked(() => this.onPathOrProviderChange(provider, path));
        });

        // Starts again with the root node when the provider or the root label changes.
        effect(() => {
            this.activeProvider();
            const label = this.labelOf('root');
            untracked(() => this.resetTree(label));
        });

        // Thumbnails of the images in the grid view and the details pane.
        effect(() => {
            const view = this.currentView();
            const items = this.viewItems();
            const previewItem = this.preview() ? this.previewItem() : null;
            if (!this.can().thumbnail) return;
            const wanted = [...(view === 'grid' ? items : []), ...(previewItem ? [previewItem] : [])].filter((item) => item.type === 'file' && !item.thumbnail && fileManagerIconKind(item) === 'image');
            untracked(() => this.loadThumbnails(wanted));
        });

        // Additional facts of the entry in the details pane.
        effect(() => {
            const item = this.preview() ? this.previewItem() : null;
            const provider = this.activeProvider();
            untracked(() => this.loadDetails(item, provider));
        });

        afterNextRender(() => this.observeSize());
    }

    onDestroy() {
        this.destroyed = true;
        clearTimeout(this.searchTimer);
        clearTimeout(this.typeAheadTimer);
        this.uploadTimers.forEach((timer) => clearTimeout(timer));
        this.uploadControllers.forEach((controller) => controller.abort());
        this.resizeObserver?.disconnect();
        super.onDestroy?.();
    }

    /******************** Texts ********************/

    labelOf<K extends keyof FileManagerLabels>(key: K | string): string {
        return (this.mergedLabels() as any)[key] ?? '';
    }

    format(text: string, ...values: (string | number)[]): string {
        return fileManagerFormat(text, ...values);
    }

    /**
     * A text with a number of entries, an ICU plural message such as `{count, plural, one {# item} other {# items}}`.
     * `{0}` is also the number, and the other values are given by name and by position, for the texts written with `{0}` and `{1}`.
     */
    countMessage(key: keyof FileManagerLabels, count: number, values: Record<string, string | number> = {}): string {
        return formatMessage(this.labelOf(key), { 0: count, count, ...values }, this.pluralLocale());
    }

    /** Name of the breadcrumb, after the name of the FileManager so that several FileManagers on a page have distinct landmarks. */
    readonly breadcrumbLabel = computed(() => this.format(this.labelOf('breadcrumbLabel'), this.ariaLabel() || this.labelOf('ariaLabel')));

    /**
     * Pass-through of the Tree, without the aria-label of the treeitems: their name comes from their visible text, which
     * browsers compute without the nested group of an expanded folder, so that the visible name matches the accessible one.
     */
    readonly treePt = computed(() => {
        const pt = (this.ptm('pcTree') ?? {}) as Record<string, any>;
        const node = pt['node'];
        return {
            ...pt,
            node: (options: any) => ({
                ...(typeof node === 'function' ? node(options) : node),
                'aria-label': null
            })
        };
    });

    /** Status of the clipboard, such as `Cut: 3`. */
    clipboardText(mode: 'cut' | 'copy', count: number): string {
        const action = this.labelOf(mode);
        return this.countMessage('clipboardStatus', count, { 0: action, 1: count, action });
    }

    /** A number of entries, such as `1 item` or `3 items`. */
    countText(count: number): string {
        const text = this.labelOf('itemCount');
        // A text written before the plural messages, such as `{0} items`, keeps the `itemCountOne` text for one entry.
        if (count === 1 && !/,\s*plural\s*,/.test(text) && this.labelOf('itemCountOne')) return this.labelOf('itemCountOne');
        return this.countMessage('itemCount', count);
    }

    formatSize(bytes: number | undefined): string {
        const intlLocale = this.fileSizeLocale();
        if (intlLocale) return formatFileSize(bytes ?? 0, intlLocale);
        const units = this.translation().fileSizeTypes;
        return fileManagerFormatSize(bytes ?? 0, units?.length ? units : undefined, this.numberLocale());
    }

    sizeOf(item: FileManagerItem): string {
        return item.type === 'folder' || item.size === undefined ? '' : this.formatSize(item.size);
    }

    typeOf(item: FileManagerItem): string {
        if (item.type === 'folder') return this.labelOf('folder');
        const extension = fileManagerExtension(item.name);
        return extension ? this.format(this.labelOf('fileType'), extension.toUpperCase()) : this.labelOf('file');
    }

    dateOf(item: FileManagerItem): string {
        return this.formatDate(item.modified);
    }

    metaOf(item: FileManagerItem): string {
        return [this.sizeOf(item), this.dateOf(item)].filter(Boolean).join(' · ');
    }

    parentOf(item: FileManagerItem): string {
        const parent = fileManagerParentPath(item.path);
        return parent === '/' ? this.labelOf('root') : parent;
    }

    detailValue(detail: FileManagerDetail): string {
        const value = detail.value;
        if (value === null || value === undefined) return '';
        if (value instanceof Date || this.dateAdapter.isValid(value)) return this.formatDate(value);
        if (typeof value === 'number') return new Intl.NumberFormat(this.numberLocale()).format(value);
        return String(value);
    }

    /** Type, size, date and, in search results, folder of an entry, read after its name in the grid view. */
    itemDescription(item: FileManagerItem): string {
        const parts = [this.typeOf(item), this.sizeOf(item), this.dateOf(item)];
        if (this.searching()) parts.push(this.parentOf(item));
        return parts.filter(Boolean).join(', ');
    }

    kindOf(item: FileManagerItem) {
        return fileManagerIconKind(item);
    }

    thumbnailOf(item: FileManagerItem): string | null {
        return item.thumbnail ?? this.thumbnails().get(item.path) ?? null;
    }

    iconContext(item: FileManagerItem, view: FileManagerView): FileManagerItemIconTemplateContext {
        return { $implicit: item, item, view, thumbnail: this.thumbnailOf(item) };
    }

    ariaSort(field: FileManagerSortField): string {
        return this.sortField() === field ? (this.sortOrder() === 1 ? 'ascending' : 'descending') : 'none';
    }

    itemId(index: number): string {
        return `${this.uid}_item_${index}`;
    }

    indexOf(item: FileManagerItem): number {
        return this.indexByPath().get(item.path) ?? -1;
    }

    isSelected(item: FileManagerItem): boolean {
        return this.selectedPaths().has(item.path);
    }

    isFocused(item: FileManagerItem): boolean {
        return this.focusedPath() === item.path;
    }

    isCut(item: FileManagerItem): boolean {
        return this.cutPaths().has(item.path);
    }

    canDrag(item: FileManagerItem): boolean {
        return !this.renamingPath() && ((this.can().move && !item.readonly) || this.can().copy);
    }

    /******************** Loading ********************/

    private onPathOrProviderChange(provider: FileManagerProvider | null, path: string) {
        if (this.lastPath !== null && this.lastPath !== path) {
            if (!this.historyMove) {
                this.backStack.update((stack) => [...stack, this.lastPath!]);
                this.forwardStack.set([]);
            }
            const previousPath = this.lastPath;
            this.clearSearch(false);
            this.renamingPath.set(null);
            this.onNavigate.emit({ path, previousPath });
            if (!this.pendingFocus) {
                // Back in a parent folder, the focus goes to the folder left.
                this.pendingFocus = fileManagerParentPath(previousPath) === path ? { path: previousPath } : { index: 0 };
            }
            this.announceOnLoad = true;
        }
        this.historyMove = false;
        this.lastPath = path;
        this.load(provider, path);
    }

    private announceOnLoad = false;

    private async load(provider: FileManagerProvider | null, path: string) {
        const token = ++this.loadToken;
        if (!provider) {
            this.items.set([]);
            return;
        }
        this.loading.set(true);
        try {
            const items = await provider.list(path);
            if (token !== this.loadToken || this.destroyed) return;
            this.items.set(items ?? []);
            this.afterListing(path, items ?? []);
        } catch (error) {
            if (token !== this.loadToken || this.destroyed) return;
            this.items.set([]);
            this.fail('list', error);
        } finally {
            if (token === this.loadToken) this.loading.set(false);
        }
    }

    /** Keeps the selection and the focus on entries still there, syncs the tree and applies the pending focus. */
    private afterListing(path: string, items: FileManagerItem[]) {
        const byPath = new Map(items.map((item) => [item.path, item]));
        if (!this.searching()) {
            const kept = this.selection()
                .map((item) => byPath.get(item.path))
                .filter((item): item is FileManagerItem => !!item);
            if (kept.length !== this.selection().length || kept.some((item, index) => item !== this.selection()[index])) this.selection.set(kept);
        }
        this.syncTreeChildren(path, items);
        this.revealInTree(path);
        if (this.announceOnLoad) {
            this.announceOnLoad = false;
            this.announce(this.format(this.labelOf('folderOpened'), this.folderName(), this.countText(items.length)));
        }
        this.applyPendingFocus();
    }

    /**
     * Loads the folder shown again, and the folders of the tree already loaded.
     * @group Method
     */
    refresh(): void {
        this.refreshTreeNodes(this.treeNodes());
        this.refreshTick.update((value) => value + 1);
        if (this.searching()) this.runSearch(this.query());
    }

    private applyPendingFocus() {
        const pending = this.pendingFocus;
        if (!pending) {
            const focused = this.focusedPath();
            if (focused && !this.indexByPath().has(focused)) this.focusedPath.set(null);
            return;
        }
        this.pendingFocus = null;
        const items = this.viewItems();
        let target: FileManagerItem | undefined;
        if (pending.path) target = items.find((item) => item.path === pending.path);
        if (!target && pending.index !== undefined && items.length) target = items[Math.min(Math.max(pending.index, 0), items.length - 1)];
        this.focusedPath.set(target?.path ?? null);
        if (target && pending.rename) {
            this.selection.set([target]);
            this.startRename(target);
            return;
        }
        if (!pending.stay && this.focusWithin()) this.focusContent();
    }

    /** Whether the focus is in the component, or lost after the element that had it was removed. */
    private focusWithin(): boolean {
        if (!isPlatformBrowser(this.platformId)) return false;
        const active = this.document.activeElement as HTMLElement | null;
        return !active || active === this.document.body || this.$el.contains(active);
    }

    /******************** Navigation ********************/

    /**
     * Shows a folder.
     * @param {string} path - Path of the folder.
     * @group Method
     */
    navigate(path: string): void {
        const target = fileManagerNormalizePath(path);
        if (target === this.currentPath()) {
            if (this.searching()) {
                this.clearSearch(false);
                this.pendingFocus = { index: 0 };
                this.applyPendingFocus();
            }
            return;
        }
        this.path.set(target);
    }

    /**
     * Shows the previous folder of the history.
     * @group Method
     */
    back(): void {
        const stack = this.backStack();
        if (!stack.length) return;
        const target = stack[stack.length - 1];
        this.backStack.set(stack.slice(0, -1));
        this.forwardStack.update((forward) => [...forward, this.currentPath()]);
        this.historyMove = true;
        this.path.set(target);
    }

    /**
     * Shows the next folder of the history.
     * @group Method
     */
    forward(): void {
        const stack = this.forwardStack();
        if (!stack.length) return;
        const target = stack[stack.length - 1];
        this.forwardStack.set(stack.slice(0, -1));
        this.backStack.update((back) => [...back, this.currentPath()]);
        this.historyMove = true;
        this.path.set(target);
    }

    /**
     * Shows the parent folder, or leaves the search results.
     * @group Method
     */
    up(): void {
        if (this.searching()) {
            this.clearSearch(true);
            return;
        }
        if (this.currentPath() !== '/') this.navigate(fileManagerParentPath(this.currentPath()));
    }

    /**
     * Opens an entry: shows a folder or emits `onFileOpen` for a file.
     * @group Method
     */
    openItem(item: FileManagerItem, originalEvent?: Event): void {
        if (this.renamingPath()) return;
        if (item.type === 'folder') {
            this.pendingFocus = { index: 0 };
            this.navigate(item.path);
        } else {
            this.onFileOpen.emit({ item, originalEvent });
        }
    }

    /******************** Search ********************/

    onSearchInput(value: string) {
        this.query.set(value);
        clearTimeout(this.searchTimer);
        if (!value.trim()) {
            this.clearSearch(false);
            return;
        }
        this.searchTimer = setTimeout(() => this.runSearch(value), 250);
    }

    onSearchKeydown(event: KeyboardEvent) {
        if (event.key === 'Escape' && this.query()) {
            event.preventDefault();
            event.stopPropagation();
            this.clearSearch(false);
        } else if (event.key === 'Enter') {
            event.preventDefault();
            clearTimeout(this.searchTimer);
            if (this.query().trim()) this.runSearch(this.query());
        } else if (event.key === 'ArrowDown' && this.viewItems().length) {
            event.preventDefault();
            this.focusContent();
        }
    }

    /**
     * Searches the folder shown and its sub-folders, when the provider implements `search`.
     * @param {string} query - Text to find in the names.
     * @group Method
     */
    async search(query: string): Promise<void> {
        this.query.set(query);
        await this.runSearch(query);
    }

    private async runSearch(query: string) {
        const provider = this.activeProvider();
        if (!provider?.search || !query.trim()) return;
        const token = ++this.searchToken;
        this.loading.set(true);
        try {
            const results = await provider.search(query.trim(), this.currentPath());
            if (token !== this.searchToken || this.destroyed) return;
            this.searchResults.set(results ?? []);
            this.selection.set([]);
            this.focusedPath.set(null);
            this.announce(this.countMessage('searchResults', (results ?? []).length, { 1: query.trim(), query: query.trim() }));
        } catch (error) {
            if (token === this.searchToken) this.fail('search', error);
        } finally {
            if (token === this.searchToken) this.loading.set(false);
        }
    }

    /**
     * Leaves the search results and shows the folder again.
     * @group Method
     */
    clearSearch(focus = false): void {
        clearTimeout(this.searchTimer);
        this.searchToken++;
        const wasSearching = this.searching();
        this.query.set('');
        this.searchResults.set(null);
        if (wasSearching) {
            this.selection.set([]);
            this.focusedPath.set(null);
            this.loading.set(false);
        }
        if (focus) this.searchInput()?.nativeElement.focus();
    }

    /******************** Sort and view ********************/

    setSort(field: FileManagerSortField, order: 1 | -1) {
        this.sortField.set(field);
        this.sortOrder.set(order);
    }

    toggleSort(field: FileManagerSortField) {
        this.setSort(field, this.sortField() === field ? (this.sortOrder() === 1 ? -1 : 1) : 1);
    }

    /**
     * Changes the layout of the content.
     * @group Method
     */
    setView(view: FileManagerView): void {
        this.view.set(view);
    }

    /******************** Toolbar ********************/

    runToolbarAction(action: string) {
        switch (action) {
            case 'folders':
                this.drawerVisible.set(true);
                break;
            case 'back':
                this.back();
                break;
            case 'forward':
                this.forward();
                break;
            case 'up':
                this.up();
                break;
            case 'refresh':
                this.refresh();
                break;
            case 'newFolder':
                this.createFolder();
                break;
            case 'upload':
                this.openUploadDialog();
                break;
            case 'cut':
                this.cut();
                break;
            case 'copy':
                this.copy();
                break;
            case 'paste':
                this.paste();
                break;
            case 'rename':
                if (this.selection().length === 1) this.startRename(this.selection()[0]);
                break;
            case 'delete':
                this.delete();
                break;
            case 'download':
                if (this.downloadable()) this.download(this.selection()[0]);
                break;
            case 'sortOrder':
                this.setSort(this.sortField(), this.sortOrder() === 1 ? -1 : 1);
                break;
            case 'preview':
                this.preview.update((value) => !value);
                break;
            default:
                if (action.startsWith('view:')) this.setView(action.slice(5) as FileManagerView);
        }
    }

    onToolbarKeydown(event: KeyboardEvent) {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home' && event.key !== 'End') return;
        const target = event.target as HTMLElement;
        if (target.tagName !== 'BUTTON') return;
        const toolbar = event.currentTarget as HTMLElement;
        const buttons = Array.from(toolbar.querySelectorAll<HTMLElement>('button:not([disabled]), select, input'));
        const index = buttons.indexOf(target);
        if (index < 0) return;
        const rtl = isPlatformBrowser(this.platformId) && getComputedStyle(toolbar).direction === 'rtl';
        let next = index;
        if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = buttons.length - 1;
        else next = index + ((event.key === 'ArrowRight') !== rtl ? 1 : -1);
        next = (next + buttons.length) % buttons.length;
        event.preventDefault();
        buttons[next].focus();
    }

    /******************** Tree ********************/

    private resetTree(label: string) {
        const existing = this.treeNodes()[0];
        if (existing && this.treeProvider === this.activeProvider()) {
            existing.label = label;
            this.commitTree();
            return;
        }
        this.treeProvider = this.activeProvider();
        this.treeNodes.set([{ key: '/', label, data: { path: '/', name: label, type: 'folder' }, leaf: false, expanded: true }]);
        if (this.treeProvider) this.loadTreeChildren('/');
    }

    private treeProvider: FileManagerProvider | null = null;

    /** Tracks the nodes of the tree by path, so that new node objects keep their elements and the focus. */
    readonly treeTrackBy = (_index: number, node: TreeNode<FileManagerItem>) => node.key;

    /** Publishes the nodes changed in place as new objects, which the OnPush nodes of the Tree render again. */
    private commitTree() {
        const clone = (node: TreeNode<FileManagerItem>): TreeNode<FileManagerItem> => ({ ...node, children: node.children?.map(clone) });
        this.treeNodes.set(this.treeNodes().map(clone));
    }

    private toTreeNode(item: FileManagerItem, previous?: TreeNode<FileManagerItem>): TreeNode<FileManagerItem> {
        return {
            key: item.path,
            label: item.name,
            data: item,
            leaf: item.hasChildren === false,
            expanded: previous?.expanded ?? false,
            children: previous?.children
        };
    }

    findTreeNode(path: string, nodes: TreeNode<FileManagerItem>[] = this.treeNodes()): TreeNode<FileManagerItem> | undefined {
        for (const node of nodes) {
            if (node.key === path) return node;
            if (node.children && fileManagerIsWithin(path, node.key!)) {
                const found = this.findTreeNode(path, node.children);
                if (found) return found;
            }
        }
        return undefined;
    }

    private syncTreeChildren(path: string, items: FileManagerItem[]) {
        const node = this.findTreeNode(path);
        if (!node) return;
        const previous = new Map((node.children ?? []).map((child) => [child.key, child]));
        const folders = fileManagerSort(
            items.filter((item) => item.type === 'folder'),
            'name',
            1,
            this.pluralLocale()
        );
        node.children = folders.map((folder) => this.toTreeNode(folder, previous.get(folder.path)));
        node.leaf = folders.length === 0;
        node.loading = false;
        this.commitTree();
    }

    private async loadTreeChildren(path: string) {
        const provider = this.activeProvider();
        const node = this.findTreeNode(path);
        if (!provider || !node) return;
        node.loading = true;
        this.commitTree();
        try {
            const items = await provider.list(path);
            if (this.destroyed || provider !== this.activeProvider()) return;
            this.syncTreeChildren(path, items ?? []);
        } catch {
            // The listing of the content reports the failures of the provider; the node stays collapsed.
            const failed = this.findTreeNode(path);
            if (failed) failed.loading = false;
            this.commitTree();
        }
    }

    private refreshTreeNodes(nodes: TreeNode<FileManagerItem>[]) {
        for (const node of nodes) {
            if (node.children && node.key !== this.currentPath()) {
                this.loadTreeChildren(node.key!);
                this.refreshTreeNodes(node.children);
            }
        }
    }

    private refreshTreePaths(paths: string[]) {
        for (const path of new Set(paths)) {
            const node = this.findTreeNode(path);
            if (node?.children && path !== this.currentPath()) this.loadTreeChildren(path);
        }
    }

    /** Expands the ancestors of a folder in the tree, loading them when needed. */
    private async revealInTree(path: string) {
        for (const ancestor of fileManagerAncestors(path).slice(0, -1)) {
            if (!this.findTreeNode(ancestor)) return;
            if (!this.findTreeNode(ancestor)!.children) await this.loadTreeChildren(ancestor);
            const node = this.findTreeNode(ancestor);
            if (node && !node.expanded) {
                node.expanded = true;
                this.commitTree();
            }
        }
    }

    onTreeExpand(node: TreeNode<FileManagerItem>) {
        if (!node.children && node.key) this.loadTreeChildren(node.key);
    }

    onTreeSelect(node: TreeNode<FileManagerItem>) {
        if (!node?.key) return;
        // In the drawer, the folder chosen closes it and the focus goes to its content; beside the content, it stays in the tree.
        if (this.compact()) this.drawerVisible.set(false);
        this.pendingFocus = { index: 0, stay: !this.compact() };
        this.navigate(node.key);
    }

    onDrawerHide() {
        this.focusContent();
    }

    /******************** Selection ********************/

    /**
     * Selects all the entries shown.
     * @group Method
     */
    selectAll(): void {
        if (this.selectionMode() !== 'multiple') return;
        this.selection.set([...this.viewItems()]);
        if (!this.focusedPath() && this.viewItems().length) this.focusedPath.set(this.viewItems()[0].path);
    }

    /**
     * Clears the selection.
     * @group Method
     */
    clearSelection(): void {
        if (this.selection().length) this.selection.set([]);
    }

    private selectRange(from: string | null, to: FileManagerItem, add: boolean) {
        const items = this.viewItems();
        const end = this.indexOf(to);
        const start = from !== null ? (this.indexByPath().get(from) ?? end) : end;
        const range = items.slice(Math.min(start, end), Math.max(start, end) + 1);
        if (add) {
            const paths = new Set(range.map((item) => item.path));
            this.selection.set([...this.selection().filter((item) => !paths.has(item.path)), ...range]);
        } else {
            this.selection.set(range);
        }
    }

    private toggle(item: FileManagerItem) {
        if (this.isSelected(item)) {
            this.selection.set(this.selection().filter((selected) => selected.path !== item.path));
        } else if (this.selectionMode() === 'multiple') {
            this.selection.set([...this.selection(), item]);
        } else {
            this.selection.set([item]);
        }
    }

    onItemClick(event: MouseEvent, item: FileManagerItem) {
        event.stopPropagation();
        if (this.renamingPath() === item.path) return;
        const multiple = this.selectionMode() === 'multiple';
        if (multiple && event.shiftKey) {
            this.selectRange(this.anchorPath, item, event.ctrlKey || event.metaKey);
        } else if (event.ctrlKey || event.metaKey) {
            this.toggle(item);
            this.anchorPath = item.path;
        } else {
            this.selection.set([item]);
            this.anchorPath = item.path;
        }
        this.focusedPath.set(item.path);
        this.focusContent(false);
    }

    onBackgroundClick(event: MouseEvent) {
        const target = event.target as HTMLElement;
        if (target.closest('[data-p-path], thead, button, input')) return;
        this.clearSelection();
    }

    onContentFocusIn(event: FocusEvent) {
        if ((event.target as HTMLElement).getAttribute?.('data-p-focus') === 'content') this.onContentFocus();
    }

    onContentFocus() {
        if (!this.focusedPath() && this.viewItems().length) {
            this.focusedPath.set((this.selection()[0] ?? this.viewItems()[0]).path);
        }
    }

    /******************** Keyboard ********************/

    onHostKeydown(event: KeyboardEvent) {
        if (event.defaultPrevented) return;
        if (event.altKey && !event.ctrlKey && !event.metaKey) {
            const rtl = isPlatformBrowser(this.platformId) && getComputedStyle(this.$el).direction === 'rtl';
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault();
                (event.key === 'ArrowLeft') !== rtl ? this.back() : this.forward();
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                this.up();
            }
        }
    }

    onContentKeydown(event: KeyboardEvent) {
        const target = event.target as HTMLElement;
        if (this.renamingPath() || target.tagName === 'INPUT' || target.tagName === 'BUTTON' || event.defaultPrevented) return;
        if (event.altKey) return;
        const items = this.viewItems();
        const ctrl = event.ctrlKey || event.metaKey;
        const multiple = this.selectionMode() === 'multiple';
        const focused = this.focusedPath() !== null ? (this.indexByPath().get(this.focusedPath()!) ?? -1) : -1;
        const move = (index: number) => {
            event.preventDefault();
            if (!items.length) return;
            const next = Math.min(Math.max(index, 0), items.length - 1);
            const item = items[next];
            this.focusedPath.set(item.path);
            if (event.shiftKey && multiple) {
                this.selectRange(this.anchorPath ?? items[Math.max(focused, 0)].path, item, ctrl);
            } else if (!ctrl) {
                this.selection.set([item]);
                this.anchorPath = item.path;
            }
            this.scrollToIndex(next);
        };
        const columns = this.currentView() === 'grid' ? this.gridColumns() : 1;
        const rtl = isPlatformBrowser(this.platformId) && getComputedStyle(this.$el).direction === 'rtl';

        switch (event.key) {
            case 'ArrowDown':
                move(focused < 0 ? 0 : focused + columns);
                return;
            case 'ArrowUp':
                move(focused < 0 ? 0 : focused - columns);
                return;
            case 'ArrowRight':
            case 'ArrowLeft':
                if (this.currentView() === 'grid') move(focused < 0 ? 0 : focused + ((event.key === 'ArrowRight') !== rtl ? 1 : -1));
                return;
            case 'Home':
                move(0);
                return;
            case 'End':
                move(items.length - 1);
                return;
            case 'PageDown':
                move(focused + 10 * columns);
                return;
            case 'PageUp':
                move(focused - 10 * columns);
                return;
            case ' ':
                event.preventDefault();
                if (focused >= 0) {
                    if (ctrl) this.toggle(items[focused]);
                    else if (event.shiftKey && multiple) this.selectRange(this.anchorPath, items[focused], false);
                    else if (!this.isSelected(items[focused])) this.selection.set([items[focused]]);
                    this.anchorPath = items[focused].path;
                }
                return;
            case 'Enter':
                event.preventDefault();
                if (focused >= 0) this.openItem(items[focused], event);
                return;
            case 'F2':
                event.preventDefault();
                if (focused >= 0) this.startRename(items[focused]);
                return;
            case 'Delete':
                event.preventDefault();
                this.delete();
                return;
            case 'Backspace':
                event.preventDefault();
                this.up();
                return;
            case 'Escape':
                if (this.clipboard()) {
                    this.clipboard.set(null);
                    event.preventDefault();
                } else if (this.selection().length) {
                    this.clearSelection();
                    event.preventDefault();
                }
                return;
            case 'ContextMenu':
                event.preventDefault();
                this.openContextMenuFromKeyboard();
                return;
            case 'F10':
                if (event.shiftKey) {
                    event.preventDefault();
                    this.openContextMenuFromKeyboard();
                }
                return;
        }

        if (ctrl && !event.shiftKey) {
            switch (event.key.toLowerCase()) {
                case 'a':
                    event.preventDefault();
                    this.selectAll();
                    return;
                case 'x':
                    event.preventDefault();
                    this.cut();
                    return;
                case 'c':
                    event.preventDefault();
                    this.copy();
                    return;
                case 'v':
                    event.preventDefault();
                    this.paste();
                    return;
            }
        }

        if (event.key.length === 1 && !ctrl && event.key !== ' ') {
            event.preventDefault();
            this.typeAhead(event.key);
        }
    }

    private typeAhead(char: string) {
        clearTimeout(this.typeAheadTimer);
        this.typeAheadText += char;
        this.typeAheadTimer = setTimeout(() => (this.typeAheadText = ''), 600);
        const items = this.viewItems();
        const focused = this.focusedPath() !== null ? (this.indexByPath().get(this.focusedPath()!) ?? -1) : -1;
        const index = fileManagerTypeAhead(items, this.typeAheadText, focused, this.textMatcher());
        if (index < 0) return;
        this.focusedPath.set(items[index].path);
        this.selection.set([items[index]]);
        this.anchorPath = items[index].path;
        this.scrollToIndex(index);
    }

    private gridColumns(): number {
        const list = this.listElement()?.nativeElement;
        const options = list ? (Array.from(list.children) as HTMLElement[]) : [];
        if (options.length < 2) return 1;
        const top = options[0].offsetTop;
        const columns = options.findIndex((option) => option.offsetTop !== top);
        return columns <= 0 ? options.length : columns;
    }

    private scrollToIndex(index: number) {
        if (!isPlatformBrowser(this.platformId)) return;
        const run = () => {
            const element = this.document.getElementById(this.itemId(index));
            if (element) element.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
            else if (this.virtual()) this.table()?.scrollToVirtualIndex(index);
        };
        afterNextRender(run, { injector: this.injector });
    }

    /** Focuses the grid or the listbox, which keeps the focused entry with aria-activedescendant. */
    focusContent(scroll = true) {
        if (!isPlatformBrowser(this.platformId)) return;
        afterNextRender(
            () => {
                if (this.destroyed) return;
                const element = this.$el.querySelector('[data-p-focus="content"]') as HTMLElement | null;
                element?.focus({ preventScroll: !scroll });
                const index = this.focusedPath() !== null ? this.indexByPath().get(this.focusedPath()!) : undefined;
                if (scroll && index !== undefined) this.scrollToIndex(index);
            },
            { injector: this.injector }
        );
    }

    /******************** Context menu ********************/

    onItemContextMenu(event: MouseEvent, item: FileManagerItem) {
        event.preventDefault();
        event.stopPropagation();
        if (this.renamingPath()) return;
        if (!this.isSelected(item)) {
            this.selection.set([item]);
            this.anchorPath = item.path;
        }
        this.focusedPath.set(item.path);
        this.showContextMenu(event, this.selection());
    }

    onBackgroundContextMenu(event: MouseEvent) {
        const target = event.target as HTMLElement;
        if (target.closest('[data-p-path], input')) return;
        event.preventDefault();
        this.clearSelection();
        this.showContextMenu(event, []);
    }

    private openContextMenuFromKeyboard() {
        const path = this.focusedPath();
        const index = path !== null ? this.indexByPath().get(path) : undefined;
        const element = index !== undefined ? this.document.getElementById(this.itemId(index)) : (this.$el.querySelector('[data-p-focus="content"]') as HTMLElement | null);
        const rect = element?.getBoundingClientRect();
        const event = { pageX: (rect?.left ?? 0) + 24 + (this.document.defaultView?.scrollX ?? 0), pageY: (rect?.bottom ?? 0) + (this.document.defaultView?.scrollY ?? 0), preventDefault() {}, stopPropagation() {} } as any;
        if (index !== undefined && !this.isSelected(this.viewItems()[index])) this.selection.set([this.viewItems()[index]]);
        this.showContextMenu(event, index !== undefined ? this.selection() : []);
    }

    private showContextMenu(event: any, items: FileManagerItem[]) {
        const defaults = this.buildMenuItems(items);
        const custom = this.contextMenuItems();
        const model = custom ? custom(defaults, { items, path: this.currentPath() }) : defaults;
        if (!model?.length) return;
        this.menuItems.set(model);
        this.menuReturnFocus = isPlatformBrowser(this.platformId) ? (this.$el.querySelector('[data-p-focus="content"]') as HTMLElement | null) : null;
        this.contextMenu()?.show(event);
    }

    onContextMenuHide() {
        const element = this.menuReturnFocus;
        this.menuReturnFocus = null;
        if (!element || !isPlatformBrowser(this.platformId)) return;
        // The menu is removed after onHide: return the focus once it is gone, unless a command moved it elsewhere.
        setTimeout(() => {
            const active = this.document.activeElement;
            const lost = !active || active === this.document.body || !active.isConnected || !!active.closest('.p-contextmenu');
            if (!this.destroyed && !this.renamingPath() && lost && element.isConnected) element.focus({ preventScroll: true });
        });
    }

    /** The default items of the context menu for the entries, or for the background of the folder when empty. */
    buildMenuItems(items: FileManagerItem[]): MenuItem[] {
        const can = this.can();
        const label = (key: keyof FileManagerLabels) => this.labelOf(key);
        const result: MenuItem[] = [];
        const separator = () => {
            if (result.length && !result[result.length - 1].separator) result.push({ separator: true });
        };
        if (items.length) {
            const single = items.length === 1 ? items[0] : null;
            const writable = items.filter((item) => !item.readonly);
            if (single) result.push({ id: 'open', label: label('open'), command: () => this.openItem(single) });
            if (single?.type === 'file' && can.download) result.push({ id: 'download', label: label('download'), command: () => this.download(single) });
            separator();
            if (can.move) result.push({ id: 'cut', label: label('cut'), disabled: !writable.length, command: () => this.cut(items) });
            if (can.copy) result.push({ id: 'copy', label: label('copy'), command: () => this.copy(items) });
            if (single?.type === 'folder' && this.clipboard()) {
                const clip = this.clipboard()!;
                const mode = clip.mode === 'cut' ? 'move' : 'copy';
                if (can[mode]) result.push({ id: 'paste', label: label('paste'), disabled: !fileManagerCanDrop(clip.items, single.path, mode), command: () => this.paste(single.path) });
            }
            separator();
            if (can.rename && single) result.push({ id: 'rename', label: label('rename'), disabled: !!single.readonly, command: () => this.startRename(single) });
            if (can.delete) result.push({ id: 'delete', label: label('delete'), disabled: !writable.length, command: () => this.delete(items) });
        } else if (!this.searching()) {
            if (can.createFolder) result.push({ id: 'newFolder', label: label('newFolder'), command: () => this.createFolder() });
            if (can.upload) result.push({ id: 'upload', label: label('upload'), command: () => this.openUploadDialog() });
            if (can.move || can.copy) result.push({ id: 'paste', label: label('paste'), disabled: !this.canPaste(), command: () => this.paste() });
            separator();
            result.push({ id: 'refresh', label: label('refresh'), command: () => this.refresh() });
            if (this.selectionMode() === 'multiple' && this.viewItems().length) result.push({ id: 'selectAll', label: label('selectAll'), command: () => this.selectAll() });
        }
        if (result.length && result[result.length - 1].separator) result.pop();
        return result;
    }

    /******************** Operations ********************/

    private before<T extends object>(emitter: OutputEmitterRef<T & FileManagerBeforeEvent>, data: T): boolean {
        const event = {
            ...data,
            defaultPrevented: false,
            preventDefault() {
                event.defaultPrevented = true;
            }
        } as T & FileManagerBeforeEvent;
        emitter.emit(event);
        return !event.defaultPrevented;
    }

    private fail(operation: FileManagerOperation, error: unknown) {
        this.onError.emit({ operation, error });
        const names: Partial<Record<FileManagerOperation, keyof FileManagerLabels>> = {
            createFolder: 'newFolder',
            rename: 'rename',
            delete: 'delete',
            move: 'cut',
            copy: 'copy',
            upload: 'upload',
            download: 'download',
            search: 'search',
            list: 'loading'
        };
        this.announce(this.format(this.labelOf('operationFailed'), this.labelOf(names[operation] ?? operation)));
    }

    /** Folder the paste goes to: the single selected folder when the content has the focus on it, else the folder shown. */
    private pasteTarget(): string {
        return this.currentPath();
    }

    /**
     * Creates a folder in the folder shown, with a free name, and starts its rename.
     * @param {string} name - Name of the folder; `New folder`, `New folder (2)`... when not set.
     * @group Method
     */
    async createFolder(name?: string): Promise<void> {
        const provider = this.activeProvider();
        if (!provider?.createFolder || !this.can().createFolder || this.searching()) return;
        const parentPath = this.currentPath();
        const folderName = name ?? fileManagerUniqueName(this.labelOf('newFolderName'), this.items());
        if (!this.before(this.onBeforeCreateFolder, { parentPath, name: folderName })) return;
        try {
            const created = await provider.createFolder(parentPath, folderName);
            const path = (created as FileManagerItem | undefined)?.path ?? fileManagerNormalizePath(`${parentPath}/${folderName}`);
            this.onCreateFolder.emit({ parentPath, name: folderName });
            this.announce(this.format(this.labelOf('created'), folderName));
            this.pendingFocus = { path, rename: name === undefined && this.can().rename };
            this.refresh();
        } catch (error) {
            this.fail('createFolder', error);
        }
    }

    /**
     * Starts the inline rename of an entry.
     * @group Method
     */
    startRename(item: FileManagerItem): void {
        if (!this.can().rename || item.readonly) return;
        this.renamingPath.set(item.path);
        this.renameValue.set(item.name);
        this.renameError.set(null);
        this.focusedPath.set(item.path);
        if (!isPlatformBrowser(this.platformId)) return;
        afterNextRender(
            () => {
                const field = this.$el.querySelector('input[data-p-rename]') as HTMLInputElement | null;
                if (!field) return;
                field.focus();
                const dot = item.type === 'file' ? item.name.lastIndexOf('.') : -1;
                field.setSelectionRange(0, dot > 0 ? dot : item.name.length);
            },
            { injector: this.injector }
        );
    }

    onRenameInput(value: string) {
        this.renameValue.set(value);
        if (this.renameError()) this.renameError.set(null);
    }

    onRenameKeydown(event: KeyboardEvent) {
        event.stopPropagation();
        if (event.key === 'Enter') {
            event.preventDefault();
            this.commitRename();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            this.cancelRename();
        }
    }

    onRenameBlur() {
        if (!this.renamingPath() || this.committing) return;
        // Leaving the field keeps a valid name and drops an invalid one.
        const item = this.renamingItem();
        if (!item) return this.cancelRename(false);
        const siblings = this.siblingsOf(item);
        if (fileManagerValidateName(this.renameValue(), siblings, item)) this.cancelRename(false);
        else this.commitRename(false);
    }

    private committing = false;

    private renamingItem(): FileManagerItem | undefined {
        const path = this.renamingPath();
        return this.viewItems().find((item) => item.path === path);
    }

    private siblingsOf(item: FileManagerItem): FileManagerItem[] {
        const parent = fileManagerParentPath(item.path);
        return (this.searching() ? this.viewItems() : this.items()).filter((other) => fileManagerParentPath(other.path) === parent);
    }

    /**
     * Applies the inline rename.
     * @group Method
     */
    async commitRename(focus = true): Promise<void> {
        const item = this.renamingItem();
        if (!item) return this.cancelRename(focus);
        const newName = this.renameValue().trim();
        if (newName === item.name) return this.cancelRename(focus);
        const error = fileManagerValidateName(newName, this.siblingsOf(item), item);
        if (error) {
            const key = error === 'required' ? 'nameRequired' : error === 'invalid' ? 'nameInvalid' : 'nameExists';
            this.renameError.set(this.format(this.labelOf(key), newName));
            return;
        }
        await this.rename(item, newName, focus);
    }

    /**
     * Renames an entry through the provider.
     * @group Method
     */
    async rename(item: FileManagerItem, newName: string, focus = true): Promise<void> {
        const provider = this.activeProvider();
        if (!provider?.rename || !this.can().rename) return;
        if (!this.before(this.onBeforeRename, { item, newName })) return this.cancelRename(focus);
        this.committing = true;
        try {
            const renamed = await provider.rename(item, newName);
            const path = (renamed as FileManagerItem | undefined)?.path ?? fileManagerNormalizePath(`${fileManagerParentPath(item.path)}/${newName}`);
            this.renamingPath.set(null);
            this.onRename.emit({ item, newName });
            this.announce(this.format(this.labelOf('renamed'), item.name, newName));
            this.selection.set([]);
            this.pendingFocus = focus ? { path } : null;
            if (!focus) this.focusedPath.set(path);
            if (item.type === 'folder') this.refreshTreePaths([fileManagerParentPath(item.path)]);
            this.refresh();
        } catch (error) {
            this.fail('rename', error);
        } finally {
            this.committing = false;
        }
    }

    /**
     * Ends the inline rename without changing the name.
     * @group Method
     */
    cancelRename(focus = true): void {
        if (!this.renamingPath()) return;
        this.renamingPath.set(null);
        this.renameError.set(null);
        if (focus) this.focusContent();
    }

    /**
     * Deletes entries, the selected ones by default, after `onBeforeDelete` and the confirmation.
     * @group Method
     */
    delete(items: FileManagerItem[] = this.selection()): void {
        const provider = this.activeProvider();
        const targets = items.filter((item) => !item.readonly);
        if (!provider?.delete || !this.can().delete || !targets.length) return;
        if (!this.before(this.onBeforeDelete, { items: targets })) return;
        if (!this.confirmDelete()) {
            this.deleteNow(targets);
            return;
        }
        this.confirmationService.confirm({
            key: this.confirmKey,
            header: this.labelOf('deleteHeader'),
            message: targets.length === 1 ? this.format(this.labelOf('deleteMessageOne'), targets[0].name) : this.countMessage('deleteMessage', targets.length),
            acceptLabel: this.labelOf('delete'),
            rejectLabel: this.labelOf('cancel'),
            acceptButtonProps: { severity: 'danger' },
            rejectButtonProps: { severity: 'secondary', outlined: true },
            defaultFocus: 'reject',
            accept: () => this.deleteNow(targets),
            reject: () => this.focusContent()
        });
    }

    /**
     * Deletes entries through the provider, with no event nor confirmation.
     * @group Method
     */
    async deleteNow(items: FileManagerItem[]): Promise<void> {
        const provider = this.activeProvider();
        if (!provider?.delete) return;
        const indexes = items.map((item) => this.indexOf(item)).filter((index) => index >= 0);
        const first = indexes.length ? Math.min(...indexes) : 0;
        try {
            await provider.delete(items);
            const deleted = new Set(items.map((item) => item.path));
            this.selection.set(this.selection().filter((item) => !deleted.has(item.path)));
            if (this.clipboard()) this.clipboard.set(null);
            this.onDelete.emit({ items });
            this.announce(items.length === 1 ? this.format(this.labelOf('deletedOne'), items[0].name) : this.countMessage('deleted', items.length));
            const remaining = this.viewItems().filter((item) => !deleted.has(item.path));
            this.pendingFocus = { path: remaining[Math.min(first, remaining.length - 1)]?.path, index: first };
            this.refreshTreePaths(items.filter((item) => item.type === 'folder').map((item) => fileManagerParentPath(item.path)));
            this.refresh();
        } catch (error) {
            this.fail('delete', error);
            this.focusContent();
        }
    }

    /**
     * Puts entries, the selected ones by default, in the internal clipboard to move them with `paste()`.
     * @group Method
     */
    cut(items: FileManagerItem[] = this.selection()): void {
        const writable = items.filter((item) => !item.readonly);
        if (!this.can().move || !writable.length) return;
        this.clipboard.set({ mode: 'cut', items: writable });
        this.announce(this.countMessage('cutDone', writable.length, { 0: this.countText(writable.length), items: this.countText(writable.length) }));
    }

    /**
     * Puts entries, the selected ones by default, in the internal clipboard to copy them with `paste()`.
     * @group Method
     */
    copy(items: FileManagerItem[] = this.selection()): void {
        if (!this.can().copy || !items.length) return;
        this.clipboard.set({ mode: 'copy', items: [...items] });
        this.announce(this.countMessage('copyDone', items.length, { 0: this.countText(items.length), items: this.countText(items.length) }));
    }

    /**
     * Moves or copies the entries of the internal clipboard into a folder, the folder shown by default.
     * @group Method
     */
    async paste(targetPath: string = this.pasteTarget()): Promise<void> {
        const clip = this.clipboard();
        if (!clip) return;
        const done = await this.transfer(clip.mode === 'cut' ? 'move' : 'copy', clip.items, targetPath);
        if (done && clip.mode === 'cut') this.clipboard.set(null);
    }

    /**
     * Moves entries into a folder through the provider, after `onBeforeMove`.
     * @group Method
     */
    move(items: FileManagerItem[], targetPath: string): Promise<boolean> {
        return this.transfer('move', items, targetPath);
    }

    /**
     * Copies entries into a folder through the provider, after `onBeforeCopy`.
     * @group Method
     */
    copyTo(items: FileManagerItem[], targetPath: string): Promise<boolean> {
        return this.transfer('copy', items, targetPath);
    }

    private async transfer(mode: 'move' | 'copy', items: FileManagerItem[], targetPath: string): Promise<boolean> {
        const provider = this.activeProvider();
        const run = mode === 'move' ? provider?.move : provider?.copy;
        if (!provider || !run || !this.can()[mode]) return false;
        const target = fileManagerNormalizePath(targetPath);
        if (!fileManagerCanDrop(items, target, mode)) {
            this.announce(this.labelOf('dropNotAllowed'));
            return false;
        }
        if (!this.before(mode === 'move' ? this.onBeforeMove : this.onBeforeCopy, { items, targetPath: target })) return false;
        try {
            await run.call(provider, items, target);
            const event = { items, targetPath: target };
            mode === 'move' ? this.onMove.emit(event) : this.onCopy.emit(event);
            const folder = target === '/' ? this.labelOf('root') : fileManagerBaseName(target);
            const one = mode === 'move' ? 'movedOne' : 'copiedOne';
            const many = mode === 'move' ? 'moved' : 'copied';
            this.announce(items.length === 1 ? this.format(this.labelOf(one), items[0].name, folder) : this.countMessage(many, items.length, { 1: folder, folder }));
            if (mode === 'move') {
                const moved = new Set(items.map((item) => item.path));
                this.selection.set(this.selection().filter((item) => !moved.has(item.path)));
            }
            const folders = items.filter((item) => item.type === 'folder');
            this.refreshTreePaths([target, ...(mode === 'move' ? folders.map((item) => fileManagerParentPath(item.path)) : [])]);
            if (folders.length) {
                const node = this.findTreeNode(target);
                if (node && !node.children) this.loadTreeChildren(target);
            }
            this.refresh();
            return true;
        } catch (error) {
            this.fail(mode, error);
            return false;
        }
    }

    /**
     * Opens the file dialog of the browser to upload files into the folder shown.
     * @group Method
     */
    openUploadDialog(): void {
        if (!this.can().upload || this.searching()) return;
        const input = this.fileInput()?.nativeElement;
        if (!input) return;
        input.value = '';
        input.click();
    }

    onFileInputChange(event: Event) {
        const input = event.target as HTMLInputElement;
        const files = Array.from(input.files ?? []);
        input.value = '';
        if (files.length) this.upload(files);
    }

    /**
     * Uploads files into a folder, the folder shown by default, after `onBeforeUpload`; the status bar shows their progress.
     * @group Method
     */
    async upload(files: File[], targetPath: string = this.currentPath()): Promise<void> {
        const provider = this.activeProvider();
        if (!provider?.upload || !this.can().upload || !files.length) return;
        const target = fileManagerNormalizePath(targetPath);
        if (!this.before(this.onBeforeUpload, { files, targetPath: target })) return;
        const folder = target === '/' ? this.labelOf('root') : fileManagerBaseName(target);
        this.announce(this.countMessage('uploadStarted', files.length, { 1: folder, folder }));
        const results = await Promise.all(files.map((file) => this.uploadOne(provider, file, target)));
        if (this.destroyed) return;
        if (results.some(Boolean)) {
            const uploaded = files.filter((_, index) => results[index]);
            if (uploaded.length === 1) this.announce(this.format(this.labelOf('uploaded'), uploaded[0].name));
            else if (uploaded.length > 1) {
                const names = uploaded.map((file) => file.name);
                this.announce(this.format(this.labelOf('uploaded'), isEnglishLocale(this.pluralLocale()) ? names.join(', ') : formatList(names, this.pluralLocale())));
            }
            if (target === this.currentPath() || fileManagerIsWithin(target, this.currentPath())) this.refresh();
        }
    }

    private uploadOne(provider: FileManagerProvider, file: File, targetPath: string): Promise<boolean> {
        const id = uuid('pn_fm_upload_');
        const controller = new AbortController();
        this.uploadControllers.set(id, controller);
        this.uploads.update((list) => [...list, { id, file, targetPath, loaded: 0, total: file.size, percent: 0, status: 'uploading' }]);
        let lastQuarter = 0;
        const update = (patch: Partial<FileManagerUploadState>) => this.uploads.update((list) => list.map((upload) => (upload.id === id ? { ...upload, ...patch } : upload)));
        const onProgress = (progress: FileManagerUploadProgress) => {
            const total = progress.total || file.size || 1;
            const percent = Math.min(100, Math.round((progress.loaded / total) * 100));
            update({ loaded: progress.loaded, total, percent });
            const quarter = Math.floor(percent / 25);
            if (quarter > lastQuarter && percent < 100) {
                lastQuarter = quarter;
                this.announce(this.format(this.labelOf('uploadProgress'), file.name, percent));
            }
        };
        const finish = (status: FileManagerUploadState['status']) => {
            this.uploadControllers.delete(id);
            update({ status, ...(status === 'done' ? { percent: 100 } : {}) });
            const timer = setTimeout(
                () => {
                    this.uploadTimers.delete(timer);
                    this.uploads.update((list) => list.filter((upload) => upload.id !== id));
                },
                status === 'done' ? 2500 : 6000
            );
            this.uploadTimers.add(timer);
        };

        return new Promise<boolean>((resolve) => {
            let result: ReturnType<NonNullable<FileManagerProvider['upload']>>;
            try {
                result = provider.upload!(file, targetPath, { signal: controller.signal, onProgress });
            } catch (error) {
                result = Promise.reject(error);
            }
            const done = (item?: FileManagerItem | void) => {
                finish('done');
                this.onUpload.emit({ file, targetPath, item: item || undefined });
                resolve(true);
            };
            const failed = (error: unknown) => {
                if (controller.signal.aborted || isAbort(error)) {
                    finish('canceled');
                    this.announce(this.format(this.labelOf('uploadCanceled'), file.name));
                } else {
                    finish('error');
                    this.onError.emit({ operation: 'upload', error });
                    this.announce(this.format(this.labelOf('uploadFailed'), file.name));
                }
                resolve(false);
            };
            if (isObservable(result)) {
                let settled = false;
                const subscription = result.subscribe({
                    next: (progress: FileManagerUploadProgress) => progress && typeof progress.loaded === 'number' && onProgress(progress),
                    error: (error: unknown) => {
                        settled = true;
                        failed(error);
                    },
                    complete: () => {
                        settled = true;
                        done();
                    }
                });
                controller.signal.addEventListener('abort', () => {
                    if (settled) return;
                    settled = true;
                    subscription.unsubscribe();
                    failed(new DOMException('Aborted', 'AbortError'));
                });
            } else {
                Promise.resolve(result as Promise<FileManagerItem | void>).then(done, failed);
            }
        });
    }

    /**
     * Cancels an upload in progress.
     * @param {string} id - The id of the upload, from `uploads()`.
     * @group Method
     */
    cancelUpload(id: string): void {
        this.uploadControllers.get(id)?.abort();
    }

    /**
     * Downloads a file: the provider gives a URL or a Blob, which the browser saves.
     * @group Method
     */
    async download(item: FileManagerItem): Promise<void> {
        const provider = this.activeProvider();
        if (!provider?.download || item.type !== 'file') return;
        if (!this.before(this.onBeforeDownload, { item })) return;
        try {
            const content = await provider.download(item);
            if (isPlatformBrowser(this.platformId)) this.saveFile(content, item.name);
            this.onDownload.emit({ item });
        } catch (error) {
            this.fail('download', error);
        }
    }

    private saveFile(content: string | Blob, name: string) {
        const url = typeof content === 'string' ? content : URL.createObjectURL(content);
        const link = this.document.createElement('a');
        link.href = url;
        link.download = name;
        link.rel = 'noopener';
        link.style.display = 'none';
        this.document.body.appendChild(link);
        link.click();
        link.remove();
        if (typeof content !== 'string') setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    /******************** Drag and drop ********************/

    onItemDragStart(event: DragEvent, item: FileManagerItem) {
        if (!this.canDrag(item)) {
            event.preventDefault();
            return;
        }
        if (!this.isSelected(item)) {
            this.selection.set([item]);
            this.anchorPath = item.path;
        }
        this.focusedPath.set(item.path);
        this.dragItems = [...this.selection()];
        const transfer = event.dataTransfer;
        if (transfer) {
            const can = this.can();
            transfer.effectAllowed = can.move && can.copy ? 'copyMove' : can.move ? 'move' : 'copy';
            transfer.setData('text/plain', this.dragItems.map((dragged) => dragged.name).join('\n'));
        }
    }

    onItemDragOver(event: DragEvent, item: FileManagerItem) {
        if (item.type === 'folder') this.onTargetDragOver(event, item.path, 'item:' + item.path);
    }

    onItemDrop(event: DragEvent, item: FileManagerItem) {
        if (item.type === 'folder') this.onTargetDrop(event, item.path);
    }

    onDragEnd() {
        this.dragItems = null;
        this.dropTarget.set(null);
    }

    /** What a drop does here: `move` or `copy` for entries dragged inside the component, `upload` for files from the desktop, or null. */
    dropMode(event: DragEvent): 'move' | 'copy' | 'upload' | null {
        const can = this.can();
        if (this.dragItems) {
            const copy = event.ctrlKey || event.altKey || event.metaKey;
            if (copy && can.copy) return 'copy';
            if (can.move && !this.dragItems.some((item) => item.readonly)) return 'move';
            return can.copy ? 'copy' : null;
        }
        const types = Array.from(event.dataTransfer?.types ?? []);
        return types.includes('Files') && can.upload ? 'upload' : null;
    }

    onTargetDragOver(event: DragEvent, targetPath: string, key: string) {
        if (key === 'content' && this.searching()) return;
        const mode = this.dropMode(event);
        if (!mode) return;
        if (mode !== 'upload' && !fileManagerCanDrop(this.dragItems!, targetPath, mode)) {
            event.stopPropagation();
            if (event.dataTransfer) event.dataTransfer.dropEffect = 'none';
            if (this.dropTarget() === key) this.dropTarget.set(null);
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (event.dataTransfer) event.dataTransfer.dropEffect = mode === 'move' ? 'move' : 'copy';
        if (this.dropTarget() !== key) this.dropTarget.set(key);
    }

    onTargetDragLeave(event: DragEvent, key: string) {
        const related = event.relatedTarget as Node | null;
        if (related && (event.currentTarget as HTMLElement).contains(related)) return;
        if (this.dropTarget() === key) this.dropTarget.set(null);
    }

    onTargetDrop(event: DragEvent, targetPath: string) {
        const mode = this.dropMode(event);
        this.dropTarget.set(null);
        if (!mode) return;
        event.preventDefault();
        event.stopPropagation();
        if (mode === 'upload') {
            const files = Array.from(event.dataTransfer?.files ?? []);
            if (files.length) this.upload(files, targetPath);
            return;
        }
        const items = this.dragItems ?? [];
        this.dragItems = null;
        this.transfer(mode, items, targetPath);
    }

    /******************** Thumbnails and details ********************/

    private async loadThumbnails(items: FileManagerItem[]) {
        const provider = this.activeProvider();
        if (!provider?.getThumbnail) return;
        const known = this.thumbnails();
        const missing = items.filter((item) => !known.has(item.path));
        if (!missing.length) return;
        const next = new Map(known);
        missing.forEach((item) => next.set(item.path, null));
        this.thumbnails.set(next);
        await Promise.all(
            missing.map(async (item) => {
                try {
                    const url = await provider.getThumbnail!(item);
                    if (url && !this.destroyed) this.thumbnails.update((map) => new Map(map).set(item.path, url));
                } catch {
                    // No thumbnail: the icon stays.
                }
            })
        );
    }

    private detailsToken = 0;

    private async loadDetails(item: FileManagerItem | null, provider: FileManagerProvider | null) {
        const token = ++this.detailsToken;
        this.previewDetails.set([]);
        if (!item || !provider?.getDetails) return;
        try {
            const details = await provider.getDetails(item);
            if (token === this.detailsToken && !this.destroyed) this.previewDetails.set(details ?? []);
        } catch (error) {
            if (token === this.detailsToken) this.onError.emit({ operation: 'details', error });
        }
    }

    /******************** Layout ********************/

    private observeSize() {
        if (!isPlatformBrowser(this.platformId) || typeof ResizeObserver === 'undefined') return;
        const update = (width: number) => {
            if (!width) return;
            const compact = width < this.breakpoint();
            if (compact !== this.compact()) {
                this.compact.set(compact);
                if (!compact) this.drawerVisible.set(false);
            }
        };
        update(this.$el.getBoundingClientRect().width);
        this.resizeObserver = new ResizeObserver((entries) => update(entries[0]?.contentRect.width ?? 0));
        this.resizeObserver.observe(this.$el);
    }

    /******************** Announcements ********************/

    private announce(text: string) {
        // The same text twice is still read: a no-break space makes the second one different.
        this.announcement.set(this.announcement() === text ? `${text} ` : text);
    }
}

@NgModule({
    imports: [FileManager, SharedModule],
    exports: [FileManager, SharedModule]
})
export class FileManagerModule {}
