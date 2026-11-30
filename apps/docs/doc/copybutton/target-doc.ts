import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CopyButtonModule } from '@exhaustive-ui/core/copybutton';
import { InputGroupModule } from '@exhaustive-ui/core/inputgroup';
import { InputGroupAddonModule } from '@exhaustive-ui/core/inputgroupaddon';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'target-doc',
    standalone: true,
    imports: [CopyButtonModule, InputGroupModule, InputGroupAddonModule, InputTextModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>target</i> copies the text of an element instead of a value, read at the time of the click: the value of an input, a textarea or a select, the text content of any other element such as a code block. It takes a template reference,
                an <i>ElementRef</i> or a CSS selector.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-6">
            <div class="flex flex-col gap-2 w-full max-w-96">
                <label for="copybutton-target-key">API key</label>
                <p-input-group>
                    <input #apiKey id="copybutton-target-key" pInputText [(ngModel)]="key" />
                    <p-input-group-addon>
                        <p-copy-button [target]="apiKey" [iconOnly]="true" variant="text" ariaLabel="Copy the API key" [tooltip]="true" />
                    </p-input-group-addon>
                </p-input-group>
            </div>
            <div class="relative w-full max-w-[32rem]">
                <pre #codeBlock class="m-0 p-4 pr-28 rounded-border border border-surface bg-surface-50 dark:bg-surface-900 whitespace-pre-wrap break-words"><code>{{ snippet }}</code></pre>
                <p-copy-button [target]="codeBlock" size="small" class="absolute top-2 right-2" ariaLabel="Copy the code" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class TargetDoc {
    key = 'sk_live_51HqLyjWDarjtT1zdp7dc';

    snippet = `import { CopyButton } from '@exhaustive-ui/core/copybutton';

@Component({
    imports: [CopyButton],
    template: \`<p-copy-button value="Hello" />\`
})
export class Example {}`;
}
