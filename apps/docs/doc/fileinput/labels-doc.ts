import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FileInputLabels, FileInputModule } from '@exhaustive-ui/core/fileinput';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'labels-doc',
    standalone: true,
    imports: [FileInputModule, AppCode, AppDocSectionText, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                Every text of the component, error messages and screen reader announcements included, can be replaced through <i>labels</i>. Missing keys keep their English default. Placeholders such as <i>{{ '{0}' }}</i> receive the values. Sizes
                use the <i>fileSizeTypes</i> units of the locale. Counts use ICU plural messages, such as <i>{{ pluralExample }}</i
                >. To translate every FileInput of the application, set the <i>fileInput</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, as in <i>{{ translationExample }}</i
                >; <i>labels</i> wins over it.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-file-input [labels]="labels" [maxFileSize]="2000000" hint="2 Mo maximum par fichier" />
        </div>
        <app-code></app-code>
    `
})
export class LabelsDoc {
    pluralExample = '{count, plural, one {# file added} other {# files added}}';

    translationExample = "provideExhaustive({ translation: { fileInput: { browse: 'parcourez' } } })";

    labels: Partial<FileInputLabels> = {
        dropzone: 'Déposez vos fichiers ici ou',
        browse: 'parcourez',
        remove: 'Retirer',
        maxFileSizeError: 'Trop lourd : {0}, maximum {1}',
        addedMessage: '{count, plural, one {# fichier ajouté} other {# fichiers ajoutés}}',
        removedMessage: '{0} retiré',
        listLabel: 'Fichiers sélectionnés'
    };
}
