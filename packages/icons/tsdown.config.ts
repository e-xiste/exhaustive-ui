import { defineConfig } from 'tsdown';

// One entry per public path. The icon factory lands in a shared chunk; every icon is a
// `/*#__PURE__*/` call, so a bundler drops the ones an app does not import. Not minified (the
// app's bundler minifies); the JSDoc previews stay in the typings only.
export default defineConfig({
    entry: {
        'round/index': 'src/round/index.ts',
        'sharp/index': 'src/sharp/index.ts',
        'names/index': 'src/names/index.ts'
    },
    format: ['esm'],
    outDir: 'dist',
    dts: true,
    target: false,
    minify: false,
    sourcemap: false,
    clean: true,
    outputOptions: {
        comments: { legal: false, annotation: true, jsdoc: false }
    }
});
