export const style = /*css*/ `
    .p-filemanager {
        display: flex;
        flex-direction: column;
        height: dt('filemanager.root.height');
        min-height: 0;
        min-width: 0;
        background: dt('filemanager.root.background');
        border: 1px solid dt('filemanager.root.border.color');
        border-radius: dt('filemanager.root.border.radius');
        color: dt('filemanager.root.color');
        overflow: hidden;
    }

    .p-filemanager-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('filemanager.toolbar.gap');
        padding: dt('filemanager.toolbar.padding');
        background: dt('filemanager.toolbar.background');
        border-block-end: 1px solid dt('filemanager.toolbar.border.color');
    }

    .p-filemanager-toolbar-group {
        display: flex;
        align-items: center;
        gap: 0.125rem;
        padding-inline-end: dt('filemanager.toolbar.gap');
        border-inline-end: 1px solid dt('filemanager.toolbar.border.color');
    }

    .p-filemanager-toolbar-group:last-child {
        border-inline-end: 0;
        padding-inline-end: 0;
    }

    .p-filemanager-toolbar-spacer {
        flex: 1 1 0;
    }

    .p-filemanager-icon {
        flex-shrink: 0;
    }

    .p-filemanager-search {
        position: relative;
        display: flex;
        align-items: center;
        flex: 0 1 dt('filemanager.search.width');
        min-width: 8rem;
    }

    .p-filemanager-search-icon {
        position: absolute;
        inset-inline-start: 0.625rem;
        color: dt('filemanager.search.placeholder.color');
        pointer-events: none;
    }

    .p-filemanager-search-input {
        width: 100%;
        font: inherit;
        font-size: 0.875rem;
        color: dt('filemanager.search.color');
        background: dt('filemanager.search.background');
        border: 1px solid dt('filemanager.search.border.color');
        border-radius: dt('filemanager.search.border.radius');
        padding: dt('filemanager.search.padding');
        padding-inline-start: 2rem;
        padding-inline-end: 2rem;
        outline: 0 none;
        transition: border-color dt('filemanager.root.transition.duration');
    }

    .p-filemanager-search-input::placeholder {
        color: dt('filemanager.search.placeholder.color');
    }

    .p-filemanager-search-input::-webkit-search-cancel-button {
        display: none;
    }

    .p-filemanager-search-input:focus-visible {
        border-color: dt('filemanager.search.focus.border.color');
        outline: dt('filemanager.item.focus.ring.width') dt('filemanager.item.focus.ring.style') dt('filemanager.item.focus.ring.color');
        outline-offset: 0;
    }

    .p-filemanager-search-clear {
        position: absolute;
        inset-inline-end: 0.25rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.5rem;
        height: 1.5rem;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: transparent;
        color: dt('filemanager.search.placeholder.color');
        cursor: pointer;
    }

    .p-filemanager-search-clear:hover {
        background: dt('filemanager.item.hover.background');
        color: dt('filemanager.search.color');
    }

    .p-filemanager-sort-select {
        font: inherit;
        font-size: 0.875rem;
        color: dt('filemanager.search.color');
        background: dt('filemanager.search.background');
        border: 1px solid dt('filemanager.search.border.color');
        border-radius: dt('filemanager.search.border.radius');
        padding: 0.25rem 0.375rem;
        max-width: 8rem;
    }

    .p-filemanager-search-clear:focus-visible,
    .p-filemanager-sort-select:focus-visible,
    .p-filemanager-sort-button:focus-visible,
    .p-filemanager-upload-cancel:focus-visible {
        outline: dt('filemanager.item.focus.ring.width') dt('filemanager.item.focus.ring.style') dt('filemanager.item.focus.ring.color');
        outline-offset: 1px;
    }

    .p-filemanager-breadcrumb.p-breadcrumb {
        padding: dt('filemanager.breadcrumb.padding');
        border-block-end: 1px solid dt('filemanager.breadcrumb.border.color');
        border-radius: 0;
        overflow-x: auto;
    }

    .p-filemanager-body {
        display: flex;
        flex: 1 1 auto;
        min-height: 0;
        min-width: 0;
    }

    .p-filemanager-splitter.p-splitter {
        flex: 1 1 auto;
        min-width: 0;
        border: 0;
        border-radius: 0;
    }

    .p-filemanager-splitter .p-splitterpanel {
        min-width: 0;
        min-height: 0;
        overflow: hidden;
    }

    .p-filemanager-tree.p-tree {
        height: 100%;
        overflow: auto;
        padding: dt('filemanager.tree.padding');
        background: dt('filemanager.tree.background');
        border-radius: 0;
    }

    .p-filemanager-tree-label {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        min-width: 0;
        white-space: nowrap;
        border-radius: dt('filemanager.item.border.radius');
    }

    .p-filemanager-tree-label .p-filemanager-icon {
        color: dt('filemanager.item.icon.folder.color');
    }

    .p-filemanager-main {
        display: flex;
        flex: 1 1 auto;
        height: 100%;
        min-width: 0;
        min-height: 0;
    }

    .p-filemanager-content {
        position: relative;
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        background: dt('filemanager.content.background');
    }

    .p-filemanager-content.p-filemanager-drop-target {
        outline: 2px dashed dt('filemanager.drop.target.border.color');
        outline-offset: -4px;
    }

    .p-filemanager-loading,
    .p-filemanager-empty-message {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: dt('filemanager.empty.message.gap');
        flex: 1 1 auto;
        padding: dt('filemanager.empty.message.padding');
        color: dt('filemanager.empty.message.color');
        text-align: center;
    }

    .p-filemanager-empty-message:focus-visible,
    .p-filemanager-list:focus-visible {
        outline: dt('filemanager.item.focus.ring.width') dt('filemanager.item.focus.ring.style') dt('filemanager.item.focus.ring.color');
        outline-offset: -2px;
    }

    .p-filemanager-table {
        flex: 1 1 auto;
        min-height: 0;
        display: flex;
        flex-direction: column;
    }

    .p-filemanager-table .p-datatable-table:focus-visible {
        outline: dt('filemanager.item.focus.ring.width') dt('filemanager.item.focus.ring.style') dt('filemanager.item.focus.ring.color');
        outline-offset: -2px;
    }

    .p-filemanager-table .p-datatable-table {
        table-layout: fixed;
    }

    .p-filemanager-header-cell {
        white-space: nowrap;
    }

    .p-filemanager-column-name {
        width: 46%;
    }

    .p-filemanager-column-size {
        width: 14%;
    }

    .p-filemanager-column-type {
        width: 16%;
    }

    .p-filemanager-column-modified {
        width: 24%;
    }

    .p-filemanager-sort-button {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0;
        border: 0;
        background: transparent;
        font: inherit;
        font-weight: inherit;
        color: inherit;
        cursor: pointer;
    }

    .p-filemanager-row {
        cursor: default;
        user-select: none;
    }

    .p-filemanager-row > td {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .p-filemanager-cell {
        color: dt('filemanager.item.icon.color');
        font-size: 0.875rem;
    }

    .p-filemanager-name-cell {
        display: flex;
        align-items: center;
        gap: dt('filemanager.item.gap');
        min-width: 0;
    }

    .p-filemanager-row:hover > td,
    .p-filemanager-item:hover {
        background: dt('filemanager.item.hover.background');
    }

    .p-filemanager-row.p-filemanager-item-selected > td,
    .p-filemanager-item.p-filemanager-item-selected {
        background: dt('filemanager.item.selected.background');
        color: dt('filemanager.item.selected.color');
    }

    .p-filemanager-row.p-filemanager-item-selected .p-filemanager-cell,
    .p-filemanager-item.p-filemanager-item-selected .p-filemanager-item-meta,
    .p-filemanager-item.p-filemanager-item-selected .p-filemanager-item-location {
        color: dt('filemanager.item.selected.color');
    }

    .p-filemanager-content:focus-within .p-filemanager-item-focused,
    .p-filemanager-content:focus-within .p-filemanager-row.p-filemanager-item-focused > td:first-child {
        outline: dt('filemanager.item.focus.ring.width') dt('filemanager.item.focus.ring.style') dt('filemanager.item.focus.ring.color');
        outline-offset: dt('filemanager.item.focus.ring.offset');
    }

    .p-filemanager-content:focus-within .p-filemanager-row.p-filemanager-item-focused > td {
        box-shadow: inset 0 2px 0 dt('filemanager.item.focus.ring.color'), inset 0 -2px 0 dt('filemanager.item.focus.ring.color');
    }

    .p-filemanager-content:focus-within .p-filemanager-row.p-filemanager-item-focused > td:first-child {
        outline: 0 none;
        box-shadow: inset 2px 2px 0 dt('filemanager.item.focus.ring.color'), inset 0 -2px 0 dt('filemanager.item.focus.ring.color');
    }

    .p-filemanager-content:focus-within .p-filemanager-row.p-filemanager-item-focused > td:last-child {
        box-shadow: inset -2px 2px 0 dt('filemanager.item.focus.ring.color'), inset 0 -2px 0 dt('filemanager.item.focus.ring.color');
    }

    .p-filemanager-item-cut {
        opacity: dt('filemanager.item.cut.opacity');
    }

    .p-filemanager-row.p-filemanager-drop-target > td,
    .p-filemanager-item.p-filemanager-drop-target,
    .p-filemanager-tree-label.p-filemanager-drop-target {
        background: dt('filemanager.drop.target.background');
        box-shadow: inset 0 0 0 2px dt('filemanager.drop.target.border.color');
    }

    .p-filemanager-list {
        flex: 1 1 auto;
        min-height: 0;
        overflow: auto;
        padding: dt('filemanager.content.padding');
        outline: 0 none;
    }

    .p-filemanager-list-list {
        display: flex;
        flex-direction: column;
        gap: 1px;
    }

    .p-filemanager-list-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(dt('filemanager.grid.item.width'), 1fr));
        align-content: start;
        gap: dt('filemanager.grid.gap');
    }

    .p-filemanager-item {
        display: flex;
        align-items: center;
        gap: dt('filemanager.item.gap');
        padding: dt('filemanager.item.padding');
        border-radius: dt('filemanager.item.border.radius');
        min-width: 0;
        cursor: default;
        user-select: none;
        content-visibility: auto;
        contain-intrinsic-size: auto 2.5rem;
    }

    .p-filemanager-list-list .p-filemanager-item {
        flex-wrap: wrap;
        row-gap: 0;
    }

    .p-filemanager-list-grid .p-filemanager-item {
        flex-direction: column;
        justify-content: flex-start;
        text-align: center;
        padding: 0.5rem 0.375rem;
        contain-intrinsic-size: auto 7rem;
    }

    .p-filemanager-item-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        color: dt('filemanager.item.icon.color');
    }

    .p-filemanager-item-icon-folder {
        color: dt('filemanager.item.icon.folder.color');
    }

    .p-filemanager-item-icon-image {
        color: dt('filemanager.item.icon.image.color');
    }

    .p-filemanager-list-grid .p-filemanager-item-icon {
        width: dt('filemanager.grid.thumbnail.size');
        height: dt('filemanager.grid.thumbnail.size');
    }

    .p-filemanager-thumbnail {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: dt('filemanager.item.border.radius');
    }

    .p-filemanager-item-name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .p-filemanager-list-list .p-filemanager-item-name {
        flex: 1 1 0;
    }

    .p-filemanager-list-grid .p-filemanager-item-name {
        width: 100%;
        white-space: normal;
        overflow-wrap: anywhere;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        font-size: 0.875rem;
    }

    .p-filemanager-item-location {
        display: block;
        font-size: 0.75rem;
        color: dt('filemanager.item.icon.color');
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .p-filemanager-item-meta {
        font-size: 0.75rem;
        color: dt('filemanager.item.icon.color');
        white-space: nowrap;
    }

    .p-filemanager-rename {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
        flex: 1 1 auto;
        min-width: 0;
    }

    .p-filemanager-list-grid .p-filemanager-rename {
        width: 100%;
    }

    .p-filemanager-rename-input {
        width: 100%;
        min-width: 0;
        font: inherit;
        font-size: 0.875rem;
        color: dt('filemanager.search.color');
        background: dt('filemanager.search.background');
        border: 1px solid dt('filemanager.search.focus.border.color');
        border-radius: dt('filemanager.search.border.radius');
        padding: 0.125rem 0.375rem;
        outline: 0 none;
    }

    .p-filemanager-rename-input[aria-invalid='true'] {
        border-color: dt('filemanager.error.color');
    }

    .p-filemanager-rename-error {
        font-size: 0.75rem;
        color: dt('filemanager.error.color');
        white-space: normal;
    }

    .p-filemanager-preview {
        display: flex;
        flex-direction: column;
        gap: dt('filemanager.preview.gap');
        flex: 0 0 dt('filemanager.preview.width');
        width: dt('filemanager.preview.width');
        padding: dt('filemanager.preview.padding');
        background: dt('filemanager.preview.background');
        border-inline-start: 1px solid dt('filemanager.preview.border.color');
        overflow: auto;
    }

    .p-filemanager-preview-media {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 6rem;
        color: dt('filemanager.item.icon.color');
    }

    .p-filemanager-preview-media .p-filemanager-icon-folder {
        color: dt('filemanager.item.icon.folder.color');
    }

    .p-filemanager-preview-image {
        max-width: 100%;
        max-height: 10rem;
        object-fit: contain;
        border-radius: dt('filemanager.item.border.radius');
    }

    .p-filemanager-preview-title {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
        overflow-wrap: anywhere;
    }

    .p-filemanager-preview-details {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 0.375rem 0.75rem;
        margin: 0;
        font-size: 0.875rem;
    }

    .p-filemanager-preview-details dt {
        color: dt('filemanager.item.icon.color');
    }

    .p-filemanager-preview-details dd {
        margin: 0;
        overflow-wrap: anywhere;
    }

    .p-filemanager-preview-empty {
        margin: 0;
        color: dt('filemanager.empty.message.color');
        font-size: 0.875rem;
    }

    .p-filemanager-status-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.25rem dt('filemanager.status.bar.gap');
        padding: dt('filemanager.status.bar.padding');
        background: dt('filemanager.status.bar.background');
        border-block-start: 1px solid dt('filemanager.status.bar.border.color');
        color: dt('filemanager.status.bar.color');
        font-size: dt('filemanager.status.bar.font.size');
        min-height: 2rem;
    }

    .p-filemanager-uploads {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem 1rem;
        list-style: none;
        margin: 0;
        padding: 0;
        margin-inline-start: auto;
        min-width: 0;
    }

    .p-filemanager-upload {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        min-width: 0;
    }

    .p-filemanager-upload-name {
        max-width: 10rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .p-filemanager-upload-error .p-filemanager-upload-name {
        color: dt('filemanager.error.color');
    }

    .p-filemanager-upload-bar {
        position: relative;
        width: 5rem;
        height: dt('filemanager.upload.bar.height');
        border-radius: 999px;
        background: dt('filemanager.upload.bar.background');
        overflow: hidden;
    }

    .p-filemanager-upload-value {
        position: absolute;
        inset-block: 0;
        inset-inline-start: 0;
        background: dt('filemanager.upload.bar.value.background');
        transition: width dt('filemanager.root.transition.duration');
    }

    .p-filemanager-upload-cancel {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.5rem;
        height: 1.5rem;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: transparent;
        color: inherit;
        cursor: pointer;
    }

    .p-filemanager-upload-cancel:hover {
        background: dt('filemanager.item.hover.background');
    }

    .p-filemanager-compact .p-filemanager-toolbar-group {
        border-inline-end: 0;
        padding-inline-end: 0;
    }

    .p-filemanager-compact .p-filemanager-search {
        order: 10;
        flex: 1 1 100%;
    }

    .p-filemanager-compact .p-filemanager-toolbar-spacer {
        display: none;
    }

    @media (prefers-reduced-motion: reduce) {
        .p-filemanager-search-input,
        .p-filemanager-upload-value {
            transition: none;
        }
    }
`;
