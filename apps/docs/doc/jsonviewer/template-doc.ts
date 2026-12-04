import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { JsonViewerModule, JsonViewerNodeSelectEvent } from '@exhaustive-ui/core/jsonviewer';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { checkCircle, timesCircle } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, JsonViewerModule, DatePipe, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>string</i>, <i>number</i>, <i>boolean</i> and <i>null</i> templates replace the rendering of a type, and the <i>value</i> template the types without their own template. They receive the <i>value</i>, its <i>type</i>, its
                <i>key</i>, its <i>path</i>, the <i>text</i> shown by default and the <i>node</i>, and render inside the element that has the colour of the type. The <i>key</i> template replaces the keys, and the <i>error</i> template the parse
                error.
            </p>
            <p>Here the URLs become links and the ISO dates are formatted. The tree keeps a single tab stop, so the links are not in the tab sequence: <i>enter</i> on their node opens them, through <i>onNodeSelect</i>.</p>
        </app-docsectiontext>
        <div class="card">
            <p-json-viewer [value]="repository" (onNodeSelect)="open($event)">
                <ng-template #string let-value let-text="text">
                    @if (isUrl(value)) {
                        <a [href]="value" target="_blank" rel="noopener noreferrer" tabindex="-1" class="text-primary underline">{{ value }}</a>
                    } @else if (isDate(value)) {
                        <time [attr.datetime]="value">{{ value | date: 'medium' }}</time>
                    } @else {
                        {{ text }}
                    }
                </ng-template>
                <ng-template #boolean let-value>
                    <span class="inline-flex items-center gap-1"><svg pIcon [icon]="value ? checkCircle : timesCircle"></svg>{{ value ? 'yes' : 'no' }}</span>
                </ng-template>
            </p-json-viewer>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    checkCircle = checkCircle;
    timesCircle = timesCircle;
    repository = {
        name: 'exhaustive-ui',
        homepage: 'https://exhaustive-ui.com',
        repository: 'https://github.com/e-xiste/exhaustive-ui',
        license: 'MIT',
        private: false,
        archived: false,
        createdAt: '2026-02-18T10:24:00Z',
        pushedAt: '2026-11-30T16:51:15Z',
        stars: 1280
    };

    isUrl(value: string): boolean {
        return /^https?:\/\//.test(value);
    }

    isDate(value: string): boolean {
        return /^\d{4}-\d{2}-\d{2}T/.test(value) && !isNaN(Date.parse(value));
    }

    open(event: JsonViewerNodeSelectEvent) {
        if (event.originalEvent instanceof KeyboardEvent && typeof event.value === 'string' && this.isUrl(event.value)) {
            window.open(event.value, '_blank', 'noopener');
        }
    }
}
