export const style = /*css*/ `
    .p-cookieconsent {
        display: contents;
    }

    .p-cookieconsent-mask {
        position: fixed;
        inset: 0;
        z-index: 1100;
        background: dt('cookieconsent.mask.background');
    }

    .p-cookieconsent-banner {
        position: fixed;
        z-index: 1101;
        display: flex;
        flex-direction: column;
        gap: dt('cookieconsent.gap');
        box-sizing: border-box;
        padding: dt('cookieconsent.padding');
        background: dt('cookieconsent.background');
        color: dt('cookieconsent.color');
        border: 1px solid dt('cookieconsent.border.color');
        border-radius: dt('cookieconsent.border.radius');
        box-shadow: dt('cookieconsent.shadow');
        max-height: calc(100% - 2rem);
        overflow: auto;
    }

    .p-cookieconsent-banner:focus {
        outline: none;
    }

    .p-cookieconsent-bar {
        inset-inline: 0;
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        border-radius: 0;
        border-inline: 0 none;
    }

    .p-cookieconsent-bar.p-cookieconsent-bottom {
        bottom: 0;
        border-bottom: 0 none;
    }

    .p-cookieconsent-bar.p-cookieconsent-top {
        top: 0;
        border-top: 0 none;
    }

    .p-cookieconsent-bar .p-cookieconsent-content {
        flex: 1 1 28rem;
    }

    .p-cookieconsent-bar .p-cookieconsent-actions {
        flex: 0 1 auto;
    }

    .p-cookieconsent-box {
        width: min(dt('cookieconsent.box.width'), calc(100% - 2 * dt('cookieconsent.box.margin')));
    }

    .p-cookieconsent-box.p-cookieconsent-bottom-end,
    .p-cookieconsent-box.p-cookieconsent-bottom-start {
        bottom: dt('cookieconsent.box.margin');
    }

    .p-cookieconsent-box.p-cookieconsent-top-end,
    .p-cookieconsent-box.p-cookieconsent-top-start {
        top: dt('cookieconsent.box.margin');
    }

    .p-cookieconsent-box.p-cookieconsent-bottom-end,
    .p-cookieconsent-box.p-cookieconsent-top-end {
        inset-inline-end: dt('cookieconsent.box.margin');
    }

    .p-cookieconsent-box.p-cookieconsent-bottom-start,
    .p-cookieconsent-box.p-cookieconsent-top-start {
        inset-inline-start: dt('cookieconsent.box.margin');
    }

    .p-cookieconsent-modal {
        top: 50%;
        left: 50%; /* rtl-physical: centred with translate(-50%) */
        transform: translate(-50%, -50%);
        width: min(dt('cookieconsent.modal.width'), calc(100% - 2rem));
    }

    .p-cookieconsent-content {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        min-width: 0;
    }

    .p-cookieconsent-title {
        margin: 0;
        font-size: dt('cookieconsent.title.font.size');
        font-weight: dt('cookieconsent.title.font.weight');
        line-height: 1.3;
        color: dt('cookieconsent.color');
    }

    .p-cookieconsent-title:focus {
        outline: none;
    }

    .p-cookieconsent-message {
        margin: 0;
        color: dt('cookieconsent.message.color');
        font-size: dt('cookieconsent.message.font.size');
        line-height: 1.5;
    }

    .p-cookieconsent-policy-link {
        color: dt('cookieconsent.link.color');
        text-decoration: underline;
        text-underline-offset: 2px;
    }

    .p-cookieconsent-policy-link:hover {
        color: dt('cookieconsent.link.hover.color');
    }

    .p-cookieconsent-policy-link:focus-visible {
        outline: dt('cookieconsent.button.focus.ring.width') dt('cookieconsent.button.focus.ring.style') dt('cookieconsent.button.focus.ring.color');
        outline-offset: 2px;
        border-radius: 2px;
    }

    .p-cookieconsent-actions,
    .p-cookieconsent-preferences-footer {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
    }

    .p-cookieconsent-button {
        flex: 1 1 0;
        min-width: max-content;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        margin: 0;
        padding: dt('cookieconsent.button.padding');
        font-family: inherit;
        font-size: 1rem;
        font-weight: dt('cookieconsent.button.font.weight');
        line-height: 1.25;
        color: dt('cookieconsent.button.color');
        background: dt('cookieconsent.button.background');
        border: 1px solid dt('cookieconsent.button.border.color');
        border-radius: dt('cookieconsent.button.border.radius');
        cursor: pointer;
        user-select: none;
        transition:
            background dt('cookieconsent.transition.duration'),
            border-color dt('cookieconsent.transition.duration'),
            box-shadow dt('cookieconsent.transition.duration');
    }

    .p-cookieconsent-button:hover {
        background: dt('cookieconsent.button.hover.background');
        border-color: dt('cookieconsent.button.hover.background');
    }

    .p-cookieconsent-button:active {
        background: dt('cookieconsent.button.active.background');
        border-color: dt('cookieconsent.button.active.background');
    }

    .p-cookieconsent-button:focus-visible {
        outline: dt('cookieconsent.button.focus.ring.width') dt('cookieconsent.button.focus.ring.style') dt('cookieconsent.button.focus.ring.color');
        outline-offset: dt('cookieconsent.button.focus.ring.offset');
        box-shadow: dt('cookieconsent.button.focus.ring.shadow');
    }

    .p-cookieconsent-preferences {
        position: fixed;
        z-index: 1103;
        top: 50%;
        left: 50%; /* rtl-physical: centred with translate(-50%) */
        transform: translate(-50%, -50%);
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        width: min(dt('cookieconsent.preferences.width'), calc(100% - 2rem));
        max-height: calc(100% - 2rem);
        background: dt('cookieconsent.background');
        color: dt('cookieconsent.color');
        border: 1px solid dt('cookieconsent.border.color');
        border-radius: dt('cookieconsent.border.radius');
        box-shadow: dt('cookieconsent.shadow');
    }

    .p-cookieconsent-mask:has(+ .p-cookieconsent-preferences) {
        z-index: 1102;
    }

    .p-cookieconsent-preferences-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        padding: dt('cookieconsent.preferences.padding');
        padding-bottom: 0;
    }

    .p-cookieconsent-close-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: dt('cookieconsent.close.button.size');
        height: dt('cookieconsent.close.button.size');
        padding: 0;
        margin: 0;
        border: 0 none;
        border-radius: dt('cookieconsent.close.button.border.radius');
        background: transparent;
        color: dt('cookieconsent.close.button.color');
        cursor: pointer;
    }

    .p-cookieconsent-close-button:hover {
        background: dt('cookieconsent.close.button.hover.background');
        color: dt('cookieconsent.close.button.hover.color');
    }

    .p-cookieconsent-close-button:focus-visible {
        outline: dt('cookieconsent.close.button.focus.ring.width') dt('cookieconsent.close.button.focus.ring.style') dt('cookieconsent.close.button.focus.ring.color');
        outline-offset: dt('cookieconsent.close.button.focus.ring.offset');
        box-shadow: dt('cookieconsent.close.button.focus.ring.shadow');
    }

    .p-cookieconsent-preferences-content {
        display: flex;
        flex-direction: column;
        gap: dt('cookieconsent.preferences.gap');
        padding: dt('cookieconsent.preferences.padding');
        overflow: auto;
        min-height: 0;
    }

    .p-cookieconsent-categories {
        display: flex;
        flex-direction: column;
        gap: dt('cookieconsent.category.gap');
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .p-cookieconsent-category {
        border: 1px solid dt('cookieconsent.category.border.color');
        border-radius: dt('cookieconsent.category.border.radius');
    }

    .p-cookieconsent-category-header {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: calc(dt('cookieconsent.category.padding') / 2) dt('cookieconsent.category.padding');
        padding-inline-start: calc(dt('cookieconsent.category.padding') / 2);
    }

    .p-cookieconsent-category-toggle {
        flex: 1 1 auto;
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        min-width: 0;
        margin: 0;
        padding: 0.375rem 0.5rem;
        border: 0 none;
        border-radius: dt('cookieconsent.category.border.radius');
        background: transparent;
        color: dt('cookieconsent.category.toggle.color');
        font-family: inherit;
        font-size: 1rem;
        font-weight: 600;
        text-align: start;
        cursor: pointer;
    }

    .p-cookieconsent-category-toggle:hover {
        background: dt('cookieconsent.category.toggle.hover.background');
    }

    .p-cookieconsent-category-toggle:focus-visible {
        outline: dt('cookieconsent.category.focus.ring.width') dt('cookieconsent.category.focus.ring.style') dt('cookieconsent.category.focus.ring.color');
        outline-offset: dt('cookieconsent.category.focus.ring.offset');
        box-shadow: dt('cookieconsent.category.focus.ring.shadow');
    }

    .p-cookieconsent-category-toggle-icon {
        flex: none;
        width: 0.875rem;
        height: 0.875rem;
        transition: transform dt('cookieconsent.transition.duration');
    }

    .p-cookieconsent-category-toggle-icon:dir(rtl) {
        transform: rotate(180deg);
    }

    .p-cookieconsent-category-toggle[aria-expanded='true'] .p-cookieconsent-category-toggle-icon {
        transform: rotate(90deg);
    }

    .p-cookieconsent-category-required {
        flex: none;
        font-size: 0.8125rem;
        color: dt('cookieconsent.category.required.color');
    }

    .p-cookieconsent-category-content {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        padding: 0 dt('cookieconsent.category.padding') dt('cookieconsent.category.padding');
        font-size: dt('cookieconsent.message.font.size');
    }

    .p-cookieconsent-category-content[hidden] {
        display: none;
    }

    .p-cookieconsent-category-description {
        margin: 0;
        line-height: 1.5;
        color: dt('cookieconsent.message.color');
    }

    .p-cookieconsent-services-wrapper {
        overflow-x: auto;
    }

    .p-cookieconsent-services-table {
        width: 100%;
        border-collapse: collapse;
        font-size: dt('cookieconsent.table.font.size');
    }

    .p-cookieconsent-services-table th,
    .p-cookieconsent-services-table td {
        padding: dt('cookieconsent.table.cell.padding');
        border: 1px solid dt('cookieconsent.table.border.color');
        text-align: start;
        vertical-align: top;
    }

    .p-cookieconsent-services-table thead th {
        background: dt('cookieconsent.table.header.background');
        font-weight: 600;
    }

    .p-cookieconsent-services-table tbody th {
        font-weight: 500;
    }

    .p-cookieconsent-preferences-footer {
        padding: dt('cookieconsent.preferences.padding');
        padding-top: 0;
    }

    .p-cookieconsent-reopen-button {
        position: fixed;
        z-index: 1100;
        bottom: dt('cookieconsent.reopen.button.margin');
        inset-inline-start: dt('cookieconsent.reopen.button.margin');
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: dt('cookieconsent.reopen.button.size');
        height: dt('cookieconsent.reopen.button.size');
        padding: 0;
        margin: 0;
        border: 0 none;
        border-radius: 50%;
        background: dt('cookieconsent.reopen.button.background');
        color: dt('cookieconsent.reopen.button.color');
        box-shadow: dt('cookieconsent.reopen.button.shadow');
        cursor: pointer;
    }

    .p-cookieconsent-reopen-button:hover {
        background: dt('cookieconsent.reopen.button.hover.background');
    }

    .p-cookieconsent-reopen-button:focus-visible {
        outline: dt('cookieconsent.reopen.button.focus.ring.width') dt('cookieconsent.reopen.button.focus.ring.style') dt('cookieconsent.reopen.button.focus.ring.color');
        outline-offset: dt('cookieconsent.reopen.button.focus.ring.offset');
    }

    .p-cookieconsent-inline .p-cookieconsent-mask,
    .p-cookieconsent-inline .p-cookieconsent-banner,
    .p-cookieconsent-inline .p-cookieconsent-preferences,
    .p-cookieconsent-inline .p-cookieconsent-reopen-button {
        position: absolute;
    }

    .p-cookieconsent-inline .p-cookieconsent-mask {
        z-index: 1;
    }

    .p-cookieconsent-inline .p-cookieconsent-banner,
    .p-cookieconsent-inline .p-cookieconsent-reopen-button {
        z-index: 2;
    }

    .p-cookieconsent-inline .p-cookieconsent-mask:has(+ .p-cookieconsent-preferences) {
        z-index: 3;
    }

    .p-cookieconsent-inline .p-cookieconsent-preferences {
        z-index: 4;
    }

    @media (prefers-reduced-motion: reduce) {
        .p-cookieconsent-button,
        .p-cookieconsent-category-toggle-icon {
            transition: none;
        }
    }
`;
