import { ChangeDetectionStrategy, Component, Input, ViewEncapsulation } from '@angular/core';
import { AppDocSection } from './app.docsection';
import { AppDocSectionNav } from './app.docsection-nav';

@Component({
    selector: 'app-docfeaturessection',
    standalone: true,
    imports: [AppDocSection, AppDocSectionNav],
    template: ` <div class="doc-main">
            <app-docsection [docs]="docs" />
        </div>
        <app-docsection-nav [docs]="docs" />`,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class.doc-tabpanel]': 'true'
    }
})
export class AppDocFeaturesSection {
    @Input() header!: string;

    @Input() description!: string;

    @Input() docs!: any[];

    @Input() componentName: string = '';

    @Input() docType: 'component' | 'page' = 'component';
}
