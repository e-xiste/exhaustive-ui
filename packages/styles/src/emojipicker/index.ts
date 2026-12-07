export const style = /*css*/ `
    .p-emojipicker {
        position: relative;
        display: inline-flex;
        flex-direction: column;
        max-width: 100%;
        background: dt('emojipicker.background');
        color: dt('emojipicker.color');
        border: 1px solid dt('emojipicker.border.color');
        border-radius: dt('emojipicker.border.radius');
        overflow: hidden;
    }

    .p-emojipicker-header {
        display: flex;
        align-items: center;
        gap: dt('emojipicker.header.gap');
        padding: dt('emojipicker.header.padding');
    }

    .p-emojipicker-search {
        position: relative;
        display: flex;
        align-items: center;
        flex: 1 1 auto;
        min-width: 0;
    }

    .p-emojipicker-search-icon {
        position: absolute;
        inset-inline-start: dt('form.field.padding.x');
        color: dt('emojipicker.header.icon.color');
        pointer-events: none;
    }

    .p-emojipicker-search .p-emojipicker-search-input {
        padding-inline-start: calc(dt('form.field.padding.x') * 2 + 1rem);
        padding-inline-end: calc(dt('form.field.padding.x') * 2 + 1rem);
    }

    .p-emojipicker-search-input::-webkit-search-cancel-button {
        appearance: none;
    }

    .p-emojipicker-clear-button,
    .p-emojipicker-skin-tone-button,
    .p-emojipicker-skin-tone,
    .p-emojipicker-tab {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        margin: 0;
        padding: 0;
        border: 0 none;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
        user-select: none;
        transition:
            background dt('emojipicker.transition.duration'),
            color dt('emojipicker.transition.duration'),
            box-shadow dt('emojipicker.transition.duration'),
            outline-color dt('emojipicker.transition.duration');
    }

    .p-emojipicker-clear-button {
        position: absolute;
        inset-inline-end: calc(dt('form.field.padding.x') / 2);
        width: 1.75rem;
        height: 1.75rem;
        border-radius: dt('emojipicker.tab.border.radius');
        color: dt('emojipicker.header.icon.color');
    }

    .p-emojipicker-clear-button:hover {
        background: dt('emojipicker.tab.hover.background');
        color: dt('emojipicker.tab.hover.color');
    }

    .p-emojipicker-skin-tone-button,
    .p-emojipicker-skin-tone {
        width: dt('emojipicker.skin.tone.size');
        height: dt('emojipicker.skin.tone.size');
        border-radius: dt('emojipicker.skin.tone.border.radius');
    }

    .p-emojipicker-skin-tone-button:hover,
    .p-emojipicker-skin-tone:hover {
        background: dt('emojipicker.skin.tone.hover.background');
    }

    .p-emojipicker-skin-tone-button[aria-expanded='true'] {
        background: dt('emojipicker.skin.tone.checked.background');
    }

    .p-emojipicker-skin-tones {
        display: flex;
        align-items: center;
        flex: 1 1 auto;
        gap: dt('emojipicker.skin.tones.gap');
    }

    .p-emojipicker-skin-tone-checked {
        background: dt('emojipicker.skin.tone.checked.background');
        box-shadow: inset 0 0 0 1px dt('emojipicker.skin.tone.checked.border.color');
    }

    .p-emojipicker-skin-tone .p-emojipicker-emoji,
    .p-emojipicker-skin-tone-button .p-emojipicker-emoji {
        font-size: dt('emojipicker.skin.tone.emoji.size');
    }

    .p-emojipicker-tab-list {
        display: flex;
        align-items: stretch;
        gap: dt('emojipicker.tab.list.gap');
        padding: dt('emojipicker.tab.list.padding');
        border-block-end: 1px solid dt('emojipicker.tab.list.border.color');
        overflow-x: auto;
        scrollbar-width: none;
    }

    .p-emojipicker-tab {
        width: dt('emojipicker.tab.size');
        height: dt('emojipicker.tab.size');
        border-radius: dt('emojipicker.tab.border.radius') dt('emojipicker.tab.border.radius') 0 0;
        color: dt('emojipicker.tab.color');
        box-shadow: inset 0 -2px 0 0 transparent;
    }

    .p-emojipicker-tab:hover {
        background: dt('emojipicker.tab.hover.background');
        color: dt('emojipicker.tab.hover.color');
    }

    .p-emojipicker-tab-selected,
    .p-emojipicker-tab-selected:hover {
        color: dt('emojipicker.tab.selected.color');
        box-shadow: inset 0 -2px 0 0 dt('emojipicker.tab.selected.border.color');
    }

    .p-emojipicker-tab-icon {
        width: dt('emojipicker.tab.icon.size');
        height: dt('emojipicker.tab.icon.size');
    }

    .p-emojipicker-clear-button:focus-visible,
    .p-emojipicker-skin-tone-button:focus-visible,
    .p-emojipicker-skin-tone:focus-visible,
    .p-emojipicker-tab:focus-visible {
        outline: dt('emojipicker.focus.ring.width') dt('emojipicker.focus.ring.style') dt('emojipicker.focus.ring.color');
        outline-offset: dt('emojipicker.focus.ring.offset');
        box-shadow: dt('emojipicker.focus.ring.shadow');
    }

    .p-emojipicker-viewport {
        position: relative;
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-gutter: stable;
        padding-inline: dt('emojipicker.viewport.padding');
    }

    .p-emojipicker-grid {
        position: relative;
        width: calc(var(--p-emojipicker-columns, 8) * dt('emojipicker.cell.size'));
    }

    .p-emojipicker-section {
        display: contents;
    }

    .p-emojipicker-heading {
        display: flex;
        align-items: center;
        height: dt('emojipicker.heading.height');
        padding: dt('emojipicker.heading.padding');
        font-size: dt('emojipicker.heading.font.size');
        font-weight: dt('emojipicker.heading.font.weight');
        color: dt('emojipicker.heading.color');
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        box-sizing: border-box;
    }

    .p-emojipicker-grid .p-emojipicker-heading,
    .p-emojipicker-row {
        position: absolute;
        inset-inline: 0;
    }

    .p-emojipicker-row {
        display: flex;
    }

    .p-emojipicker-cell {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: dt('emojipicker.cell.size');
        height: dt('emojipicker.cell.size');
        border-radius: dt('emojipicker.cell.border.radius');
        cursor: pointer;
        user-select: none;
        box-sizing: border-box;
        transition:
            background dt('emojipicker.transition.duration'),
            transform dt('emojipicker.transition.duration');
    }

    .p-emojipicker-cell:hover {
        background: dt('emojipicker.cell.hover.background');
    }

    .p-emojipicker-cell:focus-visible {
        outline: dt('emojipicker.cell.focus.ring.width') dt('emojipicker.cell.focus.ring.style') dt('emojipicker.cell.focus.ring.color');
        outline-offset: dt('emojipicker.cell.focus.ring.offset');
        box-shadow: dt('emojipicker.cell.focus.ring.shadow');
        background: dt('emojipicker.cell.focus.background');
    }

    .p-emojipicker-emoji {
        font-family: dt('emojipicker.emoji.font.family');
        font-size: dt('emojipicker.emoji.size');
        font-style: normal;
        font-weight: normal;
        line-height: 1;
        letter-spacing: 0;
    }

    .p-emojipicker-cell:active .p-emojipicker-emoji {
        transform: scale(0.88);
    }

    .p-emojipicker-loading-state,
    .p-emojipicker-empty-message {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: dt('emojipicker.empty.message.gap');
        box-sizing: border-box;
        min-height: 100%;
        width: calc(var(--p-emojipicker-columns, 8) * dt('emojipicker.cell.size'));
        padding: dt('emojipicker.empty.message.padding');
        color: dt('emojipicker.empty.message.color');
        text-align: center;
    }

    .p-emojipicker-loading-icon {
        width: 1.5rem;
        height: 1.5rem;
    }

    .p-emojipicker-preview {
        display: flex;
        align-items: center;
        gap: dt('emojipicker.preview.gap');
        min-height: dt('emojipicker.preview.height');
        padding: dt('emojipicker.preview.padding');
        border-block-start: 1px solid dt('emojipicker.preview.border.color');
        box-sizing: border-box;
    }

    .p-emojipicker-preview-emoji {
        flex: none;
        font-family: dt('emojipicker.emoji.font.family');
        font-size: dt('emojipicker.preview.emoji.size');
        line-height: 1;
    }

    .p-emojipicker-preview-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
    }

    .p-emojipicker-preview-label,
    .p-emojipicker-preview-shortcode {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .p-emojipicker-preview-label {
        color: dt('emojipicker.preview.label.color');
        font-size: dt('emojipicker.preview.label.font.size');
        font-weight: dt('emojipicker.preview.label.font.weight');
    }

    .p-emojipicker-preview-shortcode {
        color: dt('emojipicker.preview.shortcode.color');
        font-size: dt('emojipicker.preview.shortcode.font.size');
    }

    .p-emojipicker-probe {
        position: absolute;
        top: 0;
        inset-inline-start: 0;
        visibility: hidden;
        pointer-events: none;
        contain: layout;
    }

    .p-popover .p-emojipicker {
        border: 0 none;
        border-radius: 0;
    }

    @media (prefers-reduced-motion: reduce) {
        .p-emojipicker-cell,
        .p-emojipicker-tab {
            transition: none;
        }

        .p-emojipicker-cell:active .p-emojipicker-emoji {
            transform: none;
        }
    }
`;
