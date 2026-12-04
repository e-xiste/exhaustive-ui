import { Component, signal } from '@angular/core';
import { MenuItem } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { createMemoryFileProvider, FileManagerContextMenuContext, FileManagerItem, FileManagerModule } from '@exhaustive-ui/core/filemanager';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { shareAlt } from '@exhaustive-ui/icons/round';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';

@Component({
    selector: 'toolbar-doc',
    standalone: true,
    imports: [SvgIcon, FileManagerModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>toolbar</i> template adds buttons after the built-in ones, with the selected entries and the folder shown. The <i>contextMenuItems</i> function receives the default items of the context menu and the entries it acts on, and
                returns the items to show: add, remove or reorder them. The default items have the ids <i>open</i>, <i>download</i>, <i>cut</i>, <i>copy</i>, <i>paste</i>, <i>rename</i>, <i>delete</i>, <i>newFolder</i>, <i>upload</i>,
                <i>refresh</i> and <i>selectAll</i>. The buttons and menu items of the features the provider lacks are not there at all.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-3">
            <p-file-manager [provider]="provider" [contextMenuItems]="menuItems" [showTree]="false" view="list" ariaLabel="Team files">
                <ng-template #toolbar let-selection let-path="path">
                    <p-button label="Share" [text]="true" severity="secondary" size="small" [disabled]="!selection.length" (onClick)="share(selection)">
                        <ng-template #icon><svg pIcon [icon]="shareAlt"></svg></ng-template>
                    </p-button>
                </ng-template>
            </p-file-manager>
            <p class="m-0 text-sm text-surface-600 dark:text-surface-400" aria-live="polite">{{ message() }}</p>
        </div>
        <app-code></app-code>
        <app-docsectiontext>
            <p>
                Every text of the toolbar, the menus, the dialogs and the announcements can be replaced with the <i>labels</i> input, or for the whole application with the <i>fileManager</i> key of the translation, where
                <i>{{ '{' }}0{{ '}' }}</i> and <i>{{ '{' }}1{{ '}' }}</i> are replaced by names and numbers. The units of the sizes come from <i>fileSizeTypes</i> and the dates and numbers follow <i>locale</i>.
            </p>
        </app-docsectiontext>
        <app-code [code]="labelsCode" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>
    `
})
export class ToolbarDoc {
    shareAlt = shareAlt;

    message = signal('');

    provider = createMemoryFileProvider([
        { name: 'Team', children: [{ name: 'roadmap.pdf', size: 340_000 }] },
        { name: 'invoice.pdf', size: 92_000 },
        { name: 'logo.png', size: 48_000 },
        { name: 'contract.docx', size: 61_000 }
    ]);

    menuItems = (items: MenuItem[], context: FileManagerContextMenuContext): MenuItem[] => {
        const withoutDownload = items.filter((item) => item.id !== 'download');
        if (!context.items.length) return withoutDownload;
        return [{ id: 'share', label: 'Share', command: () => this.share(context.items) }, { separator: true }, ...withoutDownload];
    };

    share(items: FileManagerItem[]) {
        this.message.set(`Share link created for ${items.map((item) => item.name).join(', ')}`);
    }

    labelsCode: Code = {
        typescript: `// For one FileManager
<p-file-manager [provider]="provider" [labels]="{ root: 'Accueil', newFolder: 'Nouveau dossier', emptyFolder: 'Ce dossier est vide', deletedOne: '« {0} » supprimé' }" locale="fr-FR" />

// For the application
provideExhaustive({
    translation: {
        fileSizeTypes: ['o', 'Ko', 'Mo', 'Go', 'To'],
        fileManager: { root: 'Accueil', newFolder: 'Nouveau dossier', upload: 'Envoyer', delete: 'Supprimer', itemCount: '{0} éléments' }
    }
});`
    };
}
