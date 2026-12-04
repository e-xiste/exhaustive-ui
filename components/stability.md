# API Stability

What each stability level of the ExhaustiveUI API means and what can change in a minor release.

## Overview

ExhaustiveUI follows semantic versioning, and its major versions follow Angular. Most of the API is stable. Some new APIs are released earlier, before their design is final, so that you can try them and give feedback. These APIs carry a stability level, the same levels Angular uses: developer preview and experimental . Anything without a level is stable. The level tells you what can change in a minor release: use stable APIs freely, and pin the version when you depend on one that is not.

## Stable

The default. A stable API only changes in a breaking way in a major release, and it is deprecated first: the deprecation is announced in the changelog and stays at least until the next major release.

## Developer Preview

The API is complete and tested, and its design is close to final, but it may still change in a minor release while it collects feedback. Any change is listed in the changelog, with how to update your code. It usually becomes stable after one or two minor releases.

## Experimental

An early version, to try and give feedback on. It may change or be removed in any minor release. An experimental behavior is always opt-in: nothing changes in your application until you enable it. An API is experimental, for instance, when it relies on a browser feature that is not yet Baseline widely available .

## Where to Find the Level

In the docs menu and the component catalogue, next to the name of an experimental or developer preview component, and at the top of its page, with a note on what it means. Next to the title of a demo section, for one feature of a stable component. In the API tables of the documentation, next to the name of the input, output or method. In the editor: the JSDoc of the API carries an @experimental or @developerPreview tag. In the changelog: new experimental and developer preview APIs are labelled as such, and so are their changes. In AI assistants: the ExhaustiveUI MCP server warns when generated code uses one of them.

## For Contributors

A new API may start as experimental or developer preview: add the @experimental or @developerPreview tag to its JSDoc and say so in its changelog entry. Tagging the main class of a component marks its whole page; for one feature of a stable component, also add stability: 'experimental' to its demo section in the docs list of the page. Use experimental when the API relies on a browser feature that is not yet Baseline widely available, or when its design is still open. An API is promoted, one level at a time, in a minor release, with a changelog entry.

