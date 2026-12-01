import { describe, expect, it } from 'vitest';
import { createAppTree, createMigrationRunner, createRunner, DEFAULT_PKG } from './helpers';

const PKG = {
    ...DEFAULT_PKG,
    dependencies: {
        '@angular/core': '^22.0.0',
        '@exhaustive-ui/core': '^22.13.0',
        '@openng/icons': '^1.0.0'
    }
};

const COMPONENT = `import { Component } from '@angular/core';

@Component({
    selector: 'app-root',
    templateUrl: './app.html'
})
export class App {}
`;

function inline(template: string, body = '', extra = ''): string {
    return `import { Component } from '@angular/core';

@Component({
    selector: 'app-root',${extra}
    template: \`${template}\`
})
export class App {${body}}
`;
}

async function run(files: Record<string, string>, options: Record<string, unknown> = {}, pkg: object = PKG) {
    const runner = createRunner();
    const logs: string[] = [];
    runner.logger.subscribe((entry) => logs.push(entry.message));
    const tree = createAppTree(files, pkg);
    const result = await runner.runSchematic('icons-migration', { skipInstall: true, ...options }, tree);
    return { result, logs, runner };
}

async function runTemplate(html: string, options: Record<string, unknown> = {}) {
    const { result, logs } = await run({ '/src/app/app.ts': COMPONENT, '/src/app/app.html': html }, options);
    return { html: result.readContent('/src/app/app.html'), ts: result.readContent('/src/app/app.ts'), logs, result };
}

describe('icons-migration', () => {
    describe('templates', () => {
        it('turns <i class="pi pi-check"> into svg[pIcon] and wires the component', async () => {
            const { html, ts } = await runTemplate(`<i class="pi pi-check"></i>\n`);
            expect(html).toBe(`<svg pIcon [icon]="check"></svg>\n`);
            expect(ts).toBe(`import { Component } from '@angular/core';
import { check } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    imports: [SvgIcon],
    selector: 'app-root',
    templateUrl: './app.html'
})
export class App {
    protected readonly check = check;
}
`);
        });

        it('keeps the other classes and attributes', async () => {
            const { html } = await runTemplate(`<span class="pi pi-user text-xl mr-2" style="color: red" title="User" aria-hidden="true" (click)="go()"></span>\n`);
            expect(html).toBe(`<svg pIcon [icon]="user" class="text-xl mr-2" style="color: red" title="User" aria-hidden="true" (click)="go()"></svg>\n`);
        });

        it('turns pi-spin into spin, drops pi-fw and moves aria-label to label', async () => {
            const { html } = await runTemplate(`<i class="pi pi-spin pi-spinner pi-fw" aria-label="Loading"></i>\n<i class="pi pi-refresh" [class.pi-spin]="busy" [attr.aria-label]="label"></i>\n`);
            expect(html).toBe(`<svg pIcon [icon]="spinner" label="Loading" spin></svg>\n<svg pIcon [icon]="refresh" [spin]="busy" [label]="label"></svg>\n`);
        });

        it('handles self-closing elements, multi-line tags and repeated icons', async () => {
            const { html, ts } = await runTemplate(`<i class="pi pi-check" />\n<span\n    class="pi pi-check"\n    pTooltip="Done"\n></span>\n<i class='pi pi-times'></i>\n`);
            expect(html).toBe(`<svg pIcon [icon]="check"></svg>\n<svg pIcon [icon]="check"\n    pTooltip="Done"></svg>\n<svg pIcon [icon]="times"></svg>\n`);
            expect(ts).toContain(`import { check, times } from '@exhaustive-ui/icons/round';`);
            expect(ts).toContain(`    protected readonly check = check;\n    protected readonly times = times;\n`);
        });

        it('maps the renamed font icons to their constants', async () => {
            const { html, ts } = await runTemplate(`<i class="pi pi-star-fill"></i><i class="pi pi-file-o"></i><i class="pi pi-arrow-right"></i>\n`);
            expect(html).toBe(`<svg pIcon [icon]="starSolid"></svg><svg pIcon [icon]="file"></svg><svg pIcon [icon]="arrowRight"></svg>\n`);
            expect(ts).toContain(`import { starSolid, file, arrowRight } from '@exhaustive-ui/icons/round';`);
        });

        it('draws the icon inside p-inputicon', async () => {
            const { html } = await runTemplate(`<p-iconfield><p-inputicon class="pi pi-search" /><input pInputText /></p-iconfield>\n<p-inputIcon class="pi pi-spinner pi-spin"></p-inputIcon>\n`);
            expect(html).toBe(`<p-iconfield><p-inputicon><svg pIcon [icon]="search"></svg></p-inputicon><input pInputText /></p-iconfield>\n<p-inputIcon><svg pIcon [icon]="spinner" spin></svg></p-inputIcon>\n`);
        });

        it('migrates inline templates', async () => {
            const { result } = await run({ '/src/app/app.ts': inline(`<button><i class="pi pi-plus"></i> Add</button>`) });
            expect(result.readContent('/src/app/app.ts')).toBe(`import { Component } from '@angular/core';
import { plus } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    imports: [SvgIcon],
    selector: 'app-root',
    template: \`<button><svg pIcon [icon]="plus"></svg> Add</button>\`
})
export class App {
    protected readonly plus = plus;
}
`);
        });

        it('adds to the existing imports, members and import declarations', async () => {
            const source = `import { Component } from '@angular/core';
import { Icon } from '@exhaustive-ui/core/icon';
import { trash } from '@exhaustive-ui/icons/round';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    selector: 'app-root',
    imports: [ButtonModule, Icon],
    template: \`<p-icon [icon]="trash" /><i class="pi pi-trash"></i><i class="pi pi-pencil"></i>\`
})
export class App {
    trash = trash;

    count = 0;
}
`;
            const { result } = await run({ '/src/app/app.ts': source });
            expect(result.readContent('/src/app/app.ts')).toBe(`import { Component } from '@angular/core';
import { Icon, SvgIcon } from '@exhaustive-ui/core/icon';
import { trash, pencil } from '@exhaustive-ui/icons/round';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    selector: 'app-root',
    imports: [ButtonModule, Icon, SvgIcon],
    template: \`<p-icon [icon]="trash" /><svg pIcon [icon]="trash"></svg><svg pIcon [icon]="pencil"></svg>\`
})
export class App {
    protected readonly pencil = pencil;

    trash = trash;

    count = 0;
}
`);
        });

        it('uses the Sharp icons with --style=sharp', async () => {
            const { ts } = await runTemplate(`<i class="pi pi-check"></i>\n`, { style: 'sharp' });
            expect(ts).toContain(`import { check } from '@exhaustive-ui/icons/sharp';`);
        });

        it('adds SvgIcon to the NgModule declaring a non-standalone component', async () => {
            const { result } = await run({
                '/src/app/app.ts': inline(`<i class="pi pi-home"></i>`, '', `\n    standalone: false,`),
                '/src/app/app.module.ts': `import { NgModule } from '@angular/core';\nimport { App } from './app';\n\n@NgModule({\n    declarations: [App],\n    imports: []\n})\nexport class AppModule {}\n`
            });
            const ts = result.readContent('/src/app/app.ts');
            expect(ts).not.toContain('imports: [SvgIcon]');
            expect(ts).not.toContain('SvgIcon');
            expect(ts).toContain('protected readonly home = home;');
            expect(result.readContent('/src/app/app.module.ts')).toBe(
                `import { NgModule } from '@angular/core';\nimport { App } from './app';\nimport { SvgIcon } from '@exhaustive-ui/core/icon';\n\n@NgModule({\n    declarations: [App],\n    imports: [SvgIcon]\n})\nexport class AppModule {}\n`
            );
        });

        it('reports a non-standalone component without a module', async () => {
            const { logs } = await run({ '/src/app/app.ts': inline(`<i class="pi pi-home"></i>`, '', `\n    standalone: false,`) });
            expect(logs.some((l) => l.includes('App is not standalone'))).toBe(true);
        });
    });

    describe('name clashes', () => {
        it('prefixes the member and aliases the import when the class already has the name', async () => {
            const { result } = await run({ '/src/app/app.ts': inline(`<i class="pi pi-check"></i>`, `\n    check(): void {}\n`) });
            const ts = result.readContent('/src/app/app.ts');
            expect(ts).toContain(`import { check as iconCheck } from '@exhaustive-ui/icons/round';`);
            expect(ts).toContain('protected readonly iconCheck = iconCheck;');
            expect(ts).toContain('<svg pIcon [icon]="iconCheck"></svg>');
            expect(ts).toContain('check(): void {}');
        });

        it('prefixes the member when a template variable has the name', async () => {
            const { html, ts } = await runTemplate(`@for (user of users; track user.id) { <i class="pi pi-user"></i> {{ user.name }} }\n`);
            expect(html).toContain('<svg pIcon [icon]="iconUser"></svg> {{ user.name }}');
            expect(ts).toContain(`import { user } from '@exhaustive-ui/icons/round';`);
            expect(ts).toContain('protected readonly iconUser = user;');
        });

        it('aliases the import when the file declares the name', async () => {
            const source = inline(`<i class="pi pi-filter"></i>`).replace(`import { Component } from '@angular/core';\n`, `import { Component } from '@angular/core';\nimport { filter } from 'rxjs';\n`);
            const { result } = await run({ '/src/app/app.ts': source });
            const ts = result.readContent('/src/app/app.ts');
            expect(ts).toContain(`import { filter as iconFilter } from '@exhaustive-ui/icons/round';`);
            expect(ts).toContain('protected readonly filter = iconFilter;');
            expect(ts).toContain('<svg pIcon [icon]="filter"></svg>');
        });
    });

    describe('left as is', () => {
        it('reports brand logos and unknown names with their line', async () => {
            const html = `<p>Links</p>\n<i class="pi pi-github"></i>\n<i class="pi pi-not-an-icon"></i>\n`;
            const { html: out, ts, logs } = await runTemplate(html);
            expect(out).toBe(html);
            expect(ts).toBe(COMPONENT);
            expect(logs.some((l) => l.includes('/src/app/app.html:2'))).toBe(true);
            expect(logs.some((l) => l.includes('brand icon "pi-github"'))).toBe(true);
            expect(logs.some((l) => l.includes('/src/app/app.html:3'))).toBe(true);
            expect(logs.some((l) => l.includes('unknown icon "pi-not-an-icon"'))).toBe(true);
        });

        it('leaves dynamic class bindings and interpolations', async () => {
            const html = [`<i [class]="'pi pi-' + icon"></i>`, `<i class="pi" [ngClass]="{ 'pi-check': ok, 'pi-times': !ok }"></i>`, `<i class="pi pi-{{ icon }}"></i>`, `<i class="pi pi-check" [ngClass]="{ 'pi-spin': busy }"></i>`, ''].join('\n');
            const { html: out, logs } = await runTemplate(html);
            expect(out).toBe(html);
            for (const line of [1, 2, 3, 4]) {
                expect(logs.some((l) => l.includes(`/src/app/app.html:${line}`))).toBe(true);
            }
            expect(logs.some((l) => l.includes('dynamic class binding'))).toBe(true);
        });

        it('leaves elements with content and other elements', async () => {
            const html = `<i class="pi pi-check">text</i>\n<button class="pi pi-check"></button>\n<!-- <i class="pi pi-times"></i> -->\n`;
            const { html: out, ts } = await runTemplate(html);
            expect(out).toBe(html);
            expect(ts).toBe(COMPONENT);
        });

        it('leaves a template shared by several components', async () => {
            const html = `<i class="pi pi-check"></i>\n`;
            const { result, logs } = await run({
                '/src/app/app.ts': COMPONENT,
                '/src/app/other.ts': COMPONENT.replace('App', 'Other'),
                '/src/app/app.html': html
            });
            expect(result.readContent('/src/app/app.html')).toBe(html);
            expect(logs.some((l) => l.includes('template of several components'))).toBe(true);
        });

        it('only reports icon inputs and TypeScript strings without --inputs', async () => {
            const ts = `import { Component } from '@angular/core';
import { MenuItem, OpenngIcons } from '@exhaustive-ui/core/api';

@Component({ selector: 'app-root', templateUrl: './app.html' })
export class App {
    items: MenuItem[] = [{ label: 'New', icon: 'pi pi-plus' }, { label: 'Save', icon: OpenngIcons.SAVE }];
}
`;
            const html = `<p-button icon="pi pi-check" label="Save" />\n`;
            const { result, logs } = await run({ '/src/app/app.ts': ts, '/src/app/app.html': html });
            expect(result.readContent('/src/app/app.ts')).toBe(ts);
            expect(result.readContent('/src/app/app.html')).toBe(html);
            expect(logs.some((l) => l.includes('/src/app/app.html:1'))).toBe(true);
            expect(logs.some((l) => l.includes('/src/app/app.ts:6'))).toBe(true);
            expect(logs.some((l) => l.includes('--inputs'))).toBe(true);
        });

        it('honors --path', async () => {
            const { result } = await run(
                {
                    '/src/app/admin/admin.ts': COMPONENT.replace('app.html', 'admin.html'),
                    '/src/app/admin/admin.html': `<i class="pi pi-check"></i>\n`,
                    '/src/app/app.ts': COMPONENT,
                    '/src/app/app.html': `<i class="pi pi-check"></i>\n`
                },
                { path: 'src/app/admin' }
            );
            expect(result.readContent('/src/app/admin/admin.html')).toBe(`<svg pIcon [icon]="check"></svg>\n`);
            expect(result.readContent('/src/app/app.html')).toBe(`<i class="pi pi-check"></i>\n`);
        });
    });

    describe('--inputs', () => {
        it('rewrites the static icon inputs of the components', async () => {
            const html = [
                `<p-button icon="pi pi-check" label="Save" />`,
                `<button pButton [icon]="'pi pi-trash'"></button>`,
                `<p-tag icon="pi pi-star-fill" value="New" />`,
                `<p-button icon="pi pi-spin pi-spinner" />`,
                `<my-widget icon="pi pi-check"></my-widget>`,
                ''
            ].join('\n');
            const { html: out, ts, logs } = await runTemplate(html, { inputs: true });
            expect(out).toBe(
                [`<p-button [icon]="check" label="Save" />`, `<button pButton [icon]="trash"></button>`, `<p-tag [icon]="starSolid" value="New" />`, `<p-button icon="pi pi-spin pi-spinner" />`, `<my-widget icon="pi pi-check"></my-widget>`, ''].join(
                    '\n'
                )
            );
            expect(ts).toContain(`import { check, trash, starSolid } from '@exhaustive-ui/icons/round';`);
            expect(ts).toContain('protected readonly starSolid = starSolid;');
            // no svg[pIcon] drawn: SvgIcon is not needed
            expect(ts).not.toContain('SvgIcon');
            expect(logs.some((l) => l.includes('/src/app/app.html:4'))).toBe(true);
            expect(logs.some((l) => l.includes('/src/app/app.html:5'))).toBe(true);
        });

        it('rewrites the icon strings and OpenngIcons constants of TypeScript objects', async () => {
            const { result, logs } = await run(
                {
                    '/src/app/menu.ts': `import { MenuItem, OpenngIcons } from '@exhaustive-ui/core/api';

export const items: MenuItem[] = [
    { label: 'New', icon: 'pi pi-plus' },
    { label: 'Save', icon: OpenngIcons.SAVE },
    { label: 'Like', icon: OpenngIcons.HEART_FILL },
    { label: 'GitHub', icon: 'pi pi-github' }
];
export const css = 'pi pi-check';
`
                },
                { inputs: true }
            );
            expect(result.readContent('/src/app/menu.ts')).toBe(`import { MenuItem } from '@exhaustive-ui/core/api';
import { plus, save, heartSolid } from '@exhaustive-ui/icons/round';

export const items: MenuItem[] = [
    { label: 'New', icon: plus },
    { label: 'Save', icon: save },
    { label: 'Like', icon: heartSolid },
    { label: 'GitHub', icon: 'pi pi-github' }
];
export const css = 'pi pi-check';
`);
            // lines of the migrated file
            expect(logs.some((l) => l.includes('/src/app/menu.ts:8') && l.includes('pi-github'))).toBe(true);
            expect(logs.some((l) => l.includes('/src/app/menu.ts:10'))).toBe(true);
        });

        it('keeps OpenngIcons imported while it is still used', async () => {
            const { result } = await run({ '/src/app/menu.ts': `import { OpenngIcons } from '@exhaustive-ui/core/api';\nexport const a = { icon: OpenngIcons.CHECK };\nexport const b = OpenngIcons.TIMES;\n` }, { inputs: true });
            expect(result.readContent('/src/app/menu.ts')).toBe(`import { OpenngIcons } from '@exhaustive-ui/core/api';\nimport { check } from '@exhaustive-ui/icons/round';\nexport const a = { icon: check };\nexport const b = OpenngIcons.TIMES;\n`);
        });
    });

    describe('dependencies and font', () => {
        it('adds @exhaustive-ui/icons with the range of @exhaustive-ui/core', async () => {
            const { result } = await runTemplate(`<i class="pi pi-check"></i>\n`);
            const pkg = JSON.parse(result.readContent('/package.json'));
            expect(pkg.dependencies['@exhaustive-ui/icons']).toBe('^22.13.0');
            expect(pkg.dependencies['@openng/icons']).toBe('^1.0.0');
        });

        it('schedules the install unless --skip-install', async () => {
            const runner = createRunner();
            await runner.runSchematic('icons-migration', {}, createAppTree({ '/src/app/app.ts': COMPONENT, '/src/app/app.html': `<i class="pi pi-check"></i>\n` }, PKG));
            expect(runner.tasks.some((t) => t.name === 'node-package')).toBe(true);
        });

        const fontFiles = (html: string) => ({
            '/src/app/app.ts': COMPONENT,
            '/src/app/app.html': html,
            '/angular.json': JSON.stringify({ version: 1, projects: { app: { architect: { build: { options: { styles: ['@openng/icons/openng-icons.css', 'src/styles.scss'] } } } } } }, null, 2) + '\n',
            '/src/styles.scss': `@import '@openng/icons/openng-icons.css';\n@use 'theme';\n\nbody { margin: 0; }\n`
        });

        it('removes the font with --remove-font when no pi- class is left', async () => {
            const { result } = await run(fontFiles(`<i class="pi pi-check"></i>\n`), { removeFont: true });
            expect(JSON.parse(result.readContent('/angular.json')).projects.app.architect.build.options.styles).toEqual(['src/styles.scss']);
            expect(result.readContent('/src/styles.scss')).toBe(`@use 'theme';\n\nbody { margin: 0; }\n`);
            const pkg = JSON.parse(result.readContent('/package.json'));
            expect(pkg.dependencies['@openng/icons']).toBeUndefined();
            expect(pkg.dependencies['@exhaustive-ui/icons']).toBe('^22.13.0');
        });

        it('keeps the font with --remove-font while pi- classes remain', async () => {
            const { result, logs } = await run(fontFiles(`<i class="pi pi-check"></i>\n<i class="pi pi-github"></i>\n`), { removeFont: true });
            expect(result.readContent('/src/styles.scss')).toContain('@openng/icons');
            expect(JSON.parse(result.readContent('/package.json')).dependencies['@openng/icons']).toBe('^1.0.0');
            expect(logs.some((l) => l.includes('The icon font is kept'))).toBe(true);
        });

        it('only hints at --remove-font by default', async () => {
            const { result, logs } = await run(fontFiles(`<i class="pi pi-check"></i>\n`));
            expect(result.readContent('/src/styles.scss')).toContain('@openng/icons');
            expect(logs.some((l) => l.includes('--remove-font'))).toBe(true);
        });
    });

    it('changes nothing the second time', async () => {
        const files = {
            '/src/app/app.ts': COMPONENT,
            '/src/app/app.html': `<i class="pi pi-check text-xl"></i>\n<i class="pi pi-github"></i>\n<p-button icon="pi pi-plus" />\n`,
            '/src/app/inline.ts': inline(`<i class="pi pi-spin pi-spinner"></i>`, `\n    check = 1;\n`).replace('app-root', 'app-inline'),
            '/src/app/menu.ts': `export const items = [{ icon: 'pi pi-plus' }];\n`
        };
        for (const options of [{}, { inputs: true }, { inputs: true, removeFont: true, style: 'sharp' }]) {
            const runner = createRunner();
            const first = await runner.runSchematic('icons-migration', { skipInstall: true, ...options }, createAppTree(files, PKG));
            const snapshot = new Map(first.files.map((f) => [f, first.readContent(f)]));
            const second = await runner.runSchematic('icons-migration', { skipInstall: true, ...options }, first);
            for (const [file, content] of snapshot) {
                expect(second.readContent(file)).toBe(content);
            }
        }
    });

    it('runs as an ng update migration with the default options', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({ '/src/app/app.ts': COMPONENT, '/src/app/app.html': `<i class="pi pi-check"></i>\n<p-button icon="pi pi-plus" />\n` }, PKG);
        const result = await runner.runSchematic('icons-migration', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<svg pIcon [icon]="check"></svg>\n<p-button icon="pi pi-plus" />\n`);
        expect(result.readContent('/src/app/app.ts')).toContain(`import { check } from '@exhaustive-ui/icons/round';`);
    });

    it('does nothing in a project without the icon font', async () => {
        const { result, logs } = await run({ '/src/app/app.ts': COMPONENT, '/src/app/app.html': `<p>api-key</p>\n` }, {}, DEFAULT_PKG);
        expect(result.readContent('/src/app/app.html')).toBe(`<p>api-key</p>\n`);
        expect(JSON.parse(result.readContent('/package.json')).dependencies['@exhaustive-ui/icons']).toBeUndefined();
        expect(logs.some((l) => l.includes('No icon font class was found'))).toBe(true);
    });
});
