import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';

@Component({
    selector: 'migration-doc',
    standalone: true,
    imports: [AppDocSectionText, AppCodeModule],
    template: `
        <app-docsectiontext>
            <p>
                PrimeFlex class names map closely onto Tailwind's, so most of the work is mechanical. The <i>migrate-from-primeflex</i> schematic of <i>&#64;exhaustive-ui/core</i> does it for you. Commit your work first, so its changes can be
                reviewed on their own, then run it at the root of the workspace.
            </p>
            <app-code [code]="code1" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

            <h3>What it converts</h3>
            <p>
                The schematic knows about 3,500 PrimeFlex classes, including their responsive and state prefixes such as <i>md:col-6</i> or <i>hover:shadow-2</i>. A class can expand to several Tailwind classes, for example <i>grid</i> becomes
                <i>grid grid-cols-12 gap-4</i>, and the color and surface classes are mapped onto the theme tokens of <i>&#64;exhaustive-ui/tailwindcss</i>. Only the places that hold classes are rewritten:
            </p>
            <ul class="leading-loose">
                <li>the <i>class</i> and <i>ngClass</i> attributes of external templates (<i>.html</i>) and of inline templates (the <i>template</i> of a component),</li>
                <li>the string literals of <i>[class]</i> and <i>[ngClass]</i> bindings, whether they are a plain string, the keys of an object or the items of an array.</li>
            </ul>
            <p>Other strings of your TypeScript code are left alone, so a value such as <i>'grid'</i> in a data model is never changed. Tailwind classes, your own classes and Angular interpolations pass through untouched.</p>

            <h3>Tailwind v3 or v4</h3>
            <p>
                Tailwind v4 moved the shadow and border radius scales one step down: v3 <i>shadow-sm</i> is v4 <i>shadow-xs</i>, and v3 <i>rounded</i> is v4 <i>rounded-sm</i>. The schematic reads the version of the <i>tailwindcss</i>
                dependency in the package.json files of the workspace and produces the names of that version, or of Tailwind v4 when it is not installed yet. Two options change the defaults:
            </p>
            <ul class="leading-loose">
                <li><i>--tailwindVersion=3</i> or <i>--tailwindVersion=4</i> forces the version, for example when the dependency is not a plain version range, such as a pnpm <i>catalog:</i> entry, which the schematic reads as v4.</li>
                <li><i>--path=src/app</i> limits the conversion to the files under a folder, to migrate a large workspace one part at a time.</li>
            </ul>
            <app-code [code]="code2" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

            <h3>Classes to convert by hand</h3>
            <p>
                A few PrimeFlex classes have no Tailwind counterpart, because their CSS also styles the labels or columns they contain. The schematic leaves them in place, so the page keeps its layout while PrimeFlex is still installed, and lists
                each one at the end of its output with the file, the line and a suggested replacement:
            </p>
        </app-docsectiontext>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>PrimeFlex</th>
                        <th>Tailwind</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><i>col</i>, <i>sm:col</i> to <i>xl:col</i></td>
                        <td><i>flex-1</i> with a padding in a flex row, or a <i>col-span-*</i> in the converted grid</td>
                    </tr>
                    <tr>
                        <td><i>col-fixed</i>, <i>sm:col-fixed</i> to <i>xl:col-fixed</i></td>
                        <td><i>flex-none</i> with a width, or a <i>col-span-*</i> in the converted grid</td>
                    </tr>
                    <tr>
                        <td><i>field</i></td>
                        <td><i>flex flex-col gap-2 mb-4</i></td>
                    </tr>
                    <tr>
                        <td><i>field-checkbox</i>, <i>field-radiobutton</i></td>
                        <td><i>flex items-center gap-2 mb-4</i></td>
                    </tr>
                    <tr>
                        <td><i>formgrid</i></td>
                        <td>Remove it: the gap of the converted grid already spaces the fields</td>
                    </tr>
                    <tr>
                        <td><i>formgroup-inline</i></td>
                        <td><i>flex flex-wrap items-start gap-4</i></td>
                    </tr>
                </tbody>
            </table>
        </div>
        <app-docsectiontext>
            <p class="mt-4">
                Two classes are dropped rather than converted: <i>grid-nogutter</i>, since the converted grid sets its gap explicitly, and <i>reset</i>, whose <i>all: unset</i> rule has no utility in Tailwind. If an element relied on <i>reset</i>,
                give it <i>[all:unset]</i>. A string the schematic cannot see, such as a class list built in a component property or with string concatenation, is not converted either: search your code for PrimeFlex names once the schematic is done.
            </p>

            <h3>Removing PrimeFlex</h3>
            <p>
                The schematic does not touch your dependencies or styles. It ends by listing every remaining reference to <i>primeflex</i>, usually the dependency in package.json and the stylesheet import in <i>styles.css</i> or <i>angular.json</i>.
                Once Tailwind is set up and the classes above are converted, remove both.
            </p>
            <app-code [code]="code3" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
            <p class="mt-4">
                The class dictionary is ported from the <i>pf2tw</i> command of PrimeTek's <a href="https://www.npmjs.com/package/primeclt" target="_blank" rel="noopener noreferrer">primeclt</a>, published under the MIT license. <i>primeclt</i> has
                not been updated since May 2024 and produces Tailwind v3 classes only, and it rewrites every quoted string of a file; the schematic adds the Tailwind v4 names, the narrower scope and the report.
            </p>
        </app-docsectiontext>
    `
})
export class MigrationDoc {
    code1: Code = {
        command: `ng generate @exhaustive-ui/core:migrate-from-primeflex`
    };

    code2: Code = {
        command: `ng generate @exhaustive-ui/core:migrate-from-primeflex --path=src/app --tailwindVersion=3`
    };

    code3: Code = {
        command: `npm uninstall primeflex`
    };
}
