import type { SmartTextareaDesignTokens, SmartTextareaTokenSections } from '@exhaustive-ui/themes/types/smarttextarea';

/* The suggestion uses the muted text color, at least 4.5:1 on the field in both schemes, in italic and followed by its accept key so that it is not told by its color alone. */

export const suggestion: SmartTextareaTokenSections.Suggestion = {
    color: '{text.muted.color}',
    fontStyle: 'italic',
    opacity: '1'
};

export const key: SmartTextareaTokenSections.Key = {
    gap: '0.375rem',
    padding: '0 0.3rem',
    borderRadius: '{border.radius.sm}',
    borderColor: '{content.border.color}',
    background: '{content.hover.background}',
    color: '{text.muted.color}',
    fontSize: '0.75rem'
};

export default {
    suggestion,
    key
} satisfies SmartTextareaDesignTokens;
