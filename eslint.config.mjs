import fs from 'node:fs';
import js from '@eslint/js';
import angular from '@angular-eslint/eslint-plugin';
import angularTemplate from '@angular-eslint/eslint-plugin-template';
import angularTemplateParser from '@angular-eslint/template-parser';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

/**
 * Turns the .gitignore patterns into flat config ignores (ESLint 9 dropped `--ignore-path`).
 */
function gitignore() {
    return fs
        .readFileSync(new URL('.gitignore', import.meta.url), 'utf8')
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith('#') && !line.startsWith('!'))
        .map((line) => {
            const anchored = line.startsWith('/') || line.slice(0, -1).includes('/');
            const pattern = line.replace(/^\//, '').replace(/\/$/, '');

            return anchored || pattern.startsWith('**/') ? `${pattern}/**` : `**/${pattern}/**`;
        })
        .flatMap((pattern) => [pattern, pattern.slice(0, -3)]);
}

/** Rules a plugin marks as recommended, set to `error`. */
function recommended(plugin, prefix) {
    return Object.fromEntries(
        Object.entries(plugin.rules)
            .filter(([, rule]) => rule.meta?.docs?.recommended)
            .map(([name]) => [`${prefix}/${name}`, 'error'])
    );
}

export default [
    { ignores: ['**/dist/**', ...gitignore()] },
    js.configs.recommended,
    {
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: { ...globals.browser, ...globals.node }
        }
    },
    ...tsPlugin.configs['flat/recommended'],
    {
        files: ['**/*.ts', '**/*.mts'],
        plugins: { '@angular-eslint': angular, '@angular-eslint/template': angularTemplate },
        processor: angularTemplate.processors['extract-inline-html'],
        rules: {
            ...recommended(angular, '@angular-eslint'),
            // Selectors, NgModules, input and output names are public API: renaming them would break applications
            '@angular-eslint/component-selector': 'off',
            '@angular-eslint/directive-selector': 'off',
            '@angular-eslint/prefer-standalone': 'off',
            '@angular-eslint/no-input-rename': 'off',
            '@angular-eslint/no-output-rename': 'off',
            '@angular-eslint/no-output-on-prefix': 'off',
            '@angular-eslint/no-output-native': 'off',
            // Component interfaces merged with their class, and empty interfaces kept as extension points
            '@typescript-eslint/no-unsafe-declaration-merging': 'off',
            '@typescript-eslint/no-empty-object-type': 'off',
            '@typescript-eslint/no-unsafe-function-type': 'off',
            '@typescript-eslint/no-explicit-any': 'off',
            '@typescript-eslint/no-inferrable-types': 'off',
            '@typescript-eslint/no-unused-vars': ['error', { args: 'none', caughtErrors: 'none', ignoreRestSiblings: true }],
            '@typescript-eslint/no-unused-expressions': ['error', { allowShortCircuit: true, allowTernary: true, allowTaggedTemplates: true }],
            // Parsers (Markdown, XLSX, barcodes, file names) match control characters on purpose
            'no-control-regex': 'off',
            'no-irregular-whitespace': ['error', { skipStrings: true, skipTemplates: true, skipComments: true, skipRegExps: true }],
            curly: 'off',
            'no-console': 'off',
            'prefer-const': 'off'
        }
    },
    {
        // Row and cell templates of these components are rendered by the default change detection on purpose
        files: ['packages/core/src/table/table.ts', 'packages/core/src/treetable/treetable.ts', 'packages/core/src/dynamicdialog/dynamicdialog.ts'],
        rules: { '@angular-eslint/prefer-on-push-component-change-detection': 'off' }
    },
    {
        files: ['**/*.test.ts', '**/*.spec.ts', '**/test/**/*.ts'],
        rules: {
            // Test hosts are throwaway components
            '@angular-eslint/prefer-on-push-component-change-detection': 'off',
            '@angular-eslint/no-empty-lifecycle-method': 'off',
            '@typescript-eslint/no-unused-vars': 'off',
            '@typescript-eslint/no-unused-expressions': 'off',
            '@typescript-eslint/ban-ts-comment': 'off',
            '@typescript-eslint/no-non-null-asserted-optional-chain': 'off'
        }
    },
    {
        files: ['**/*.html'],
        languageOptions: { parser: angularTemplateParser },
        plugins: { '@angular-eslint/template': angularTemplate },
        rules: {
            ...recommended(angularTemplate, '@angular-eslint/template'),
            '@angular-eslint/template/eqeqeq': ['error', { allowNullOrUndefined: true }]
        }
    },
    // After the template block, which turns these rules on
    {
        files: ['apps/docs/**/*.ts', 'apps/docs/**/*.html'],
        rules: {
            // The docs and their demos keep constructor injection and the structural directives they document
            '@angular-eslint/prefer-inject': 'off',
            '@angular-eslint/template/prefer-control-flow': 'off'
        }
    },
    prettier
];
