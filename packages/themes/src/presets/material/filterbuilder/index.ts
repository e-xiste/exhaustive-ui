import type { FilterBuilderDesignTokens, FilterBuilderTokenSections } from '@exhaustive-ui/themes/types/filterbuilder';

export const root: FilterBuilderTokenSections.Root = {
    color: '{text.color}'
};

export const group: FilterBuilderTokenSections.Group = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    padding: '0.75rem',
    gap: '0.5rem',
    negatedBorderColor: '{primary.color}'
};

export const groupHeader: FilterBuilderTokenSections.GroupHeader = {
    gap: '0.5rem'
};

export const connector: FilterBuilderTokenSections.Connector = {
    gap: '0.25rem',
    fontSize: '0.75rem',
    fontWeight: '600',
    color: '{text.muted.color}'
};

export const rule: FilterBuilderTokenSections.Rule = {
    background: '{content.background}',
    borderColor: '{content.border.color}',
    borderRadius: '{content.border.radius}',
    padding: '0.5rem',
    gap: '0.5rem',
    invalidBorderColor: '{form.field.invalid.border.color}'
};

/* The message color, in colorScheme, meets WCAG AA on the rule background in both schemes. */
export const ruleMessage: FilterBuilderTokenSections.RuleMessage = {
    fontSize: '0.875rem'
};

export const emptyMessage: FilterBuilderTokenSections.EmptyMessage = {
    padding: '1rem',
    color: '{text.muted.color}'
};

export const colorScheme: FilterBuilderTokenSections.ColorScheme = {
    light: {
        group: {
            nestedBackground: '{surface.50}'
        },
        ruleMessage: {
            color: '{red.700}'
        }
    },
    dark: {
        group: {
            nestedBackground: '{surface.950}'
        },
        ruleMessage: {
            color: '{red.400}'
        }
    }
};

export default {
    root,
    group,
    groupHeader,
    connector,
    rule,
    ruleMessage,
    emptyMessage,
    colorScheme
} satisfies FilterBuilderDesignTokens;
