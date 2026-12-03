export const style = /*css*/ `
    .p-smarttextarea {
        display: inline-flex;
        position: relative;
        vertical-align: top;
        max-width: 100%;
    }

    .p-smarttextarea-fluid {
        display: flex;
        width: 100%;
    }

    .p-smarttextarea-input {
        flex: 1 1 auto;
        min-width: 0;
    }

    .p-smarttextarea-mirror {
        position: absolute;
        z-index: 1;
        margin: 0;
        overflow: hidden;
        pointer-events: none;
        user-select: none;
        border-style: solid;
        border-color: transparent;
        background: transparent;
        color: transparent;
    }

    .p-smarttextarea-typed {
        color: transparent;
    }

    .p-smarttextarea-suggestion {
        color: dt('smarttextarea.suggestion.color');
        font-style: dt('smarttextarea.suggestion.font.style');
        opacity: dt('smarttextarea.suggestion.opacity');
    }

    .p-smarttextarea-key {
        display: inline-block;
        margin-inline-start: dt('smarttextarea.key.gap');
        padding: dt('smarttextarea.key.padding');
        border-radius: dt('smarttextarea.key.border.radius');
        border: 1px solid dt('smarttextarea.key.border.color');
        background: dt('smarttextarea.key.background');
        color: dt('smarttextarea.key.color');
        font-family: inherit;
        font-size: dt('smarttextarea.key.font.size');
        font-style: normal;
        font-weight: normal;
        line-height: 1.2;
        white-space: nowrap;
        text-indent: 0;
        vertical-align: text-top;
    }

    @media (forced-colors: active) {
        .p-smarttextarea-suggestion,
        .p-smarttextarea-key {
            color: GrayText;
        }
    }
`;
