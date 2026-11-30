export const style = /*css*/ `
    .p-commandpalette-inline {
        display: flex;
        flex-direction: column;
        background: dt('commandpalette.background');
        color: dt('commandpalette.color');
        border: 1px solid dt('commandpalette.border.color');
        border-radius: dt('commandpalette.border.radius');
        overflow: hidden;
        transition: border-color dt('commandpalette.transition.duration');
    }

    .p-commandpalette-inline:focus-within {
        border-color: dt('commandpalette.focus.border.color');
    }

    .p-commandpalette-dialog {
        width: dt('commandpalette.dialog.width');
        max-width: calc(100vw - 2rem);
        overflow: hidden;
    }

    .p-dialog-mask .p-dialog.p-commandpalette-dialog {
        margin-top: dt('commandpalette.dialog.offset');
    }

    .p-commandpalette-panel {
        display: flex;
        flex-direction: column;
        min-height: 0;
        max-height: 100%;
    }

    .p-commandpalette-breadcrumb {
        padding: dt('commandpalette.breadcrumb.padding');
    }

    .p-commandpalette-breadcrumb-list {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('commandpalette.breadcrumb.gap');
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .p-commandpalette-breadcrumb-item {
        display: inline-flex;
        align-items: center;
        gap: dt('commandpalette.breadcrumb.gap');
        font-size: dt('commandpalette.breadcrumb.font.size');
    }

    .p-commandpalette-breadcrumb-button {
        appearance: none;
        background: transparent;
        border: 0 none;
        margin: 0;
        padding: dt('commandpalette.breadcrumb.item.padding');
        border-radius: dt('commandpalette.breadcrumb.item.border.radius');
        font: inherit;
        color: dt('commandpalette.breadcrumb.color');
        cursor: pointer;
        transition:
            background dt('commandpalette.transition.duration'),
            color dt('commandpalette.transition.duration');
    }

    .p-commandpalette-breadcrumb-button:hover {
        background: dt('commandpalette.breadcrumb.item.hover.background');
        color: dt('commandpalette.breadcrumb.current.color');
    }

    .p-commandpalette-breadcrumb-current {
        padding: dt('commandpalette.breadcrumb.item.padding');
        color: dt('commandpalette.breadcrumb.current.color');
        font-weight: dt('commandpalette.breadcrumb.current.font.weight');
    }

    .p-commandpalette-breadcrumb-separator {
        width: 0.75rem;
        height: 0.75rem;
        color: dt('commandpalette.breadcrumb.color');
    }

    .p-commandpalette-breadcrumb-separator:dir(rtl),
    .p-commandpalette-option-chevron:dir(rtl) {
        transform: scaleX(-1);
    }

    .p-commandpalette-search {
        display: flex;
        align-items: center;
        gap: dt('commandpalette.search.gap');
        padding: dt('commandpalette.search.padding');
        border-bottom: 1px solid dt('commandpalette.search.border.color');
    }

    .p-commandpalette-search-icon,
    .p-commandpalette-loader-icon {
        flex-shrink: 0;
        color: dt('commandpalette.search.icon.color');
    }

    .p-commandpalette-input {
        flex: 1 1 auto;
        min-width: 0;
        margin: 0;
        padding: 0;
        border: 0 none;
        outline: 0 none;
        background: transparent;
        color: dt('commandpalette.search.color');
        font-family: inherit;
        font-feature-settings: inherit;
        font-size: dt('commandpalette.search.font.size');
        line-height: 1.5;
        appearance: none;
    }

    .p-commandpalette-input::placeholder {
        color: dt('commandpalette.search.placeholder.color');
        opacity: 1;
    }

    .p-commandpalette-list-container {
        overflow: auto;
        min-height: 0;
    }

    .p-commandpalette-list {
        display: flex;
        flex-direction: column;
        gap: dt('commandpalette.list.gap');
        padding: dt('commandpalette.list.padding');
    }

    .p-commandpalette-group,
    .p-commandpalette-group-items {
        display: flex;
        flex-direction: column;
        gap: dt('commandpalette.list.gap');
    }

    .p-commandpalette-group-heading {
        display: flex;
        align-items: center;
        box-sizing: border-box;
        padding: dt('commandpalette.group.heading.padding');
        color: dt('commandpalette.group.heading.color');
        font-size: dt('commandpalette.group.heading.font.size');
        font-weight: dt('commandpalette.group.heading.font.weight');
    }

    .p-commandpalette-option {
        cursor: pointer;
        position: relative;
        display: flex;
        align-items: center;
        box-sizing: border-box;
        gap: dt('commandpalette.option.gap');
        padding: dt('commandpalette.option.padding');
        border-radius: dt('commandpalette.option.border.radius');
        color: dt('commandpalette.option.color');
        background: transparent;
        transition:
            background dt('commandpalette.transition.duration'),
            color dt('commandpalette.transition.duration');
    }

    .p-commandpalette-option.p-focus {
        background: dt('commandpalette.option.focus.background');
        color: dt('commandpalette.option.focus.color');
    }

    .p-commandpalette-option.p-disabled {
        cursor: default;
        opacity: dt('disabled.opacity');
    }

    .p-commandpalette-option-icon {
        flex-shrink: 0;
        color: dt('commandpalette.option.icon.color');
    }

    .p-commandpalette-option.p-focus .p-commandpalette-option-icon {
        color: dt('commandpalette.option.icon.focus.color');
    }

    .p-commandpalette-option-content {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-width: 0;
    }

    .p-commandpalette-option-label,
    .p-commandpalette-option-description {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .p-commandpalette-option-description {
        font-size: dt('commandpalette.option.description.font.size');
        color: dt('commandpalette.option.description.color');
    }

    .p-commandpalette-highlight {
        background: transparent;
        color: dt('commandpalette.highlight.color');
        font-weight: dt('commandpalette.highlight.font.weight');
        text-decoration: underline;
        text-decoration-thickness: 1px;
        text-underline-offset: 2px;
    }

    .p-commandpalette-option-shortcut {
        display: inline-flex;
        align-items: center;
        gap: dt('commandpalette.kbd.gap');
        flex-shrink: 0;
        margin-inline-start: auto;
    }

    .p-commandpalette-option-chevron {
        flex-shrink: 0;
        color: dt('commandpalette.option.icon.color');
    }

    .p-commandpalette-kbd {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        min-width: 1.5em;
        padding: dt('commandpalette.kbd.padding');
        border: 1px solid dt('commandpalette.kbd.border.color');
        border-radius: dt('commandpalette.kbd.border.radius');
        background: dt('commandpalette.kbd.background');
        color: dt('commandpalette.kbd.color');
        font-family: inherit;
        font-size: dt('commandpalette.kbd.font.size');
        line-height: 1.4;
    }

    .p-commandpalette-empty-message,
    .p-commandpalette-loader {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: dt('commandpalette.empty.message.padding');
        color: dt('commandpalette.empty.message.color');
    }

    .p-commandpalette-footer {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: dt('commandpalette.footer.gap');
        padding: dt('commandpalette.footer.padding');
        border-top: 1px solid dt('commandpalette.footer.border.color');
        color: dt('commandpalette.footer.color');
        font-size: dt('commandpalette.footer.font.size');
    }

    .p-commandpalette-hint {
        display: inline-flex;
        align-items: center;
        gap: dt('commandpalette.kbd.gap');
    }

    @media (prefers-reduced-motion: reduce) {
        .p-commandpalette-option,
        .p-commandpalette-breadcrumb-button,
        .p-commandpalette-inline {
            transition: none;
        }
    }
`;
