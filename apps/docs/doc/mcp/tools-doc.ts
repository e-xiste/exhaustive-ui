import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';

@Component({
    selector: 'mcp-tools-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Eight tools, all read-only: the server reads the documentation and never changes your project. Every tool answers with structured content and the same JSON as text, for clients that only forward text.</p>
            <div class="doc-tablewrapper" tabindex="0" role="region" aria-label="Tools of the MCP server">
                <table class="doc-table">
                    <thead>
                        <tr>
                            <th>Tool</th>
                            <th>What it does</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><i>list</i></td>
                            <td>Lists the components, directives, guides, code examples or MCP resources, with paging.</td>
                        </tr>
                        <tr>
                            <td><i>search</i></td>
                            <td>Searches the component docs, the guides, the API members (inputs, outputs, templates, pass-through keys, CSS classes, design tokens) and the code examples.</td>
                        </tr>
                        <tr>
                            <td><i>get_component</i></td>
                            <td>
                                Reads a component: its card (import, tag, key inputs, outputs, every template with its context, one example), selectors, import path, sections and examples, and on request its full API, example code or whole document.
                                Takes up to 10 components at once.
                            </td>
                        </tr>
                        <tr>
                            <td><i>get_example</i></td>
                            <td>Returns one complete code example of a component, a standalone Angular component with its template and imports, by section or feature.</td>
                        </tr>
                        <tr>
                            <td><i>get_guide</i></td>
                            <td>Reads a guide by name or route (installation, configuration, styled mode, Tailwind CSS, accessibility, internationalization...), whole or one section.</td>
                        </tr>
                        <tr>
                            <td><i>get_setup</i></td>
                            <td>Returns the setup steps for an environment: Angular CLI, configuration, styled or unstyled mode, Tailwind CSS, icons, custom icons, pass-through.</td>
                        </tr>
                        <tr>
                            <td><i>validate_usage</i></td>
                            <td>
                                Checks a template or component source against the compiled API: unknown inputs and outputs, invalid literal values, unsupported two-way bindings, deprecated inputs, inputs removed or renamed in v22, wrong selectors and
                                PrimeNG imports.
                            </td>
                        </tr>
                        <tr>
                            <td><i>version</i></td>
                            <td>Returns the server version, the documented library version, where the docs were read from (live site, cache or offline snapshot) and the registered tools, resources and prompts.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                Component names are resolved loosely: <i>button</i>, <i>p-button</i>, <i>Button</i>, <i>[pTooltip]</i>, <i>&#64;exhaustive-ui/core/select</i>, a docs URL and the PrimeNG names of renamed components (<i>dropdown</i>, <i>calendar</i>,
                <i>sidebar</i>...) all work. The server also exposes the Markdown documents as MCP resources, and prompts for the usual tasks: use a component, build a form, theme a component, migrate from PrimeNG, update to v22 and audit the usage
                of a component.
            </p>
        </app-docsectiontext>
    `
})
export class McpToolsDoc {}
